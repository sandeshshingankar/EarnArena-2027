export interface ArenaPulseCategoryCounts {
  Coding: number;
  Marketing: number;
  Sales: number;
}

export interface ArenaPulseCapacities {
  Coding: number | null;
  Marketing: number | null;
  Sales: number | null;
}

export interface ArenaPulseResponse {
  available: boolean;
  source: 'admin_saved' | 'google_sheet' | 'none';
  reason: string | null;
  registrationStatus: 'open' | 'preview' | 'closed';
  updatedAt: string | null;
  /** Verified registrations per category (a multi-category entrant is counted in each track they entered). */
  counts: ArenaPulseCategoryCounts | null;
  /** Distinct verified participants overall (never double-counted across categories). */
  uniqueParticipants: number | null;
  capacities: ArenaPulseCapacities | null;
}

export interface AdminRegistrationCountsResponse {
  hasSavedCounts: boolean;
  updatedAt: string | null;
  counts: ArenaPulseCategoryCounts | null;
  uniqueParticipants: number | null;
}

export const ARENA_PULSE_CATEGORIES: readonly ('Coding' | 'Marketing' | 'Sales')[] = [
  'Coding',
  'Marketing',
  'Sales',
];
