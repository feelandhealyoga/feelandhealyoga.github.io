import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  MEMBERSHIP_PLANS,
  LOCATIONS,
  BATCHES,
  OFFICIAL_REGISTRATION_URL,
  WHATSAPP_NUMBER,
  REFERRAL_DISCOUNT_AMOUNT,
  BRAND_TAGLINE,
  type MembershipPlan,
} from "@/lib/membership-data";
import {
  getActiveCampaign,
  getPlanPromoCalculation,
  formatINR,
  formatReadableDate,
  type Campaign,
} from "@/lib/campaign-engine";
import { PreferredBatchModal } from "./PreferredBatchModal";
import { MapPin, Calendar, Clock, Check, Sparkles, Gift, ArrowRight, MessageSquare, AlertCircle } from "lucide-react";

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const waLink = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

export const ScheduleSection = () => {
  const [activeTab, setActiveTab] = useState<"group" | "oneone">("group");
  const [mode, setMode] = useState<"offline" | "online">("offline");
  const [duration, setDuration] = useState<"monthly" | "quarterly">("quarterly");
  const [selectedProgram, setSelectedProgram] = useState<"all" | "general_yoga" | "weight_loss">("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [campaign, setCampaign] = useState<Campaign | null>(() => {
    if (typeof window !== "undefined") {
      const testDate = localStorage.getItem("fhy_admin_test_date");
      return getActiveCampaign(testDate || undefined);
    }
    return getActiveCampaign();
  });

  useEffect(() => {
    const handleStorage = () => {
      const testDate = localStorage.getItem("fhy_admin_test_date");
      setCampaign(getActiveCampaign(testDate || undefined));
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Filter plans by mode and selected program
  const filteredPlans = MEMBERSHIP_PLANS.filter(p => {
    if (p.mode !== mode) return false;
    if (selectedProgram !== "all" && p.programId !== selectedProgram) return false;
    return true;
  });

  // Filter batches by mode, location, and program
  const filteredBatches = BATCHES.filter(b => {
    if (b.mode !== mode) return false;
    if (selectedLocation !== "all" && b.locationId !== selectedLocation) return false;
    if (selectedProgram !== "all" && b.programId !== "all" && b.programId !== selectedProgram) return false;
    return true;
  });

  const availableLocations = LOCATIONS.filter(l => l.type === mode);

  return (
    <section id="schedule" className="py-24 px-4 section-saffron yogic-pattern">
      <div className="max-w-6xl mx-auto">
        {/* ── Section Header & Brand Tagline ── */}
        <div className="text-center mb-12">
          <div className="yogic-label mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/70">
            <Sparkles size={13} />
            Memberships &amp; Class Schedule
          </div>
          <h2 className="yogic-section-heading section-title-decor mb-3">
            Find Your Perfect Yoga Practice
          </h2>
          <p className="yogic-section-subheading mt-2 max-w-2xl mx-auto whitespace-pre-line text-sm text-[hsl(20,15%,42%)]">
            {BRAND_TAGLINE}
          </p>
        </div>

        {/* ── Active Promotional Campaign Banner ── */}
        {campaign && campaign.isActive && (
          <div
            className="mb-10 p-5 sm:p-6 rounded-3xl text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-5 border border-amber-300/40 relative overflow-hidden"
            style={{ background: campaign.visual.gradient }}
          >
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 font-black flex items-center justify-center flex-shrink-0 text-2xl shadow-md">
                {campaign.visual.icon || "✨"}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full shadow-xs">
                    {campaign.discountPercent}% OFF ACTIVE
                  </span>
                  <span className="text-xs text-emerald-200">
                    Valid till {formatReadableDate(campaign.endDate)}
                  </span>
                </div>
                <h3
                  className="text-lg sm:text-xl font-bold mt-1 text-white"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {campaign.headline}
                </h3>
                <p className="text-xs sm:text-sm text-emerald-100/90 mt-0.5 leading-relaxed max-w-2xl">
                  {campaign.message}
                </p>
                {campaign.isAdvanceRegistration && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-black/30 border border-amber-400/40 px-3 py-1 rounded-xl">
                    <AlertCircle size={14} className="text-amber-400" />
                    Advance June Booking: No regular sessions in May due to retreat. Commences {campaign.commencementDate || "June 1, 2027"}.
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("open-promotional-popup"))}
              className="flex-shrink-0 w-full sm:w-auto px-6 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm transition-all shadow-md hover:shadow-lg cursor-pointer text-center"
            >
              View Offer Details
            </button>
          </div>
        )}

        {/* ── Main Category Switcher: Group Memberships vs 1-on-1 ── */}
        <div className="flex justify-center gap-2 mb-10 flex-wrap">
          {[
            { id: "group" as const, label: "👥 Group Memberships & Batches" },
            { id: "oneone" as const, label: "🧘 Personal 1-on-1 Sessions" },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-200 border flex-shrink-0 cursor-pointer",
                activeTab === t.id
                  ? "border-transparent shadow-md text-white"
                  : "bg-white/80 border-[hsl(38,25%,82%)] text-[hsl(20,18%,38%)] hover:bg-white"
              )}
              style={
                activeTab === t.id
                  ? {
                      background: "linear-gradient(135deg,hsl(145,38%,35%),hsl(160,40%,44%))",
                      boxShadow: "0 4px 16px hsla(145,38%,35%,0.35)",
                    }
                  : {}
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "group" && (
          <div>
            {/* ── Mode Switcher: Offline Studio vs Online Studio ── */}
            <div className="bg-white/90 p-2 rounded-2xl border border-[hsl(38,25%,86%)] shadow-sm max-w-md mx-auto mb-8 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("offline");
                  setSelectedLocation("all");
                }}
                className={cn(
                  "flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all text-center flex items-center justify-center gap-2 cursor-pointer",
                  mode === "offline"
                    ? "bg-emerald-800 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                <MapPin size={15} /> Offline Kharghar Studio
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("online");
                  setSelectedLocation("all");
                }}
                className={cn(
                  "flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all text-center flex items-center justify-center gap-2 cursor-pointer",
                  mode === "online"
                    ? "bg-emerald-800 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
                Online Live Classes
              </button>
            </div>

            {/* ── Controls Row: Duration (Monthly/Quarterly) & Drop-in Callout ── */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 bg-[hsl(36,50%,98%)] p-4 rounded-2xl border border-[hsl(38,22%,88%)]">
              {/* Program filter chips */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-slate-500 mr-1">Program:</span>
                {[
                  { id: "all", label: "All Plans" },
                  { id: "general_yoga", label: "General Yoga" },
                  { id: "weight_loss", label: "Weight Loss & Fitness" },
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProgram(p.id as any)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer",
                      selectedProgram === p.id
                        ? "bg-emerald-800 text-white border-emerald-800 shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Monthly vs Quarterly toggle */}
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-500">Duration:</span>
                <button
                  type="button"
                  onClick={() => setDuration("monthly")}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer",
                    duration === "monthly" ? "bg-emerald-100 text-emerald-800" : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setDuration("quarterly")}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer",
                    duration === "quarterly" ? "bg-amber-500 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  ⭐ Quarterly (Save Big)
                </button>
              </div>
            </div>

            {/* ── Membership Pricing Cards Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 items-stretch">
              {filteredPlans.map(plan => {
                const promo = getPlanPromoCalculation(plan, campaign);
                const isPromoEligible = promo.isEligible;
                const originalPrice = duration === "quarterly" ? promo.quarterly.originalPrice : promo.monthly.originalPrice;
                const promoPrice = duration === "quarterly" ? promo.quarterly.promotionalPrice : promo.monthly.promotionalPrice;
                const promoSavings = duration === "quarterly" ? promo.quarterly.savings : promo.monthly.savings;
                const regularQuarterlySavings = duration === "quarterly" ? plan.quarterlySavings : 0;
                const perMonthInQuarter = Math.round(promoPrice / 3);

                return (
                  <div
                    key={plan.id}
                    className={cn(
                      "rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 relative bg-white border",
                      plan.isPopular
                        ? "border-emerald-600 shadow-xl ring-2 ring-emerald-500/20"
                        : "border-[hsl(38,25%,86%)] shadow-sm hover:shadow-md"
                    )}
                  >
                    {plan.isPopular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <span className="bg-emerald-700 text-white text-[10px] font-black uppercase tracking-widest px-3.5 py-1 rounded-full shadow-sm">
                          Most Popular
                        </span>
                      </div>
                    )}

                    <div>
                      {/* Frequency Badge & Program */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
                          {plan.frequencyLabel}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {plan.mode === "offline" ? "📍 In-Studio" : "🌐 Live Online"}
                        </span>
                      </div>

                      <h3
                        className="text-xl font-bold text-slate-900 mb-2"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        {plan.name}
                      </h3>

                      {plan.notes && (
                        <p className="text-[11px] text-amber-700 font-medium mb-3 bg-amber-50/70 p-2 rounded-lg border border-amber-200/50">
                          ℹ️ {plan.notes}
                        </p>
                      )}

                      {/* Pricing block */}
                      <div className="my-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-100">
                        {isPromoEligible ? (
                          <div>
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="text-sm font-semibold text-slate-400 line-through">
                                {fmt(originalPrice)}
                              </span>
                              <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full shadow-2xs">
                                20% OFF
                              </span>
                              {campaign && (
                                <span className="text-[10px] text-emerald-700 font-bold truncate">
                                  {campaign.name}
                                </span>
                              )}
                            </div>
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl sm:text-4xl font-extrabold text-emerald-950">
                                {fmt(promoPrice)}
                              </span>
                              <span className="text-xs text-slate-500 font-medium">
                                / {duration === "quarterly" ? "3 months" : "month"}
                              </span>
                            </div>
                            <div className="mt-2 text-xs font-bold text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-lg border border-amber-200">
                              🎉 You Save {fmt(promoSavings)} in INR!
                            </div>
                            {duration === "quarterly" && (
                              <div className="mt-1 text-[11px] text-slate-500">
                                Effective {fmt(perMonthInQuarter)}/month
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                                {fmt(originalPrice)}
                              </span>
                              <span className="text-xs text-slate-500 font-medium">
                                / {duration === "quarterly" ? "3 months" : "month"}
                              </span>
                            </div>
                            {duration === "quarterly" ? (
                              <div className="mt-2 text-xs">
                                <span className="text-slate-600 font-medium">
                                  Effective {fmt(perMonthInQuarter)}/month
                                </span>{" "}
                                ·{" "}
                                <span className="font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                                  Save {fmt(regularQuarterlySavings)}
                                </span>
                              </div>
                            ) : (
                              <div className="mt-2 text-xs text-slate-500">
                                Or choose <strong>Quarterly</strong> to save up to {fmt(plan.quarterlySavings)}!
                              </div>
                            )}
                          </div>
                        )}

                        <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                          <span>Single Drop-in Session:</span>
                          <span className="font-bold text-slate-800">
                            {fmt(plan.dropInPrice)} / class{" "}
                            <span className="text-[10px] text-slate-400 font-normal">(Excluded from promo)</span>
                          </span>
                        </div>
                      </div>

                      {/* Feature checklist */}
                      <ul className="space-y-2 mb-6">
                        {plan.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                            <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px]">
                              ✓
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* CTAs: WhatsApp Enquiry & Official Registration */}
                    <div className="space-y-2 pt-2">
                      <a
                        href={waLink(
                          isPromoEligible && campaign
                            ? `Namaste Team Feel & Heal Yoga! 🙏 I want to claim the ${campaign.name} (20% OFF) for ${plan.name} (${duration.toUpperCase()} plan: original ${fmt(originalPrice)}, discounted to ${fmt(promoPrice)}, saving ${fmt(promoSavings)}). Can you share batch availability?`
                            : `Namaste Team Feel & Heal Yoga! 🙏 I am interested in enrolling in the ${plan.name} (${duration.toUpperCase()} plan: ${fmt(originalPrice)}). Can you share batch availability and admission details?`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 px-4 rounded-full font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-2 transition-all hover:opacity-90 shadow-md cursor-pointer"
                        style={{
                          background: isPromoEligible
                            ? "linear-gradient(135deg, hsl(38, 90%, 48%), hsl(25, 95%, 48%))"
                            : "linear-gradient(135deg,hsl(145,45%,34%),hsl(160,42%,44%))",
                          color: isPromoEligible ? "#0f172a" : "#ffffff",
                        }}
                      >
                        <MessageSquare size={15} />
                        {isPromoEligible ? "JOIN NOW WITH 20% OFF" : "Enquire on WhatsApp"}
                      </a>

                      <a
                        href={OFFICIAL_REGISTRATION_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 rounded-full font-semibold text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        Official Registration Form <ArrowRight size={13} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Referral Discount Callout ── */}
            <div className="mb-12 rounded-3xl p-6 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                  <Gift size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-base text-amber-950">
                    Referral Benefit: Save an Extra {fmt(REFERRAL_DISCOUNT_AMOUNT)}!
                  </h4>
                  <p className="text-xs text-amber-800 leading-relaxed mt-0.5">
                    Joining through a friend or current member? Provide your referrer's name or code during enquiry. Discount applied upon admin verification.
                  </p>
                </div>
              </div>
              <a
                href={waLink(
                  `Hi Team Feel & Heal Yoga! 🙏 I have a referral code/name and would like to claim the ₹500 referral discount on membership.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 px-5 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-sm"
              >
                Claim Referral Discount
              </a>
            </div>

            {/* ── Active Batches & Locations Section ── */}
            <div className="mb-12">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3
                    className="text-2xl font-bold text-slate-900"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Active Batch Schedules
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Select your preferred schedule or request custom timings if none fit your routine.
                  </p>
                </div>

                {/* Location Filter */}
                {mode === "offline" && (
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => setSelectedLocation("all")}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
                        selectedLocation === "all"
                          ? "bg-emerald-800 text-white border-emerald-800"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      )}
                    >
                      All Locations
                    </button>
                    {availableLocations.map(loc => (
                      <button
                        key={loc.id}
                        onClick={() => setSelectedLocation(loc.id)}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
                          selectedLocation === loc.id
                            ? "bg-emerald-800 text-white border-emerald-800"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        )}
                      >
                        {loc.shortName}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Batches Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredBatches.map(batch => (
                  <div
                    key={batch.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                          {batch.frequency === "3_days" ? "3 Days / Wk" : "5 Days / Wk"}
                        </span>
                        {batch.badge && (
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/50">
                            {batch.badge}
                          </span>
                        )}
                      </div>

                      <h4 className="font-bold text-slate-900 text-base mb-1">{batch.name}</h4>
                      <div className="space-y-1.5 text-xs text-slate-600 my-3">
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-emerald-700" />
                          <span className="font-semibold text-slate-800">{batch.timing}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-slate-400" />
                          <span>{batch.days}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={14} className="text-slate-400" />
                          <span className="truncate">{batch.locationName}</span>
                        </div>
                      </div>

                      <div className="text-xs pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-slate-500">Plan Rate:</span>
                        <span className="font-bold text-emerald-800">
                          {fmt(batch.monthlyPrice)}/mo · {fmt(batch.quarterlyPrice)}/qtr
                        </span>
                      </div>
                    </div>

                    <a
                      href={waLink(
                        `Namaste! 🙏 I am interested in joining the ${batch.name} (${batch.timing}, ${batch.days}) at ${batch.locationName}. Please share slot availability.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 w-full py-2 px-3 rounded-xl text-center text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-all cursor-pointer block"
                    >
                      Book This Batch →
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Request Preferred Batch Banner ── */}
            <div className="rounded-3xl p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-900/60 mb-2">
                  <Sparkles size={13} /> Cannot find a suitable batch?
                </div>
                <h3
                  className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Request Your Preferred Batch
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  We collect community timing preferences to launch new batches in Kharghar and Online based on demand. Share your schedule and our team will get in touch!
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsBatchModalOpen(true)}
                className="flex-shrink-0 px-8 py-3.5 rounded-full font-bold text-sm bg-amber-400 text-slate-950 hover:bg-amber-300 transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                🌿 Request Preferred Batch
              </button>
            </div>
          </div>
        )}

        {/* ── 1-on-1 Sessions Tab ── */}
        {activeTab === "oneone" && <OneOnOneSection />}
      </div>

      {/* Preferred Batch Request Modal */}
      <PreferredBatchModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        initialMode={mode}
      />
    </section>
  );
};

/* ── 1-on-1 Section ── */
const ONE_ON_ONE_PROGRAMS = [
  {
    icon: "🤰",
    title: "Pregnancy Yoga",
    subtitle: "Pre & Post Natal Care",
    desc: "Gentle, safe yoga tailored for expectant and new mothers. Focuses on breathing, pelvic strength, and emotional calm through every trimester.",
    tag: "Special Program",
    tagColor: "hsl(340,45%,55%)",
  },
  {
    icon: "🔥",
    title: "Weight Loss & Metabolism",
    subtitle: "Fat Burn & Body Toning",
    desc: "Dynamic yoga flows combined with bodyweight functional training and personalized nutrition guidance to sustainably shed weight.",
    tag: "Weight Management",
    tagColor: "hsl(25,80%,48%)",
  },
  {
    icon: "🌿",
    title: "Therapy Yoga",
    subtitle: "Chronic Health & Healing",
    desc: "Tailored therapeutic yoga for PCOD/PCOS, thyroid, diabetes, back pain, cervical spondylosis, or mobility limitations. 100% customized.",
    tag: "Health & Healing",
    tagColor: "hsl(145,38%,38%)",
  },
  {
    icon: "🏃‍♂️",
    title: "General Fitness & Mobility",
    subtitle: "Strength & Flexibility",
    desc: "Build stamina, improve joint mobility, correct postural imbalances, and relieve desk-job stiffness. Ideal for all fitness levels.",
    tag: "Fitness",
    tagColor: "hsl(200,55%,44%)",
  },
];

const OneOnOneSection = () => (
  <div>
    <p className="text-center text-sm text-[hsl(20,15%,44%)] italic mb-8 max-w-xl mx-auto">
      Completely personalised sessions guided by certified teachers — timing is flexible and set by mutual convenience (Mon–Sat, 6:00 AM – 7:00 PM).
    </p>

    <div className="grid sm:grid-cols-2 gap-6">
      {ONE_ON_ONE_PROGRAMS.map((prog, i) => (
        <div
          key={i}
          className="bg-white rounded-3xl border border-[hsl(38,25%,88%)] overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
        >
          <div className="h-1.5" style={{ background: prog.tagColor }} />
          <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
            <div>
              <span
                className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mb-3"
                style={{ background: `${prog.tagColor}15`, color: prog.tagColor }}
              >
                {prog.tag}
              </span>
              <div className="text-4xl mb-3">{prog.icon}</div>
              <h3
                className="text-xl font-bold text-slate-900 mb-1"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {prog.title}
              </h3>
              <p className="text-xs font-semibold text-slate-500 mb-3">{prog.subtitle}</p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                {prog.desc}
              </p>
            </div>

            <a
              href={waLink(
                `Namaste! 🙏 I am interested in Personal 1-on-1 Sessions for ${prog.title}. Please share teacher availability and introductory details.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-full text-xs font-bold text-white text-center flex items-center justify-center gap-2 transition-all hover:opacity-90 shadow-sm cursor-pointer"
              style={{ background: prog.tagColor }}
            >
              <MessageSquare size={14} /> Consult Teacher on WhatsApp
            </a>
          </div>
        </div>
      ))}
    </div>
  </div>
);
