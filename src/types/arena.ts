export type KnowledgeStatus = 'draft' | 'published' | 'archived';

export type ArenaTopic =
  | 'overview'
  | 'contacts'
  | 'eligibility'
  | 'tracks'
  | 'registration'
  | 'fees_cashback'
  | 'timeline'
  | 'scoring_rewards'
  | 'faq';

export type RegistrationStatus = 'open' | 'preview' | 'closed';

export interface ApprovedLink {
  label: string;
  href: string;
  kind?: 'form' | 'section' | 'social' | 'contact';
}

export interface PublicContact {
  name: string;
  role: string;
  phone: string;
  isPrimary?: boolean;
  displayApproved: boolean;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  topic: ArenaTopic;
  aliases: string[];
  answer: string;
  sourceRef: string;
  effectiveDate: string;
  updatedAt: string;
  createdAt: string;
  status: KnowledgeStatus;
  conflictFlag: string | null;
  links: ApprovedLink[];
  publicContact: PublicContact | null;
  structured: Record<string, unknown> | null;
}

export type ChatAnswerStatus = 'answered' | 'partial' | 'needs_confirmation' | 'off_topic';

export interface ArenaChatTurn {
  role: 'user' | 'assistant';
  text: string;
  meta?: {
    categories?: string[];
    topic?: string;
  };
}

export interface ArenaChatResponse {
  status: ChatAnswerStatus;
  language: 'en' | 'mr' | 'roman_mr' | 'hi';
  answer: string;
  sourceIds: string[];
  sourceTitles: string[];
  unansweredSubquestions: string[];
  nextAction: { label: string; href?: string; type?: 'link' | 'ask_organizers' | 'open_register' } | null;
  approvedLinks: ApprovedLink[];
  approvedContact: { name: string; role: string; phone: string } | null;
  engine: 'gemini' | 'verified_kb' | 'verified_kb_fallback';
  aiStatus: 'ok' | 'unavailable' | 'error' | 'skipped';
  aiNotice?: string;
  shortcuts?: Array<{ label: string; question: string }>;
  needsConfirmationPrompt?: string;
  activeCategories?: string[];
  activeTopic?: string;
  under18Detected?: boolean;
  suggestedQuestionForTicket?: string;
  ticketSubmissionEnabled?: boolean;
  leadCaptureEnabled?: boolean;
}

export type TicketStatus = 'open' | 'assigned' | 'replied' | 'closed' | 'archived';
export type LeadStatus = 'new' | 'assigned' | 'replied' | 'opt_out';
export type LeadChannel = 'whatsapp' | 'email' | 'social';

export interface UnansweredTicket {
  id: string;
  question: string;
  topic: string;
  status: TicketStatus;
  assignee: string | null;
  draftReply: string | null;
  linkedLeadId: string | null;
  publicAnswerId: string | null;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface ArenaLead {
  id: string;
  channel: LeadChannel;
  contactValue: string;
  socialPlatform: string | null;
  optionalName: string | null;
  topic: string;
  consentGiven: boolean;
  consentText: string;
  consentAt: string;
  status: LeadStatus;
  assignee: string | null;
  sourceTicketId: string | null;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface ArenaSettings {
  registrationStatus: RegistrationStatus;
  retentionDays: number;
  privacyNoticeVersion: string;
  updatedAt: string;
}

export interface ArenaPublicMeta {
  dbReady: boolean;
  aiConfigured: boolean;
  aiMode?: 'gemini_free_tier' | 'faq_only';
  leadCaptureEnabled: boolean;
  leadStorage?: 'firestore' | 'unavailable';
  registrationStatus: RegistrationStatus;
  retentionDays: number;
  privacyNoticeVersion: string;
  primaryContact: { name: string; role: string; phone: string } | null;
  quickQuestions: string[];
}

export interface AuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
}
