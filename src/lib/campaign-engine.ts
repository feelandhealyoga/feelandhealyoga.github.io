// ═══════════════════════════════════════════════════════════════════════════════
// FEEL & HEAL YOGA — CENTRALISED PROMOTIONAL PRICING ENGINE & CAMPAIGN REGISTRY
// Covers November 2026 – December 2027 (12 Scheduled Campaigns)
// Timezone: Asia/Kolkata (End dates inclusive)
// ═══════════════════════════════════════════════════════════════════════════════

import { MEMBERSHIP_PLANS, type MembershipPlan, OFFICIAL_REGISTRATION_URL, WHATSAPP_NUMBER } from './membership-data';

export interface Campaign {
  id: string;
  name: string;
  headline: string;
  theme: string;
  description: string;
  message: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD (Inclusive in Asia/Kolkata)
  discountPercent: number; // default 15
  isActive: boolean;
  eligiblePlans: string[]; // plan IDs
  eligibleDurations?: ('monthly' | 'quarterly')[]; // optional restriction (e.g. quarterly only)
  excludedServices: string[];
  terms: string[];
  visual: {
    gradient: string;
    accentColor: string;
    badge: string;
    icon: string;
    seasonName: string;
  };
  registrationLink: string;
  isAdvanceRegistration?: boolean; // Special logic for May 2027
  commencementDate?: string;       // e.g. "June 1, 2027"
  notes?: string;
}

