import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  Inbox,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import {
  ARENA_PULSE_CATEGORIES,
  type AdminRegistrationCountsResponse,
  type ArenaPulseCategoryCounts,
} from '../../shared/arenaPulse';
import type {
  ApprovedLink,
  ArenaLead,
  ArenaSettings,
  ArenaTopic,
  AuditLogItem,
  KnowledgeEntry,
  KnowledgeStatus,
  LeadStatus,
  RegistrationStatus,
  TicketStatus,
  UnansweredTicket,
} from '../types/arena';
import { EarnArenaFullLogo, EarnArenaIconBadge } from './BrandLogo';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type MainTab = 'knowledge' | 'inbox' | 'counts' | 'settings';
type InboxSubTab = 'tickets' | 'leads';

interface CountsDraft {
  Coding: string;
  Marketing: string;
  Sales: string;
  uniqueParticipants: string;
}

function emptyCountsDraft(): CountsDraft {
  return { Coding: '', Marketing: '', Sales: '', uniqueParticipants: '' };
}

function savedToDraft(
  counts: ArenaPulseCategoryCounts,
  uniqueParticipants: number | null,
): CountsDraft {
  return {
    Coding: String(counts.Coding),
    Marketing: String(counts.Marketing),
    Sales: String(counts.Sales),
    uniqueParticipants:
      uniqueParticipants !== null
        ? String(uniqueParticipants)
        : String(Math.max(counts.Coding, counts.Marketing, counts.Sales)),
  };
}

const TOPICS: Array<{ id: ArenaTopic; label: string }> = [
  { id: 'overview', label: 'Overview & Organizers' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'eligibility', label: 'Eligibility & Teams' },
  { id: 'tracks', label: 'Tracks & Tasks' },
  { id: 'registration', label: 'Registration & Forms' },
  { id: 'fees_cashback', label: 'Fees & Cashback' },
  { id: 'timeline', label: 'Timeline & Sprints' },
  { id: 'scoring_rewards', label: 'Scoring & Rewards' },
  { id: 'faq', label: 'General FAQ' },
];

interface EditorDraft {
  id?: string;
  title: string;
  topic: ArenaTopic;
  aliasesText: string;
  answer: string;
  sourceRef: string;
  effectiveDate: string;
  status: KnowledgeStatus;
  conflictFlag: string;
  links: ApprovedLink[];
}

