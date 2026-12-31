import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { SEED_KNOWLEDGE_ENTRIES } from './seedKnowledge.ts';
import { PRICING_POLICY_VERSION } from '../shared/pricing.ts';
import {
  ARENA_PULSE_CATEGORIES,
  type AdminRegistrationCountsResponse,
  type ArenaPulseCategoryCounts,
} from '../shared/arenaPulse.ts';

const EVENT_STRUCTURE_VERSION = '2027-2-sprints-v4';
import type {
  ApprovedLink,
  ArenaLead,
  ArenaSettings,
  ArenaTopic,
  KnowledgeEntry,
  KnowledgeStatus,
  LeadChannel,
  LeadStatus,
  PublicContact,
  RegistrationStatus,
  TicketStatus,
  UnansweredTicket,
} from './types.ts';

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'data', 'arena.sqlite');
const DB_PATH = process.env.ARENA_DB_PATH
  ? path.resolve(process.env.ARENA_DB_PATH)
  : DEFAULT_DB_PATH;

let dbInstance: DatabaseSync | null = null;

function ensureDbDir(filePath: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  ensureDbDir(DB_PATH);
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  seedIfMissing(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      claimed_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS knowledge_entries (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      topic TEXT NOT NULL,
      aliases_json TEXT NOT NULL,
      answer TEXT NOT NULL,
      source_ref TEXT NOT NULL,
      effective_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
      conflict_flag TEXT,
      links_json TEXT NOT NULL,
      public_contact_json TEXT,
      structured_json TEXT
    );

    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'email', 'social')),
      contact_value TEXT NOT NULL,
      social_platform TEXT,
      optional_name TEXT,
      topic TEXT NOT NULL,
      consent_given INTEGER NOT NULL CHECK (consent_given = 1),
      consent_text TEXT NOT NULL,
      consent_at TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('new', 'assigned', 'replied', 'opt_out')),
      assignee TEXT,
      source_ticket_id TEXT,
      request_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS unanswered_tickets (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      topic TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('open', 'assigned', 'replied', 'closed', 'archived')),
      assignee TEXT,
      draft_reply TEXT,
      linked_lead_id TEXT,
      public_answer_id TEXT,
      request_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS registration_counts (
      sprint INTEGER NOT NULL CHECK (sprint IN (1, 2, 3, 4)),
      category TEXT NOT NULL CHECK (category IN ('Coding', 'Marketing', 'Sales')),
      count INTEGER NOT NULL CHECK (count >= 0),
      updated_at TEXT NOT NULL,
      PRIMARY KEY (sprint, category)
    );

    CREATE TABLE IF NOT EXISTS category_registration_counts (
      key TEXT PRIMARY KEY CHECK (key IN ('Coding', 'Marketing', 'Sales', 'unique_participants')),
      count INTEGER NOT NULL CHECK (count >= 0),
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_knowledge_status ON knowledge_entries(status);
    CREATE INDEX IF NOT EXISTS idx_tickets_status ON unanswered_tickets(status);
    CREATE INDEX IF NOT EXISTS idx_tickets_hash ON unanswered_tickets(request_hash);
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_contact ON leads(contact_value);
  `);
}

function seedIfMissing(db: DatabaseSync) {
  const now = new Date().toISOString();
  const defaultRetention = String(
    Math.min(Math.max(Number(process.env.ARENA_RETENTION_DAYS) || 90, 7), 730),
  );

  const insertSetting = db.prepare(
    `INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)`,
  );
  insertSetting.run('registration_status', 'open', now);
  insertSetting.run('retention_days', defaultRetention, now);
  insertSetting.run('privacy_notice_version', '2026-12-v1', now);

  const insertKnowledge = db.prepare(`
    INSERT OR IGNORE INTO knowledge_entries (
      id, title, topic, aliases_json, answer, source_ref, effective_date,
      created_at, updated_at, status, conflict_flag, links_json, public_contact_json, structured_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const getAliasesStmt = db.prepare('SELECT aliases_json FROM knowledge_entries WHERE id = ?');
  const updateAliasesStmt = db.prepare('UPDATE knowledge_entries SET aliases_json = ? WHERE id = ?');

  for (const entry of SEED_KNOWLEDGE_ENTRIES) {
    insertKnowledge.run(
      entry.id,
      entry.title,
      entry.topic,
      JSON.stringify(entry.aliases),
      entry.answer,
      entry.sourceRef,
      entry.effectiveDate,
      entry.createdAt,
      entry.updatedAt,
      entry.status,
      entry.conflictFlag,
      JSON.stringify(entry.links),
      entry.publicContact ? JSON.stringify(entry.publicContact) : null,
      entry.structured ? JSON.stringify(entry.structured) : null,
    );
    // Merge new seed aliases idempotently so upgrades work on existing DBs without overwriting admin edits
    const existingRow = getAliasesStmt.get(entry.id) as { aliases_json?: string } | undefined;
    if (existingRow?.aliases_json) {
      const current = safeJsonParse<string[]>(existingRow.aliases_json, []);
      const merged = Array.from(new Set([...current, ...entry.aliases]));
      if (merged.length > current.length) {
        updateAliasesStmt.run(JSON.stringify(merged), entry.id);
      }
    }
  }

  // One-time sync of canonical pricing/cashback KB entries whenever shared PRICING_POLICY_VERSION advances
  const currentPolicyRow = db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .get('pricing_policy_version') as { value?: string } | undefined;
  if (currentPolicyRow?.value !== PRICING_POLICY_VERSION) {
    const pricingIds = new Set([
      'fees-one-category',
      'fees-two-categories',
      'fees-three-categories',
      'cashback-rules',
    ]);
    const syncPricingStmt = db.prepare(`
      UPDATE knowledge_entries
      SET title = ?, aliases_json = ?, answer = ?, source_ref = ?, updated_at = ?, conflict_flag = ?, links_json = ?, structured_json = ?
      WHERE id = ?
    `);
    for (const entry of SEED_KNOWLEDGE_ENTRIES) {
      if (!pricingIds.has(entry.id)) continue;
      syncPricingStmt.run(
        entry.title,
        JSON.stringify(entry.aliases),
        entry.answer,
        entry.sourceRef,
        now,
        entry.conflictFlag,
        JSON.stringify(entry.links),
        entry.structured ? JSON.stringify(entry.structured) : null,
        entry.id,
      );
    }
    db.prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    ).run('pricing_policy_version', PRICING_POLICY_VERSION, now);
  }

  // One-time sync of event-structure KB entries whenever EVENT_STRUCTURE_VERSION advances
  const currentEventVersionRow = db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .get('event_structure_version') as { value?: string } | undefined;
  if (currentEventVersionRow?.value !== EVENT_STRUCTURE_VERSION) {
    const eventStructureIds = new Set([
      'overview-earnarena',
      'registration-forms',
      'timeline-sprints',
      'rewards-top50',
      'eligibility-participation',
      'contact-tejas-draft',
    ]);
    const syncEventStmt = db.prepare(`
      UPDATE knowledge_entries
      SET title = ?, aliases_json = ?, answer = ?, source_ref = ?, updated_at = ?, status = ?, conflict_flag = ?, links_json = ?, public_contact_json = ?, structured_json = ?
      WHERE id = ?
    `);
    for (const entry of SEED_KNOWLEDGE_ENTRIES) {
      if (!eventStructureIds.has(entry.id)) continue;
      syncEventStmt.run(
        entry.title,
        JSON.stringify(entry.aliases),
        entry.answer,
        entry.sourceRef,
        now,
        entry.status,
        entry.conflictFlag,
        JSON.stringify(entry.links),
        entry.publicContact ? JSON.stringify(entry.publicContact) : null,
        entry.structured ? JSON.stringify(entry.structured) : null,
        entry.id,
      );
    }
    db.prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    ).run('event_structure_version', EVENT_STRUCTURE_VERSION, now);
  }
}

