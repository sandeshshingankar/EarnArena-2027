import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { processArenaChat } from './server/arenaEngine.ts';
import { getLiveArenaPulse, invalidatePulseCache } from './server/pulse.ts';
import {
  ARENA_PULSE_CATEGORIES,
  type ArenaPulseCategoryCounts,
} from './shared/arenaPulse.ts';
import {
  createKnowledgeEntry,
  createTicketAndOptionalLead,
  csvCell,
  deleteKnowledgeEntry,
  deleteLead,
  deleteTicket,
  getAdminCredentialRow,
  getDb,
  getKnowledgeById,
  getLeadById,
  getSavedRegistrationCounts,
  getSettings,
  getTicketById,
  listAudit,
  listKnowledge,
  listLeads,
  listPublishedKnowledge,
  listTickets,
  optOutContact,
  purgeExpiredRecords,
  saveInitialAdminCredential,
  saveRegistrationCounts,
  updateKnowledgeEntry,
  updateLead,
  updateSettings,
  updateTicket,
} from './server/db.ts';
import {
  createRateLimiter,
  detectUnder18Statement,
  getGeminiAvailability,
  hashPassword,
  isApprovedLinkHref,
  isGeminiConfigured,
  issueAdminToken,
  requireAdmin,
  verifyPlainPasswordConstantTime,
  verifyScryptPassword,
} from './server/security.ts';
import type {
  ApprovedLink,
  ArenaTopic,
  ChatTurnInput,
  KnowledgeStatus,
  LeadChannel,
  LeadStatus,
  RegistrationStatus,
  TicketStatus,
} from './server/types.ts';

const VALID_TOPICS = new Set<ArenaTopic>([
  'overview',
  'contacts',
  'eligibility',
  'tracks',
  'registration',
  'fees_cashback',
  'timeline',
  'scoring_rewards',
  'faq',
]);
const VALID_KB_STATUSES = new Set<KnowledgeStatus>(['draft', 'published', 'archived']);
const VALID_TICKET_STATUSES = new Set<TicketStatus>(['open', 'assigned', 'replied', 'closed', 'archived']);
const VALID_LEAD_STATUSES = new Set<LeadStatus>(['new', 'assigned', 'replied', 'opt_out']);
const VALID_CHANNELS = new Set<LeadChannel>(['whatsapp', 'email', 'social']);
const VALID_REG_STATUSES = new Set<RegistrationStatus>(['open', 'preview', 'closed']);

function sanitizeLinks(raw: unknown): ApprovedLink[] {
  if (!Array.isArray(raw)) return [];
  const out: ApprovedLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const label = String((item as Record<string, unknown>).label ?? '').trim().slice(0, 80);
    const href = String((item as Record<string, unknown>).href ?? '').trim().slice(0, 300);
    const kindRaw = (item as Record<string, unknown>).kind;
    const kind =
      kindRaw === 'form' || kindRaw === 'section' || kindRaw === 'social' || kindRaw === 'contact'
        ? kindRaw
        : undefined;
    if (!label || !href || !isApprovedLinkHref(href)) continue;
    out.push({ label, href, kind });
  }
  return out.slice(0, 10);
}