export interface PlanPromoCalculation {
  planId: string;
  planName: string;
  programId: string;
  mode: 'offline' | 'online';
  frequency: '5_days' | '3_days';
  frequencyLabel: string;
  monthly: {
    originalPrice: number;
    promotionalPrice: number;
    savings: number;
    formattedOriginal: string;
    formattedPromo: string;
    formattedSavings: string;
  };
  quarterly: {
    originalPrice: number;
    promotionalPrice: number;
    savings: number;
    formattedOriginal: string;
    formattedPromo: string;
    formattedSavings: string;
  };
  dropInPrice: number; // Stays original (Excluded)
  isEligible: boolean;
  isPopular?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// 12 SCHEDULED PROMOTIONAL CAMPAIGNS (NOV 2026 – DEC 2027)
// ─────────────────────────────────────────────────────────────────────────────

export const ALL_SCHEDULED_CAMPAIGNS: Campaign[] = [
  // 1. November – December 2026: Disabled (anniversary promotion removed)
  {
    id: 'campaign_year_end_2026',
    name: 'Year-End Wellness 2026',
    headline: 'Year-End Wellness Offer',
    theme: 'Year-End Wellness',
    description: 'Year-end wellness membership campaign.',
    message: 'Enjoy our year-end wellness membership offer.',
    startDate: '2026-11-15',
    endDate: '2026-12-31',
    discountPercent: 15,
    isActive: false,
    eligiblePlans: [
      'offline_general_5d',
      'offline_weightloss_5d',
    ],
    eligibleDurations: ['quarterly'],
    excludedServices: [
      'Online yoga memberships',
      '3-days-a-week memberships',
      'Monthly memberships',
      'Single drop-in sessions, personal 1-on-1 sessions, and workshops',
    ],
    terms: [
      'Applicable only to offline yoga participants.',
      'Applicable only to the 5-days-a-week programme.',
      'Applicable only to quarterly (3-month) memberships.',
      'Only one offer can be applied per membership.',
      'Cannot be combined with other discounts or promotional offers.',
      'Offer expires on 31 December 2026.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(145, 48%, 20%), hsl(160, 42%, 28%))',
      accentColor: '#c9a66b',
      badge: 'Year-End Wellness',
      icon: '✨',
      seasonName: 'Year-End Wellness',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
    notes: 'Disabled: anniversary promotion removed per request.',
  },

  // 2. January 2027: New Year, New You
  {
    id: 'campaign_new_year_2027',
    name: 'New Year, New You 2027',
    headline: 'Kickstart 2027 with 15% OFF Group Yoga Memberships',
    theme: 'New Year Resolution & Mind-Body Transformation',
    description: 'Start 2027 with strength, calmness, and lifelong yogic discipline.',
    message: 'Commit to your health, vitality, and peace of mind this New Year. Kickstart your transformation with an exclusive 15% promotional discount.',
    startDate: '2027-01-01',
    endDate: '2027-01-31',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: [
      'Single Drop-in sessions',
      'Personal sessions',
      'Workshops',
    ],
    terms: [
      'Valid for new and renewing group members throughout January 2027.',
      'Applies to Monthly and Quarterly group memberships.',
      'Drop-in sessions and personal classes excluded.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(200, 50%, 22%), hsl(175, 45%, 28%))',
      accentColor: '#38bdf8',
      badge: '🌅 New Year 2027 Special',
      icon: '🌱',
      seasonName: 'New Year Resolution',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 3. February 2027: Valentine's Self-Love & Wellness
  {
    id: 'campaign_valentines_2027',
    name: "Valentine's Self-Love & Wellness",
    headline: 'Fall in Love with Wellness — 15% OFF This February',
    theme: 'Self-Love, Compassion & Heart-Opening Flow',
    description: 'Honor your body, soothe your nervous system, and prioritize holistic self-care.',
    message: 'Prioritise self-care and heart-opening yoga flows. Cultivate strength, calm, and inner love with special 15% celebratory pricing.',
    startDate: '2027-02-01',
    endDate: '2027-02-28',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: [
      'Single Drop-in sessions',
      'Personal sessions',
      'Workshops',
    ],
    terms: [
      'Available for all group yoga plans.',
      'Valid until 28 February 2027 inclusive.',
      'Excludes private 1-on-1 sessions and drop-ins.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(340, 45%, 24%), hsl(355, 40%, 32%))',
      accentColor: '#fb7185',
      badge: '💖 Self-Love Month',
      icon: '🌸',
      seasonName: 'Heart-Opening Season',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 4. March 2027: Spring Renewal & Holi Wellness
  {
    id: 'campaign_spring_renewal_2027',
    name: 'Spring Renewal & Holi Wellness',
    headline: 'Spring Renewal Offer — Rejuvenate with 15% OFF',
    theme: 'Spring Rejuvenation, Flexibility & Detox Flow',
    description: 'Shed winter stagnation and welcome the vibrancy of spring with renewing yoga practices.',
    message: 'Awaken your vitality and shed winter stiffness with energized Vinyasa and restorative Hatha flows. Save 15% across all group memberships.',
    startDate: '2027-03-01',
    endDate: '2027-03-31',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: ['Single Drop-in sessions', 'Personal sessions', 'Workshops'],
    terms: [
      'Valid from 01 March to 31 March 2027.',
      'Only one promotional offer applicable per registration.',
      'Drop-ins and private sessions excluded.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(85, 40%, 22%), hsl(120, 35%, 28%))',
      accentColor: '#a3e635',
      badge: '🌿 Spring Renewal',
      icon: '🌼',
      seasonName: 'Spring Wellness',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 5. April 2027: Summer Vitality & Mind-Body Detox
  {
    id: 'campaign_summer_vitality_2027',
    name: 'Summer Vitality & Mind-Body Detox',
    headline: 'Beat the Heat & Boost Energy — 15% OFF Yoga Memberships',
    theme: 'Cooling Pranayama, Detox & Core Strength',
    description: 'Keep your energy vibrant and body light with cooling breathwork and soothing flows.',
    message: 'Stay cool, balanced, and active with cooling breathwork, gut health yoga, and refreshing morning routines. Enjoy 15% OFF.',
    startDate: '2027-04-01',
    endDate: '2027-04-30',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: ['Single Drop-in sessions', 'Personal sessions', 'Workshops'],
    terms: [
      'Valid throughout April 2027.',
      'Covers offline Kharghar and live online group sessions.',
      'Excluded from drop-in and private sessions.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(28, 55%, 24%), hsl(38, 50%, 30%))',
      accentColor: '#fbbf24',
      badge: '☀️ Summer Vitality',
      icon: '🍃',
      seasonName: 'Summer Detox',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 6. May 2027: Summer Advance Booking & Retreat Break (SPECIAL MAY 2027 LOGIC)
  {
    id: 'campaign_may_advance_booking_2027',
    name: 'Summer Advance Booking (June Batch Early Bird)',
    headline: 'June Advance Registration — 15% OFF Special Early Bird',
    theme: 'Teacher Retreat Break & Early Bird June Admissions',
    description: 'Annual teacher retreat and maintenance month. No regular group classes conducted in May; secure your June spot early at 15% OFF!',
    message: 'Please note: No regular group sessions are conducted in May 2027 due to teacher retreat and enhancements. Reserve your spot for June now with 15% OFF! Regular group sessions commence on June 1, 2027.',
    startDate: '2027-05-01',
    endDate: '2027-05-31',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: [
      'Immediate May group sessions (No group classes conducted in May)',
      'Single Drop-in sessions',
      'Personal 1-on-1 sessions',
    ],
    terms: [
      'IMPORTANT: No regular group sessions are conducted during May 2027.',
      'This promotion applies as an Advance Registration for June 2027 batches.',
      'Memberships will officially commence on 1 June 2027.',
      'Enjoy the guaranteed 15% discount on June Monthly or Q2 Quarterly plans by registering in advance.',
      'Registration confirmation and batch timing locks are issued upon verification.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(210, 42%, 22%), hsl(225, 45%, 30%))',
      accentColor: '#60a5fa',
      badge: '🗓️ June Advance Booking',
      icon: '🏖️',
      seasonName: 'Advance June Admission',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
    isAdvanceRegistration: true,
    commencementDate: 'June 1, 2027',
    notes: 'Special May 2027 logic: Communicates that no regular group classes take place in May, permits advance registration for June, and applies the 15% discount.',
  },

  // 7. June 2027: International Yoga Day & Monsoon Welcome
  {
    id: 'campaign_yoga_day_2027',
    name: 'International Yoga Day & Monsoon Welcome',
    headline: 'International Yoga Day Special — 15% OFF All Group Memberships',
    theme: 'Global Yoga Movement & Monsoon Recommencement',
    description: 'Celebrate World Yoga Day (June 21) and welcome the soothing monsoon freshness.',
    message: 'Celebrate the spirit of yoga this June! Deepen your practice, build holistic fitness, and welcome the monsoons with 15% savings.',
    startDate: '2027-06-01',
    endDate: '2027-06-30',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: ['Single Drop-in sessions', 'Personal sessions', 'Workshops'],
    terms: [
      'Valid 01 June – 30 June 2027 inclusive.',
      'Celebrates International Day of Yoga on June 21.',
      'Excludes personal sessions and drop-ins.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(150, 45%, 22%), hsl(170, 40%, 28%))',
      accentColor: '#34d399',
      badge: '🧘 International Yoga Day',
      icon: '🕉️',
      seasonName: 'Yoga Day Month',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 8. July 2027: Monsoon Flow & Immunity Boost
  {
    id: 'campaign_monsoon_flow_2027',
    name: 'Monsoon Flow & Immunity Boost',
    headline: 'Monsoon Wellness Flow — Strengthen Immunity with 15% OFF',
    theme: 'Joint Mobility, Respiratory Immunity & Warmth',
    description: 'Strengthen lung capacity, relieve rainy season joint aches, and stay energized.',
    message: 'Nourish your respiratory system, joints, and immunity during the rains with therapeutic Hatha and guided Pranayama. 15% discount active.',
    startDate: '2027-07-01',
    endDate: '2027-07-31',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: ['Single Drop-in sessions', 'Personal sessions', 'Workshops'],
    terms: [
      'Valid through July 2027.',
      'Applicable on Monthly and Quarterly group memberships.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(190, 50%, 22%), hsl(210, 45%, 30%))',
      accentColor: '#38bdf8',
      badge: '🌧️ Monsoon Wellness',
      icon: '💧',
      seasonName: 'Monsoon Flow',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 9. August 2027: Freedom to Heal & Independence Month
  {
    id: 'campaign_independence_2027',
    name: 'Freedom to Heal (Independence Special)',
    headline: 'Freedom from Pain & Stress — 15% OFF Independence Special',
    theme: 'Independence from Stiffness, Fatigue & Lifestyle Stress',
    description: 'Celebrate Independence Month by declaring freedom from body aches, sedentary stiffness, and anxiety.',
    message: 'Liberate your body from stiffness and your mind from stress. Start feeling lighter, calmer, and freer this Independence month with 15% savings.',
    startDate: '2027-08-01',
    endDate: '2027-08-31',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: ['Single Drop-in sessions', 'Personal sessions', 'Workshops'],
    terms: [
      'Valid from 01 August to 31 August 2027.',
      'Discount applies to original published group membership fees.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(24, 60%, 26%), hsl(140, 40%, 24%))',
      accentColor: '#f97316',
      badge: '🇮🇳 Freedom to Heal',
      icon: '🕊️',
      seasonName: 'Independence Month',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 10. September 2027: Autumn Equinox & Harmony
  {
    id: 'campaign_autumn_equinox_2027',
    name: 'Autumn Equinox & Harmony',
    headline: 'Autumn Harmony — Find Balance with 15% OFF Memberships',
    theme: 'Centering, Core Stability & Seasonal Equilibrium',
    description: 'Balance day and night, effort and ease, with mindful equilibrium practices.',
    message: 'Ground your energy and find physical stability with focused posture training, meditative stillness, and mindful balance. Save 15% today.',
    startDate: '2027-09-01',
    endDate: '2027-09-30',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: ['Single Drop-in sessions', 'Personal sessions', 'Workshops'],
    terms: [
      'Valid throughout September 2027.',
      'Applies to group memberships in Kharghar and online.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(32, 45%, 24%), hsl(42, 40%, 30%))',
      accentColor: '#eab308',
      badge: '🍂 Autumn Equinox',
      icon: '🍁',
      seasonName: 'Autumn Balance',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 11. October 2027: Navratri & Festive Glow
  {
    id: 'campaign_navratri_festive_2027',
    name: 'Navratri & Festive Glow',
    headline: 'Festive Radiance Offer — 15% OFF Group Yoga',
    theme: 'Shakti, Strength, Stamina & Festive Vitality',
    description: 'Build core strength, endurance, and joyful energy for the festive season.',
    message: 'Energize your body and cultivate inner strength and glow during the auspicious festive season. Claim 15% OFF group memberships.',
    startDate: '2027-10-01',
    endDate: '2027-10-31',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: ['Single Drop-in sessions', 'Personal sessions', 'Workshops'],
    terms: [
      'Valid 01 October – 31 October 2027.',
      'Festive discount applies to monthly and quarterly memberships.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(330, 45%, 24%), hsl(280, 40%, 28%))',
      accentColor: '#ec4899',
      badge: '🪔 Festive Glow Special',
      icon: '✨',
      seasonName: 'Festive Wellness',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },

  // 12. November – December 2027: Diwali Grand Celebration
  {
    id: 'campaign_diwali_2027',
    name: 'Diwali Grand Celebration',
    headline: 'Diwali Celebration — 15% OFF Grand Offer',
    theme: 'Festival of Lights & Holistic Wellness',
    description: 'Celebrating health, community, and joy at Feel & Heal Yoga.',
    message: 'Celebrate the festival of lights with Feel & Heal Yoga! Enjoy a celebratory 15% discount on all group plans.',
    startDate: '2027-11-01',
    endDate: '2027-12-31',
    discountPercent: 15,
    isActive: true,
    eligiblePlans: [
      'offline_general_5d',
      'offline_general_3d',
      'offline_weightloss_5d',
      'online_general_5d',
      'online_weightloss_5d',
    ],
    excludedServices: ['Single Drop-in sessions', 'Personal sessions', 'Workshops'],
    terms: [
      'Valid from 01 November to 31 December 2027 inclusive.',
      'Excludes personal sessions, single drop-ins, and workshops.',
    ],
    visual: {
      gradient: 'linear-gradient(135deg, hsl(38, 70%, 22%), hsl(20, 60%, 24%))',
      accentColor: '#f59e0b',
      badge: '👑 Diwali Grand Offer',
      icon: '🪔',
      seasonName: 'Diwali Celebration',
    },
    registrationLink: OFFICIAL_REGISTRATION_URL,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// PROMOTIONAL PRICING ENGINE CALCULATIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculates the promotional price for an original membership price.
 * Rule: Promotional Price = Math.round(originalPrice * (1 - discountPercent / 100))
 * Rounds to the nearest whole rupee in INR.
 */
export function calculatePromotionalPrice(originalPrice: number, discountPercent: number = 15): number {
  if (!originalPrice || originalPrice <= 0) return 0;
  if (!discountPercent || discountPercent <= 0) return originalPrice;
  const factor = 1 - discountPercent / 100;
  return Math.round(originalPrice * factor);
}

/**
 * Calculates customer savings in INR.
 * Rule: Customer Savings = Original Price - Final Promotional Price
 */
export function calculateCustomerSavings(originalPrice: number, promotionalPrice: number): number {
  return Math.max(0, originalPrice - promotionalPrice);
}

/**
 * Returns current date in YYYY-MM-DD format according to Asia/Kolkata timezone.
 */
export function getCurrentKolkataDate(customDate?: Date | string): string {
  const d = customDate ? new Date(customDate) : new Date();
  // Format into Asia/Kolkata timezone
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(d); // Returns YYYY-MM-DD
  } catch {
    return d.toISOString().split('T')[0];
  }
}

/**
 * Determines which campaign is currently active based on current date in Asia/Kolkata.
 * Treats start and end dates as inclusive.
 * Allows override with customDate (useful for testing all 12 campaigns).
 */
export function getActiveCampaign(
  customDate?: string,
  campaigns: Campaign[] = ALL_SCHEDULED_CAMPAIGNS
): Campaign | null {
  const today = customDate || getCurrentKolkataDate();

  // Find the first matching campaign that is active and covers today
  const active = campaigns.find(c => {
    if (!c.isActive) return false;
    return today >= c.startDate && today <= c.endDate;
  });

  return active || null;
}

/**
 * Check if the active campaign is the special May 2027 Advance Booking campaign.
 */
export function isMay2027AdvanceBooking(campaign?: Campaign | null, date?: string): boolean {
  if (campaign) {
    return campaign.id === 'campaign_may_advance_booking_2027' || Boolean(campaign.isAdvanceRegistration);
  }
  const d = date || getCurrentKolkataDate();
  return d.startsWith('2027-05');
}

/**
 * Calculates full promotional pricing details for a given membership plan.
 * Drops-in sessions are strictly excluded from promotional discounts.
 */
export function getPlanPromoCalculation(
  plan: MembershipPlan,
  campaign?: Campaign | null
): PlanPromoCalculation {
  const activePromo = campaign !== undefined ? campaign : getActiveCampaign();
  const isPlanEligible = Boolean(activePromo && activePromo.isActive && activePromo.eligiblePlans.includes(plan.id));
  const allowedDurations = activePromo?.eligibleDurations;
  const isMonthlyEligible = isPlanEligible && (!allowedDurations || allowedDurations.includes('monthly'));
  const isQuarterlyEligible = isPlanEligible && (!allowedDurations || allowedDurations.includes('quarterly'));
  const discount = isPlanEligible && activePromo ? activePromo.discountPercent : 0;

  const monthlyPromo = isMonthlyEligible ? calculatePromotionalPrice(plan.monthlyPrice, discount) : plan.monthlyPrice;
  const monthlySavings = isMonthlyEligible ? calculateCustomerSavings(plan.monthlyPrice, monthlyPromo) : 0;

  const quarterlyPromo = isQuarterlyEligible ? calculatePromotionalPrice(plan.quarterlyPrice, discount) : plan.quarterlyPrice;
  const quarterlySavings = isQuarterlyEligible ? calculateCustomerSavings(plan.quarterlyPrice, quarterlyPromo) : 0;

  return {
    planId: plan.id,
    planName: plan.name,
    programId: plan.programId,
    mode: plan.mode,
    frequency: plan.frequency,
    frequencyLabel: plan.frequencyLabel,
    monthly: {
      originalPrice: plan.monthlyPrice,
      promotionalPrice: monthlyPromo,
      savings: monthlySavings,
      formattedOriginal: formatINR(plan.monthlyPrice),
      formattedPromo: formatINR(monthlyPromo),
      formattedSavings: formatINR(monthlySavings),
    },
    quarterly: {
      originalPrice: plan.quarterlyPrice,
      promotionalPrice: quarterlyPromo,
      savings: quarterlySavings,
      formattedOriginal: formatINR(plan.quarterlyPrice),
      formattedPromo: formatINR(quarterlyPromo),
      formattedSavings: formatINR(quarterlySavings),
    },
    dropInPrice: plan.dropInPrice, // Drop-in sessions are strictly excluded
    isEligible: isMonthlyEligible || isQuarterlyEligible,
    isPopular: plan.isPopular,
  };
}

/**
 * Returns promotional calculations for all active membership plans.
 */
export function getAllPlansPromoCalculation(campaign?: Campaign | null): PlanPromoCalculation[] {
  return MEMBERSHIP_PLANS.map(p => getPlanPromoCalculation(p, campaign));
}

/**
 * Calculates the dynamic starting price for promotional banner.
 * Finds the minimum monthly promotional price among all eligible group plans.
 * e.g., min(1599, 1199, 1999, 1199, 1599) = 1199.
 */
export function getDynamicStartingPrice(campaign?: Campaign | null): number {
  const activePromo = campaign !== undefined ? campaign : getActiveCampaign();
  if (!activePromo) {
    // If no promo, return lowest regular monthly price
    return Math.min(...MEMBERSHIP_PLANS.map(p => p.monthlyPrice));
  }
  const calculations = getAllPlansPromoCalculation(activePromo).filter(c => c.isEligible);
  if (calculations.length === 0) return Math.min(...MEMBERSHIP_PLANS.map(p => p.monthlyPrice));
  if (activePromo.eligibleDurations && !activePromo.eligibleDurations.includes('monthly')) {
    return Math.min(...calculations.map(c => Math.round(c.quarterly.promotionalPrice / 3)));
  }
  return Math.min(...calculations.map(c => c.monthly.promotionalPrice));
}

/**
 * Formats a number to INR currency string (e.g. ₹1,199).
 */
export function formatINR(n: number): string {
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into readable Indian English (e.g. "31 December 2026").
 */
export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Generates the pre-filled WhatsApp enquiry message including promo details.
 */
export function buildPromotionalWhatsAppUrl(
  plan: MembershipPlan,
  duration: 'monthly' | 'quarterly',
  campaign?: Campaign | null
): string {
  const calc = getPlanPromoCalculation(plan, campaign);
  const activePromo = campaign !== undefined ? campaign : getActiveCampaign();
  const effectiveDuration =
    activePromo?.eligibleDurations && !activePromo.eligibleDurations.includes(duration)
      ? activePromo.eligibleDurations[0]
      : duration;
  const price = effectiveDuration === 'quarterly' ? calc.quarterly.promotionalPrice : calc.monthly.promotionalPrice;
  const original = effectiveDuration === 'quarterly' ? calc.quarterly.originalPrice : calc.monthly.originalPrice;
  const savings = effectiveDuration === 'quarterly' ? calc.quarterly.savings : calc.monthly.savings;

  let msg = `Namaste Feel & Heal Yoga! 🙏\n\n`;

  if (activePromo && calc.isEligible) {
    msg += `I would like to claim the *${activePromo.name} (${activePromo.discountPercent}% OFF)* offer:\n\n`;
    msg += `• *Program:* ${plan.name}\n`;
    msg += `• *Duration:* ${effectiveDuration.toUpperCase()} membership\n`;
    msg += `• *Original Price:* ~${formatINR(original)}~\n`;
    msg += `• *Promotional Price:* *${formatINR(price)}*\n`;
    msg += `• *Total Saved:* ${formatINR(savings)}\n`;
    if (activePromo.isAdvanceRegistration) {
      msg += `• *Note:* Advance registration for June 2027 batch (Commences ${activePromo.commencementDate || 'June 1, 2027'})\n`;
    }
    msg += `• *Offer Validity:* Till ${formatReadableDate(activePromo.endDate)}\n\n`;
  } else {
    msg += `I am interested in enrolling in the *${plan.name}* (${duration.toUpperCase()} plan: ${formatINR(original)}).\n\n`;
  }

  msg += `Please share batch availability and admission confirmation details! 🌿`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}