export function getAdminCredentialRow(): {
  password_hash: string;
  password_salt: string;
  claimed_at: string;
} | null {
  const db = getDb();
  const row = db
    .prepare('SELECT password_hash, password_salt, claimed_at FROM admin_auth WHERE id = 1')
    .get() as { password_hash: string; password_salt: string; claimed_at: string } | undefined;
  return row ?? null;
}

export function saveInitialAdminCredential(passwordHash: string, passwordSalt: string): boolean {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(
    `INSERT OR IGNORE INTO admin_auth (id, password_hash, password_salt, claimed_at, updated_at) VALUES (1, ?, ?, ?, ?)`,
  );
  const res = stmt.run(passwordHash, passwordSalt, now, now);
  if (res.changes > 0) {
    recordAudit('admin_setup_claimed', 'admin_auth', '1');
    return true;
  }
  return false;
}

export function getSettings(): ArenaSettings {
  const db = getDb();
  const rows = db.prepare('SELECT key, value, updated_at FROM settings').all() as Array<{
    key: string;
    value: string;
    updated_at: string;
  }>;
  const map = new Map<string, string>();
  let latest = new Date(0).toISOString();
  for (const r of rows) {
    map.set(r.key, r.value);
    if (r.updated_at > latest) latest = r.updated_at;
  }
  const rawStatus = map.get('registration_status');
  const registrationStatus: RegistrationStatus =
    rawStatus === 'preview' || rawStatus === 'closed' ? rawStatus : 'open';
  const retentionDays = Math.min(Math.max(Number(map.get('retention_days')) || 90, 7), 730);
  return {
    registrationStatus,
    retentionDays,
    privacyNoticeVersion: map.get('privacy_notice_version') ?? '2026-12-v1',
    updatedAt: latest,
  };
}