async function startServer() {
  // Initialize SQLite database & seed idempotent entries
  getDb();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Baseline security & crawl-safety headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    // Keep private API and admin routes strictly out of search indexes
    if (req.path.startsWith('/api/') || req.path === '/admin' || req.path.startsWith('/admin/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  const escapeHtmlAttr = (value: string): string =>
    value
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const injectSiteVerification = (html: string): string => {
    const token = process.env.GOOGLE_SITE_VERIFICATION?.trim();
    if (!token || html.includes('name="google-site-verification"')) return html;
    const metaTag = `    <meta name="google-site-verification" content="${escapeHtmlAttr(token)}" />\n`;
    return html.replace('</head>', `${metaTag}  </head>`);
  };

  // Explicit crawler endpoints (always HTTP 200, never noindex)
  app.get('/robots.txt', (_req, res) => {
    const filePath = path.resolve(process.cwd(), 'public', 'robots.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
      return;
    }
    res.send('User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n\nSitemap: https://earnarena27.ai.studio/sitemap.xml\n');
  });

  app.get('/sitemap.xml', (_req, res) => {
    const filePath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
      return;
    }
    res.send(
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>https://earnarena27.ai.studio/</loc>\n    <lastmod>2026-12-27</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n',
    );
  });

  const chatLimiter = createRateLimiter({ windowMs: 60_000, max: 25, keyPrefix: 'chat' });
  const ticketLimiter = createRateLimiter({ windowMs: 60_000, max: 10, keyPrefix: 'ticket' });
  const optOutLimiter = createRateLimiter({ windowMs: 60_000, max: 6, keyPrefix: 'optout' });
  const authLimiter = createRateLimiter({ windowMs: 60_000, max: 12, keyPrefix: 'auth' });
  const pulseLimiter = createRateLimiter({ windowMs: 60_000, max: 60, keyPrefix: 'pulse' });

  // =========================================================================
  // PUBLIC ARENA ENDPOINTS (strictly non-PII, Published-only)
  // =========================================================================
  app.get('/api/arena/public-meta', (_req, res) => {
    const settings = getSettings();
    const published = listPublishedKnowledge();
    const primaryContactEntry = published.find(
      (e) => e.publicContact && e.publicContact.displayApproved && e.publicContact.phone,
    );
    const primaryContact = primaryContactEntry?.publicContact
      ? {
          name: primaryContactEntry.publicContact.name,
          role: primaryContactEntry.publicContact.role,
          phone: primaryContactEntry.publicContact.phone,
        }
      : null;

    const aiAvail = getGeminiAvailability();
    const firestoreConfigured = fs.existsSync(path.resolve(process.cwd(), 'firebase-applet-config.json'));

    res.json({
      dbReady: true,
      aiConfigured: aiAvail.enabled,
      aiMode: aiAvail.enabled ? 'gemini_free_tier' : 'faq_only',
      leadCaptureEnabled: firestoreConfigured,
      leadStorage: firestoreConfigured ? 'firestore' : 'unavailable',
      registrationStatus: settings.registrationStatus,
      retentionDays: settings.retentionDays,
      privacyNoticeVersion: settings.privacyNoticeVersion,
      primaryContact,
      quickQuestions: [
        'Event baddal sang',
        'Coding + Sales fee and cashback?',
        '3 categories cashback?',
        'Rewards kay ahet?',
      ],
    });
  });

  app.get('/api/arena/pulse', pulseLimiter, async (_req, res) => {
    try {
      const settings = getSettings();
      const pulse = await getLiveArenaPulse(settings.registrationStatus);
      res.setHeader('Cache-Control', 'no-store');
      res.json(pulse);
    } catch (err) {
      console.error('[api/arena/pulse] error:', err);
      res.status(503).json({
        available: false,
        source: 'none',
        reason: 'Live verified registration counts are temporarily unavailable.',
        registrationStatus: getSettings().registrationStatus,
        updatedAt: null,
        sprints: null,
        overallUniqueParticipants: null,
        capacities: null,
      });
    }
  });

  app.post('/api/arena/chat', chatLimiter, async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!question || question.length > 1000) {
      res.status(400).json({ error: 'Please enter a question (up to 1000 characters).' });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const history: ChatTurnInput[] = rawHistory
      .slice(-6)
      .filter((t: unknown): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
      .map((t: Record<string, unknown>) => ({
        role: (t.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
        text: String(t.text ?? '').slice(0, 500),
        meta:
          t.meta && typeof t.meta === 'object'
            ? {
                categories: Array.isArray((t.meta as Record<string, unknown>).categories)
                  ? ((t.meta as Record<string, unknown>).categories as unknown[])
                      .filter((c): c is string => typeof c === 'string')
                      .slice(0, 3)
                  : undefined,
                topic:
                  typeof (t.meta as Record<string, unknown>).topic === 'string'
                    ? String((t.meta as Record<string, unknown>).topic).slice(0, 40)
                    : undefined,
              }
            : undefined,
      }));

    try {
      const firestoreConfigured = fs.existsSync(path.resolve(process.cwd(), 'firebase-applet-config.json'));
      const reply = await processArenaChat({ question, history });
      res.json({
        ...reply,
        leadCaptureEnabled: firestoreConfigured,
        ticketSubmissionEnabled: firestoreConfigured && reply.ticketSubmissionEnabled !== false,
      });
    } catch (err) {
      console.error('[api/arena/chat] error:', err);
      res.status(503).json({
        error: 'Arena could not verify your answer right now. Please retry or contact Sandesh (+91 86689 16936).',
      });
    }
  });

  app.post('/api/arena/tickets', ticketLimiter, (req, res) => {
    const firestoreConfigured = fs.existsSync(path.resolve(process.cwd(), 'firebase-applet-config.json'));
    if (!firestoreConfigured) {
      res.status(503).json({
        error:
          'Organizer lead capture is currently disabled until private Firestore storage is enabled. Please contact Sandesh (+91 86689 16936) directly.',
      });
      return;
    }

    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 40) : 'general';
    const isUnder18Flag = Boolean(req.body?.under18);

    if (question.length < 3 || question.length > 1000) {
      res.status(400).json({ error: 'Please include a clear question (3 to 1000 characters).' });
      return;
    }

    const rawLead = req.body?.lead;
    let validatedLead: {
      channel: LeadChannel;
      contactValue: string;
      socialPlatform?: string | null;
      optionalName?: string | null;
      consentText: string;
    } | null = null;

    if (rawLead && typeof rawLead === 'object') {
      if (isUnder18Flag || detectUnder18Statement(question)) {
        res.status(400).json({
          error:
            'Contact details are not collected for participants under 18. Please contact Sandesh (+91 86689 16936) directly.',
        });
        return;
      }

      const channel = String((rawLead as Record<string, unknown>).channel ?? '') as LeadChannel;
      const contactValue = String((rawLead as Record<string, unknown>).contactValue ?? '').trim();
      const socialPlatform = String((rawLead as Record<string, unknown>).socialPlatform ?? '').trim();
      const optionalName = String((rawLead as Record<string, unknown>).optionalName ?? '').trim();
      const consentGiven = Boolean((rawLead as Record<string, unknown>).consentGiven);

      if (!VALID_CHANNELS.has(channel)) {
        res.status(400).json({ error: 'Please choose one valid contact channel (WhatsApp, Email, or Social).' });
        return;
      }
      if (!consentGiven) {
        res.status(400).json({ error: 'Please tick the permission checkbox before submitting contact details.' });
        return;
      }
      if (channel === 'whatsapp') {
        const digits = contactValue.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 15) {
          res.status(400).json({ error: 'Please enter a valid WhatsApp/phone number (10–15 digits).' });
          return;
        }
      } else if (channel === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue) || contactValue.length > 150) {
          res.status(400).json({ error: 'Please enter a valid email address.' });
          return;
        }
      } else if (channel === 'social') {
        if (contactValue.length < 2 || contactValue.length > 100 || !socialPlatform) {
          res.status(400).json({ error: 'Please provide both your social platform and handle.' });
          return;
        }
      }

      const settings = getSettings();
      validatedLead = {
        channel,
        contactValue,
        socialPlatform: channel === 'social' ? socialPlatform.slice(0, 40) : null,
        optionalName: optionalName ? optionalName.slice(0, 80) : null,
        consentText: `Opt-in contact permission granted (Privacy Notice ${settings.privacyNoticeVersion}): allow EarnArena organizers to reply to this question once via the chosen channel. No marketing.`,
      };
    }

    try {
      const result = createTicketAndOptionalLead({
        question,
        topic: topic || 'general',
        lead: validatedLead,
      });
      res.status(result.deduplicated ? 200 : 201).json({
        ok: true,
        ticketId: result.ticket.id,
        leadSaved: Boolean(result.lead),
        deduplicated: result.deduplicated,
        message: result.deduplicated
          ? 'This question was already submitted recently.'
          : result.lead
            ? 'Your question and contact preference have been saved for organizer follow-up.'
            : 'Your question has been sent to organizers.',
      });
    } catch (err) {
      console.error('[api/arena/tickets] error:', err);
      res.status(500).json({
        error: 'Could not save your question to the database right now. Your draft is still here — please retry or contact Sandesh (+91 86689 16936).',
      });
    }
  });

  app.post('/api/arena/privacy/opt-out', optOutLimiter, (req, res) => {
    const contactValue = typeof req.body?.contactValue === 'string' ? req.body.contactValue.trim() : '';
    if (contactValue.length < 3 || contactValue.length > 150) {
      res.status(400).json({ error: 'Please enter the exact email, phone, or handle to remove.' });
      return;
    }
    try {
      optOutContact(contactValue);
      // Neutral response so callers cannot enumerate whether a contact existed
      res.json({
        ok: true,
        message:
          'If a matching contact record existed in the Arena Inbox, it has been deleted and opted out from follow-up.',
      });
    } catch (err) {
      console.error('[api/arena/privacy/opt-out] error:', err);
      res.status(500).json({ error: 'Unable to process deletion request right now. Please contact Sandesh (+91 86689 16936).' });
    }
  });

  // =========================================================================
  // ADMIN AUTHENTICATION ROUTES
  // =========================================================================
  app.get('/api/admin/auth/status', (_req, res) => {
    const envPass = process.env.ARENA_ADMIN_PASSWORD?.trim();
    const row = getAdminCredentialRow();
    res.json({
      configuredViaEnv: Boolean(envPass),
      needsSetup: !envPass && !row,
      aiConfigured: getGeminiAvailability().enabled,
    });
  });

  app.post('/api/admin/auth/setup', authLimiter, (req, res) => {
    const envPass = process.env.ARENA_ADMIN_PASSWORD?.trim();
    if (envPass) {
      res.status(403).json({ error: 'Admin password is already managed via server environment.' });
      return;
    }
    if (getAdminCredentialRow()) {
      res.status(403).json({ error: 'Admin password has already been claimed. Please sign in.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose an admin password of at least 8 characters.' });
      return;
    }
    const { hash, salt } = hashPassword(password);
    const created = saveInitialAdminCredential(hash, salt);
    if (!created) {
      res.status(403).json({ error: 'Admin password was already claimed.' });
      return;
    }
    const session = issueAdminToken();
    res.status(201).json({ ok: true, ...session });
  });

  app.post('/api/admin/auth/login', authLimiter, (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }
    const envPass = process.env.ARENA_ADMIN_PASSWORD?.trim();
    let valid = false;
    if (envPass) {
      valid = verifyPlainPasswordConstantTime(password, envPass);
    } else {
      const row = getAdminCredentialRow();
      if (!row) {
        res.status(409).json({ error: 'No admin password configured yet. Please complete first-run setup.' });
        return;
      }
      valid = verifyScryptPassword(password, row.password_hash, row.password_salt);
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const session = issueAdminToken();
    res.json({ ok: true, ...session });
  });

  app.post('/api/admin/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // =========================================================================
  // PROTECTED ADMIN ROUTES (Bearer token required on every route)
  // =========================================================================
  app.use('/api/admin', requireAdmin);

  // Settings & Audit
  app.get('/api/admin/settings', (_req, res) => {
    const aiAvail = getGeminiAvailability();
    res.json({
      settings: getSettings(),
      aiConfigured: aiAvail.enabled,
      aiMode: aiAvail.enabled ? 'gemini_free_tier' : 'faq_only',
      configuredViaEnv: Boolean(process.env.ARENA_ADMIN_PASSWORD?.trim()),
    });
  });

  app.put('/api/admin/settings', (req, res) => {
    const regRaw = req.body?.registrationStatus;
    const retRaw = req.body?.retentionDays;
    const patch: { registrationStatus?: RegistrationStatus; retentionDays?: number } = {};
    if (regRaw !== undefined) {
      if (!VALID_REG_STATUSES.has(regRaw)) {
        res.status(400).json({ error: 'Invalid registration status.' });
        return;
      }
      patch.registrationStatus = regRaw;
    }
    if (retRaw !== undefined) {
      const days = Number(retRaw);
      if (!Number.isFinite(days) || days < 7 || days > 730) {
        res.status(400).json({ error: 'Retention days must be between 7 and 730.' });
        return;
      }
      patch.retentionDays = days;
    }
    res.json({ settings: updateSettings(patch) });
  });

  app.post('/api/admin/settings/purge-expired', (_req, res) => {
    const result = purgeExpiredRecords();
    res.json({ ok: true, ...result });
  });

  app.get('/api/admin/audit', (_req, res) => {
    res.json({ items: listAudit(50) });
  });

  // Manage Registration Counts (Category-wise + unique non-double-counted participant total)
  app.get('/api/admin/pulse/counts', (_req, res) => {
    res.json(getSavedRegistrationCounts());
  });

  app.put('/api/admin/pulse/counts', (req, res) => {
    const rawCounts = req.body?.counts;
    const rawUnique = req.body?.uniqueParticipants;
    if (!rawCounts || typeof rawCounts !== 'object' || Array.isArray(rawCounts)) {
      res.status(400).json({ error: 'Category counts for Coding, Marketing, and Sales are required.' });
      return;
    }

    const parseWhole = (rawValue: unknown): number => {
      if (rawValue === null || rawValue === undefined || rawValue === '') return NaN;
      return typeof rawValue === 'number'
        ? rawValue
        : typeof rawValue === 'string' && /^\d+$/.test(rawValue.trim())
          ? Number(rawValue.trim())
          : NaN;
    };

    const validated: ArenaPulseCategoryCounts = { Coding: 0, Marketing: 0, Sales: 0 };
    for (const category of ARENA_PULSE_CATEGORIES) {
      const num = parseWhole((rawCounts as Record<string, unknown>)[category]);
      if (!Number.isSafeInteger(num) || num < 0 || num > 1_000_000) {
        res.status(400).json({
          error: `${category} count must be a whole number between 0 and 1,000,000.`,
        });
        return;
      }
      validated[category] = num;
    }

    const minUnique = Math.max(validated.Coding, validated.Marketing, validated.Sales);
    const maxUnique = validated.Coding + validated.Marketing + validated.Sales;
    let uniqueParticipants = minUnique;
    if (rawUnique !== undefined && rawUnique !== null && rawUnique !== '') {
      const parsedUnique = parseWhole(rawUnique);
      if (!Number.isSafeInteger(parsedUnique) || parsedUnique < 0 || parsedUnique > 1_000_000) {
        res.status(400).json({
          error: 'Unique participants must be a whole number between 0 and 1,000,000.',
        });
        return;
      }
      if (parsedUnique < minUnique) {
        res.status(400).json({
          error: `Unique participants (${parsedUnique}) cannot be less than the largest single category (${minUnique}).`,
        });
        return;
      }
      if (parsedUnique > maxUnique) {
        res.status(400).json({
          error: `Unique participants (${parsedUnique}) cannot exceed the sum of category entries (${maxUnique}).`,
        });
        return;
      }
      uniqueParticipants = parsedUnique;
    }

    try {
      const saved = saveRegistrationCounts(validated, uniqueParticipants);
      invalidatePulseCache();
      res.json({ ok: true, ...saved });
    } catch (err) {
      console.error('[api/admin/pulse/counts] error:', err);
      res.status(500).json({ error: 'Could not save registration counts right now.' });
    }
  });

  // Arena Knowledge CRUD
  app.get('/api/admin/knowledge', (req, res) => {
    const status =
      typeof req.query.status === 'string' && VALID_KB_STATUSES.has(req.query.status as KnowledgeStatus)
        ? (req.query.status as KnowledgeStatus)
        : undefined;
    const topic =
      typeof req.query.topic === 'string' && VALID_TOPICS.has(req.query.topic as ArenaTopic)
        ? (req.query.topic as ArenaTopic)
        : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    res.json({ items: listKnowledge({ status, topic, search }) });
  });

  app.get('/api/admin/knowledge/:id', (req, res) => {
    const entry = getKnowledgeById(req.params.id);
    if (!entry) {
      res.status(404).json({ error: 'Knowledge entry not found.' });
      return;
    }
    res.json({ item: entry });
  });

  app.post('/api/admin/knowledge', (req, res) => {
    const title = String(req.body?.title ?? '').trim().slice(0, 140);
    const topic = String(req.body?.topic ?? 'faq') as ArenaTopic;
    const answer = String(req.body?.answer ?? '').trim().slice(0, 4000);
    const sourceRef = String(req.body?.sourceRef ?? 'Organizer Entry').trim().slice(0, 200);
    const effectiveDate = String(req.body?.effectiveDate ?? new Date().toISOString().slice(0, 10)).slice(0, 20);
    const status = (VALID_KB_STATUSES.has(req.body?.status) ? req.body.status : 'draft') as KnowledgeStatus;
    const aliases = Array.isArray(req.body?.aliases)
      ? req.body.aliases.map((a: unknown) => String(a).trim()).filter(Boolean).slice(0, 25)
      : String(req.body?.aliases ?? '')
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean)
          .slice(0, 25);
    const conflictFlag = req.body?.conflictFlag ? String(req.body.conflictFlag).trim().slice(0, 300) : null;
    const links = sanitizeLinks(req.body?.links);

    if (!title || !answer || !VALID_TOPICS.has(topic)) {
      res.status(400).json({ error: 'Title, valid topic, and approved answer are required.' });
      return;
    }
    const created = createKnowledgeEntry({
      title,
      topic,
      aliases,
      answer,
      sourceRef,
      effectiveDate,
      status,
      conflictFlag,
      links,
    });
    res.status(201).json({ item: created });
  });

  app.put('/api/admin/knowledge/:id', (req, res) => {
    const existing = getKnowledgeById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Knowledge entry not found.' });
      return;
    }
    const patch: Parameters<typeof updateKnowledgeEntry>[1] = {};
    if (req.body?.title !== undefined) patch.title = String(req.body.title).trim().slice(0, 140);
    if (req.body?.topic !== undefined && VALID_TOPICS.has(req.body.topic)) patch.topic = req.body.topic;
    if (req.body?.answer !== undefined) patch.answer = String(req.body.answer).trim().slice(0, 4000);
    if (req.body?.sourceRef !== undefined) patch.sourceRef = String(req.body.sourceRef).trim().slice(0, 200);
    if (req.body?.effectiveDate !== undefined) patch.effectiveDate = String(req.body.effectiveDate).trim().slice(0, 20);
    if (req.body?.status !== undefined && VALID_KB_STATUSES.has(req.body.status)) patch.status = req.body.status;
    if (req.body?.conflictFlag !== undefined) {
      patch.conflictFlag = req.body.conflictFlag ? String(req.body.conflictFlag).trim().slice(0, 300) : null;
    }
    if (req.body?.aliases !== undefined) {
      patch.aliases = Array.isArray(req.body.aliases)
        ? req.body.aliases.map((a: unknown) => String(a).trim()).filter(Boolean).slice(0, 25)
        : String(req.body.aliases)
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean)
            .slice(0, 25);
    }
    if (req.body?.links !== undefined) patch.links = sanitizeLinks(req.body.links);

    const updated = updateKnowledgeEntry(req.params.id, patch);
    res.json({ item: updated });
  });

  app.post('/api/admin/knowledge/:id/status', (req, res) => {
    const status = req.body?.status as KnowledgeStatus;
    if (!VALID_KB_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid status. Use draft, published, or archived.' });
      return;
    }
    const updated = updateKnowledgeEntry(req.params.id, { status });
    if (!updated) {
      res.status(404).json({ error: 'Knowledge entry not found.' });
      return;
    }
    res.json({ item: updated });
  });

  app.delete('/api/admin/knowledge/:id', (req, res) => {
    const ok = deleteKnowledgeEntry(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Knowledge entry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Arena Inbox — Leads
  app.get('/api/admin/inbox/leads/export.csv', (_req, res) => {
    const items = listLeads();
    const header = [
      'ID',
      'Channel',
      'Contact',
      'Social Platform',
      'Name',
      'Topic',
      'Consent Given',
      'Consent Timestamp',
      'Status',
      'Assignee',
      'Linked Ticket',
      'Created At',
      'Expires At',
    ]
      .map(csvCell)
      .join(',');
    const rows = items.map((l) =>
      [
        l.id,
        l.channel,
        l.contactValue,
        l.socialPlatform ?? '',
        l.optionalName ?? '',
        l.topic,
        l.consentGiven ? 'yes' : 'no',
        l.consentAt,
        l.status,
        l.assignee ?? '',
        l.sourceTicketId ?? '',
        l.createdAt,
        l.expiresAt,
      ]
        .map(csvCell)
        .join(','),
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="arena-leads.csv"');
    res.send([header, ...rows].join('\n'));
  });

  app.get('/api/admin/inbox/leads', (req, res) => {
    const status =
      typeof req.query.status === 'string' && VALID_LEAD_STATUSES.has(req.query.status as LeadStatus)
        ? (req.query.status as LeadStatus)
        : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    res.json({ items: listLeads({ status, search }) });
  });

  app.get('/api/admin/inbox/leads/:id', (req, res) => {
    const item = getLeadById(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    res.json({ item });
  });

  app.patch('/api/admin/inbox/leads/:id', (req, res) => {
    const patch: { status?: LeadStatus; assignee?: string | null } = {};
    if (req.body?.status !== undefined) {
      if (!VALID_LEAD_STATUSES.has(req.body.status)) {
        res.status(400).json({ error: 'Invalid lead status.' });
        return;
      }
      patch.status = req.body.status;
    }
    if (req.body?.assignee !== undefined) {
      patch.assignee = req.body.assignee ? String(req.body.assignee).trim().slice(0, 60) : null;
    }
    const updated = updateLead(req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    res.json({ item: updated });
  });

  app.delete('/api/admin/inbox/leads/:id', (req, res) => {
    const ok = deleteLead(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Arena Inbox — Unanswered Questions
  app.get('/api/admin/inbox/tickets/export.csv', (_req, res) => {
    const items = listTickets();
    const header = [
      'ID',
      'Question',
      'Topic',
      'Status',
      'Assignee',
      'Linked Lead ID',
      'Published Answer ID',
      'Created At',
      'Expires At',
    ]
      .map(csvCell)
      .join(',');
    const rows = items.map((t) =>
      [
        t.id,
        t.question,
        t.topic,
        t.status,
        t.assignee ?? '',
        t.linkedLeadId ?? '',
        t.publicAnswerId ?? '',
        t.createdAt,
        t.expiresAt,
      ]
        .map(csvCell)
        .join(','),
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="arena-unanswered-tickets.csv"');
    res.send([header, ...rows].join('\n'));
  });

  app.get('/api/admin/inbox/tickets', (req, res) => {
    const status =
      typeof req.query.status === 'string' && VALID_TICKET_STATUSES.has(req.query.status as TicketStatus)
        ? (req.query.status as TicketStatus)
        : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    res.json({ items: listTickets({ status, search }) });
  });

  app.get('/api/admin/inbox/tickets/:id', (req, res) => {
    const item = getTicketById(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    res.json({ item });
  });

  app.patch('/api/admin/inbox/tickets/:id', (req, res) => {
    const patch: { status?: TicketStatus; assignee?: string | null; draftReply?: string | null } = {};
    if (req.body?.status !== undefined) {
      if (!VALID_TICKET_STATUSES.has(req.body.status)) {
        res.status(400).json({ error: 'Invalid ticket status.' });
        return;
      }
      patch.status = req.body.status;
    }
    if (req.body?.assignee !== undefined) {
      patch.assignee = req.body.assignee ? String(req.body.assignee).trim().slice(0, 60) : null;
    }
    if (req.body?.draftReply !== undefined) {
      patch.draftReply = req.body.draftReply ? String(req.body.draftReply).trim().slice(0, 2000) : null;
    }
    const updated = updateTicket(req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    res.json({ item: updated });
  });

  app.post('/api/admin/inbox/tickets/:id/publish-answer', (req, res) => {
    const ticket = getTicketById(req.params.id);
    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    const title = String(req.body?.title ?? '').trim().slice(0, 140);
    const answer = String(req.body?.answer ?? '').trim().slice(0, 4000);
    const topicRaw = String(req.body?.topic ?? 'faq') as ArenaTopic;
    const topic: ArenaTopic = VALID_TOPICS.has(topicRaw) ? topicRaw : 'faq';
    const aliases = String(req.body?.aliases ?? '')
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean)
      .slice(0, 20);

    if (!title || !answer) {
      res.status(400).json({ error: 'Sanitized general title and answer are required.' });
      return;
    }

    const kb = createKnowledgeEntry({
      title,
      topic,
      aliases,
      answer,
      sourceRef: `Published from Organizer Ticket ${ticket.id}`,
      effectiveDate: new Date().toISOString().slice(0, 10),
      status: 'published',
      links: [],
    });
    const updatedTicket = updateTicket(ticket.id, {
      status: 'replied',
      publicAnswerId: kb.id,
    });
    res.status(201).json({ knowledge: kb, ticket: updatedTicket });
  });

  app.delete('/api/admin/inbox/tickets/:id', (req, res) => {
    const ok = deleteTicket(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Unknown API route guard
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // =========================================================================
  // VITE MIDDLEWARE (dev) / STATIC DIST (production)
  // =========================================================================
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.get(['/', '/index.html'], async (req, res, next) => {
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, injectSiteVerification(template));
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        res.send(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      if (req.path === '/admin' || req.path.startsWith('/admin/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      const indexHtmlPath = path.join(distDir, 'index.html');
      const rawHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
      res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.send(injectSiteVerification(rawHtml));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[earnarena] Server running on http://0.0.0.0:${port} (mode=${isProd ? 'prod' : 'dev'}, gemini=${isGeminiConfigured() ? 'configured' : 'missing'})`);
  });
}

startServer().catch((err) => {
  console.error('[earnarena] Failed to start server:', err);
  process.exit(1);
});
