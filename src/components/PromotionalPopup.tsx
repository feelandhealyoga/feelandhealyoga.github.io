import { useState, useEffect } from "react";
import {
  getActiveCampaign,
  getAllPlansPromoCalculation,
  getDynamicStartingPrice,
  formatINR,
  formatReadableDate,
  buildPromotionalWhatsAppUrl,
  type Campaign,
  type PlanPromoCalculation,
} from "@/lib/campaign-engine";
import { isGivingBackEventActive } from "@/lib/events-data";
import { MEMBERSHIP_PLANS, OFFICIAL_REGISTRATION_URL, BRAND_TAGLINE } from "@/lib/membership-data";
import { X, Sparkles, Check, ArrowRight, MessageSquare, AlertCircle, Calendar, ChevronDown, ChevronUp } from "lucide-react";

export const PromotionalPopup = () => {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isBannerVisible, setIsBannerVisible] = useState(false);
  const [duration, setDuration] = useState<"monthly" | "quarterly">("monthly");
  const [showTerms, setShowTerms] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("offline_general_5d");

  useEffect(() => {
    // Resolve active campaign (check localStorage for admin simulation/testing or live date)
    const storedDate = typeof window !== "undefined" ? localStorage.getItem("fhy_admin_test_date") : null;
    const active = getActiveCampaign(storedDate || undefined);
    setCampaign(active);

    if (active) {
      // If Giving Back community event is active, prioritize it as the primary popup
      // and keep the promotional offer accessible via bottom banner/re-open buttons
      const isGivingBackActive = isGivingBackEventActive(storedDate || undefined);
      if (isGivingBackActive) {
        setIsBannerVisible(true);
      } else {
        // Check if user dismissed it in this session
        const dismissed = typeof window !== "undefined" ? sessionStorage.getItem(`fhy_promo_dismissed_${active.id}`) : null;
        if (!dismissed) {
          // Show after 2 seconds on first visit
          const timer = setTimeout(() => {
            setIsOpen(true);
          }, 1800);
          return () => clearTimeout(timer);
        } else {
          // Banner remains visible if previously dismissed
          setIsBannerVisible(true);
        }
      }
    }

    // Global event listener to re-open popup from banner or chatbot
    const handleOpen = () => {
      setIsOpen(true);
      setIsBannerVisible(false);
    };

    window.addEventListener("open-promotional-popup", handleOpen);
    return () => window.removeEventListener("open-promotional-popup", handleOpen);
  }, []);

  if (!campaign || !campaign.isActive) return null;

  const promoPlans = getAllPlansPromoCalculation(campaign).filter((p) => p.isEligible);
  const startingPrice = getDynamicStartingPrice(campaign);
  const selectedPlanObj = MEMBERSHIP_PLANS.find((p) => p.id === selectedPlanId) || MEMBERSHIP_PLANS[0];

  const handleClose = () => {
    setIsOpen(false);
    setIsBannerVisible(true);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`fhy_promo_dismissed_${campaign.id}`, "true");
    }
  };

  const handleOpenModal = () => {
    setIsOpen(true);
    setIsBannerVisible(false);
  };

  return (
    <>
      {/* ── 1. COMPACT HOMEPAGE BANNER (Shown after closing popup or on revisit) ── */}
      {isBannerVisible && !isOpen && (
        <aside
          role="region"
          aria-label="Promotional Announcement"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 max-w-lg bg-emerald-950/95 text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl backdrop-blur-md border border-amber-400/40 animate-in fade-in slide-in-from-bottom-5 duration-300"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0 text-base">
                {campaign.visual.icon || "✨"}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded">
                    {campaign.discountPercent}% OFF
                  </span>
                  <span className="text-[11px] text-emerald-300 truncate font-semibold">
                    {campaign.name}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
                  {campaign.discountPercent}% OFF Group Yoga Memberships — Starting at {formatINR(startingPrice)}/month.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={handleOpenModal}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition-all cursor-pointer shadow-sm"
              >
                View Offer
              </button>
              <button
                type="button"
                onClick={() => setIsBannerVisible(false)}
                className="p-1 rounded-md text-emerald-300 hover:text-white transition-colors cursor-pointer"
                title="Hide Banner"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* ── 2. FULL PROMOTIONAL POPUP MODAL ── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-emerald-900/20 max-h-[92vh] flex flex-col"
            style={{
              boxShadow: "0 25px 50px -12px rgba(16, 42, 29, 0.45)",
            }}
          >
            {/* Header with Visual Gradient */}
            <div
              className="p-5 sm:p-6 text-white relative flex-shrink-0"
              style={{ background: campaign.visual.gradient }}
            >
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-all cursor-pointer"
                aria-label="Close promotion popup"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 shadow-sm">
                  <Sparkles size={12} />
                  {campaign.visual.badge || `${campaign.discountPercent}% OFF OFFER`}
                </span>
                <span className="text-xs text-emerald-200">
                  Valid till {formatReadableDate(campaign.endDate)}
                </span>
              </div>

              {/* Feel & Heal Yoga Brand Logo / Identity */}
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-lg shadow-inner">
                  🧘
                </span>
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-amber-300 font-bold">
                    Feel &amp; Heal Yoga · Studio &amp; Online
                  </h4>
                  <p className="text-[10px] text-emerald-200/90 font-medium">
                    Kharghar, Navi Mumbai
                  </p>
                </div>
              </div>

              {/* Prominent 20% OFF Headline */}
              <h2
                className="text-xl sm:text-2xl font-bold leading-tight mt-2 text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {campaign.headline}
              </h2>

              <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-xl leading-relaxed">
                {campaign.message}
              </p>

              {/* Special notice for May 2027 Advance Booking */}
              {campaign.isAdvanceRegistration && (
                <div className="mt-3 p-2.5 rounded-xl bg-blue-950/60 border border-blue-400/40 flex items-start gap-2 text-xs text-blue-100">
                  <AlertCircle size={15} className="flex-shrink-0 text-amber-300 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-300">Advance June Admission Notice:</span>{" "}
                    No regular group sessions in May 2027. Lock in your spot for June now at 20% OFF. Regular classes commence {campaign.commencementDate || "June 1, 2027"}!
                  </div>
                </div>
              )}
            </div>

            {/* Scrollable Modal Content: Pricing Cards */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              {/* Duration Switcher */}
              <div className="flex items-center justify-between gap-2 bg-slate-100 p-1.5 rounded-2xl max-w-xs mx-auto">
                <button
                  type="button"
                  onClick={() => setDuration("monthly")}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-center ${
                    duration === "monthly"
                      ? "bg-white text-emerald-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setDuration("quarterly")}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    duration === "quarterly"
                      ? "bg-amber-500 text-slate-950 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  ⭐ Quarterly (Max Savings)
                </button>
              </div>

              {/* Pricing Cards: Compact grid for mobile and desktop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {promoPlans.slice(0, 3).map((calc) => {
                  const isSelected = selectedPlanId === calc.planId;
                  const priceData = duration === "quarterly" ? calc.quarterly : calc.monthly;

                  return (
                    <div
                      key={calc.planId}
                      onClick={() => setSelectedPlanId(calc.planId)}
                      className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between relative ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500/30 shadow-md"
                          : "border-slate-200 bg-white hover:border-slate-300 shadow-xs"
                      }`}
                    >
                      {calc.isPopular && (
                        <span className="absolute -top-2.5 right-3 bg-emerald-700 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                          Popular
                        </span>
                      )}

                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
                            {calc.frequencyLabel}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {calc.mode === "offline" ? "📍 Studio" : "🌐 Online"}
                          </span>
                        </div>

                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-1 mt-1">
                          {calc.planName}
                        </h4>

                        {/* Price Presentation with Strikethrough & Savings */}
                        <div className="mt-2.5 mb-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xs text-slate-400 line-through">
                              {priceData.formattedOriginal}
                            </span>
                            <span className="text-xl sm:text-2xl font-black text-emerald-950">
                              {priceData.formattedPromo}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                              20% OFF
                            </span>
                          </div>
                          <div className="text-[11px] font-bold text-amber-700 mt-1">
                            You Save {priceData.formattedSavings}!
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {duration === "quarterly" ? "Billed quarterly (3 months)" : "Billed monthly"}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Drop-in: {formatINR(calc.dropInPrice)}</span>
                        <span className={`font-bold ${isSelected ? "text-emerald-700" : "text-slate-400"}`}>
                          {isSelected ? "Selected ✓" : "Select"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Excluded Services & Note */}
              <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200/60 text-[11px] text-amber-900 flex items-start gap-2">
                <span className="text-sm">ℹ️</span>
                <div>
                  <strong>Excluded from promotion:</strong> Single drop-in sessions ({formatINR(199)}), 1-on-1 personal training, and specialized workshops maintain standard pricing unless configured.
                </div>
              </div>

              {/* Terms and Conditions Accordion */}
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <button
                  type="button"
                  onClick={() => setShowTerms(!showTerms)}
                  className="w-full px-3 py-2 bg-slate-50 flex items-center justify-between font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <span>Terms &amp; Conditions ({campaign.terms.length} points)</span>
                  {showTerms ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {showTerms && (
                  <ul className="p-3 space-y-1.5 bg-white text-[11px] text-slate-600 list-disc list-inside">
                    {campaign.terms.map((term, i) => (
                      <li key={i}>{term}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Modal Footer: Action CTAs */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex-shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-slate-500 text-center sm:text-left">
                Selected: <strong className="text-slate-800">{selectedPlanObj.name}</strong> ({duration})
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 transition-all cursor-pointer"
                >
                  Maybe Later
                </button>

                <a
                  href={buildPromotionalWhatsAppUrl(selectedPlanObj, duration, campaign)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-full font-black text-xs sm:text-sm text-slate-950 bg-amber-400 hover:bg-amber-300 transition-all flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg cursor-pointer"
                >
                  <MessageSquare size={14} />
                  JOIN NOW WITH 20% OFF
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