export function updateSettings(patch: {
  registrationStatus?: RegistrationStatus;
  retentionDays?: number;
}): ArenaSettings {
  const db = getDb();
  const now = new Date().toISOString();
  const upsert = db.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  );
  if (patch.registrationStatus) {
    upsert.run('registration_status', patch.registrationStatus, now);
  }
  if (typeof patch.retentionDays === 'number') {
    const safeDays = Math.min(Math.max(Math.round(patch.retentionDays), 7), 730);
    upsert.run('retention_days', String(safeDays), now);
  }
  recordAudit('settings_updated', 'settings', 'global');
  return getSettings();
}

function rowToKnowledge(row: Record<string, unknown>): KnowledgeEntry {
  return {
    id: String(row.id),
    title: String(row.title),
    topic: String(row.topic) as ArenaTopic,
    aliases: safeJsonParse<string[]>(row.aliases_json, []),
    answer: String(row.answer),
    sourceRef: String(row.source_ref),
    effectiveDate: String(row.effective_date),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    status: String(row.status) as KnowledgeStatus,
    conflictFlag: row.conflict_flag ? String(row.conflict_flag) : null,
    links: safeJsonParse<ApprovedLink[]>(row.links_json, []),
    publicContact: row.public_contact_json
      ? safeJsonParse<PublicContact | null>(row.public_contact_json, null)
      : null,
    structured: row.structured_json
      ? safeJsonParse<Record<string, unknown> | null>(row.structured_json, null)
      : null,
  };
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function listKnowledge(filters?: {
  status?: KnowledgeStatus;
  topic?: ArenaTopic;
  search?: string;
}): KnowledgeEntry[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Array<string> = [];
  if (filters?.status) {
    clauses.push('status = ?');
    params.push(filters.status);
  }
  if (filters?.topic) {
    clauses.push('topic = ?');
    params.push(filters.topic);
  }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM knowledge_entries ${where} ORDER BY updated_at DESC, title ASC`)
    .all(...params) as Array<Record<string, unknown>>;

  let items = rows.map(rowToKnowledge);
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.aliases.some((a) => a.toLowerCase().includes(q)) ||
        (item.conflictFlag?.toLowerCase().includes(q) ?? false),
    );
  }
  return items;
}

export function listPublishedKnowledge(): KnowledgeEntry[] {
  return listKnowledge({ status: 'published' });
}

export function getKnowledgeById(id: string): KnowledgeEntry | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM knowledge_entries WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToKnowledge(row) : null;
}

export function createKnowledgeEntry(input: {
  title: string;
  topic: ArenaTopic;
  aliases: string[];
  answer: string;
  sourceRef: string;
  effectiveDate: string;
  status: KnowledgeStatus;
  conflictFlag?: string | null;
  links?: ApprovedLink[];
  publicContact?: PublicContact | null;
  structured?: Record<string, unknown> | null;
}): KnowledgeEntry {
  const db = getDb();
  const now = new Date().toISOString();
  const id = `kb-${crypto.randomBytes(5).toString('hex')}`;
  db.prepare(`
    INSERT INTO knowledge_entries (
      id, title, topic, aliases_json, answer, source_ref, effective_date,
      created_at, updated_at, status, conflict_flag, links_json, public_contact_json, structured_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.title,
    input.topic,
    JSON.stringify(input.aliases),
    input.answer,
    input.sourceRef,
    input.effectiveDate,
    now,
    now,
    input.status,
    input.conflictFlag ?? null,
    JSON.stringify(input.links ?? []),
    input.publicContact ? JSON.stringify(input.publicContact) : null,
    input.structured ? JSON.stringify(input.structured) : null,
  );
  recordAudit('knowledge_created', 'knowledge_entry', id);
  return getKnowledgeById(id)!;
}

export function updateKnowledgeEntry(
  id: string,
  patch: Partial<{
    title: string;
    topic: ArenaTopic;
    aliases: string[];
    answer: string;
    sourceRef: string;
    effectiveDate: string;
    status: KnowledgeStatus;
    conflictFlag: string | null;
    links: ApprovedLink[];
    publicContact: PublicContact | null;
  }>,
): KnowledgeEntry | null {
  const existing = getKnowledgeById(id);
  if (!existing) return null;
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE knowledge_entries SET
      title = ?,
      topic = ?,
      aliases_json = ?,
      answer = ?,
      source_ref = ?,
      effective_date = ?,
      updated_at = ?,
      status = ?,
      conflict_flag = ?,
      links_json = ?,
      public_contact_json = ?
    WHERE id = ?
  `).run(
    patch.title ?? existing.title,
    patch.topic ?? existing.topic,
    JSON.stringify(patch.aliases ?? existing.aliases),
    patch.answer ?? existing.answer,
    patch.sourceRef ?? existing.sourceRef,
    patch.effectiveDate ?? existing.effectiveDate,
    now,
    patch.status ?? existing.status,
    patch.conflictFlag !== undefined ? patch.conflictFlag : existing.conflictFlag,
    JSON.stringify(patch.links ?? existing.links),
    (patch.publicContact !== undefined ? patch.publicContact : existing.publicContact)
      ? JSON.stringify(patch.publicContact !== undefined ? patch.publicContact : existing.publicContact)
      : null,
    id,
  );
  recordAudit('knowledge_updated', 'knowledge_entry', id);
  return getKnowledgeById(id);
}

export function deleteKnowledgeEntry(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM knowledge_entries WHERE id = ?').run(id);
  if (res.changes > 0) {
    recordAudit('knowledge_deleted', 'knowledge_entry', id);
    return true;
  }
  return false;
}

function rowToTicket(row: Record<string, unknown>): UnansweredTicket {
  return {
    id: String(row.id),
    question: String(row.question),
    topic: String(row.topic),
    status: String(row.status) as TicketStatus,
    assignee: row.assignee ? String(row.assignee) : null,
    draftReply: row.draft_reply ? String(row.draft_reply) : null,
    linkedLeadId: row.linked_lead_id ? String(row.linked_lead_id) : null,
    publicAnswerId: row.public_answer_id ? String(row.public_answer_id) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    expiresAt: String(row.expires_at),
  };
}

function rowToLead(row: Record<string, unknown>): ArenaLead {
  return {
    id: String(row.id),
    channel: String(row.channel) as LeadChannel,
    contactValue: String(row.contact_value),
    socialPlatform: row.social_platform ? String(row.social_platform) : null,
    optionalName: row.optional_name ? String(row.optional_name) : null,
    topic: String(row.topic),
    consentGiven: Boolean(row.consent_given),
    consentText: String(row.consent_text),
    consentAt: String(row.consent_at),
    status: String(row.status) as LeadStatus,
    assignee: row.assignee ? String(row.assignee) : null,
    sourceTicketId: row.source_ticket_id ? String(row.source_ticket_id) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    expiresAt: String(row.expires_at),
  };
}

export function createTicketAndOptionalLead(input: {
  question: string;
  topic: string;
  lead?: {
    channel: LeadChannel;
    contactValue: string;
    socialPlatform?: string | null;
    optionalName?: string | null;
    consentText: string;
  } | null;
}): { ticket: UnansweredTicket; lead: ArenaLead | null; deduplicated: boolean } {
  const db = getDb();
  const nowDate = new Date();
  const now = nowDate.toISOString();
  const settings = getSettings();
  const expiresAt = new Date(
    nowDate.getTime() + settings.retentionDays * 24 * 60 * 60 * 1000,
  ).toISOString();

  const normalizedKey = `${input.question.trim().toLowerCase()}|${input.lead?.contactValue.trim().toLowerCase() ?? ''}`;
  const requestHash = crypto.createHash('sha256').update(normalizedKey).digest('hex');
  const fiveMinutesAgo = new Date(nowDate.getTime() - 5 * 60 * 1000).toISOString();

  const existingTicket = db
    .prepare(
      'SELECT * FROM unanswered_tickets WHERE request_hash = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 1',
    )
    .get(requestHash, fiveMinutesAgo) as Record<string, unknown> | undefined;

  if (existingTicket) {
    const ticket = rowToTicket(existingTicket);
    const existingLead = ticket.linkedLeadId ? getLeadById(ticket.linkedLeadId) : null;
    return { ticket, lead: existingLead, deduplicated: true };
  }

  const ticketId = `tkt-${crypto.randomBytes(5).toString('hex')}`;
  let leadId: string | null = null;
  let createdLead: ArenaLead | null = null;

  db.exec('BEGIN IMMEDIATE;');
  try {
    if (input.lead) {
      leadId = `lead-${crypto.randomBytes(5).toString('hex')}`;
      const leadHash = crypto
        .createHash('sha256')
        .update(`${input.lead.channel}|${input.lead.contactValue.trim().toLowerCase()}|${ticketId}`)
        .digest('hex');
      db.prepare(`
        INSERT INTO leads (
          id, channel, contact_value, social_platform, optional_name, topic,
          consent_given, consent_text, consent_at, status, assignee, source_ticket_id,
          request_hash, created_at, updated_at, expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, 'new', NULL, ?, ?, ?, ?, ?)
      `).run(
        leadId,
        input.lead.channel,
        input.lead.contactValue.trim(),
        input.lead.socialPlatform?.trim() || null,
        input.lead.optionalName?.trim() || null,
        input.topic,
        input.lead.consentText,
        now,
        ticketId,
        leadHash,
        now,
        now,
        expiresAt,
      );
    }

    db.prepare(`
      INSERT INTO unanswered_tickets (
        id, question, topic, status, assignee, draft_reply, linked_lead_id,
        public_answer_id, request_hash, created_at, updated_at, expires_at
      ) VALUES (?, ?, ?, 'open', NULL, NULL, ?, NULL, ?, ?, ?, ?)
    `).run(ticketId, input.question.trim(), input.topic, leadId, requestHash, now, now, expiresAt);

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  recordAudit('ticket_created', 'unanswered_ticket', ticketId);
  if (leadId) {
    recordAudit('lead_created', 'lead', leadId);
    createdLead = getLeadById(leadId);
  }
  return { ticket: getTicketById(ticketId)!, lead: createdLead, deduplicated: false };
}

export function listTickets(filters?: { status?: TicketStatus; search?: string }): UnansweredTicket[] {
  const db = getDb();
  const rows = filters?.status
    ? (db
        .prepare('SELECT * FROM unanswered_tickets WHERE status = ? ORDER BY created_at DESC')
        .all(filters.status) as Array<Record<string, unknown>>)
    : (db
        .prepare('SELECT * FROM unanswered_tickets ORDER BY created_at DESC')
        .all() as Array<Record<string, unknown>>);

  let items = rows.map(rowToTicket);
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (t) =>
        t.question.toLowerCase().includes(q) ||
        t.topic.toLowerCase().includes(q) ||
        (t.assignee?.toLowerCase().includes(q) ?? false),
    );
  }
  return items;
}

export function getTicketById(id: string): UnansweredTicket | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM unanswered_tickets WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToTicket(row) : null;
}

export function updateTicket(
  id: string,
  patch: Partial<{
    status: TicketStatus;
    assignee: string | null;
    draftReply: string | null;
    publicAnswerId: string | null;
  }>,
): UnansweredTicket | null {
  const existing = getTicketById(id);
  if (!existing) return null;
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE unanswered_tickets SET
      status = ?, assignee = ?, draft_reply = ?, public_answer_id = ?, updated_at = ?
    WHERE id = ?
  `).run(
    patch.status ?? existing.status,
    patch.assignee !== undefined ? patch.assignee : existing.assignee,
    patch.draftReply !== undefined ? patch.draftReply : existing.draftReply,
    patch.publicAnswerId !== undefined ? patch.publicAnswerId : existing.publicAnswerId,
    now,
    id,
  );
  recordAudit('ticket_updated', 'unanswered_ticket', id);
  return getTicketById(id);
}

