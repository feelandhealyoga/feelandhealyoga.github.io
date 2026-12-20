// ═══════════════════════════════════════════════════════════════════════════════
// API: /api/campaigns
// Serves scheduled campaigns, active campaign, promotional calculations & validation
// ═══════════════════════════════════════════════════════════════════════════════

import {
  ALL_SCHEDULED_CAMPAIGNS,
  getActiveCampaign,
  getAllPlansPromoCalculation,
  getDynamicStartingPrice,
  calculatePromotionalPrice,
  calculateCustomerSavings,
  getCurrentKolkataDate,
  formatINR,
  formatReadableDate,
  isMay2027AdvanceBooking,
} from '../src/lib/campaign-engine.js';
import { MEMBERSHIP_PLANS, OFFICIAL_REGISTRATION_URL, WHATSAPP_NUMBER } from '../src/lib/membership-data.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  // ── GET: Return Campaigns & Promotional Pricing ──
  if (req.method === 'GET') {
    const { date, campaignId } = req.query || {};
    const referenceDate = typeof date === 'string' && date ? date : getCurrentKolkataDate();

    let targetCampaign = null;
    if (campaignId) {
      targetCampaign = ALL_SCHEDULED_CAMPAIGNS.find(c => c.id === campaignId) || null;
    } else {
      targetCampaign = getActiveCampaign(referenceDate);
    }

    const calculatedPlans = getAllPlansPromoCalculation(targetCampaign);
    const startingPrice = getDynamicStartingPrice(targetCampaign);
    const isMayAdvance = isMay2027AdvanceBooking(targetCampaign, referenceDate);

    return res.status(200).json({
      success: true,
      currentKolkataDate: referenceDate,
      activeCampaign: targetCampaign,
      isMayAdvanceRegistration: isMayAdvance,
      startingPrice,
      formattedStartingPrice: formatINR(startingPrice),
      plans: calculatedPlans,
      allScheduledCampaigns: ALL_SCHEDULED_CAMPAIGNS.map(c => ({
        id: c.id,
        name: c.name,
        headline: c.headline,
        theme: c.theme,
        startDate: c.startDate,
        endDate: c.endDate,
        discountPercent: c.discountPercent,
        isActive: c.isActive,
        isAdvanceRegistration: c.isAdvanceRegistration || false,
        commencementDate: c.commencementDate || null,
        formattedExpiry: formatReadableDate(c.endDate),
      })),
      timestamp: new Date().toISOString(),
    });
  }

  // ── POST: Server-side Promotional Validation for Registration & Checkout ──
  if (req.method === 'POST') {
    const {
      plan_id = '',
      duration = 'monthly', // 'monthly' | 'quarterly'
      campaign_id = '',
      custom_date = '',
    } = req.body || {};

    const plan = MEMBERSHIP_PLANS.find(p => p.id === plan_id);
    if (!plan) {
      return res.status(400).json({ error: 'Invalid membership plan selected.' });
    }

    if (duration !== 'monthly' && duration !== 'quarterly') {
      return res.status(400).json({
        error: 'Promotional discounts are strictly limited to monthly and quarterly memberships. Special durations are excluded.',
      });
    }

    const checkDate = custom_date || getCurrentKolkataDate();
    let campaign = null;

    if (campaign_id) {
      campaign = ALL_SCHEDULED_CAMPAIGNS.find(c => c.id === campaign_id);
    } else {
      campaign = getActiveCampaign(checkDate);
    }

    if (!campaign || !campaign.isActive) {
      // Restore regular pricing
      const regularPrice = duration === 'quarterly' ? plan.quarterlyPrice : plan.monthlyPrice;
      return res.status(200).json({
        success: true,
        isPromoApplied: false,
        reason: 'No active promotional campaign found for this date. Regular pricing restored.',
        planId: plan.id,
        planName: plan.name,
        duration,
        originalPrice: regularPrice,
        discountAmount: 0,
        finalPayablePrice: regularPrice,
        formattedOriginalPrice: formatINR(regularPrice),
        formattedDiscountAmount: formatINR(0),
        formattedFinalPrice: formatINR(regularPrice),
        registrationUrl: OFFICIAL_REGISTRATION_URL,
      });
    }

    // Check expiry
    if (checkDate < campaign.startDate || checkDate > campaign.endDate) {
      const regularPrice = duration === 'quarterly' ? plan.quarterlyPrice : plan.monthlyPrice;
      return res.status(200).json({
        success: true,
        isPromoApplied: false,
        reason: `Promotional campaign "${campaign.name}" expired on ${formatReadableDate(campaign.endDate)}. Regular pricing restored.`,
        planId: plan.id,
        planName: plan.name,
        duration,
        originalPrice: regularPrice,
        discountAmount: 0,
        finalPayablePrice: regularPrice,
        formattedOriginalPrice: formatINR(regularPrice),
        formattedDiscountAmount: formatINR(0),
        formattedFinalPrice: formatINR(regularPrice),
        registrationUrl: OFFICIAL_REGISTRATION_URL,
      });
    }

    // Check duration eligibility if restricted
    if (campaign.eligibleDurations && !campaign.eligibleDurations.includes(duration)) {
      const regularPrice = duration === 'quarterly' ? plan.quarterlyPrice : plan.monthlyPrice;
      return res.status(200).json({
        success: true,
        isPromoApplied: false,
        reason: `The ${campaign.discountPercent}% promotional discount applies only to ${campaign.eligibleDurations.join(', ')} memberships. Regular pricing applies.`,
        planId: plan.id,
        planName: plan.name,
        duration,
        originalPrice: regularPrice,
        discountAmount: 0,
        finalPayablePrice: regularPrice,
        formattedOriginalPrice: formatINR(regularPrice),
        formattedDiscountAmount: formatINR(0),
        formattedFinalPrice: formatINR(regularPrice),
        registrationUrl: OFFICIAL_REGISTRATION_URL,
      });
    }

    // Check plan eligibility
    if (!campaign.eligiblePlans.includes(plan.id)) {
      const regularPrice = duration === 'quarterly' ? plan.quarterlyPrice : plan.monthlyPrice;
      return res.status(200).json({
        success: true,
        isPromoApplied: false,
        reason: `The selected plan is not eligible for the ${campaign.discountPercent}% promotional discount. Regular pricing applies.`,
        planId: plan.id,
        planName: plan.name,
        duration,
        originalPrice: regularPrice,
        discountAmount: 0,
        finalPayablePrice: regularPrice,
        formattedOriginalPrice: formatINR(regularPrice),
        formattedDiscountAmount: formatINR(0),
        formattedFinalPrice: formatINR(regularPrice),
        registrationUrl: OFFICIAL_REGISTRATION_URL,
      });
    }

    // Apply exact campaign discount percentage
    const originalPrice = duration === 'quarterly' ? plan.quarterlyPrice : plan.monthlyPrice;
    const finalPrice = calculatePromotionalPrice(originalPrice, campaign.discountPercent);
    const savings = calculateCustomerSavings(originalPrice, finalPrice);

    return res.status(200).json({
      success: true,
      isPromoApplied: true,
      campaignId: campaign.id,
      campaignName: campaign.name,
      discountPercent: campaign.discountPercent,
      planId: plan.id,
      planName: plan.name,
      duration,
      originalPrice,
      discountAmount: savings,
      finalPayablePrice: finalPrice,
      formattedOriginalPrice: formatINR(originalPrice),
      formattedDiscountAmount: formatINR(savings),
      formattedFinalPrice: formatINR(finalPrice),
      isAdvanceRegistration: campaign.isAdvanceRegistration || false,
      commencementDate: campaign.commencementDate || null,
      expiryDate: campaign.endDate,
      formattedExpiry: formatReadableDate(campaign.endDate),
      registrationUrl: OFFICIAL_REGISTRATION_URL,
      whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Namaste! 🙏 I am registering with the active ${campaign.name} (${campaign.discountPercent}% OFF) for ${plan.name} (${duration.toUpperCase()}: ${formatINR(originalPrice)} -> ${formatINR(finalPrice)}, saving ${formatINR(savings)}). Please confirm admission!`
      )}`,
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
