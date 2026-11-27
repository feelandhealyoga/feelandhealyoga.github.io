// ═══════════════════════════════════════════════════════════════════════════════
// API: /api/preferred-batch-request
// Receives custom batch timing requests, validates 3-day restriction, & feeds demand clusters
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
    preferred_location = "",
    preferred_program = "General Yoga & Fitness",
    preferred_days = [],
    preferred_start_time = "",
    alternative_time = "",
    preferred_frequency = "5_days",
    additional_requirements = "",
    consent_updates = false,
  } = req.body || {};

  const cleanName = String(full_name).trim().slice(0, 100);
  const cleanPhone = String(phone).replace(/\D/g, "").slice(0, 15);
  const cleanEmail = String(email).trim().slice(0, 200);
  const cleanLocation = String(preferred_location).trim().slice(0, 120);
  const cleanProgram = String(preferred_program).trim().slice(0, 100);
  const cleanStartTime = String(preferred_start_time).trim().slice(0, 50);
  const cleanAltTime = String(alternative_time).trim().slice(0, 50);
  const cleanReqs = String(additional_requirements).trim().slice(0, 500);

  // Array of days
  const validDays = Array.isArray(preferred_days)
    ? preferred_days.map(d => String(d).trim()).filter(Boolean)
    : String(preferred_days).split(",").map(d => d.trim()).filter(Boolean);

  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: "Please provide your full name." });
  }
  if (!cleanPhone || cleanPhone.length < 10) {
    return res.status(400).json({ error: "Please provide a valid 10-digit mobile number." });
  }
  if (!cleanStartTime) {
    return res.status(400).json({ error: "Please specify your preferred start time." });
  }
  if (validDays.length === 0) {
    return res.status(400).json({ error: "Please select at least one preferred day of the week." });
  }
  if (!consent_updates) {
    return res.status(400).json({ error: "Please consent to receive updates about new batches." });
  }

  // ── STRICT VALIDATION: 3-day frequency must NOT be allowed for Weight Loss Program ──
  const isWeightLoss = cleanProgram.toLowerCase().includes("weight loss");
  if (isWeightLoss && preferred_frequency === "3_days") {
    return res.status(400).json({
      error: "The 3-day frequency is exclusively available for General Yoga & Fitness. Weight Loss & Fitness requires a structured 5-day commitment.",
    });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  let isDuplicate = false;

  if (supabaseUrl && supabaseKey) {
    try {
      // Check for duplicate request from same phone within 48 hours
      const checkRes = await fetch(
        `${supabaseUrl}/rest/v1/preferred_batch_requests?phone=eq.${cleanPhone}&created_at=gte.${new Date(Date.now() - 48 * 3600 * 1000).toISOString()}`,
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
      const insertRes = await fetch(`${supabaseUrl}/rest/v1/preferred_batch_requests`, {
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
          preferred_location: cleanLocation || (mode === "offline" ? "Kharghar" : "Online"),
          preferred_program: cleanProgram,
          preferred_days: validDays,
          preferred_start_time: cleanStartTime,
          alternative_time: cleanAltTime || null,
          preferred_frequency,
          additional_requirements: cleanReqs || null,
          consent_updates: true,
          status: "pending_review",
          is_duplicate: isDuplicate,
        }),
      });

      if (!insertRes.ok) {
        console.error("Supabase preferred batch insert error:", await insertRes.text());
      }
    } catch (err) {
      console.error("Supabase connection error in preferred batch:", err.message);
    }
  }

  // Pre-fill WhatsApp notification message if user also wants to chat
  const daysString = validDays.join(", ");
  const waMsg = encodeURIComponent(
    `Namaste! 🙏 I have submitted a preferred yoga batch request with Feel & Heal Yoga:\n\n` +
    `• Name: ${cleanName}\n` +
    `• Mode: ${mode === "offline" ? `Offline (${cleanLocation || "Kharghar"})` : "Online Live"}\n` +
    `• Program: ${cleanProgram}\n` +
    `• Frequency: ${preferred_frequency === "3_days" ? "3 Days/Week" : "5 Days/Week"}\n` +
    `• Preferred Days: ${daysString}\n` +
    `• Preferred Time: ${cleanStartTime}` +
    (cleanAltTime ? ` (Alternative: ${cleanAltTime})` : "") + "\n" +
    (cleanReqs ? `• Notes: ${cleanReqs}\n` : "") +
    `\nPlease let me know when this or a similar schedule opens! 🌿`
  );

  return res.status(200).json({
    success: true,
    is_duplicate: isDuplicate,
    message:
      "Thank you for sharing your preferred yoga schedule! We are collecting preferences to introduce new batches based on demand. Our team will contact you when a suitable batch becomes available.",
    whatsapp_url: `https://wa.me/919920155875?text=${waMsg}`,
  });
}