export function deleteTicket(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM unanswered_tickets WHERE id = ?').run(id);
  if (res.changes > 0) {
    recordAudit('ticket_deleted', 'unanswered_ticket', id);
    return true;
  }
  return false;
}

export function listLeads(filters?: { status?: LeadStatus; search?: string }): ArenaLead[] {
  const db = getDb();
  const rows = filters?.status
    ? (db
        .prepare('SELECT * FROM leads WHERE status = ? ORDER BY created_at DESC')
        .all(filters.status) as Array<Record<string, unknown>>)
    : (db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all() as Array<
        Record<string, unknown>
      >);

  let items = rows.map(rowToLead);
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (l) =>
        l.contactValue.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q) ||
        (l.optionalName?.toLowerCase().includes(q) ?? false) ||
        l.channel.toLowerCase().includes(q),
    );
  }
  return items;
}

export function getLeadById(id: string): ArenaLead | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM leads WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToLead(row) : null;
}

export function updateLead(
  id: string,
  patch: Partial<{ status: LeadStatus; assignee: string | null }>,
): ArenaLead | null {
  const existing = getLeadById(id);
  if (!existing) return null;
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`UPDATE leads SET status = ?, assignee = ?, updated_at = ? WHERE id = ?`).run(
    patch.status ?? existing.status,
    patch.assignee !== undefined ? patch.assignee : existing.assignee,
    now,
    id,
  );
  recordAudit('lead_updated', 'lead', id);
  return getLeadById(id);
}

