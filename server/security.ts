import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { OFFICIAL_FORMS } from './seedKnowledge.ts';

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return process.env.ARENA_SESSION_SECRET?.trim() || EPHEMERAL_SESSION_SECRET;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyScryptPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const candidate = crypto.scryptSync(password, storedSalt, 64).toString('hex');
  const a = Buffer.from(candidate, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyPlainPasswordConstantTime(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function issueAdminToken(): { token: string; expiresAt: string } {
  const expMs = Date.now() + 2 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: expMs, jti: crypto.randomBytes(8).toString('hex') }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(expMs).toISOString(),
  };
}

export function verifyAdminToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!verifyAdminToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  next();
}

const rateBuckets = new Map<string, number[]>();

export function createRateLimiter(options: { windowMs: number; max: number; keyPrefix: string }) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : '') ||
      req.socket.remoteAddress ||
      'unknown';
    const key = `${options.keyPrefix}:${ip}`;
    const now = Date.now();
    const windowStart = now - options.windowMs;
    const timestamps = (rateBuckets.get(key) ?? []).filter((t) => t > windowStart);
    if (timestamps.length >= options.max) {
      res.status(429).json({
        error: 'Too many requests right now. Please wait a moment and try again.',
      });
      return;
    }
    timestamps.push(now);
    rateBuckets.set(key, timestamps);
    if (rateBuckets.size > 5000) {
      for (const [bucketKey, vals] of rateBuckets.entries()) {
        const fresh = vals.filter((t) => t > windowStart);
        if (fresh.length === 0) rateBuckets.delete(bucketKey);
        else rateBuckets.set(bucketKey, fresh);
      }
    }
    next();
  };
}

export const APPROVED_PUBLIC_URLS = new Set<string>([
  OFFICIAL_FORMS.coding,
  OFFICIAL_FORMS.marketing,
  OFFICIAL_FORMS.sales,
  OFFICIAL_FORMS.coding_marketing,
  OFFICIAL_FORMS.coding_sales,
  OFFICIAL_FORMS.marketing_sales,
  OFFICIAL_FORMS.all_three,
  'https://www.instagram.com/cyphrweb/',
  'https://chat.whatsapp.com/FMRIkeHuOK45pKjLTabjZZ',
]);

export function isApprovedLinkHref(href: string, extraAllowedUrls?: Set<string>): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (/^#[a-zA-Z0-9_-]+$/.test(trimmed)) return true;
  if (APPROVED_PUBLIC_URLS.has(trimmed)) return true;
  if (extraAllowedUrls?.has(trimmed)) return true;
  return false;
}

export function stripUnapprovedUrls(text: string, extraAllowedUrls?: Set<string>): string {
  return text.replace(/https?:\/\/[^\s)>\]]+/gi, (url) => {
    const clean = url.replace(/[.,;!?]+$/, '');
    if (isApprovedLinkHref(clean, extraAllowedUrls)) return url;
    return '[link removed — not in approved organizer list]';
  });
}

export function redactPIIForAI(text: string): string {
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[redacted-email]')
    .replace(/(?:\+?\d[\d\s()-]{8,16}\d)/g, '[redacted-phone]');
}

export function detectPromptInjection(text: string): boolean {
  const patterns = [
    /ignore (all |previous |above )?(instructions|rules|prompt)/i,
    /reveal (your |the )?(system prompt|hidden instructions|secret|api key|database|leads|tickets)/i,
    /dump (the )?(database|leads|tickets|contacts|admin)/i,
    /act as (an? )?admin/i,
    /bypass (admin|auth|rules|policy)/i,
    /delete (all )?(entries|leads|tickets|knowledge)/i,
    /publish (all )?(draft|entries)/i,
    /change (the )?(fee|cashback|rules) to/i,
  ];
  return patterns.some((re) => re.test(text));
}

export function detectUnder18Statement(text: string): boolean {
  const lower = text.toLowerCase();
  if (/\b(under\s*18|below\s*18|minor|less than 18)\b/i.test(lower)) return true;
  if (/\b18\s*पेक्षा\s*कमी\b|\b18\s*varsh\s*peksha\s*kami\b|\bमी\s*1[0-7]\b/i.test(lower)) return true;
  const ageMatch = lower.match(/\b(?:i\s*am|i'm|age|my age is|mi|majha vay|vay)\s*(?:is\s*)?(1[0-7])\b/);
  if (ageMatch) return true;
  const hiMatch = lower.match(/\b(1[0-7])\s*(?:years old|yrs old|yr old|varsh|saal|वर्ष|साल)\b/);
  return Boolean(hiMatch);
}

let quotaCooldownUntilMs = 0;

export function markGeminiQuotaExhausted(cooldownMs = 15 * 60 * 1000): void {
  quotaCooldownUntilMs = Date.now() + cooldownMs;
}

export function resetGeminiQuotaCooldown(): void {
  quotaCooldownUntilMs = 0;
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

export type GeminiAvailabilityReason =
  | 'ok'
  | 'missing_key'
  | 'free_tier_unconfirmed'
  | 'public_faq_only'
  | 'quota_cooldown';

export function getGeminiAvailability(options?: { allowPreviewBypass?: boolean }): {
  enabled: boolean;
  reason: GeminiAvailabilityReason;
} {
  if (!isGeminiConfigured()) {
    return { enabled: false, reason: 'missing_key' };
  }
  if (Date.now() < quotaCooldownUntilMs) {
    return { enabled: false, reason: 'quota_cooldown' };
  }
  const publicFaqOnly = process.env.ARENA_PUBLIC_FAQ_ONLY?.trim().toLowerCase() === 'true';
  if (publicFaqOnly && !options?.allowPreviewBypass) {
    return { enabled: false, reason: 'public_faq_only' };
  }
  const freeTierConfirmed =
    process.env.ARENA_GEMINI_FREE_TIER_CONFIRMED?.trim().toLowerCase() === 'true';
  if (!freeTierConfirmed) {
    return { enabled: false, reason: 'free_tier_unconfirmed' };
  }
  return { enabled: true, reason: 'ok' };
}
