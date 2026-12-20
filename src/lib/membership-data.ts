// ═══════════════════════════════════════════════════════════════════════════════
// FEEL & HEAL YOGA — SINGLE SOURCE OF TRUTH: MEMBERSHIP PLANS, LOCATIONS & BATCHES
// ═══════════════════════════════════════════════════════════════════════════════

export interface MembershipPlan {
  id: string;
  name: string;
  programId: 'general_yoga' | 'weight_loss';
  programName: string;
  mode: 'offline' | 'online';
  frequency: '5_days' | '3_days';
  frequencyLabel: string;
  days: string;
  monthlyPrice: number;
  quarterlyPrice: number;
  quarterlySavings: number;
  dropInPrice: number;
  features: string[];
  isPopular?: boolean;
  notes?: string;
}

export interface LocationItem {
  id: string;
  name: string;
  shortName: string;
  area: string;
  address: string;
  type: 'offline' | 'online';
  status: 'active' | 'upcoming';
  description?: string;
}

export interface BatchItem {
  id: string;
  name: string;
  locationId: string;
  locationName: string;
  mode: 'offline' | 'online';
  programId: 'general_yoga' | 'weight_loss' | 'all';
  programName: string;
  frequency: '5_days' | '3_days';
  days: string;
  timing: string;
  timeSlot: 'morning' | 'afternoon' | 'evening';
  monthlyPrice: number;
  quarterlyPrice: number;
  dropInPrice: number;
  status: 'active' | 'upcoming';
  badge?: string;
}

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  // ── OFFLINE PLANS ──
  {
    id: 'offline_general_5d',
    name: 'General Yoga & Fitness – 5 Days/Week',
    programId: 'general_yoga',
    programName: 'General Yoga & Fitness',
    mode: 'offline',
    frequency: '5_days',
    frequencyLabel: '5 Days / Week',
    days: '5 Days / Week',
    monthlyPrice: 1999,
    quarterlyPrice: 5499,
    quarterlySavings: 498, // (1999 * 3) - 5499 = 498
    dropInPrice: 199,
    isPopular: true,
    features: [
      'Comprehensive Hatha & Vinyasa flow',
      'Daily Pranayama, breathwork & guided relaxation',
      'Posture correction, flexibility & core strength',
      'Small batch size for genuine personal attention',
      'Access to morning & evening Kharghar slots',
    ],
  },
  {
    id: 'offline_general_3d',
    name: 'General Yoga & Fitness – 3 Days/Week',
    programId: 'general_yoga',
    programName: 'General Yoga & Fitness',
    mode: 'offline',
    frequency: '3_days',
    frequencyLabel: '3 Days / Week',
    days: '3 Days / Week',
    monthlyPrice: 1499,
    quarterlyPrice: 4299,
    quarterlySavings: 198, // (1499 * 3) - 4299 = 198
    dropInPrice: 199,
    notes: 'Exclusively for General Yoga & Fitness. Not offered under Weight Loss & Fitness.',
    features: [
      'Structured 3 days/week routine',
      'Active at Sector 7, Kharghar (7–8 AM)',
      'Ideal balance for working professionals & beginners',
      'Cardio endurance, joint mobility & stress release',
      'Accessible, sustainable habit building',
    ],
  },
  {
    id: 'offline_weightloss_5d',
    name: 'Weight Loss & Fitness Program',
    programId: 'weight_loss',
    programName: 'Weight Loss & Fitness Program',
    mode: 'offline',
    frequency: '5_days',
    frequencyLabel: '5 Days / Week (Intensive)',
    days: '5 Days / Week',
    monthlyPrice: 2499,
    quarterlyPrice: 6499,
    quarterlySavings: 998, // (2499 * 3) - 6499 = 998
    dropInPrice: 199,
    isPopular: true,
    features: [
      'Structured yoga sessions',
      'Functional bodyweight workouts',
      'Personalised diet chart',
      'Diet and nutrition guidance',
      'Weekly weight tracking',
      'Progress monitoring',
      'Personalised guidance and support',
    ],
  },

  // ── ONLINE PLANS ──
  {
    id: 'online_general_5d',
    name: 'General Yoga & Fitness – 5 Days/Week (Online)',
    programId: 'general_yoga',
    programName: 'General Yoga & Fitness',
    mode: 'online',
    frequency: '5_days',
    frequencyLabel: '5 Days / Week',
    days: '5 Days / Week',
    monthlyPrice: 1499,
    quarterlyPrice: 3999,
    quarterlySavings: 498, // (1499 * 3) - 3999 = 498
    dropInPrice: 149,
    isPopular: true,
    features: [
      'Live interactive video sessions with certified teacher',
      'Real-time posture and alignment feedback',
      'Pranayama, Asana & meditation practices',
      'Full flexibility to practice from home or travel',
      'Routine review and guided Q&A',
    ],
  },
  {
    id: 'online_weightloss_5d',
    name: 'Weight Loss & Fitness Program (Online)',
    programId: 'weight_loss',
    programName: 'Weight Loss & Fitness Program',
    mode: 'online',
    frequency: '5_days',
    frequencyLabel: '5 Days / Week (Intensive)',
    days: '5 Days / Week',
    monthlyPrice: 1999,
    quarterlyPrice: 4999,
    quarterlySavings: 998, // (1999 * 3) - 4999 = 998
    dropInPrice: 149,
    features: [
      'Yoga and functional workouts',
      'Personalised diet chart',
      'Diet and nutrition guidance',
      'Weekly weight tracking',
      'Progress monitoring',
    ],
  },
];