export function deleteLead(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM leads WHERE id = ?').run(id);
  if (res.changes > 0) {
    db.prepare('UPDATE unanswered_tickets SET linked_lead_id = NULL WHERE linked_lead_id = ?').run(id);
    recordAudit('lead_deleted', 'lead', id);
    return true;
  }
  return false;
}

export function optOutContact(contactValue: string): number {
  const db = getDb();
  const normalized = contactValue.trim().toLowerCase();
  if (!normalized) return 0;
  const rows = db
    .prepare('SELECT id FROM leads WHERE LOWER(contact_value) = ?')
    .all(normalized) as Array<{ id: string }>;
  for (const r of rows) {
    db.prepare('DELETE FROM leads WHERE id = ?').run(r.id);
    db.prepare('UPDATE unanswered_tickets SET linked_lead_id = NULL WHERE linked_lead_id = ?').run(
      r.id,
    );
  }
  if (rows.length > 0) {
    recordAudit('lead_opt_out_deleted', 'lead', `count:${rows.length}`);
  }
  return rows.length;
}

export function purgeExpiredRecords(): { deletedLeads: number; deletedTickets: number } {
  const db = getDb();
  const now = new Date().toISOString();
  const deletedLeads = Number(db.prepare('DELETE FROM leads WHERE expires_at < ?').run(now).changes);
  const deletedTickets = Number(
    db.prepare('DELETE FROM unanswered_tickets WHERE expires_at < ?').run(now).changes,
  );
  recordAudit('retention_purge', 'system', `leads:${deletedLeads},tickets:${deletedTickets}`);
  return { deletedLeads, deletedTickets };
}

