import crypto from 'node:crypto';
import type {
  ArenaPulseCapacities,
  ArenaPulseCategoryCounts,
  ArenaPulseResponse,
} from '../shared/arenaPulse.ts';
import { getSavedRegistrationCounts } from './db.ts';
import type { RegistrationStatus } from './types.ts';

type TrackName = 'Coding' | 'Marketing' | 'Sales';

const CACHE_TTL_MS = 30_000;
const FETCH_TIMEOUT_MS = 6_000;

let cachedResult: { expiresAt: number; payload: ArenaPulseResponse } | null = null;

function parsePositiveInt(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num <= 0) return null;
  return num;
}

export function getConfiguredCapacities(): ArenaPulseCapacities {
  return {
    Coding: parsePositiveInt(process.env.ARENA_CAPACITY_CODING),
    Marketing: parsePositiveInt(process.env.ARENA_CAPACITY_MARKETING),
    Sales: parsePositiveInt(process.env.ARENA_CAPACITY_SALES),
  };
}

function isAllowedSheetUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    // Prevent SSRF to localhost/internal networks; allow official Google Sheets/Docs CSV endpoints
    if (host === 'docs.google.com' || host.endsWith('.googleusercontent.com')) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/** RFC-4180 compliant CSV parser handling quoted fields, escaped quotes, and CRLF. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(cell.trim());
      cell = '';
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
    } else if (ch === '\n') {
      row.push(cell.trim());
      cell = '';
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

function findColumnIndex(headers: string[], patterns: RegExp[]): number {
  for (const pat of patterns) {
    const idx = headers.findIndex((h) => pat.test(h));
    if (idx >= 0) return idx;
  }
  return -1;
}

function parseCategories(raw: string): TrackName[] {
  const lower = raw.toLowerCase();
  const found: TrackName[] = [];
  if (/\bcoding\b|\bcode\b|\bdev\b|\btech\b/.test(lower)) found.push('Coding');
  if (/\bmarketing\b|\bmkt\b|\bcontent\b|\breels?\b/.test(lower)) found.push('Marketing');
  if (/\bsales\b|\bpitch\b|\boutreach\b|\bb2b\b/.test(lower)) found.push('Sales');
  return found;
}

const REJECTED_STATUS_RE =
  /\b(reject|rejected|cancel|cancelled|canceled|duplicate|dup|refund|refunded|invalid|disqualified|spam|test|fake|declined|failed|unverified|pending)\b/i;
const VERIFIED_STATUS_RE =
  /\b(verified|approved|confirmed|paid|accepted|active|complete|completed|success|yes|true)\b/i;

function isStatusAllowed(raw: string, hasStatusColumn: boolean): boolean {
  if (!hasStatusColumn) return true;
  const val = raw.trim();
  if (!val) return false;
  if (REJECTED_STATUS_RE.test(val)) return false;
  return VERIFIED_STATUS_RE.test(val);
}

function hashIdentity(raw: string): string {
  return crypto.createHash('sha256').update(raw.trim().toLowerCase()).digest('hex');
}

/**
 * Aggregates verified registrations strictly by category (Coding, Marketing, Sales)
 * plus a deduplicated unique participant count so multi-category entrants are never
 * double-counted in the overall total. Excludes rejected, pending, and duplicate rows.
 */
export function aggregateCsvRows(rows: string[][]): {
  ok: boolean;
  reason?: string;
  counts?: ArenaPulseCategoryCounts;
  uniqueParticipants?: number;
} {
  if (rows.length < 1) {
    return { ok: false, reason: 'Registration feed is empty.' };
  }

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const categoryIdx = findColumnIndex(headers, [
    /\bcategor(y|ies)\b/,
    /\btracks?\b/,
    /\barena\b/,
  ]);
  const statusIdx = findColumnIndex(headers, [
    /\bverification(\s*status)?\b/,
    /\bpayment(\s*status)?\b/,
    /\bstatus\b/,
    /\bverified\b/,
    /\bapproval\b/,
  ]);
  const idIdx = findColumnIndex(headers, [
    /\bregistration\s*id\b/,
    /\bsubmission\s*id\b/,
    /\bparticipant\s*id\b/,
    /\bemail\b/,
    /\bphone\b/,
    /\bwhatsapp\b/,
    /\bmobile\b/,
  ]);

  if (categoryIdx < 0) {
    return {
      ok: false,
      reason: 'Registration feed is missing the required Category column.',
    };
  }

  const hasStatusColumn = statusIdx >= 0;
  const trackSets: Record<TrackName, Set<string>> = {
    Coding: new Set(),
    Marketing: new Set(),
    Sales: new Set(),
  };
  const overallUnique = new Set<string>();

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const statusRaw = hasStatusColumn ? (row[statusIdx] ?? '') : '';
    if (!isStatusAllowed(statusRaw, hasStatusColumn)) continue;

    const categories = parseCategories(row[categoryIdx] ?? '');
    if (categories.length === 0) continue;

    // One-way SHA-256 deduplication key — never stored, logged, or returned
    const rawId = idIdx >= 0 ? (row[idIdx] ?? '').trim() : '';
    const dedupKey = rawId ? hashIdentity(rawId) : hashIdentity(`row:${i}:${row.join('|')}`);

    overallUnique.add(dedupKey);
    for (const c of categories) {
      trackSets[c].add(dedupKey);
    }
  }

  return {
    ok: true,
    counts: {
      Coding: trackSets.Coding.size,
      Marketing: trackSets.Marketing.size,
      Sales: trackSets.Sales.size,
    },
    uniqueParticipants: overallUnique.size,
  };
}