export const LOCATIONS: LocationItem[] = [
  {
    id: 'adhiraj_garden',
    name: 'Club House, Adhiraj Garden',
    shortName: 'Adhiraj Garden, Kharghar',
    area: 'Sector 5, Kharghar',
    address: 'Club House, Adhiraj Garden, Sector 5, Kharghar, Navi Mumbai – 410210',
    type: 'offline',
    status: 'active',
    description: 'Peaceful Kharghar facility with wooden flooring, lush garden surroundings, and dedicated props.',
  },
  {
    id: 'matchpoint_kharghar',
    name: 'Sector 7, Kharghar',
    shortName: 'Sector 7, Kharghar',
    area: 'Sector 7, Kharghar',
    address: 'Sector 7, Kharghar, Navi Mumbai',
    type: 'offline',
    status: 'active',
    description: 'Kharghar facility offering 3-days/week morning batches (7:00 AM – 8:00 AM).',
  },
  {
    id: 'online_studio',
    name: 'Feel & Heal Online Classes',
    shortName: 'Online Live Classes',
    area: 'Virtual / Anywhere',
    address: 'Live interactive classes on Zoom / Google Meet',
    type: 'online',
    status: 'active',
    description: 'Interactive high-definition live classes from the comfort of your home.',
  },
];

export const BATCHES: BatchItem[] = [
  // Adhiraj Garden Batches
  {
    id: 'batch_adhiraj_6am',
    name: 'Morning Yoga Batch',
    locationId: 'adhiraj_garden',
    locationName: 'Club House, Adhiraj Garden, Kharghar',
    mode: 'offline',
    programId: 'all',
    programName: 'General Yoga & Weight Loss',
    frequency: '5_days',
    days: '5 Days / Week',
    timing: '6:00 AM – 7:00 AM',
    timeSlot: 'morning',
    monthlyPrice: 1999,
    quarterlyPrice: 5499,
    dropInPrice: 199,
    status: 'active',
    badge: 'Popular',
  },
  {
    id: 'batch_adhiraj_8am',
    name: 'Morning Yoga Batch',
    locationId: 'adhiraj_garden',
    locationName: 'Club House, Adhiraj Garden, Kharghar',
    mode: 'offline',
    programId: 'all',
    programName: 'General Yoga & Weight Loss',
    frequency: '5_days',
    days: '5 Days / Week',
    timing: '8:00 AM – 9:00 AM',
    timeSlot: 'morning',
    monthlyPrice: 1999,
    quarterlyPrice: 5499,
    dropInPrice: 199,
    status: 'active',
  },
  // Sector 7, Kharghar Batch
  {
    id: 'batch_matchpoint_7am',
    name: 'Sector 7, Kharghar Batch',
    locationId: 'matchpoint_kharghar',
    locationName: 'Sector 7, Kharghar',
    mode: 'offline',
    programId: 'general_yoga',
    programName: 'General Yoga & Fitness',
    frequency: '3_days',
    days: '3 Days / Week',
    timing: '7:00 AM – 8:00 AM',
    timeSlot: 'morning',
    monthlyPrice: 1499,
    quarterlyPrice: 4299,
    dropInPrice: 199,
    status: 'active',
  },
  {
    id: 'batch_adhiraj_730pm',
    name: 'Evening Yoga Batch',
    locationId: 'adhiraj_garden',
    locationName: 'Club House, Adhiraj Garden, Kharghar',
    mode: 'offline',
    programId: 'all',
    programName: 'General Yoga & Weight Loss',
    frequency: '5_days',
    days: '5 Days / Week',
    timing: '7:30 PM – 8:30 PM',
    timeSlot: 'evening',
    monthlyPrice: 1999,
    quarterlyPrice: 5499,
    dropInPrice: 199,
    status: 'active',
  },

  // Online Live Batches
  {
    id: 'batch_online_6am',
    name: 'Online Morning Batch',
    locationId: 'online_studio',
    locationName: 'Live Online Classes',
    mode: 'online',
    programId: 'all',
    programName: 'General Yoga & Weight Loss',
    frequency: '5_days',
    days: '5 Days / Week',
    timing: '6:00 AM – 7:00 AM',
    timeSlot: 'morning',
    monthlyPrice: 1499,
    quarterlyPrice: 3999,
    dropInPrice: 149,
    status: 'active',
  },
  {
    id: 'batch_online_8am',
    name: 'Online Morning Batch',
    locationId: 'online_studio',
    locationName: 'Live Online Classes',
    mode: 'online',
    programId: 'all',
    programName: 'General Yoga & Weight Loss',
    frequency: '5_days',
    days: '5 Days / Week',
    timing: '8:00 AM – 9:00 AM',
    timeSlot: 'morning',
    monthlyPrice: 1499,
    quarterlyPrice: 3999,
    dropInPrice: 149,
    status: 'active',
  },
  {
    id: 'batch_online_730pm',
    name: 'Online Evening Batch',
    locationId: 'online_studio',
    locationName: 'Live Online Classes',
    mode: 'online',
    programId: 'all',
    programName: 'General Yoga & Weight Loss',
    frequency: '5_days',
    days: '5 Days / Week',
    timing: '7:30 PM – 8:30 PM',
    timeSlot: 'evening',
    monthlyPrice: 1499,
    quarterlyPrice: 3999,
    dropInPrice: 149,
    status: 'active',
  },
];

export const BRAND_TAGLINE = 'Feel & Heal Yoga\nYoga | Fitness | Therapy | Wellness';
export const OFFICIAL_REGISTRATION_URL = 'https://forms.gle/TMj8T1XLaY12EPRt7';
export const WHATSAPP_NUMBER = '919920155875';
export const REFERRAL_DISCOUNT_AMOUNT = 500;