export function recordAudit(action: string, entityType: string, entityId: string | null) {
  try {
    const db = getDb();
    db.prepare(
      'INSERT INTO audit_log (id, action, entity_type, entity_id, created_at) VALUES (?, ?, ?, ?, ?)',
    ).run(`aud-${crypto.randomBytes(4).toString('hex')}`, action, entityType, entityId, new Date().toISOString());
  } catch {
    // Do not break main transaction if audit log insert fails
  }
}

export function listAudit(limit = 50): Array<{
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
}> {
  const db = getDb();
  const safeLimit = Math.min(Math.max(Math.round(limit), 1), 200);
  const rows = db
    .prepare('SELECT id, action, entity_type, entity_id, created_at FROM audit_log ORDER BY created_at DESC LIMIT ?')
    .all(safeLimit) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    action: String(r.action),
    entityType: String(r.entity_type),
    entityId: r.entity_id ? String(r.entity_id) : null,
    createdAt: String(r.created_at),
  }));
}

export function getSavedRegistrationCounts(): AdminRegistrationCountsResponse {
  const db = getDb();
  const rows = db
    .prepare('SELECT key, count, updated_at FROM category_registration_counts')
    .all() as Array<{
    key: 'Coding' | 'Marketing' | 'Sales' | 'unique_participants';
    count: number;
    updated_at: string;
  }>;

  if (rows.length === 0) {
    return {
      hasSavedCounts: false,
      updatedAt: null,
      counts: null,
      uniqueParticipants: null,
    };
  }

  const counts: ArenaPulseCategoryCounts = { Coding: 0, Marketing: 0, Sales: 0 };
  let uniqueParticipants: number | null = null;
  let latest: string | null = null;

  for (const row of rows) {
    const cleanVal = Math.max(0, Math.trunc(Number(row.count) || 0));
    if (row.key === 'unique_participants') {
      uniqueParticipants = cleanVal;
    } else if (ARENA_PULSE_CATEGORIES.includes(row.key)) {
      counts[row.key] = cleanVal;
    }
    if (!latest || row.updated_at > latest) {
      latest = row.updated_at;
    }
  }

  return {
    hasSavedCounts: true,
    updatedAt: latest,
    counts,
    uniqueParticipants:
      uniqueParticipants !== null
        ? uniqueParticipants
        : Math.max(counts.Coding, counts.Marketing, counts.Sales),
  };
}

export function saveRegistrationCounts(
  counts: ArenaPulseCategoryCounts,
  uniqueParticipants: number,
): AdminRegistrationCountsResponse {
  const db = getDb();
  const now = new Date().toISOString();
  const upsert = db.prepare(`
    INSERT INTO category_registration_counts (key, count, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      count = excluded.count,
      updated_at = excluded.updated_at
  `);

  db.exec('BEGIN IMMEDIATE;');
  try {
    for (const category of ARENA_PULSE_CATEGORIES) {
      upsert.run(category, counts[category], now);
    }
    upsert.run('unique_participants', uniqueParticipants, now);
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  recordAudit('registration_counts_updated', 'category_registration_counts', 'all');
  return getSavedRegistrationCounts();
}

export function csvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}