function emptyEditorDraft(): EditorDraft {
  return {
    title: '',
    topic: 'faq',
    aliasesText: '',
    answer: '',
    sourceRef: 'Organizer Admin',
    effectiveDate: new Date().toISOString().slice(0, 10),
    status: 'draft',
    conflictFlag: '',
    links: [],
  };
}

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  // Token lives strictly in React memory — never localStorage or sessionStorage
  const [token, setToken] = useState<string | null>(null);
  const [authStatusLoading, setAuthStatusLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [configuredViaEnv, setConfiguredViaEnv] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<MainTab>('knowledge');
  const [inboxSubTab, setInboxSubTab] = useState<InboxSubTab>('tickets');

  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeEntry[]>([]);
  const [kbStatusFilter, setKbStatusFilter] = useState<'all' | KnowledgeStatus>('all');
  const [kbTopicFilter, setKbTopicFilter] = useState<'all' | ArenaTopic>('all');
  const [kbSearch, setKbSearch] = useState('');
  const [editorDraft, setEditorDraft] = useState<EditorDraft | null>(null);
  const [editorPreview, setEditorPreview] = useState(false);
  const [confirmDeleteKbId, setConfirmDeleteKbId] = useState<string | null>(null);

  const [tickets, setTickets] = useState<UnansweredTicket[]>([]);
  const [ticketFilter, setTicketFilter] = useState<'all' | TicketStatus>('all');
  const [ticketSearch, setTicketSearch] = useState('');
  const [confirmDeleteTicketId, setConfirmDeleteTicketId] = useState<string | null>(null);
  const [publishTicket, setPublishTicket] = useState<UnansweredTicket | null>(null);
  const [publishTitle, setPublishTitle] = useState('');
  const [publishTopic, setPublishTopic] = useState<ArenaTopic>('faq');
  const [publishAliases, setPublishAliases] = useState('');
  const [publishAnswer, setPublishAnswer] = useState('');

  const [leads, setLeads] = useState<ArenaLead[]>([]);
  const [leadFilter, setLeadFilter] = useState<'all' | LeadStatus>('all');
  const [leadSearch, setLeadSearch] = useState('');
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);
  const [copiedLeadId, setCopiedLeadId] = useState<string | null>(null);

  const [settings, setSettings] = useState<ArenaSettings | null>(null);
  const [auditItems, setAuditItems] = useState<AuditLogItem[]>([]);
  const [retentionInput, setRetentionInput] = useState('90');

  const [countsDraft, setCountsDraft] = useState<CountsDraft>(emptyCountsDraft);
  const [countsUpdatedAt, setCountsUpdatedAt] = useState<string | null>(null);
  const [hasSavedCounts, setHasSavedCounts] = useState(false);
  const [countsSaving, setCountsSaving] = useState(false);
  const [countsError, setCountsError] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const apiFetch = useCallback(
    async (path: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      if (token) headers.set('Authorization', `Bearer ${token}`);
      if (init?.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(path, { ...init, headers });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
      }
      return res;
    },
    [token],
  );

  const checkAuthStatus = useCallback(async () => {
    setAuthStatusLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/auth/status');
      const data = await res.json();
      if (res.ok) {
        setNeedsSetup(Boolean(data.needsSetup));
        setConfiguredViaEnv(Boolean(data.configuredViaEnv));
        setAiConfigured(Boolean(data.aiConfigured));
      } else {
        setAuthError('Could not reach admin server.');
      }
    } catch {
      setAuthError('Network error checking admin server status.');
    } finally {
      setAuthStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && !token) {
      checkAuthStatus();
    }
  }, [isOpen, token, checkAuthStatus]);

  const loadAllAdminData = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    try {
      const [kbRes, tktRes, leadRes, setRes, audRes, countsRes] = await Promise.all([
        apiFetch('/api/admin/knowledge'),
        apiFetch('/api/admin/inbox/tickets'),
        apiFetch('/api/admin/inbox/leads'),
        apiFetch('/api/admin/settings'),
        apiFetch('/api/admin/audit'),
        apiFetch('/api/admin/pulse/counts'),
      ]);
      if (kbRes.ok) {
        const d = await kbRes.json();
        setKnowledgeItems(d.items ?? []);
      }
      if (tktRes.ok) {
        const d = await tktRes.json();
        setTickets(d.items ?? []);
      }
      if (leadRes.ok) {
        const d = await leadRes.json();
        setLeads(d.items ?? []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        setSettings(d.settings ?? null);
        setAiConfigured(Boolean(d.aiConfigured));
        setConfiguredViaEnv(Boolean(d.configuredViaEnv));
        if (d.settings?.retentionDays) {
          setRetentionInput(String(d.settings.retentionDays));
        }
      }
      if (audRes.ok) {
        const d = await audRes.json();
        setAuditItems(d.items ?? []);
      }
      if (countsRes.ok) {
        const d = (await countsRes.json()) as AdminRegistrationCountsResponse;
        setHasSavedCounts(Boolean(d.hasSavedCounts));
        setCountsUpdatedAt(d.updatedAt ?? null);
        if (d.hasSavedCounts && d.counts) {
          setCountsDraft(savedToDraft(d.counts, d.uniqueParticipants));
        } else {
          setCountsDraft(emptyCountsDraft());
        }
      }
    } catch {
      setNotice({ kind: 'error', text: 'Failed to load admin data. Please retry.' });
    } finally {
      setBusy(false);
    }
  }, [token, apiFetch]);

  useEffect(() => {
    if (isOpen && token) {
      loadAllAdminData();
    }
  }, [isOpen, token, loadAllAdminData]);

  const conflictEntries = useMemo(
    () => knowledgeItems.filter((item) => Boolean(item.conflictFlag)),
    [knowledgeItems],
  );

  const filteredKnowledge = useMemo(() => {
    return knowledgeItems.filter((item) => {
      if (kbStatusFilter !== 'all' && item.status !== kbStatusFilter) return false;
      if (kbTopicFilter !== 'all' && item.topic !== kbTopicFilter) return false;
      if (kbSearch.trim()) {
        const q = kbSearch.trim().toLowerCase();
        const match =
          item.title.toLowerCase().includes(q) ||
          item.answer.toLowerCase().includes(q) ||
          item.aliases.some((a) => a.toLowerCase().includes(q)) ||
          (item.conflictFlag?.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });
  }, [knowledgeItems, kbStatusFilter, kbTopicFilter, kbSearch]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (ticketFilter !== 'all' && t.status !== ticketFilter) return false;
      if (ticketSearch.trim()) {
        const q = ticketSearch.trim().toLowerCase();
        if (
          !t.question.toLowerCase().includes(q) &&
          !t.topic.toLowerCase().includes(q) &&
          !(t.assignee?.toLowerCase().includes(q) ?? false)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tickets, ticketFilter, ticketSearch]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (leadFilter !== 'all' && l.status !== leadFilter) return false;
      if (leadSearch.trim()) {
        const q = leadSearch.trim().toLowerCase();
        if (
          !l.contactValue.toLowerCase().includes(q) &&
          !l.topic.toLowerCase().includes(q) &&
          !(l.optionalName?.toLowerCase().includes(q) ?? false)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [leads, leadFilter, leadSearch]);

  const leadsById = useMemo(() => {
    const map = new Map<string, ArenaLead>();
    for (const l of leads) map.set(l.id, l);
    return map;
  }, [leads]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (needsSetup && passwordInput !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    if (needsSetup && passwordInput.length < 8) {
      setAuthError('Choose a password with at least 8 characters.');
      return;
    }
    setAuthBusy(true);
    try {
      const endpoint = needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Authentication failed.');
        return;
      }
      setToken(String(data.token));
      setNeedsSetup(false);
      setPasswordInput('');
      setConfirmPassword('');
      setNotice(null);
    } catch {
      setAuthError('Network error during sign-in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network error on logout
    }
    setToken(null);
    setKnowledgeItems([]);
    setTickets([]);
    setLeads([]);
    setAuditItems([]);
    setCountsDraft(emptyCountsDraft());
    setCountsUpdatedAt(null);
    setHasSavedCounts(false);
    setCountsError(null);
    setNotice(null);
  };

  const handleCountFieldChange = (
    field: keyof CountsDraft,
    raw: string,
  ) => {
    setCountsError(null);
    setCountsDraft((prev) => ({
      ...prev,
      [field]: raw,
    }));
  };

  const handleSaveCounts = async (e: React.FormEvent) => {
    e.preventDefault();
    setCountsError(null);
    setNotice(null);

    const counts: ArenaPulseCategoryCounts = { Coding: 0, Marketing: 0, Sales: 0 };
    for (const category of ARENA_PULSE_CATEGORIES) {
      const val = countsDraft[category].trim();
      if (!/^\d+$/.test(val)) {
        setCountsError(`${category} count must be a non-negative whole number (0, 1, 2, ...).`);
        return;
      }
      const num = Number(val);
      if (!Number.isSafeInteger(num) || num < 0 || num > 1_000_000) {
        setCountsError(`${category} count must be a whole number between 0 and 1,000,000.`);
        return;
      }
      counts[category] = num;
    }

    const minUnique = Math.max(counts.Coding, counts.Marketing, counts.Sales);
    const maxUnique = counts.Coding + counts.Marketing + counts.Sales;
    const rawUnique = countsDraft.uniqueParticipants.trim();
    const uniqueParticipants = rawUnique === '' ? minUnique : Number(rawUnique);
    if (rawUnique !== '' && !/^\d+$/.test(rawUnique)) {
      setCountsError('Unique participants must be a non-negative whole number.');
      return;
    }
    if (
      !Number.isSafeInteger(uniqueParticipants) ||
      uniqueParticipants < minUnique ||
      uniqueParticipants > maxUnique
    ) {
      setCountsError(
        `Unique participants must be between ${minUnique} (largest category) and ${maxUnique} (sum of categories).`,
      );
      return;
    }

    setCountsSaving(true);
    try {
      const res = await apiFetch('/api/admin/pulse/counts', {
        method: 'PUT',
        body: JSON.stringify({ counts, uniqueParticipants }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCountsError(data.error ?? 'Could not save registration counts.');
        return;
      }
      setHasSavedCounts(Boolean(data.hasSavedCounts));
      setCountsUpdatedAt(data.updatedAt ?? null);
      if (data.counts) {
        setCountsDraft(savedToDraft(data.counts, data.uniqueParticipants));
      }
      window.dispatchEvent(new CustomEvent('earnarena:pulse-updated'));
      setNotice({
        kind: 'ok',
        text: 'Category registration counts saved and synced live to the LIVE ARENA PULSE card.',
      });
      await loadAllAdminData();
    } catch {
      setCountsError('Network error while saving registration counts. Please retry.');
    } finally {
      setCountsSaving(false);
    }
  };

  const handleSaveKnowledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorDraft) return;
    setNotice(null);
    const payload = {
      title: editorDraft.title.trim(),
      topic: editorDraft.topic,
      aliases: editorDraft.aliasesText
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      answer: editorDraft.answer.trim(),
      sourceRef: editorDraft.sourceRef.trim(),
      effectiveDate: editorDraft.effectiveDate,
      status: editorDraft.status,
      conflictFlag: editorDraft.conflictFlag.trim() || null,
      links: editorDraft.links,
    };
    if (!payload.title || !payload.answer) {
      setNotice({ kind: 'error', text: 'Title and approved answer are required.' });
      return;
    }
    const url = editorDraft.id
      ? `/api/admin/knowledge/${editorDraft.id}`
      : '/api/admin/knowledge';
    const method = editorDraft.id ? 'PUT' : 'POST';
    const res = await apiFetch(url, { method, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ kind: 'error', text: data.error ?? 'Could not save knowledge entry.' });
      return;
    }
    setNotice({
      kind: 'ok',
      text: `Saved "${data.item.title}" (${data.item.status}). Arena reads Published entries immediately.`,
    });
    setEditorDraft(null);
    setEditorPreview(false);
    await loadAllAdminData();
  };

  const handleSetKbStatus = async (id: string, status: KnowledgeStatus) => {
    const res = await apiFetch(`/api/admin/knowledge/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ kind: 'error', text: data.error ?? 'Failed to update status.' });
      return;
    }
    setNotice({ kind: 'ok', text: `Entry moved to ${status}.` });
    await loadAllAdminData();
  };

  const handleDeleteKnowledge = async (id: string) => {
    const res = await apiFetch(`/api/admin/knowledge/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setNotice({ kind: 'error', text: 'Failed to delete entry.' });
      return;
    }
    setConfirmDeleteKbId(null);
    setNotice({ kind: 'ok', text: 'Knowledge entry deleted.' });
    await loadAllAdminData();
  };

  const handleUpdateTicket = async (
    id: string,
    patch: Partial<{ status: TicketStatus; assignee: string | null }>,
  ) => {
    const res = await apiFetch(`/api/admin/inbox/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      setNotice({ kind: 'error', text: 'Could not update ticket.' });
      return;
    }
    setNotice({ kind: 'ok', text: 'Ticket updated.' });
    await loadAllAdminData();
  };

  const handleDeleteTicket = async (id: string) => {
    const res = await apiFetch(`/api/admin/inbox/tickets/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setNotice({ kind: 'error', text: 'Could not delete ticket.' });
      return;
    }
    setConfirmDeleteTicketId(null);
    setNotice({ kind: 'ok', text: 'Ticket deleted.' });
    await loadAllAdminData();
  };

  const handlePublishTicketAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publishTicket) return;
    const res = await apiFetch(`/api/admin/inbox/tickets/${publishTicket.id}/publish-answer`, {
      method: 'POST',
      body: JSON.stringify({
        title: publishTitle.trim(),
        topic: publishTopic,
        aliases: publishAliases,
        answer: publishAnswer.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ kind: 'error', text: data.error ?? 'Could not publish general answer.' });
      return;
    }
    setPublishTicket(null);
    setNotice({
      kind: 'ok',
      text: `Published general answer "${data.knowledge.title}" to Arena Knowledge.`,
    });
    await loadAllAdminData();
  };

  const handleUpdateLead = async (
    id: string,
    patch: Partial<{ status: LeadStatus; assignee: string | null }>,
  ) => {
    const res = await apiFetch(`/api/admin/inbox/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      setNotice({ kind: 'error', text: 'Could not update lead.' });
      return;
    }
    setNotice({ kind: 'ok', text: 'Lead updated.' });
    await loadAllAdminData();
  };

  const handleDeleteLead = async (id: string) => {
    const res = await apiFetch(`/api/admin/inbox/leads/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setNotice({ kind: 'error', text: 'Could not delete lead.' });
      return;
    }
    setConfirmDeleteLeadId(null);
    setNotice({ kind: 'ok', text: 'Lead record deleted.' });
    await loadAllAdminData();
  };

  const handleExportCsv = async (kind: 'leads' | 'tickets') => {
    const url =
      kind === 'leads'
        ? '/api/admin/inbox/leads/export.csv'
        : '/api/admin/inbox/tickets/export.csv';
    const res = await apiFetch(url);
    if (!res.ok) {
      setNotice({ kind: 'error', text: 'CSV export failed.' });
      return;
    }
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = kind === 'leads' ? 'arena-leads.csv' : 'arena-unanswered-tickets.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objUrl);
  };

  const handleUpdateSettings = async (patch: {
    registrationStatus?: RegistrationStatus;
    retentionDays?: number;
  }) => {
    const res = await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ kind: 'error', text: data.error ?? 'Could not save settings.' });
      return;
    }
    setSettings(data.settings);
    setNotice({ kind: 'ok', text: 'Settings saved immediately.' });
    await loadAllAdminData();
  };

  const handlePurgeExpired = async () => {
    const res = await apiFetch('/api/admin/settings/purge-expired', { method: 'POST' });
    const data = await res.json();
    if (!res.ok) {
      setNotice({ kind: 'error', text: data.error ?? 'Purge failed.' });
      return;
    }
    setNotice({
      kind: 'ok',
      text: `Purged ${data.deletedLeads ?? 0} expired lead(s) and ${data.deletedTickets ?? 0} expired ticket(s).`,
    });
    await loadAllAdminData();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-deep-black text-on-surface"
      role="dialog"
      aria-modal="true"
      aria-label="EarnArena Admin Console"
    >
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container-lowest px-4 sm:px-6 py-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <EarnArenaIconBadge
            className="h-9 w-9"
            roundedClass="rounded-xl"
            paddingClass="p-1"
            alt="EarnArena"
          />
          <div className="min-w-0">
            <h1 className="font-headline text-title-md uppercase truncate">
              EarnArena Admin • Arena Control
            </h1>
            <p className="text-xs text-on-surface-variant truncate">
              {token
                ? `Assistant mode: ${aiConfigured ? 'Free-tier AI active' : 'Approved FAQ mode only'}`
                : 'Protected organizer access'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {token && (
            <>
              <button
                type="button"
                onClick={loadAllAdminData}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 font-label text-xs uppercase text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 font-label text-xs uppercase text-on-surface-variant hover:text-electric-pink cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin Panel"
            className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Auth Gate */}
      {!token ? (
        <div className="flex flex-1 items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <EarnArenaFullLogo imgClassName="h-9" />
              {authStatusLoading && (
                <EarnArenaIconBadge
                  className="h-7 w-7 animate-pulse"
                  roundedClass="rounded-full"
                  paddingClass="p-0.5"
                  decorative
                />
              )}
            </div>
            <h2 className="font-headline text-headline-sm uppercase">
              {needsSetup ? 'First-Run Admin Setup' : 'Organizer Sign In'}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {authStatusLoading
                ? 'Checking admin server status…'
                : needsSetup
                  ? 'No admin password has been set yet. Create one now to manage Arena Knowledge and Inbox. It is hashed with scrypt on the server.'
                  : configuredViaEnv
                    ? 'Sign in with the server ARENA_ADMIN_PASSWORD.'
                    : 'Sign in with your organizer admin password. Session token stays in memory only.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-label uppercase text-on-surface-variant mb-1">
                  {needsSetup ? 'New Admin Password (min 8 chars)' : 'Admin Password'}
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  required
                  className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2.5 text-body-sm text-on-surface focus:border-electric-cyan focus:outline-none"
                />
              </div>

              {needsSetup && (
                <div>
                  <label className="block text-xs font-label uppercase text-on-surface-variant mb-1">
                    Confirm Admin Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2.5 text-body-sm text-on-surface focus:border-electric-cyan focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <p className="rounded-lg border border-error/50 bg-error/10 p-2.5 text-xs text-error">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy || authStatusLoading}
                className="w-full rounded-lg bg-electric-pink px-4 py-2.5 font-label text-label-md uppercase text-on-electric-pink disabled:opacity-50 cursor-pointer"
              >
                {authBusy
                  ? 'Verifying…'
                  : needsSetup
                    ? 'Claim Admin Password & Enter'
                    : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Nav Tabs */}
          <nav className="flex items-center gap-2 border-b border-outline-variant bg-surface-container-low px-4 sm:px-6 py-2 overflow-x-auto shrink-0">
            <button
              type="button"
              onClick={() => setTab('knowledge')}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 font-label text-xs uppercase whitespace-nowrap cursor-pointer ${
                tab === 'knowledge'
                  ? 'bg-electric-pink text-on-electric-pink'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Arena Knowledge ({knowledgeItems.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('inbox')}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 font-label text-xs uppercase whitespace-nowrap cursor-pointer ${
                tab === 'inbox'
                  ? 'bg-electric-cyan text-on-electric-cyan'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <Inbox className="h-4 w-4" />
              Arena Inbox ({tickets.length}Q / {leads.length}L)
            </button>
            <button
              type="button"
              onClick={() => setTab('counts')}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 font-label text-xs uppercase whitespace-nowrap cursor-pointer ${
                tab === 'counts'
                  ? 'bg-bright-yellow text-on-bright-yellow'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Registration Counts
            </button>
            <button
              type="button"
              onClick={() => setTab('settings')}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 font-label text-xs uppercase whitespace-nowrap cursor-pointer ${
                tab === 'settings'
                  ? 'bg-electric-lime text-on-electric-lime'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <Settings className="h-4 w-4" />
              Settings &amp; Audit
            </button>
          </nav>

          {/* Notice Banner */}
          {notice && (
            <div
              className={`mx-4 sm:mx-6 mt-3 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs shrink-0 ${
                notice.kind === 'ok'
                  ? 'border-electric-lime/50 bg-electric-lime/10 text-electric-lime'
                  : 'border-error/50 bg-error/10 text-error'
              }`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="cursor-pointer opacity-80 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Tab Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {/* ==================== TAB: ARENA KNOWLEDGE ==================== */}
            {tab === 'knowledge' && (
              <>
                {conflictEntries.length > 0 && (
                  <div className="rounded-xl border border-bright-yellow/50 bg-bright-yellow/10 p-3.5 text-xs space-y-1">
                    <p className="flex items-center gap-1.5 font-label uppercase text-bright-yellow">
                      <AlertTriangle className="h-4 w-4" />
                      {conflictEntries.length} Website Copy Conflict(s) Flagged for Review
                    </p>
                    <ul className="list-disc pl-5 text-on-surface-variant space-y-0.5">
                      {conflictEntries.map((c) => (
                        <li key={c.id}>
                          <strong className="text-on-surface">{c.title}:</strong> {c.conflictFlag}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-on-surface-variant" />
                    <input
                      type="text"
                      value={kbSearch}
                      onChange={(e) => setKbSearch(e.target.value)}
                      placeholder="Search title, alias, answer…"
                      className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest pl-9 pr-3 py-2 text-xs text-on-surface focus:border-electric-cyan focus:outline-none"
                    />
                  </div>
                  <select
                    value={kbStatusFilter}
                    onChange={(e) => setKbStatusFilter(e.target.value as 'all' | KnowledgeStatus)}
                    className="rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs text-on-surface"
                  >
                    <option value="all">All Status</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                  <select
                    value={kbTopicFilter}
                    onChange={(e) => setKbTopicFilter(e.target.value as 'all' | ArenaTopic)}
                    className="rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs text-on-surface"
                  >
                    <option value="all">All Topics</option>
                    {TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setEditorPreview(false);
                      setEditorDraft(emptyEditorDraft());
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-electric-lime px-3 py-2 font-label text-xs uppercase text-on-electric-lime cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    New Entry
                  </button>
                </div>

                {/* Editor Drawer */}
                {editorDraft && (
                  <form
                    onSubmit={handleSaveKnowledge}
                    className="rounded-2xl border border-electric-cyan/50 bg-surface-container-lowest p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-headline text-title-md uppercase text-electric-cyan">
                        {editorDraft.id ? 'Edit Knowledge Entry' : 'New Knowledge Entry'}
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditorPreview((v) => !v)}
                          className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-xs cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {editorPreview ? 'Edit' : 'Preview'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditorDraft(null)}
                          className="p-1 text-on-surface-variant hover:text-on-surface cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {editorPreview ? (
                      <div className="rounded-xl border border-outline-variant bg-deep-black p-4 space-y-2 text-sm">
                        <p className="text-xs font-label uppercase text-electric-lime">
                          Preview ({editorDraft.status}) — {editorDraft.topic}
                        </p>
                        <h4 className="font-headline text-title-md">{editorDraft.title || '(Untitled)'}</h4>
                        <p className="whitespace-pre-wrap text-on-surface-variant">
                          {editorDraft.answer || '(No answer text yet)'}
                        </p>
                        <p className="text-xs text-on-surface-variant/70">
                          Source: {editorDraft.sourceRef} • Effective: {editorDraft.effectiveDate}
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="sm:col-span-2">
                          <label className="block mb-1 text-on-surface-variant">Title *</label>
                          <input
                            type="text"
                            required
                            value={editorDraft.title}
                            onChange={(e) =>
                              setEditorDraft({ ...editorDraft, title: e.target.value })
                            }
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          />
                        </div>
                        <div>
                          <label className="block mb-1 text-on-surface-variant">Topic</label>
                          <select
                            value={editorDraft.topic}
                            onChange={(e) =>
                              setEditorDraft({
                                ...editorDraft,
                                topic: e.target.value as ArenaTopic,
                              })
                            }
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          >
                            {TOPICS.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block mb-1 text-on-surface-variant">Status</label>
                          <select
                            value={editorDraft.status}
                            onChange={(e) =>
                              setEditorDraft({
                                ...editorDraft,
                                status: e.target.value as KnowledgeStatus,
                              })
                            }
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          >
                            <option value="draft">Draft (hidden from Arena)</option>
                            <option value="published">Published (live immediately)</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block mb-1 text-on-surface-variant">
                            Aliases (comma-separated, incl. Marathi/Roman Marathi/abbreviations)
                          </label>
                          <input
                            type="text"
                            value={editorDraft.aliasesText}
                            onChange={(e) =>
                              setEditorDraft({ ...editorDraft, aliasesText: e.target.value })
                            }
                            placeholder="e.g., coding sales fees, किती, cashback, parth"
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block mb-1 text-on-surface-variant">
                            Approved Answer *
                          </label>
                          <textarea
                            required
                            rows={5}
                            value={editorDraft.answer}
                            onChange={(e) =>
                              setEditorDraft({ ...editorDraft, answer: e.target.value })
                            }
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          />
                        </div>
                        <div>
                          <label className="block mb-1 text-on-surface-variant">
                            Source / Reference
                          </label>
                          <input
                            type="text"
                            value={editorDraft.sourceRef}
                            onChange={(e) =>
                              setEditorDraft({ ...editorDraft, sourceRef: e.target.value })
                            }
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          />
                        </div>
                        <div>
                          <label className="block mb-1 text-on-surface-variant">
                            Effective Date
                          </label>
                          <input
                            type="date"
                            value={editorDraft.effectiveDate}
                            onChange={(e) =>
                              setEditorDraft({ ...editorDraft, effectiveDate: e.target.value })
                            }
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block mb-1 text-on-surface-variant">
                            Conflict Flag (optional warning for admins)
                          </label>
                          <input
                            type="text"
                            value={editorDraft.conflictFlag}
                            onChange={(e) =>
                              setEditorDraft({ ...editorDraft, conflictFlag: e.target.value })
                            }
                            placeholder="Note any mismatch with website copy…"
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="submit"
                        className="rounded-lg bg-electric-pink px-4 py-2 font-label text-xs uppercase text-on-electric-pink cursor-pointer"
                      >
                        Save Entry
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorDraft(null)}
                        className="rounded-lg border border-outline-variant px-4 py-2 font-label text-xs uppercase text-on-surface-variant cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* List */}
                <div className="space-y-3">
                  {filteredKnowledge.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-headline text-title-sm text-on-surface">
                              {entry.title}
                            </h3>
                            <span
                              className={`rounded px-2 py-0.5 font-label text-[10px] uppercase ${
                                entry.status === 'published'
                                  ? 'bg-electric-lime/20 text-electric-lime'
                                  : entry.status === 'draft'
                                    ? 'bg-bright-yellow/20 text-bright-yellow'
                                    : 'bg-surface-container text-on-surface-variant'
                              }`}
                            >
                              {entry.status}
                            </span>
                            <span className="rounded bg-surface-container px-2 py-0.5 text-[10px] uppercase text-on-surface-variant">
                              {entry.topic}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-on-surface-variant">
                            Source: {entry.sourceRef} • Effective: {entry.effectiveDate} • Updated:{' '}
                            {entry.updatedAt.slice(0, 10)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditorPreview(false);
                              setEditorDraft({
                                id: entry.id,
                                title: entry.title,
                                topic: entry.topic,
                                aliasesText: entry.aliases.join(', '),
                                answer: entry.answer,
                                sourceRef: entry.sourceRef,
                                effectiveDate: entry.effectiveDate,
                                status: entry.status,
                                conflictFlag: entry.conflictFlag ?? '',
                                links: entry.links,
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-xs hover:border-electric-cyan cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          {entry.status !== 'published' && (
                            <button
                              type="button"
                              onClick={() => handleSetKbStatus(entry.id, 'published')}
                              className="inline-flex items-center gap-1 rounded-lg bg-electric-lime px-2.5 py-1 text-xs font-label uppercase text-on-electric-lime cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Publish
                            </button>
                          )}
                          {entry.status === 'published' && (
                            <button
                              type="button"
                              onClick={() => handleSetKbStatus(entry.id, 'draft')}
                              className="rounded-lg border border-bright-yellow/50 px-2.5 py-1 text-xs text-bright-yellow cursor-pointer"
                            >
                              Unpublish
                            </button>
                          )}
                          {entry.status !== 'archived' && (
                            <button
                              type="button"
                              onClick={() => handleSetKbStatus(entry.id, 'archived')}
                              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant px-2.5 py-1 text-xs text-on-surface-variant cursor-pointer"
                            >
                              <Archive className="h-3.5 w-3.5" />
                              Archive
                            </button>
                          )}
                          {confirmDeleteKbId === entry.id ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteKnowledge(entry.id)}
                              className="rounded-lg bg-error px-2.5 py-1 text-xs text-white cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKbId(entry.id)}
                              aria-label="Delete entry"
                              className="rounded-lg border border-outline-variant p-1.5 text-on-surface-variant hover:text-error cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {entry.conflictFlag && (
                        <p className="text-xs text-bright-yellow">
                          Conflict flag: {entry.conflictFlag}
                        </p>
                      )}
                      <p className="text-xs text-on-surface-variant whitespace-pre-wrap leading-relaxed">
                        {entry.answer}
                      </p>
                      {entry.aliases.length > 0 && (
                        <p className="text-[11px] text-on-surface-variant/70">
                          Aliases: {entry.aliases.join(', ')}
                        </p>
                      )}
                    </article>
                  ))}
                  {filteredKnowledge.length === 0 && (
                    <p className="text-sm text-on-surface-variant text-center py-8">
                      No knowledge entries match your filter.
                    </p>
                  )}
                </div>
              </>
            )}

            {/* ==================== TAB: ARENA INBOX ==================== */}
            {tab === 'inbox' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setInboxSubTab('tickets')}
                      className={`rounded-lg px-3 py-1.5 font-label text-xs uppercase cursor-pointer ${
                        inboxSubTab === 'tickets'
                          ? 'bg-electric-purple text-on-electric-purple'
                          : 'border border-outline-variant text-on-surface-variant'
                      }`}
                    >
                      Unanswered Questions ({tickets.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInboxSubTab('leads')}
                      className={`rounded-lg px-3 py-1.5 font-label text-xs uppercase cursor-pointer ${
                        inboxSubTab === 'leads'
                          ? 'bg-electric-purple text-on-electric-purple'
                          : 'border border-outline-variant text-on-surface-variant'
                      }`}
                    >
                      Leads ({leads.length})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleExportCsv(inboxSubTab === 'leads' ? 'leads' : 'tickets')
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-electric-cyan/50 px-3 py-1.5 font-label text-xs uppercase text-electric-cyan cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                </div>

                {inboxSubTab === 'tickets' ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={ticketSearch}
                        onChange={(e) => setTicketSearch(e.target.value)}
                        placeholder="Search questions…"
                        className="flex-1 min-w-[200px] rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs text-on-surface"
                      />
                      <select
                        value={ticketFilter}
                        onChange={(e) => setTicketFilter(e.target.value as 'all' | TicketStatus)}
                        className="rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs text-on-surface"
                      >
                        <option value="all">All Status</option>
                        <option value="open">Open</option>
                        <option value="assigned">Assigned</option>
                        <option value="replied">Replied</option>
                        <option value="closed">Closed</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    {publishTicket && (
                      <form
                        onSubmit={handlePublishTicketAnswer}
                        className="rounded-xl border border-electric-lime/50 bg-surface-container-lowest p-4 space-y-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="font-headline text-title-sm uppercase text-electric-lime">
                            Publish Sanitized General Answer (No Personal Details)
                          </h4>
                          <button
                            type="button"
                            onClick={() => setPublishTicket(null)}
                            className="cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-on-surface-variant">
                          Original question: “{publishTicket.question}”
                        </p>
                        <input
                          type="text"
                          required
                          value={publishTitle}
                          onChange={(e) => setPublishTitle(e.target.value)}
                          placeholder="General FAQ Title"
                          className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <select
                            value={publishTopic}
                            onChange={(e) => setPublishTopic(e.target.value as ArenaTopic)}
                            className="rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          >
                            {TOPICS.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={publishAliases}
                            onChange={(e) => setPublishAliases(e.target.value)}
                            placeholder="Aliases (comma-separated)"
                            className="rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                          />
                        </div>
                        <textarea
                          required
                          rows={3}
                          value={publishAnswer}
                          onChange={(e) => setPublishAnswer(e.target.value)}
                          placeholder="Approved general answer (strip names, phone numbers, emails)…"
                          className="w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-electric-lime px-4 py-2 font-label uppercase text-on-electric-lime cursor-pointer"
                        >
                          Publish to Arena Knowledge
                        </button>
                      </form>
                    )}

                    {filteredTickets.map((t) => {
                      const linkedLead = t.linkedLeadId ? leadsById.get(t.linkedLeadId) : null;
                      return (
                        <article
                          key={t.id}
                          className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-[11px] text-electric-cyan">{t.id}</span>{' '}
                              <span className="rounded bg-surface-container px-2 py-0.5 uppercase text-[10px] text-on-surface-variant">
                                {t.status}
                              </span>{' '}
                              <span className="text-[11px] text-on-surface-variant">
                                {t.topic} • {t.createdAt.slice(0, 16).replace('T', ' ')}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              <input
                                type="text"
                                defaultValue={t.assignee ?? ''}
                                placeholder="Assign…"
                                onBlur={(e) => {
                                  const next = e.target.value.trim() || null;
                                  if (next !== t.assignee) {
                                    handleUpdateTicket(t.id, {
                                      assignee: next,
                                      status: next && t.status === 'open' ? 'assigned' : t.status,
                                    });
                                  }
                                }}
                                className="w-28 rounded border border-outline-variant bg-deep-black px-2 py-1 text-[11px]"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateTicket(t.id, { status: 'replied' })}
                                className="rounded-lg border border-electric-lime/50 px-2.5 py-1 text-[11px] text-electric-lime cursor-pointer"
                              >
                                Mark Replied
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPublishTicket(t);
                                  setPublishTitle(t.question.slice(0, 80));
                                  setPublishTopic('faq');
                                  setPublishAliases('');
                                  setPublishAnswer('');
                                }}
                                className="rounded-lg border border-electric-cyan/50 px-2.5 py-1 text-[11px] text-electric-cyan cursor-pointer"
                              >
                                Publish General Answer
                              </button>
                              {confirmDeleteTicketId === t.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTicket(t.id)}
                                  className="rounded-lg bg-error px-2.5 py-1 text-[11px] text-white cursor-pointer"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteTicketId(t.id)}
                                  className="rounded-lg border border-outline-variant p-1.5 text-on-surface-variant hover:text-error cursor-pointer"
                                  aria-label="Delete ticket"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-on-surface">{t.question}</p>
                          {linkedLead ? (
                            <p className="text-[11px] text-electric-lime">
                              Linked opted-in contact: {linkedLead.channel} ({linkedLead.contactValue})
                            </p>
                          ) : (
                            <p className="text-[11px] text-on-surface-variant">
                              Submitted anonymously (no personal contact attached).
                            </p>
                          )}
                          {t.publicAnswerId && (
                            <p className="text-[11px] text-electric-cyan">
                              Published KB ID: {t.publicAnswerId}
                            </p>
                          )}
                        </article>
                      );
                    })}
                    {filteredTickets.length === 0 && (
                      <p className="text-sm text-on-surface-variant text-center py-8">
                        No unanswered questions yet.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={leadSearch}
                        onChange={(e) => setLeadSearch(e.target.value)}
                        placeholder="Search contact, name, topic…"
                        className="flex-1 min-w-[200px] rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs text-on-surface"
                      />
                      <select
                        value={leadFilter}
                        onChange={(e) => setLeadFilter(e.target.value as 'all' | LeadStatus)}
                        className="rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs text-on-surface"
                      >
                        <option value="all">All Status</option>
                        <option value="new">New</option>
                        <option value="assigned">Assigned</option>
                        <option value="replied">Replied</option>
                        <option value="opt_out">Opt-out</option>
                      </select>
                    </div>

                    {filteredLeads.map((l) => {
                      const waDigits = l.contactValue.replace(/\D/g, '');
                      return (
                        <article
                          key={l.id}
                          className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 space-y-2 text-xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-[11px] text-electric-pink">{l.id}</span>{' '}
                              <span className="rounded bg-surface-container px-2 py-0.5 uppercase text-[10px] text-on-surface-variant">
                                {l.channel}
                                {l.socialPlatform ? ` • ${l.socialPlatform}` : ''}
                              </span>{' '}
                              <span className="rounded bg-electric-lime/20 px-2 py-0.5 uppercase text-[10px] text-electric-lime">
                                {l.status}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {l.channel === 'whatsapp' && waDigits.length >= 10 && (
                                <a
                                  href={`https://wa.me/${waDigits}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-lg bg-whatsapp-green px-2.5 py-1 text-[11px] font-label uppercase text-on-whatsapp-green"
                                >
                                  Reply WhatsApp
                                </a>
                              )}
                              {l.channel === 'email' && (
                                <a
                                  href={`mailto:${encodeURIComponent(l.contactValue)}`}
                                  className="rounded-lg bg-electric-cyan px-2.5 py-1 text-[11px] font-label uppercase text-on-electric-cyan"
                                >
                                  Reply Email
                                </a>
                              )}
                              {l.channel === 'social' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(l.contactValue);
                                    setCopiedLeadId(l.id);
                                    setTimeout(() => setCopiedLeadId(null), 1800);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-electric-cyan/50 px-2.5 py-1 text-[11px] text-electric-cyan cursor-pointer"
                                >
                                  <Copy className="h-3 w-3" />
                                  {copiedLeadId === l.id ? 'Copied' : 'Copy Handle'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleUpdateLead(l.id, { status: 'replied' })}
                                className="rounded-lg border border-electric-lime/50 px-2.5 py-1 text-[11px] text-electric-lime cursor-pointer"
                              >
                                Mark Replied
                              </button>
                              {confirmDeleteLeadId === l.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteLead(l.id)}
                                  className="rounded-lg bg-error px-2.5 py-1 text-[11px] text-white cursor-pointer"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteLeadId(l.id)}
                                  className="rounded-lg border border-outline-variant p-1.5 text-on-surface-variant hover:text-error cursor-pointer"
                                  aria-label="Delete lead"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-on-surface font-semibold">
                            {l.contactValue}
                            {l.optionalName ? ` — ${l.optionalName}` : ''}
                          </p>
                          <p className="text-[11px] text-on-surface-variant">
                            Topic: {l.topic} • Consent: {l.consentAt.slice(0, 16).replace('T', ' ')} •
                            Ticket: {l.sourceTicketId ?? 'none'} • Expires: {l.expiresAt.slice(0, 10)}
                          </p>
                        </article>
                      );
                    })}
                    {filteredLeads.length === 0 && (
                      <p className="text-sm text-on-surface-variant text-center py-8">
                        No opted-in leads stored. Optional lead capture is hidden from visitors
                        until private Firestore storage (Firebase Spark) is configured.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            {/* ==================== TAB: MANAGE REGISTRATION COUNTS ==================== */}
            {tab === 'counts' && (
              <form onSubmit={handleSaveCounts} className="space-y-5 max-w-3xl">
                <div className="rounded-xl border border-bright-yellow/40 bg-surface-container-lowest p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-headline text-title-md uppercase text-bright-yellow">
                      Manage Registration Counts
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Enter the actual verified registration counts by category plus the
                      deduplicated unique participant total so multi-category entrants are never
                      double-counted.
                    </p>
                  </div>
                  <div className="text-xs text-on-surface-variant shrink-0 sm:text-right">
                    <div className="font-label uppercase text-[10px] text-bright-yellow">
                      Last Updated
                    </div>
                    <div className="font-mono text-on-surface tabular-nums">
                      {countsUpdatedAt
                        ? new Date(countsUpdatedAt).toLocaleString()
                        : 'Not saved yet'}
                    </div>
                  </div>
                </div>

                {countsError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-error/50 bg-error/10 p-3 text-xs text-error"
                  >
                    {countsError}
                  </p>
                )}

                <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {ARENA_PULSE_CATEGORIES.map((category) => {
                      const fieldId = `count-cat-${category.toLowerCase()}`;
                      const accentBorder =
                        category === 'Coding'
                          ? 'focus:border-electric-purple'
                          : category === 'Marketing'
                            ? 'focus:border-electric-pink'
                            : 'focus:border-bright-yellow';
                      const labelColor =
                        category === 'Coding'
                          ? 'text-electric-purple'
                          : category === 'Marketing'
                            ? 'text-electric-pink'
                            : 'text-bright-yellow';

                      return (
                        <div key={category} className="space-y-1.5">
                          <label
                            htmlFor={fieldId}
                            className={`block font-label text-xs uppercase ${labelColor}`}
                          >
                            {category}
                          </label>
                          <input
                            id={fieldId}
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            required
                            placeholder="0"
                            value={countsDraft[category]}
                            onChange={(e) => handleCountFieldChange(category, e.target.value)}
                            className={`w-full rounded-lg border border-outline-variant bg-deep-black px-3 py-2.5 text-base text-on-surface tabular-nums focus:outline-none ${accentBorder}`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-4 border-t border-outline-variant/60 space-y-1.5">
                    <label
                      htmlFor="count-unique-total"
                      className="block font-label text-xs uppercase text-electric-lime"
                    >
                      Unique Verified Participants (No Double-Counting)
                    </label>
                    <input
                      id="count-unique-total"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      placeholder="Leave blank to use largest category count"
                      value={countsDraft.uniqueParticipants}
                      onChange={(e) =>
                        handleCountFieldChange('uniqueParticipants', e.target.value)
                      }
                      className="w-full sm:max-w-xs rounded-lg border border-outline-variant bg-deep-black px-3 py-2.5 text-base text-on-surface tabular-nums focus:outline-none focus:border-electric-lime"
                    />
                    <p className="text-[11px] text-on-surface-variant">
                      Example: if 1 student registered for Coding + Sales, enter 1 in Coding, 1 in
                      Sales, and 1 in Unique Verified Participants.
                    </p>
                  </div>
                </section>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
                  <div className="text-xs text-on-surface-variant">
                    Status:{' '}
                    <strong className="text-on-surface">
                      {hasSavedCounts
                        ? 'Live counts active on homepage'
                        : 'Awaiting first verified count entry'}
                    </strong>
                    {' • '}All fields require non-negative whole numbers.
                  </div>
                  <button
                    type="submit"
                    disabled={countsSaving}
                    className="inline-flex items-center gap-2 rounded-lg bg-bright-yellow px-5 py-2.5 font-label text-xs uppercase text-on-bright-yellow hover:opacity-95 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{countsSaving ? 'Saving…' : 'Save Verified Counts'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* ==================== TAB: SETTINGS & AUDIT ==================== */}
            {tab === 'settings' && (
              <div className="space-y-6 max-w-3xl">
                <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 space-y-3 text-xs">
                  <h3 className="font-headline text-title-sm uppercase text-electric-lime">
                    Live Registration Status (Controls Arena Form/Payment CTAs)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(['open', 'preview', 'closed'] as RegistrationStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleUpdateSettings({ registrationStatus: st })}
                        className={`rounded-lg px-4 py-2 font-label uppercase cursor-pointer ${
                          settings?.registrationStatus === st
                            ? 'bg-electric-pink text-on-electric-pink'
                            : 'border border-outline-variant text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <p className="text-on-surface-variant">
                    In <strong>preview</strong> or <strong>closed</strong> mode, Arena suppresses
                    payment &amp; Google Form CTAs so visitors are not sent to live forms
                    prematurely.
                  </p>
                </section>

                <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 space-y-3 text-xs">
                  <h3 className="font-headline text-title-sm uppercase text-electric-cyan">
                    Data Retention &amp; Purge
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={7}
                      max={730}
                      value={retentionInput}
                      onChange={(e) => setRetentionInput(e.target.value)}
                      className="w-24 rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-on-surface"
                    />
                    <span className="text-on-surface-variant">days (7–730)</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateSettings({ retentionDays: Number(retentionInput) })
                      }
                      className="rounded-lg bg-electric-cyan px-3 py-2 font-label uppercase text-on-electric-cyan cursor-pointer"
                    >
                      Save Retention
                    </button>
                    <button
                      type="button"
                      onClick={handlePurgeExpired}
                      className="rounded-lg border border-error/50 px-3 py-2 font-label uppercase text-error cursor-pointer"
                    >
                      Purge Expired Records
                    </button>
                  </div>
                </section>

                <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 space-y-2 text-xs">
                  <h3 className="font-headline text-title-sm uppercase">Recent Audit Log (Non-PII)</h3>
                  <div className="max-h-64 overflow-y-auto divide-y divide-outline-variant">
                    {auditItems.map((a) => (
                      <div key={a.id} className="py-2 flex items-center justify-between gap-2">
                        <span className="text-on-surface">
                          <strong>{a.action}</strong> ({a.entityType}
                          {a.entityId ? `:${a.entityId}` : ''})
                        </span>
                        <span className="text-on-surface-variant shrink-0">
                          {a.createdAt.slice(0, 19).replace('T', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
