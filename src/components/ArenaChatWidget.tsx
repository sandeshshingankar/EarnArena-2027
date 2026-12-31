import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Phone,
  RefreshCw,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import type {
  ArenaChatResponse,
  ArenaChatTurn,
  ArenaPublicMeta,
  LeadChannel,
} from '../types/arena';
import type { ArenaCategoryId } from '../data/earnArenaData';
import { EarnArenaIconBadge } from './BrandLogo';

interface ArenaChatWidgetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenRegister: (preset?: ArenaCategoryId) => void;
  onOpenPrivacy: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  response?: ArenaChatResponse;
  isError?: boolean;
  retryQuestion?: string;
}

interface PendingTicketDraft {
  question: string;
  topic: string;
  under18Detected: boolean;
}

const OPENING_MESSAGE =
  'Hey, I’m Arena. Ask me anything about EarnArena: registration, fees, tracks, dates, rewards or organizer contacts.';

const DEFAULT_QUICK_QUESTIONS = [
  'Event baddal sang',
  'Coding + Sales fee and cashback?',
  '3 categories cashback?',
  'Rewards kay ahet?',
];

const FALLBACK_CONTACT = {
  name: 'Sandesh',
  role: 'Event Organizer',
  phone: '+91 86689 16936',
};

function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (/^#[a-zA-Z0-9_-]+$/.test(trimmed)) return true;
  if (/^https:\/\//i.test(trimmed)) return true;
  return false;
}

export function ArenaChatWidget({
  isOpen,
  onOpenChange,
  onOpenRegister,
  onOpenPrivacy,
}: ArenaChatWidgetProps) {
  const setIsOpen = onOpenChange;
  const [meta, setMeta] = useState<ArenaPublicMeta | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'opening',
      role: 'assistant',
      text: OPENING_MESSAGE,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [skippedQuestions, setSkippedQuestions] = useState<Set<string>>(() => new Set());
  const [ticketDraft, setTicketDraft] = useState<PendingTicketDraft | null>(null);
  const [ticketSubmittedIds, setTicketSubmittedIds] = useState<Record<string, string>>({});
  const [under18Checked, setUnder18Checked] = useState(false);
  const [shareContact, setShareContact] = useState(false);
  const [channel, setChannel] = useState<LeadChannel>('whatsapp');
  const [contactValue, setContactValue] = useState('');
  const [socialPlatform, setSocialPlatform] = useState('Instagram');
  const [optionalName, setOptionalName] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [ticketSending, setTicketSending] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [ticketSuccess, setTicketSuccess] = useState<{
    ticketId: string;
    leadSaved: boolean;
    message: string;
  } | null>(null);

  // Mobile keyboard-safe viewport sizing
  const [viewportStyle, setViewportStyle] = useState<{ height?: string; bottom?: string }>({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);

  const primaryContact = meta?.primaryContact ?? FALLBACK_CONTACT;
  const quickQuestions = useMemo(
    () => (meta?.quickQuestions?.length ? meta.quickQuestions : DEFAULT_QUICK_QUESTIONS),
    [meta],
  );

  const closeChat = useCallback(() => {
    setIsOpen(false);
    window.setTimeout(() => {
      if (window.innerWidth >= 1024) {
        triggerButtonRef.current?.focus();
      } else {
        document.querySelector<HTMLButtonElement>('[data-testid="mobile-ask-arena-trigger"]')?.focus();
      }
    }, 0);
  }, [setIsOpen]);

  const loadMeta = useCallback(async () => {
    try {
      const res = await fetch('/api/arena/public-meta');
      if (!res.ok) return;
      const data = (await res.json()) as ArenaPublicMeta;
      setMeta(data);
    } catch {
      // Non-fatal: widget displays fallback notice if backend is unreachable on send
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadMeta();
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          closeChat();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('keydown', onKeyDown);
      };
    }
  }, [isOpen, loadMeta, closeChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, ticketDraft, ticketSuccess]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const syncViewport = () => {
      if (window.innerWidth >= 640) {
        setViewportStyle({});
        return;
      }
      const keyboardOffset = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
      setViewportStyle({
        height: `${Math.max(280, vv.height)}px`,
        bottom: `${keyboardOffset}px`,
      });
    };
    syncViewport();
    vv.addEventListener('resize', syncViewport);
    vv.addEventListener('scroll', syncViewport);
    return () => {
      vv.removeEventListener('resize', syncViewport);
      vv.removeEventListener('scroll', syncViewport);
    };
  }, [isOpen]);

  const sendQuestion = async (rawQuestion: string, replaceErrorId?: string) => {
    const question = rawQuestion.trim();
    if (!question || loading) return;

    const historyTurns: ArenaChatTurn[] = messages
      .filter((m) => m.id !== 'opening' && !m.isError)
      .slice(-6)
      .map((m) => ({
        role: m.role,
        text: m.text,
        meta: m.response
          ? {
              categories: m.response.activeCategories,
              topic: m.response.activeTopic,
            }
          : undefined,
      }));

    if (!replaceErrorId) {
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: question },
      ]);
      setInput('');
    } else {
      setMessages((prev) => prev.filter((m) => m.id !== replaceErrorId));
    }

    setLoading(true);
    try {
      const res = await fetch('/api/arena/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history: historyTurns }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text:
              data?.error ||
              `Arena could not verify your answer right now. Please retry or contact ${primaryContact.name} (${primaryContact.phone}).`,
            isError: true,
            retryQuestion: question,
          },
        ]);
        return;
      }

      const reply = data as ArenaChatResponse;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply.answer,
          response: reply,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `Unable to reach the Arena server right now. Check your connection and retry, or reach ${primaryContact.name} (${primaryContact.phone}).`,
          isError: true,
          retryQuestion: question,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSkipQuestion = (questionText: string) => {
    const key = questionText.trim().toLowerCase();
    setSkippedQuestions((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    if (ticketDraft?.question.trim().toLowerCase() === key) {
      setTicketDraft(null);
      setTicketError(null);
    }
  };

  const openTicketForm = (question: string, topic: string, under18Detected: boolean) => {
    setTicketSuccess(null);
    setTicketError(null);
    setConsentChecked(false);
    setShareContact(false);
    setUnder18Checked(under18Detected);
    setTicketDraft({ question, topic: topic || 'general', under18Detected });
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketDraft || ticketSending) return;
    setTicketError(null);

    const effectiveUnder18 = under18Checked || ticketDraft.under18Detected;

    let leadPayload: {
      channel: LeadChannel;
      contactValue: string;
      socialPlatform?: string;
      optionalName?: string;
      consentGiven: boolean;
    } | null = null;

    if (!effectiveUnder18 && shareContact) {
      const trimmedVal = contactValue.trim();
      if (!trimmedVal) {
        setTicketError('Enter your chosen contact detail, or untick the contact option.');
        return;
      }
      if (!consentChecked) {
        setTicketError('Please tick the permission checkbox before sending your contact detail.');
        return;
      }
      if (channel === 'whatsapp') {
        const digits = trimmedVal.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 15) {
          setTicketError('Enter a valid WhatsApp/phone number (10–15 digits).');
          return;
        }
      } else if (channel === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedVal)) {
          setTicketError('Enter a valid email address.');
          return;
        }
      } else if (channel === 'social' && !socialPlatform.trim()) {
        setTicketError('Choose a social platform for your handle.');
        return;
      }

      leadPayload = {
        channel,
        contactValue: trimmedVal,
        socialPlatform: channel === 'social' ? socialPlatform.trim() : undefined,
        optionalName: optionalName.trim() || undefined,
        consentGiven: true,
      };
    }

    setTicketSending(true);
    try {
      const res = await fetch('/api/arena/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: ticketDraft.question,
          topic: ticketDraft.topic,
          under18: effectiveUnder18,
          lead: leadPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setTicketError(
          data?.error ||
            `Could not save your question right now. Your draft is still here — please retry or contact ${primaryContact.name} (${primaryContact.phone}).`,
        );
        return;
      }

      const key = ticketDraft.question.trim().toLowerCase();
      setTicketSubmittedIds((prev) => ({ ...prev, [key]: String(data.ticketId) }));
      setTicketSuccess({
        ticketId: String(data.ticketId),
        leadSaved: Boolean(data.leadSaved),
        message: String(data.message ?? 'Your question has been sent to organizers.'),
      });
      setTicketDraft(null);
      setContactValue('');
      setOptionalName('');
      setConsentChecked(false);
      setShareContact(false);
    } catch {
      setTicketError(
        `Network error saving your question. Your draft is safe — please retry or contact ${primaryContact.name} (${primaryContact.phone}).`,
      );
    } finally {
      setTicketSending(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <div className="hidden lg:flex fixed bottom-6 right-6 z-40 items-center justify-end gap-2.5 max-w-[calc(100vw-2rem)]">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            data-testid="ask-arena-callout"
            className="relative min-w-0 rounded-xl border border-electric-pink/60 bg-surface-container-lowest/95 px-3.5 py-2.5 text-left font-body text-[13px] font-medium leading-snug text-on-surface shadow-[0_6px_24px_rgba(0,229,255,0.22)] hover:border-electric-cyan hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span>Need help or have a question? Ask me!</span>
          </button>
          <button
            ref={triggerButtonRef}
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Ask Arena Event Chatbot"
            aria-expanded={isOpen}
            data-testid="ask-arena-trigger"
            className="inline-flex items-center gap-2 rounded-full border border-electric-cyan/60 bg-surface-container-lowest px-4 py-3 font-label text-label-md uppercase text-on-surface shadow-[0_8px_30px_rgba(255,33,140,0.35)] hover:border-electric-pink hover:bg-surface-container cursor-pointer transition-colors shrink-0 whitespace-nowrap"
          >
            <EarnArenaIconBadge
              className="h-7 w-7"
              roundedClass="rounded-full"
              paddingClass="p-0.5"
              decorative
            />
            <span>Ask Arena</span>
          </button>
        </div>
      )}

      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Arena Event Assistant"
          data-testid="arena-chat-drawer"
          style={viewportStyle}
          className="fixed inset-x-0 bottom-0 sm:inset-auto sm:bottom-6 sm:right-6 z-[60] flex flex-col w-full sm:w-[410px] h-[100dvh] sm:h-[620px] sm:max-h-[calc(100vh-48px)] sm:rounded-2xl border border-outline-variant bg-deep-black text-on-surface shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-container-lowest px-4 py-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <EarnArenaIconBadge
                className="h-9 w-9"
                roundedClass="rounded-xl"
                paddingClass="p-1"
                alt="EarnArena"
              />
              <div className="min-w-0">
                <h2 className="font-headline text-title-md uppercase leading-tight truncate">
                  Arena
                </h2>
                <p className="font-body text-xs text-on-surface-variant truncate">
                  EarnArena 2027 • Approved info only
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeChat}
              aria-label="Close Arena chat"
              data-testid="arena-close-btn"
              className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-deep-black">
            {messages.map((msg) => {
              const resp = msg.response;
              const ticketQuestion = resp?.suggestedQuestionForTicket?.trim() || '';
              const qKey = ticketQuestion.toLowerCase();
              const alreadySkipped = qKey ? skippedQuestions.has(qKey) : false;
              const submittedTicketId = qKey ? ticketSubmittedIds[qKey] : undefined;
              const canCollectLeads =
                Boolean(meta?.leadCaptureEnabled) && resp?.leadCaptureEnabled !== false;
              const showAskOrganizersPrompt =
                Boolean(resp) &&
                canCollectLeads &&
                resp!.ticketSubmissionEnabled !== false &&
                (resp!.status === 'needs_confirmation' ||
                  (resp!.status === 'partial' && resp!.unansweredSubquestions.length > 0)) &&
                Boolean(ticketQuestion) &&
                !alreadySkipped &&
                !submittedTicketId;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 font-body text-body-sm whitespace-pre-wrap leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-electric-purple text-on-electric-purple rounded-br-sm'
                        : msg.isError
                          ? 'border border-error/60 bg-error/10 text-on-surface rounded-bl-sm'
                          : 'border border-outline-variant bg-surface-container-lowest text-on-surface rounded-bl-sm'
                    }`}
                  >
                    {msg.text}

                    {resp?.shortcuts && resp.shortcuts.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5" data-testid="arena-shortcuts">
                        {resp.shortcuts.map((sc) => (
                          <button
                            key={sc.label}
                            type="button"
                            onClick={() => sendQuestion(sc.question)}
                            disabled={loading}
                            className="rounded-full border border-electric-cyan/50 bg-surface-container px-3 py-1 font-label text-xs uppercase text-electric-cyan hover:bg-surface-container-high cursor-pointer disabled:opacity-50"
                          >
                            {sc.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {resp?.under18Detected && (
                      <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-electric-cyan/50 bg-electric-cyan/10 px-2.5 py-2 text-xs text-on-surface">
                        <ShieldAlert className="h-4 w-4 text-electric-cyan shrink-0 mt-0.5" />
                        <span>
                          Under-18 policy: Arena does not collect contact details. Please reach{' '}
                          <strong>{primaryContact.name}</strong> directly at{' '}
                          <a
                            href={`tel:${primaryContact.phone.replace(/\s+/g, '')}`}
                            className="underline text-electric-cyan"
                          >
                            {primaryContact.phone}
                          </a>
                          .
                        </span>
                      </div>
                    )}

                    {resp?.approvedLinks && resp.approvedLinks.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {resp.approvedLinks
                          .filter((l) => isSafeHref(l.href))
                          .map((link) => {
                            const isExternal = link.href.startsWith('https://');
                            return (
                              <a
                                key={`${link.href}-${link.label}`}
                                href={link.href}
                                target={isExternal ? '_blank' : undefined}
                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                className="inline-flex items-center gap-1 rounded-lg border border-electric-cyan/40 bg-surface-container px-2.5 py-1 font-label text-xs uppercase text-electric-cyan hover:bg-surface-container-high"
                              >
                                <span>{link.label}</span>
                                {isExternal && <ExternalLink className="h-3 w-3" />}
                              </a>
                            );
                          })}
                      </div>
                    )}

                    {resp?.nextAction?.type === 'open_register' && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          const firstCat = resp.activeCategories?.[0] as ArenaCategoryId | undefined;
                          onOpenRegister(firstCat);
                        }}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-electric-pink px-3.5 py-2 font-label text-xs uppercase text-on-electric-pink cursor-pointer hover:opacity-95"
                      >
                        {resp.nextAction.label}
                      </button>
                    )}

                    {resp?.approvedContact && (
                      <div className="mt-2.5 rounded-xl border border-electric-lime/40 bg-surface-container-low p-2.5 text-xs">
                        <p className="font-label uppercase text-electric-lime">
                          Approved Organizer Contact
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="text-on-surface">
                            {resp.approvedContact.name} ({resp.approvedContact.role})
                          </span>
                          <a
                            href={`tel:${resp.approvedContact.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1 font-semibold text-electric-cyan hover:underline"
                          >
                            <Phone className="h-3 w-3" />
                            {resp.approvedContact.phone}
                          </a>
                        </div>
                      </div>
                    )}

                    {resp?.sourceTitles && resp.sourceTitles.length > 0 && (
                      <p className="mt-2 text-[11px] text-on-surface-variant/80">
                        Sources: {resp.sourceTitles.join(' • ')}
                      </p>
                    )}

                    {msg.isError && msg.retryQuestion && (
                      <button
                        type="button"
                        onClick={() => sendQuestion(msg.retryQuestion!, msg.id)}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1 font-label text-xs uppercase text-on-surface hover:border-electric-cyan cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Retry
                      </button>
                    )}
                  </div>

                  {/* Unanswered / Partial confirmation flow */}
                  {showAskOrganizersPrompt && (
                    <div
                      data-testid="ask-organizers-prompt"
                      className="mt-2 max-w-[92%] rounded-xl border border-electric-pink/50 bg-surface-container-low p-3 text-xs space-y-2"
                    >
                      <p className="font-semibold text-on-surface">
                        Want the organizers to contact you?
                      </p>
                      <p className="rounded-lg border border-outline-variant bg-deep-black px-2.5 py-1.5 text-on-surface-variant italic">
                        “{ticketQuestion}”
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openTicketForm(
                              ticketQuestion,
                              resp!.activeTopic || 'general',
                              Boolean(resp!.under18Detected),
                            )
                          }
                          className="rounded-lg bg-electric-pink px-3 py-1.5 font-label text-xs uppercase text-on-electric-pink cursor-pointer"
                        >
                          Ask organizers
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSkipQuestion(ticketQuestion)}
                          className="rounded-lg border border-outline-variant px-3 py-1.5 font-label text-xs uppercase text-on-surface-variant hover:text-on-surface cursor-pointer"
                        >
                          Skip
                        </button>
                      </div>
                    </div>
                  )}

                  {submittedTicketId && (
                    <p className="mt-1.5 text-[11px] text-electric-lime">
                      Sent to organizers (Ticket {submittedTicketId}).
                    </p>
                  )}
                </div>
              );
            })}

            {/* Ticket Submission Form */}
            {ticketDraft && (
              <form
                onSubmit={handleSubmitTicket}
                data-testid="ticket-submit-form"
                className="rounded-xl border border-electric-cyan/50 bg-surface-container-lowest p-3.5 space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-label text-xs uppercase text-electric-cyan">
                    Send Question to Organizers
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTicketDraft(null);
                      setTicketError(null);
                    }}
                    className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                    aria-label="Cancel organizer question"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <span className="block text-[11px] text-on-surface-variant mb-1">
                    Exact question to be sent:
                  </span>
                  <div className="rounded-lg border border-outline-variant bg-deep-black px-2.5 py-2 text-on-surface">
                    {ticketDraft.question}
                  </div>
                </div>

                <label className="flex items-start gap-2 text-on-surface-variant cursor-pointer">
                  <input
                    type="checkbox"
                    checked={under18Checked || ticketDraft.under18Detected}
                    disabled={ticketDraft.under18Detected}
                    onChange={(e) => {
                      setUnder18Checked(e.target.checked);
                      if (e.target.checked) setShareContact(false);
                    }}
                    className="mt-0.5 accent-electric-cyan"
                  />
                  <span>I am under 18 years old</span>
                </label>

                {under18Checked || ticketDraft.under18Detected ? (
                  <div className="rounded-lg border border-electric-cyan/40 bg-electric-cyan/10 p-2.5 text-on-surface">
                    Contact details are not collected from visitors under 18. You can still submit
                    the question anonymously, or contact{' '}
                    <strong>{primaryContact.name}</strong> directly at{' '}
                    <a
                      href={`tel:${primaryContact.phone.replace(/\s+/g, '')}`}
                      className="underline text-electric-cyan"
                    >
                      {primaryContact.phone}
                    </a>
                    .
                  </div>
                ) : (
                  <div className="space-y-2.5 border-t border-outline-variant pt-2.5">
                    <label className="flex items-start gap-2 cursor-pointer text-on-surface">
                      <input
                        type="checkbox"
                        checked={shareContact}
                        onChange={(e) => setShareContact(e.target.checked)}
                        className="mt-0.5 accent-electric-pink"
                      />
                      <span>
                        Optional: Share one contact method for a personal reply.{' '}
                        <span className="text-on-surface-variant">
                          (Without it, we cannot send a personal reply.)
                        </span>
                      </span>
                    </label>

                    {shareContact && (
                      <div className="space-y-2.5 pl-1">
                        <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Choose one contact channel">
                          {(['whatsapp', 'email', 'social'] as LeadChannel[]).map((ch) => (
                            <button
                              key={ch}
                              type="button"
                              role="radio"
                              aria-checked={channel === ch}
                              onClick={() => {
                                setChannel(ch);
                                setContactValue('');
                              }}
                              className={`rounded-lg border px-2 py-1.5 font-label text-[11px] uppercase cursor-pointer ${
                                channel === ch
                                  ? 'border-electric-pink bg-electric-pink/20 text-on-surface'
                                  : 'border-outline-variant text-on-surface-variant hover:text-on-surface'
                              }`}
                            >
                              {ch === 'whatsapp' ? 'WhatsApp' : ch === 'email' ? 'Email' : 'Social'}
                            </button>
                          ))}
                        </div>

                        {channel === 'social' && (
                          <select
                            value={socialPlatform}
                            onChange={(e) => setSocialPlatform(e.target.value)}
                            aria-label="Social platform"
                            className="w-full rounded-lg border border-outline-variant bg-deep-black px-2.5 py-2 text-on-surface focus:border-electric-cyan focus:outline-none"
                          >
                            <option value="Instagram">Instagram</option>
                            <option value="LinkedIn">LinkedIn</option>
                            <option value="X / Twitter">X / Twitter</option>
                            <option value="Telegram">Telegram</option>
                          </select>
                        )}

                        <input
                          type={channel === 'email' ? 'email' : 'text'}
                          value={contactValue}
                          onChange={(e) => setContactValue(e.target.value)}
                          placeholder={
                            channel === 'whatsapp'
                              ? 'WhatsApp / phone (+91 ...)'
                              : channel === 'email'
                                ? 'you@example.com'
                                : '@yourhandle'
                          }
                          className="w-full rounded-lg border border-outline-variant bg-deep-black px-2.5 py-2 text-on-surface placeholder:text-on-surface-variant/60 focus:border-electric-cyan focus:outline-none"
                        />

                        <input
                          type="text"
                          value={optionalName}
                          onChange={(e) => setOptionalName(e.target.value)}
                          placeholder="Your name (optional)"
                          className="w-full rounded-lg border border-outline-variant bg-deep-black px-2.5 py-2 text-on-surface placeholder:text-on-surface-variant/60 focus:border-electric-cyan focus:outline-none"
                        />

                        <p className="text-[11px] text-on-surface-variant leading-snug">
                          Purpose: Organizers will use this single contact detail only to reply to
                          this question — never for spam. See our{' '}
                          <button
                            type="button"
                            onClick={onOpenPrivacy}
                            className="underline text-electric-cyan cursor-pointer"
                          >
                            Privacy Notice
                          </button>
                          .
                        </p>

                        <label className="flex items-start gap-2 cursor-pointer text-on-surface">
                          <input
                            type="checkbox"
                            checked={consentChecked}
                            onChange={(e) => setConsentChecked(e.target.checked)}
                            data-testid="lead-consent-checkbox"
                            className="mt-0.5 accent-electric-lime"
                          />
                          <span>
                            I agree to let EarnArena organizers contact me once on this channel to
                            answer my question.
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {ticketError && (
                  <p className="rounded-lg border border-error/50 bg-error/10 p-2 text-error">
                    {ticketError}
                  </p>
                )}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={ticketSending}
                    className="flex-1 rounded-lg bg-electric-lime px-3 py-2 font-label text-xs uppercase text-on-electric-lime disabled:opacity-50 cursor-pointer"
                  >
                    {ticketSending ? 'Sending…' : ticketError ? 'Retry Send' : 'Confirm & Send'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSkipQuestion(ticketDraft.question)}
                    className="rounded-lg border border-outline-variant px-3 py-2 font-label text-xs uppercase text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    Skip
                  </button>
                </div>
              </form>
            )}

            {ticketSuccess && (
              <div
                data-testid="ticket-success-banner"
                className="rounded-xl border border-electric-lime/50 bg-electric-lime/10 p-3 text-xs text-on-surface space-y-1"
              >
                <p className="font-semibold text-electric-lime">
                  Saved ({ticketSuccess.ticketId})
                </p>
                <p>{ticketSuccess.message}</p>
              </div>
            )}

            {loading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-xs text-on-surface-variant">
                  <EarnArenaIconBadge
                    className="h-5 w-5 animate-pulse"
                    roundedClass="rounded-md"
                    paddingClass="p-0.5"
                    decorative
                  />
                  <span>Checking approved EarnArena info…</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick questions */}
          {messages.length <= 2 && !ticketDraft && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-outline-variant bg-surface-container-lowest px-3 py-2 shrink-0">
              {quickQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="shrink-0 rounded-full border border-outline-variant bg-surface-container px-2.5 py-1 text-[11px] text-on-surface-variant hover:border-electric-cyan hover:text-on-surface cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-outline-variant bg-surface-container-lowest px-3 py-2.5 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English, मराठी, Roman Marathi or Hindi…"
              aria-label="Ask Arena a question"
              maxLength={1000}
              disabled={loading}
              className="flex-1 min-w-0 rounded-xl border border-outline-variant bg-deep-black px-3 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-electric-cyan focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-pink text-on-electric-pink disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
