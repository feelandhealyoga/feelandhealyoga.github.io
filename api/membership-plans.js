// ═══════════════════════════════════════════════════════════════════════════════
// API: /api/membership-plans
// Returns the centralized single source of truth for Plans, Locations, and Batches
// ═══════════════════════════════════════════════════════════════════════════════

import {
  getActiveCampaign,
  getAllPlansPromoCalculation,
  getDynamicStartingPrice,
  formatReadableDate,
} from '../src/lib/campaign-engine.js';

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const data = {
    plans: [
      // Offline Plans
      {
        id: "offline_general_5d",
        name: "General Yoga & Fitness – 5 Days/Week",
        programId: "general_yoga",
        programName: "General Yoga & Fitness",
        mode: "offline",
        frequency: "5_days",
        frequencyLabel: "5 Days / Week",
        monthlyPrice: 1999,
        quarterlyPrice: 5499,
        quarterlySavings: 498,
        dropInPrice: 199,
        features: [
          "Hatha & Vinyasa yoga sessions",
          "Pranayama & breathwork",
          "Strength, stamina & flexibility",
          "Small intimate batches for personal attention",
          "Guided relaxation & mindfulness",
        ],
        isPopular: true,
      },
      {
        id: "offline_general_3d",
        name: "General Yoga & Fitness – 3 Days/Week",
        programId: "general_yoga",
        programName: "General Yoga & Fitness",
        mode: "offline",
        frequency: "3_days",
        frequencyLabel: "3 Days / Week (Mon, Wed, Fri)",
        monthlyPrice: 1499,
        quarterlyPrice: 4299,
        quarterlySavings: 198,
        dropInPrice: 199,
        features: [
          "3 days per week schedule (MWF)",
          "Ideal for busy professionals",
          "Gentle yet effective yoga flow",
          "Active at Matchpoint Kharghar & select batches",
          "Accessible group practice",
        ],
        eligibilityNotes: "Exclusively for General Yoga & Fitness. Must not be offered under Weight Loss & Fitness Program.",
      },
      {
        id: "offline_weightloss_5d",
        name: "Weight Loss & Fitness Program",
        programId: "weight_loss",
        programName: "Weight Loss & Fitness Program",
        mode: "offline",
        frequency: "5_days",
        frequencyLabel: "5 Days / Week (Intensive Program)",
        monthlyPrice: 2499,
        quarterlyPrice: 6499,
        quarterlySavings: 998,
        dropInPrice: 199,
        features: [
          "Structured yoga sessions",
          "Functional bodyweight workouts",
          "Personalised diet chart",
          "Diet and nutrition guidance",
          "Weekly weight tracking",
          "Progress monitoring",
          "Personalised guidance and support",
        ],
        isPopular: true,
      },

      // Online Plans
      {
        id: "online_general_5d",
        name: "General Yoga & Fitness – 5 Days/Week",
        programId: "general_yoga",
        programName: "General Yoga & Fitness",
        mode: "online",
        frequency: "5_days",
        frequencyLabel: "5 Days / Week (Mon – Fri)",
        monthlyPrice: 1499,
        quarterlyPrice: 3999,
        quarterlySavings: 498,
        dropInPrice: 149,
        features: [
          "Live interactive sessions with teacher",
          "Real-time posture and alignment corrections",
          "Pranayama, Asana & Meditation",
          "Recordings available on request",
          "Join from anywhere in the world",
        ],
        isPopular: true,
      },
      {
        id: "online_weightloss_5d",
        name: "Weight Loss & Fitness Program (Online)",
        programId: "weight_loss",
        programName: "Weight Loss & Fitness Program",
        mode: "online",
        frequency: "5_days",
        frequencyLabel: "5 Days / Week (Intensive Program)",
        monthlyPrice: 1999,
        quarterlyPrice: 4999,
        quarterlySavings: 998,
        dropInPrice: 149,
        features: [
          "Yoga and functional workouts",
          "Personalised diet chart",
          "Diet and nutrition guidance",
          "Weekly weight tracking",
          "Progress monitoring",
        ],
      },
    ],

    locations: [
      {
        id: "adhiraj_garden",
        name: "Club House, Adhiraj Garden",
        shortName: "Adhiraj Garden (Sec 5)",
        area: "Sector 5, Kharghar, Navi Mumbai",
        address: "Club House, Adhiraj Garden, Sector 5, Kharghar, Navi Mumbai – 410210",
        type: "offline",
        status: "active",
      },
      {
        id: "matchpoint_kharghar",
        name: "Matchpoint, Sector 5, Kharghar",
        shortName: "Matchpoint (Sec 5)",
        area: "Sector 5, Kharghar, Navi Mumbai",
        address: "Matchpoint, Sector 5, Kharghar, Navi Mumbai",
        type: "offline",
        status: "active",
      },
      {
        id: "online_studio",
        name: "Feel & Heal Online Studio",
        shortName: "Online (Global)",
        area: "Virtual Live Sessions",
        address: "Join from anywhere via live video conference",
        type: "online",
        status: "active",
      },
    ],

    batches: [
      {
        id: "batch_adhiraj_m1",
        name: "Early Morning Batch",
        locationId: "adhiraj_garden",
        locationName: "Club House, Adhiraj Garden",
        mode: "offline",
        programId: "general_yoga",
        frequency: "5_days",
        days: "Mon – Fri",
        timing: "6:00 AM – 7:00 AM",
        timeSlot: "morning",
        monthlyPrice: 1999,
        quarterlyPrice: 5499,
        dropInPrice: 199,
        status: "active",
      },
      {
        id: "batch_adhiraj_m2",
        name: "Morning Batch",
        locationId: "adhiraj_garden",
        locationName: "Club House, Adhiraj Garden",
        mode: "offline",
        programId: "general_yoga",
        frequency: "5_days",
        days: "Mon – Fri",
        timing: "8:00 AM – 9:00 AM",
        timeSlot: "morning",
        monthlyPrice: 1999,
        quarterlyPrice: 5499,
        dropInPrice: 199,
        status: "active",
      },
      {
        id: "batch_matchpoint_m1",
        name: "Matchpoint Morning Batch",
        locationId: "matchpoint_kharghar",
        locationName: "Matchpoint, Sector 5, Kharghar",
        mode: "offline",
        programId: "general_yoga",
        frequency: "3_days",
        days: "Mon, Wed, Fri",
        timing: "7:00 AM – 8:00 AM",
        timeSlot: "morning",
        monthlyPrice: 1499,
        quarterlyPrice: 4299,
        dropInPrice: 199,
        status: "active",
      },
      {
        id: "batch_adhiraj_e1",
        name: "Evening Yoga Batch",
        locationId: "adhiraj_garden",
        locationName: "Club House, Adhiraj Garden",
        mode: "offline",
        programId: "general_yoga",
        frequency: "5_days",
        days: "Mon – Fri",
        timing: "7:30 PM – 8:30 PM",
        timeSlot: "evening",
        monthlyPrice: 1999,
        quarterlyPrice: 5499,
        dropInPrice: 199,
        status: "active",
      },
      {
        id: "batch_online_m1",
        name: "Online Morning Batch 1",
        locationId: "online_studio",
        locationName: "Feel & Heal Online Studio",
        mode: "online",
        programId: "general_yoga",
        frequency: "5_days",
        days: "Mon – Fri",
        timing: "6:00 AM – 7:00 AM",
        timeSlot: "morning",
        monthlyPrice: 1499,
        quarterlyPrice: 3999,
        dropInPrice: 149,
        status: "active",
      },
      {
        id: "batch_online_m2",
        name: "Online Morning Batch 2",
        locationId: "online_studio",
        locationName: "Feel & Heal Online Studio",
        mode: "online",
        programId: "general_yoga",
        frequency: "5_days",
        days: "Mon – Fri",
        timing: "8:00 AM – 9:00 AM",
        timeSlot: "morning",
        monthlyPrice: 1499,
        quarterlyPrice: 3999,
        dropInPrice: 149,
        status: "active",
      },
      {
        id: "batch_online_e1",
        name: "Online Evening Batch",
        locationId: "online_studio",
        locationName: "Feel & Heal Online Studio",
        mode: "online",
        programId: "general_yoga",
        frequency: "5_days",
        days: "Mon – Fri",
        timing: "7:30 PM – 8:30 PM",
        timeSlot: "evening",
        monthlyPrice: 1499,
        quarterlyPrice: 3999,
        dropInPrice: 149,
        status: "active",
      },
    ],

    referralPolicy: {
      discountAmount: 500,
      description: "Additional ₹500 discount for members joining through a referral. Applied only after verification by admin.",
    },

    officialRegistrationUrl: "https://forms.gle/TMj8T1XLaY12EPRt7",
    whatsappNumber: "919920155875",
    brandTagline: "Feel & Heal Yoga\nYoga | Fitness | Therapy | Wellness",
  };

  const activePromo = getActiveCampaign();
  const promoPlans = getAllPlansPromoCalculation(activePromo);
  const startingPrice = getDynamicStartingPrice(activePromo);

  data.activePromotion = activePromo ? {
    id: activePromo.id,
    name: activePromo.name,
    headline: activePromo.headline,
    discountPercent: activePromo.discountPercent,
    validUntil: activePromo.endDate,
    formattedValidUntil: formatReadableDate(activePromo.endDate),
    isAdvanceRegistration: Boolean(activePromo.isAdvanceRegistration),
    commencementDate: activePromo.commencementDate || null,
    terms: activePromo.terms,
    startingPrice,
  } : null;

  data.plans = data.plans.map(p => {
    const calc = promoPlans.find(c => c.planId === p.id);
    if (!calc || !calc.isEligible) return p;
    return {
      ...p,
      promotionalPricing: {
        isEligible: true,
        discountPercent: activePromo ? activePromo.discountPercent : 20,
        monthly: {
          original: calc.monthly.originalPrice,
          promo: calc.monthly.promotionalPrice,
          savings: calc.monthly.savings,
        },
        quarterly: {
          original: calc.quarterly.originalPrice,
          promo: calc.quarterly.promotionalPrice,
          savings: calc.quarterly.savings,
        },
      },
    };
  });

  return res.status(200).json({ success: true, data });
}
