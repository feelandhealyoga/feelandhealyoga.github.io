// ═══════════════════════════════════════════════════════════════════════════════
// API: /api/membership-enquiry
// Handles intelligent membership enquiry submissions with validation & duplicate detection
// ═══════════════════════════════════════════════════════════════════════════════

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const {
    full_name = "",
    phone = "",
    email = "",
    mode = "offline",
    location_id = "",
    location_name = "",
    program_id = "general_yoga",
    program_name = "General Yoga & Fitness",
    frequency = "5_days",
    duration = "monthly",
    batch_id = "",
    batch_name = "",
    batch_timing = "",
    referral_code_or_name = "",
    notes = "",
    source = "chatbot",
  } = req.body || {};

  const cleanName = String(full_name).trim().slice(0, 100);
  const cleanPhone = String(phone).replace(/\D/g, "").slice(0, 15);
  const cleanEmail = String(email).trim().slice(0, 200);
  const cleanNotes = String(notes).trim().slice(0, 500);
  const cleanReferral = String(referral_code_or_name).trim().slice(0, 100);

  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: "Please provide a valid full name." });
  }
  if (!cleanPhone || cleanPhone.length < 10) {
    return res.status(400).json({ error: "Please provide a valid 10-digit mobile number." });
  }
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }

  // Business validation: 3-day is exclusively for General Yoga & Fitness
  if (program_id === "weight_loss" && frequency === "3_days") {
    return res.status(400).json({
      error: "The 3-day schedule is exclusively for General Yoga & Fitness. Weight Loss & Fitness is a 5-day program.",
    });
  }

  // Calculate pricing based on verified rates
  let calculatedAmount = 0;
  let savings = 0;

  if (mode === "offline") {
    if (program_id === "weight_loss") {
      calculatedAmount = duration === "quarterly" ? 6499 : duration === "drop_in" ? 199 : 2499;
      if (duration === "quarterly") savings = 998;
    } else {
      // General Yoga
      if (frequency === "3_days") {
        calculatedAmount = duration === "quarterly" ? 4299 : duration === "drop_in" ? 199 : 1499;
        if (duration === "quarterly") savings = 198;
      } else {
        calculatedAmount = duration === "quarterly" ? 5499 : duration === "drop_in" ? 199 : 1999;
        if (duration === "quarterly") savings = 498;
      }
    }
  } else {
    // Online
    if (program_id === "weight_loss") {
      calculatedAmount = duration === "quarterly" ? 4999 : duration === "drop_in" ? 149 : 1999;
      if (duration === "quarterly") savings = 998;
    } else {
      calculatedAmount = duration === "quarterly" ? 3999 : duration === "drop_in" ? 149 : 1499;
      if (duration === "quarterly") savings = 498;
    }
  }

  const referralDiscount = cleanReferral ? 500 : 0;

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  let isDuplicate = false;

  if (supabaseUrl && supabaseKey) {
    try {
      // Check for recent duplicate within 48 hours
      const checkRes = await fetch(
        `${supabaseUrl}/rest/v1/membership_enquiries?phone=eq.${cleanPhone}&created_at=gte.${new Date(Date.now() - 48 * 3600 * 1000).toISOString()}`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
        }
      );
      if (checkRes.ok) {
        const existing = await checkRes.json();
        if (existing && existing.length > 0) isDuplicate = true;
      }

      // Insert record
      const insertRes = await fetch(`${supabaseUrl}/rest/v1/membership_enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          full_name: cleanName,
          phone: cleanPhone,
          email: cleanEmail || null,
          mode,
          location_id: location_id || null,
          location_name: location_name || (mode === "offline" ? "Kharghar" : "Online"),
          program_id,
          program_name,
          frequency,
          duration,
          batch_id: batch_id || null,
          batch_name: batch_name || null,
          batch_timing: batch_timing || null,
          quoted_amount: calculatedAmount,
          referral_code_or_name: cleanReferral || null,
          referral_discount_eligible: !!cleanReferral,
          referral_discount_amount: referralDiscount,
          referral_verified: false,
          notes: cleanNotes || null,
          source: String(source).slice(0, 50),
          status: "new_enquiry",
          is_duplicate: isDuplicate,
        }),
      });

      if (!insertRes.ok) {
        console.error("Supabase enquiry insert warning:", await insertRes.text());
      }
    } catch (err) {
      console.error("Supabase enquiry error:", err.message);
    }
  }

  // Pre-fill WhatsApp notification message
  const waMsg = encodeURIComponent(
    `Namaste! 🙏 I am interested in joining Feel & Heal Yoga.\n\n` +
    `• Name: ${cleanName}\n` +
    `• Mode: ${mode === "offline" ? "Offline Studio" : "Online Live"}\n` +
    `• Program: ${program_name}\n` +
    (mode === "offline" && location_name ? `• Location: ${location_name}\n` : "") +
    (batch_timing ? `• Preferred Batch: ${batch_timing}\n` : "") +
    `• Plan: ${duration.toUpperCase()} (₹${calculatedAmount}${duration === "quarterly" ? ` - Save ₹${savings}` : ""})\n` +
    (cleanReferral ? `• Referral: ${cleanReferral} (₹500 discount subject to verification)\n` : "") +
    `\nPlease share next steps and confirm availability. 🌿`
  );

  return res.status(200).json({
    success: true,
    is_duplicate: isDuplicate,
    summary: {
      program: program_name,
      mode: mode === "offline" ? "Offline Studio" : "Online Studio",
      location: location_name || (mode === "offline" ? "Kharghar" : "Online"),
      batch: batch_timing || batch_name || "Standard Batch",
      duration: duration.charAt(0).toUpperCase() + duration.slice(1),
      amount: calculatedAmount,
      savings: savings > 0 ? savings : null,
      referralDiscountNotice: cleanReferral
        ? "Referral discount: ₹500 discount applicable upon admin verification"
        : null,
      registrationFormUrl: "https://forms.gle/TMj8T1XLaY12EPRt7",
      instruction:
        "Please complete the registration form and contact our team for payment details and membership confirmation.",
    },
    whatsapp_url: `https://wa.me/919920155875?text=${waMsg}`,
  });
}