export function invalidatePulseCache(): void {
  cachedResult = null;
}

export async function getLiveArenaPulse(
  registrationStatus: RegistrationStatus,
  forceRefresh = false,
): Promise<ArenaPulseResponse> {
  const capacities = getConfiguredCapacities();

  // 1. Prefer verified counts saved by an authorized admin in SQLite (persists across refreshes & restarts)
  const saved = getSavedRegistrationCounts();
  if (saved.hasSavedCounts && saved.counts) {
    const minUnique = Math.max(saved.counts.Coding, saved.counts.Marketing, saved.counts.Sales);
    const uniqueParticipants =
      typeof saved.uniqueParticipants === 'number' && saved.uniqueParticipants >= 0
        ? saved.uniqueParticipants
        : minUnique;

    return {
      available: true,
      source: 'admin_saved',
      reason: null,
      registrationStatus,
      updatedAt: saved.updatedAt,
      counts: saved.counts,
      uniqueParticipants,
      capacities,
    };
  }

  // 2. Otherwise fall back to verified Google Sheets CSV export if configured
  const now = Date.now();
  if (!forceRefresh && cachedResult && cachedResult.expiresAt > now) {
    return {
      ...cachedResult.payload,
      registrationStatus,
    };
  }

  const rawUrl = process.env.ARENA_REGISTRATIONS_SHEET_CSV_URL?.trim();

  if (!rawUrl) {
    return {
      available: false,
      source: 'none',
      reason: 'Live verified registration counts are not connected yet.',
      registrationStatus,
      updatedAt: null,
      counts: null,
      uniqueParticipants: null,
      capacities,
    };
  }

  const validUrl = isAllowedSheetUrl(rawUrl);
  if (!validUrl) {
    return {
      available: false,
      source: 'none',
      reason: 'Live verified registration feed could not be verified.',
      registrationStatus,
      updatedAt: null,
      counts: null,
      uniqueParticipants: null,
      capacities,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const resp = await fetch(validUrl.toString(), {
      signal: controller.signal,
      headers: { Accept: 'text/csv,text/plain;q=0.9' },
    });
    if (!resp.ok) {
      return {
        available: false,
        source: 'none',
        reason: 'Live verified registration counts are temporarily unavailable.',
        registrationStatus,
        updatedAt: null,
        counts: null,
        uniqueParticipants: null,
        capacities,
      };
    }

    const csvText = await resp.text();
    const rows = parseCsv(csvText);
    const aggregated = aggregateCsvRows(rows);
    if (!aggregated.ok || !aggregated.counts) {
      return {
        available: false,
        source: 'none',
        reason: aggregated.reason ?? 'Live verified registration counts are unavailable.',
        registrationStatus,
        updatedAt: null,
        counts: null,
        uniqueParticipants: null,
        capacities,
      };
    }

    const payload: ArenaPulseResponse = {
      available: true,
      source: 'google_sheet',
      reason: null,
      registrationStatus,
      updatedAt: new Date().toISOString(),
      counts: aggregated.counts,
      uniqueParticipants: aggregated.uniqueParticipants ?? 0,
      capacities,
    };

    cachedResult = { expiresAt: now + CACHE_TTL_MS, payload };
    return payload;
  } catch {
    return {
      available: false,
      source: 'none',
      reason: 'Could not reach the live registration count feed right now.',
      registrationStatus,
      updatedAt: null,
      counts: null,
      uniqueParticipants: null,
      capacities,
    };
  } finally {
    clearTimeout(timer);
  }
}
