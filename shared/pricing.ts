export const PRICING_POLICY_VERSION = '2026-12-v2-49-per-cat';

export const FEE_PER_CATEGORY = 99;
export const CASHBACK_PER_CATEGORY = 49;
export const EFFECTIVE_COST_PER_CATEGORY = FEE_PER_CATEGORY - CASHBACK_PER_CATEGORY; // 50
export const MAX_CATEGORIES = 3;
export const MAX_CASHBACK = CASHBACK_PER_CATEGORY * MAX_CATEGORIES; // 147

export const CASHBACK_HEADLINE = `Up to ₹${MAX_CASHBACK} cashback (₹${CASHBACK_PER_CATEGORY} per category)`;

export const CASHBACK_RULE_SUMMARY =
  `Cashback is ₹${CASHBACK_PER_CATEGORY} per selected main category. It applies only after you bring your first genuine paying client through CyphrWeb and the organizer verifies it. It is not an upfront discount, not automatic, and not triggered by completing a first project. No verified paying client means no cashback.`;

export interface PricingTier {
  categoryCount: 1 | 2 | 3;
  upfront: number;
  cashback: number;
  effectiveCost: number;
}

export const PRICING_TIERS: Record<1 | 2 | 3, PricingTier> = {
  1: {
    categoryCount: 1,
    upfront: FEE_PER_CATEGORY,
    cashback: CASHBACK_PER_CATEGORY,
    effectiveCost: EFFECTIVE_COST_PER_CATEGORY,
  },
  2: {
    categoryCount: 2,
    upfront: FEE_PER_CATEGORY * 2,
    cashback: CASHBACK_PER_CATEGORY * 2,
    effectiveCost: EFFECTIVE_COST_PER_CATEGORY * 2,
  },
  3: {
    categoryCount: 3,
    upfront: FEE_PER_CATEGORY * 3,
    cashback: CASHBACK_PER_CATEGORY * 3,
    effectiveCost: EFFECTIVE_COST_PER_CATEGORY * 3,
  },
};

export function getPricingForCount(count: number): {
  categoryCount: number;
  upfront: number;
  cashback: number;
  effectiveCost: number;
} {
  const safeCount = Math.max(0, Math.min(MAX_CATEGORIES, Math.floor(count)));
  return {
    categoryCount: safeCount,
    upfront: safeCount * FEE_PER_CATEGORY,
    cashback: safeCount * CASHBACK_PER_CATEGORY,
    effectiveCost: safeCount * EFFECTIVE_COST_PER_CATEGORY,
  };
}

export const ALLOWED_PRICING_AMOUNTS: readonly string[] = [
  String(PRICING_TIERS[1].cashback),
  String(PRICING_TIERS[1].effectiveCost),
  String(PRICING_TIERS[2].cashback),
  String(PRICING_TIERS[1].upfront),
  String(PRICING_TIERS[2].effectiveCost),
  String(PRICING_TIERS[3].cashback),
  String(PRICING_TIERS[3].effectiveCost),
  String(PRICING_TIERS[2].upfront),
  String(PRICING_TIERS[3].upfront),
];
