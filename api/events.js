// ═══════════════════════════════════════════════════════════════════════════════
// API: /api/events
// Serves Feel & Heal Yoga community event data & participant intent registration
// ═══════════════════════════════════════════════════════════════════════════════

import {
  GIVING_BACK_EVENT,
  isGivingBackEventActive,
  getGivingBackDetails,
  buildGivingBackWhatsAppUrl,
} from '../src/lib/events-data.js';

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // ── GET: Return event status and details ──
  if (req.method === 'GET') {
    const { date, id } = req.query || {};
    const referenceDate = typeof date === 'string' && date ? date : undefined;

    if (id && id !== GIVING_BACK_EVENT.id) {
      return res.status(404).json({
        success: false,
        error: `Event '${id}' not found.`,
      });
    }

    const eventDetails = getGivingBackDetails(referenceDate);

    return res.status(200).json({
      success: true,
      event: eventDetails,
      whatsappGroupUrl: eventDetails.whatsappGroupUrl,
      whatsappFallbackUrl: eventDetails.whatsappFallbackUrl,
    });
  }

  // ── POST: Record participant intent / RSVP ──
  if (req.method === 'POST') {
    const {
      name,
      phone,
      preference = 'volunteer',
      notes = '',
    } = req.body || {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid full name.',
      });
    }

    const cleanPhone = typeof phone === 'string' ? phone.replace(/[\s\-()+]/g, '') : '';
    if (!cleanPhone || cleanPhone.length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid 10-digit mobile number.',
      });
    }

    const validPreferences = ['volunteer', 'contribute', 'attend'];
    const chosenPref = validPreferences.includes(preference) ? preference : 'volunteer';

    const waRedirectUrl = buildGivingBackWhatsAppUrl(chosenPref);

    // Asynchronously forward to notification webhook (FormSubmit)
    try {
      fetch('https://formsubmit.co/ajax/vishalnair198@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `❤️ Giving Back Initiative RSVP — ${name.trim()} (${cleanPhone})`,
          _template: 'table',
          'Name': name.trim(),
          'Mobile': cleanPhone,
          'Preference': chosenPref.toUpperCase(),
          'Notes': notes.trim() || 'N/A',
          'Event': GIVING_BACK_EVENT.title,
          'Date': GIVING_BACK_EVENT.displayDate,
          'Time': GIVING_BACK_EVENT.displayTime,
          'Location': GIVING_BACK_EVENT.location,
          'Submitted At': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        }),
      }).catch(() => {
        // Silent catch for background notification delivery
      });
    } catch {
      // Safe fallback
    }

    return res.status(200).json({
      success: true,
      message: 'Thank you for joining our Giving Back initiative! We look forward to seeing you.',
      preference: chosenPref,
      whatsappGroupUrl: GIVING_BACK_EVENT.whatsappGroupUrl,
      whatsappRedirectUrl: waRedirectUrl,
    });
  }

  return res.status(405).json({
    success: false,
    error: 'Method not allowed',
  });
}
