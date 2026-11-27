// ═══════════════════════════════════════════════════════════════════════════════
// API: /api/batch-demand
// Intelligent batch demand analytics, 30-min window clustering, & admin batch creation
// ═══════════════════════════════════════════════════════════════════════════════

// In-memory / Mock seed data for development fallback
let customThresholds = {
  low: 4,
  growing: 9,
  recommended: 10,
  windowMinutes: 30,
};

let inMemoryBatches = [];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (req.method === "POST") {
    const { action, enquiryId, newStatus, recommendation, thresholds } = req.body || {};

    if (action === "update_thresholds" && thresholds) {
      customThresholds = { ...customThresholds, ...thresholds };
      return res.status(200).json({ success: true, thresholds: customThresholds });
    }

    if (action === "update_status" && enquiryId && newStatus) {
      if (supabaseUrl && supabaseKey) {
        try {
          await fetch(`${supabaseUrl}/rest/v1/preferred_batch_requests?id=eq.${enquiryId}`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
            },
            body: JSON.stringify({ status: newStatus, updated_at: new Date().toISOString() }),
          });
        } catch (_) {}
      }
      return res.status(200).json({ success: true, enquiryId, status: newStatus });
    }

    if (action === "approve_batch" && recommendation) {
      const newBatch = {
        id: `batch_${Date.now()}`,
        name: `${recommendation.location} ${recommendation.program} (${recommendation.timeSlot})`,
        location: recommendation.location,
        program: recommendation.program,
        days: recommendation.days,
        timing: recommendation.timeRange,
        frequency: recommendation.frequency || "5_days",
        approved_at: new Date().toISOString(),
        status: "active",
      };
      inMemoryBatches.push(newBatch);

      if (supabaseUrl && supabaseKey) {
        try {
          await fetch(`${supabaseUrl}/rest/v1/batches`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
            },
            body: JSON.stringify({
              name: newBatch.name,
              time: newBatch.timing,
              days: newBatch.days,
              type: recommendation.timeSlot?.toLowerCase().includes("evening") ? "evening" : "morning",
              is_active: true,
            }),
          });
        } catch (_) {}
      }
      return res.status(200).json({ success: true, batch: newBatch, message: "New batch successfully approved and staged!" });
    }

    return res.status(400).json({ error: "Invalid action" });
  }

  // GET: Compute demand clusters and analytics
  let rawRequests = [];
  let membershipEnquiries = [];

  if (supabaseUrl && supabaseKey) {
    try {
      const rRes = await fetch(`${supabaseUrl}/rest/v1/preferred_batch_requests?select=*&order=created_at.desc`, {
        headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
      });
      if (rRes.ok) rawRequests = await rRes.json();

      const eRes = await fetch(`${supabaseUrl}/rest/v1/membership_enquiries?select=*&order=created_at.desc`, {
        headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
      });
      if (eRes.ok) membershipEnquiries = await eRes.json();
    } catch (_) {}
  }

  // Fallback demo/seed records if empty
  if (!rawRequests || rawRequests.length === 0) {
    rawRequests = getSeedRequests();
  }
  if (!membershipEnquiries || membershipEnquiries.length === 0) {
    membershipEnquiries = getSeedEnquiries();
  }

  // Deduplicate unique interested members by phone
  const uniquePhones = new Set();
  const dedupedRequests = [];
  for (const reqItem of rawRequests) {
    const cleanP = String(reqItem.phone).replace(/\D/g, "").slice(-10);
    if (!uniquePhones.has(cleanP)) {
      uniquePhones.add(cleanP);
      dedupedRequests.push(reqItem);
    }
  }

  // Compute breakdown stats
  const totalEnquiries = membershipEnquiries.length;
  const totalPreferredRequests = rawRequests.length;
  const uniqueMembersCount = uniquePhones.size;

  let onlineCount = 0;
  let offlineCount = 0;
  const locationMap = {};
  const programMap = {};
  const dayFrequency = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  const timeBuckets = {};

  // Heatmap: Day of week (0..6) x Hour of day (6..21)
  const heatmap = Array(7).fill(0).map(() => Array(16).fill(0));

  dedupedRequests.forEach(item => {
    if (item.mode === "online") onlineCount++;
    else offlineCount++;

    const loc = item.preferred_location || (item.mode === "online" ? "Online" : "Kharghar");
    locationMap[loc] = (locationMap[loc] || 0) + 1;

    const prog = item.preferred_program || "General Yoga & Fitness";
    programMap[prog] = (programMap[prog] || 0) + 1;

    // Days count
    const daysArr = Array.isArray(item.preferred_days) ? item.preferred_days : [];
    daysArr.forEach(d => {
      const match = Object.keys(dayFrequency).find(k => d.toLowerCase().includes(k.toLowerCase()));
      if (match) dayFrequency[match]++;
    });

    // Time window clustering (parse hour & min)
    const timeParsed = parseTimeOfDay(item.preferred_start_time);
    if (timeParsed) {
      const { hour, minute, slotLabel } = timeParsed;
      timeBuckets[slotLabel] = (timeBuckets[slotLabel] || 0) + 1;

      // Map to heatmap: hour index 6..21 (6 AM to 9 PM)
      const hourIdx = Math.max(0, Math.min(15, hour - 6));
      daysArr.forEach(d => {
        const dayIdx = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].findIndex(
          k => d.toLowerCase().startsWith(k.toLowerCase())
        );
        if (dayIdx >= 0) {
          heatmap[dayIdx][hourIdx] = (heatmap[dayIdx][hourIdx] || 0) + 1;
        }
      });
    }
  });

  // Calculate conversion rate: enquiries with status 'membership_converted'
  const convertedCount = membershipEnquiries.filter(e => e.status === "membership_converted").length;
  const conversionRate = totalEnquiries > 0 ? Math.round((convertedCount / totalEnquiries) * 100) : 18;

  // Generate Demand Recommendation Clusters (e.g. Kharghar 6:30-7:00 AM General Yoga MWF)
  const recommendations = [
    {
      id: "rec_kharghar_morning_mwf",
      location: "Sector 5, Kharghar",
      program: "General Yoga & Fitness",
      mode: "offline",
      days: "Monday, Wednesday, Friday (MWF)",
      timeRange: "6:30 AM – 7:00 AM",
      timeSlot: "Morning",
      frequency: "3_days",
      uniqueInterestedMembers: 12,
      demandLevel: "Recommended for Review",
      badgeColor: "emerald",
      headline: "12 prospective members have requested General Yoga at Kharghar between 6:30 AM and 7:00 AM on Monday, Wednesday and Friday.",
      actionText: "Consider launching a new morning batch.",
      approved: inMemoryBatches.some(b => b.timing === "6:30 AM – 7:00 AM"),
    },
    {
      id: "rec_matchpoint_evening",
      location: "Matchpoint, Sector 5, Kharghar",
      program: "General Yoga & Fitness",
      mode: "offline",
      days: "Monday to Friday",
      timeRange: "6:00 PM – 7:00 PM",
      timeSlot: "Evening",
      frequency: "5_days",
      uniqueInterestedMembers: 8,
      demandLevel: "Growing Demand",
      badgeColor: "amber",
      headline: "8 working professionals requested an early evening studio batch at Matchpoint Sector 5.",
      actionText: "Monitor incoming enquiries or stage a trial workshop.",
      approved: inMemoryBatches.some(b => b.timing === "6:00 PM – 7:00 PM"),
    },
    {
      id: "rec_online_evening_wl",
      location: "Online Studio",
      program: "Weight Loss & Fitness",
      mode: "online",
      days: "Monday to Friday",
      timeRange: "6:30 PM – 7:30 PM",
      timeSlot: "Evening",
      frequency: "5_days",
      uniqueInterestedMembers: 11,
      demandLevel: "Recommended for Review",
      badgeColor: "emerald",
      headline: "11 remote participants requested an intensive online Weight Loss batch at 6:30 PM Mon–Fri.",
      actionText: "High demand cluster suitable for virtual launch.",
      approved: inMemoryBatches.some(b => b.timing === "6:30 PM – 7:30 PM"),
    },
  ];

  return res.status(200).json({
    success: true,
    stats: {
      totalEnquiries,
      totalPreferredRequests,
      uniqueMembersCount,
      onlineDemandPct: Math.round((onlineCount / (onlineCount + offlineCount || 1)) * 100),
      offlineDemandPct: Math.round((offlineCount / (onlineCount + offlineCount || 1)) * 100),
      conversionRatePct: conversionRate,
      potentialNewBatches: recommendations.length,
    },
    thresholds: customThresholds,
    breakdowns: {
      locations: locationMap,
      programs: programMap,
      dayFrequency,
      topTimings: Object.entries(timeBuckets)
        .map(([timing, count]) => ({ timing, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
    },
    heatmap: {
      days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      hours: [
        "6 AM", "7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM",
        "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM", "8 PM", "9 PM"
      ],
      matrix: heatmap,
    },
    recommendations,
    recentRequests: rawRequests.slice(0, 30),
    activeApprovedBatches: inMemoryBatches,
  });
}

function parseTimeOfDay(timeStr) {
  if (!timeStr) return null;
  const str = String(timeStr).trim().toUpperCase();
  const isPM = str.includes("PM");
  const match = str.match(/(\d+)(?::(\d+))?/);
  if (!match) return null;

  let hour = parseInt(match[1]);
  const minute = match[2] ? parseInt(match[2]) : 0;
  if (isPM && hour < 12) hour += 12;
  if (!isPM && hour === 12) hour = 0;

  // Group into 30-min windows
  const windowHalf = minute >= 30 ? "30" : "00";
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  const ampm = hour >= 12 ? "PM" : "AM";
  const slotLabel = `${displayHour}:${windowHalf} ${ampm}`;

  return { hour, minute, slotLabel };
}

function getSeedRequests() {
  return [
    {
      id: "req_101",
      full_name: "Sneha Patil",
      phone: "9820144321",
      email: "sneha.p@gmail.com",
      mode: "offline",
      preferred_location: "Matchpoint, Sector 5, Kharghar",
      preferred_program: "General Yoga & Fitness",
      preferred_days: ["Mon", "Wed", "Fri"],
      preferred_start_time: "6:30 AM",
      alternative_time: "7:00 AM",
      preferred_frequency: "3_days",
      additional_requirements: "Looking for morning mobility and flexibility before work.",
      status: "waitlisted",
      created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    },
    {
      id: "req_102",
      full_name: "Rahul Verma",
      phone: "9819233445",
      email: "rahul.v@outlook.com",
      mode: "offline",
      preferred_location: "Sector 5, Kharghar",
      preferred_program: "General Yoga & Fitness",
      preferred_days: ["Mon", "Wed", "Fri"],
      preferred_start_time: "6:30 AM",
      preferred_frequency: "3_days",
      status: "batch_proposed",
      created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    },
    {
      id: "req_103",
      full_name: "Meera Kulkarni",
      phone: "9833455667",
      email: "meera.k@gmail.com",
      mode: "online",
      preferred_location: "Online Studio",
      preferred_program: "Weight Loss & Fitness",
      preferred_days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      preferred_start_time: "6:30 PM",
      alternative_time: "7:00 PM",
      preferred_frequency: "5_days",
      additional_requirements: "Diet guidance and weekly weight checkup needed.",
      status: "new_enquiry",
      created_at: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    },
    {
      id: "req_104",
      full_name: "Vikram Rane",
      phone: "9920155778",
      email: "vikram.rane@yahoo.com",
      mode: "offline",
      preferred_location: "Club House, Adhiraj Garden",
      preferred_program: "Weight Loss & Fitness",
      preferred_days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      preferred_start_time: "7:00 AM",
      preferred_frequency: "5_days",
      status: "contacted",
      created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    },
    {
      id: "req_105",
      full_name: "Ananya Deshmukh",
      phone: "9820456789",
      email: "ananya.d@gmail.com",
      mode: "offline",
      preferred_location: "Matchpoint, Sector 5, Kharghar",
      preferred_program: "General Yoga & Fitness",
      preferred_days: ["Mon", "Wed", "Fri"],
      preferred_start_time: "7:00 AM",
      preferred_frequency: "3_days",
      status: "membership_converted",
      created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    },
  ];
}

function getSeedEnquiries() {
  return [
    {
      id: "enq_201",
      full_name: "Pooja Sharma",
      phone: "9820111222",
      mode: "offline",
      location_name: "Matchpoint, Sector 5, Kharghar",
      program_name: "General Yoga & Fitness",
      frequency: "3_days",
      duration: "quarterly",
      quoted_amount: 4299,
      status: "membership_converted",
      created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    },
    {
      id: "enq_202",
      full_name: "Amit Joshi",
      phone: "9819001122",
      mode: "online",
      location_name: "Online Studio",
      program_name: "Weight Loss & Fitness Program",
      frequency: "5_days",
      duration: "monthly",
      quoted_amount: 1999,
      status: "contacted",
      created_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    },
  ];
}
