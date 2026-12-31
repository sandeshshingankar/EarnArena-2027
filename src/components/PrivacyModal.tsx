import React, { useState } from 'react';
import { ShieldCheck, Trash2, X } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  retentionDays?: number;
  primaryContact?: { name: string; role: string; phone: string } | null;
}

export function PrivacyModal({
  isOpen,
  onClose,
  retentionDays = 90,
  primaryContact,
}: PrivacyModalProps) {
  const [contactValue, setContactValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleOptOut = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResultMessage(null);
    const trimmed = contactValue.trim();
    if (trimmed.length < 3) {
      setError('Enter the exact WhatsApp number, email, or social handle to delete.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/arena/privacy/opt-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactValue: trimmed }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not submit deletion request right now.');
        return;
      }
      setResultMessage(
        data.message ??
          'If a matching contact record existed in the Arena Inbox, it has been deleted and opted out from follow-up.',
      );
      setContactValue('');
    } catch {
      setError('Network error while contacting the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arena-privacy-title"
    >
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 text-on-surface shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Privacy Notice"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-electric-cyan shrink-0" />
          <h2 id="arena-privacy-title" className="font-headline text-headline-sm uppercase">
            Arena Privacy Notice
          </h2>
        </div>

        <div className="space-y-4 font-body text-body-sm text-on-surface-variant">
          <p>
            Arena is the official event assistant for EarnArena 2027 (CyphrWeb × OUTS11). We keep
            data collection strictly minimal:
          </p>

          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-on-surface">No automatic chat storage:</strong> Your normal
              conversations with Arena are kept only in your browser tab memory and are not stored
              as transcripts on the server.
            </li>
            <li>
              <strong className="text-on-surface">Explicit questions only:</strong> A question is
              saved to the organizer Inbox only when you click <em>Ask organizers</em> and confirm.
            </li>
            <li>
              <strong className="text-on-surface">Optional single-channel contact:</strong> You
              can send a question without sharing contact details. If you opt in for a personal
              reply, only the one channel you choose (WhatsApp/phone, email, or social handle) is
              saved for replying to that question. No marketing messages.
            </li>
            <li>
              <strong className="text-on-surface">Under-18 protection:</strong> We do not collect
              personal contact details from participants under 18 in Arena. Under-18 visitors are
              directed to the approved organizer contact instead.
            </li>
            <li>
              <strong className="text-on-surface">Retention:</strong> Saved organizer tickets and
              opted-in contact records are scheduled to expire after{' '}
              <span className="text-on-surface font-semibold">{retentionDays} days</span> unless
              deleted sooner.
            </li>
            <li>
              <strong className="text-on-surface">AI processing:</strong> Common phone numbers and
              email patterns are masked before any question text is sent to the AI formatting
              service.
            </li>
          </ul>

          {primaryContact && (
            <div className="rounded-xl border border-outline-variant bg-surface-container-low p-3">
              <p className="font-label text-label-md uppercase text-electric-lime">
                Official Organizer Contact
              </p>
              <p className="mt-1 text-on-surface">
                {primaryContact.name} ({primaryContact.role}) —{' '}
                <a
                  href={`tel:${primaryContact.phone.replace(/\s+/g, '')}`}
                  className="underline text-electric-cyan hover:text-white"
                >
                  {primaryContact.phone}
                </a>
              </p>
            </div>
          )}

          <div className="border-t border-outline-variant pt-4">
            <h3 className="flex items-center gap-2 font-headline text-title-sm uppercase text-on-surface">
              <Trash2 className="h-4 w-4 text-electric-pink" />
              Delete or Opt Out My Contact
            </h3>
            <p className="mt-1">
              Enter the exact WhatsApp number, email, or social handle you submitted to remove it
              from the Arena Inbox.
            </p>
            <form onSubmit={handleOptOut} className="mt-3 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                placeholder="e.g., +91 98XXXXXXXX or name@email.com"
                className="flex-1 rounded-lg border border-outline-variant bg-deep-black px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-electric-cyan focus:outline-none"
                disabled={submitting}
              />
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-electric-pink px-4 py-2 font-label text-label-md uppercase text-on-electric-pink disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {submitting ? 'Deleting…' : 'Delete Record'}
              </button>
            </form>
            {error && <p className="mt-2 text-error text-body-sm">{error}</p>}
            {resultMessage && <p className="mt-2 text-electric-lime text-body-sm">{resultMessage}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
