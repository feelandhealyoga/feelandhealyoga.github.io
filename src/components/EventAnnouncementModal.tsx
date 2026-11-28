import { useState, useEffect, useCallback } from "react";
import {
  GIVING_BACK_EVENT,
  isGivingBackEventActive,
  type GivingBackEvent,
} from "@/lib/events-data";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Heart,
  HandHeart,
  Gift,
  Users,
  MessageSquare,
  Sparkles,
} from "lucide-react";

export const EventAnnouncementModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [eventData] = useState<GivingBackEvent>(GIVING_BACK_EVENT);
  const [imgError, setImgError] = useState(false);

  // Close handler
  const handleClose = useCallback(() => {
    setIsOpen(false);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`fhy_giving_back_dismissed_v2_${eventData.id}`, "true");
    }
    document.body.style.overflow = "";
  }, [eventData.id]);

  useEffect(() => {
    // 1. Verify that event is active (before 1st Dec 2026, 10:30 AM IST)
    if (!isGivingBackEventActive()) {
      return;
    }

    // 2. Check sessionStorage so it displays maximum once per browser session
    const isDismissed =
      typeof window !== "undefined"
        ? sessionStorage.getItem(`fhy_giving_back_dismissed_v2_${eventData.id}`)
        : null;

    // Check if URL has ?event=giving_back to force open
    const forceOpen = typeof window !== "undefined" && window.location.search.includes("event=giving_back");

    if (isDismissed && !forceOpen) {
      return;
    }

    // 3. Automatically appear promptly after homepage loads
    const timer = setTimeout(() => {
      setIsOpen(true);
      document.body.style.overflow = "hidden";
    }, 600);

    // 4. Keyboard dismissal with Escape key
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    // 5. Custom event listener to re-open modal (e.g. from Yogi AI or announcements)
    const handleOpenEventModal = () => {
      if (isGivingBackEventActive()) {
        setIsOpen(true);
        document.body.style.overflow = "hidden";
      }
    };
    window.addEventListener("open-giving-back-modal", handleOpenEventModal);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-giving-back-modal", handleOpenEventModal);
      document.body.style.overflow = "";
    };
  }, [eventData.id, handleClose]);

  if (!isOpen || !isGivingBackEventActive()) {
    return null;
  }

  const handleJoinInitiative = () => {
    // Redirect to configurable WhatsApp event group URL
    window.open(eventData.whatsappGroupUrl || eventData.whatsappFallbackUrl, "_blank", "noopener,noreferrer");
    handleClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="giving-back-title"
      className="fixed inset-0 z-[999999] flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
      onClick={(e) => {
        // Dismiss when clicking outside modal box
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        className="relative w-full max-w-[760px] bg-[hsl(36,50%,98%)] rounded-3xl shadow-2xl overflow-hidden border border-emerald-900/15 max-h-[92vh] flex flex-col md:flex-row animate-in zoom-in-95 duration-300"
        style={{
          boxShadow: "0 25px 60px -15px rgba(27, 67, 50, 0.4)",
        }}
      >
        {/* Close Button in Top-Right */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close announcement"
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/25 hover:bg-black/45 md:bg-stone-200/80 md:hover:bg-stone-300 text-white md:text-stone-700 flex items-center justify-center transition-all cursor-pointer shadow-sm"
        >
          <X size={17} />
        </button>

        {/* ── LEFT COLUMN: Event Imagery & Companionship Visual (Desktop 38%, Mobile compact top) ── */}
        <div className="relative w-full md:w-[38%] min-h-[160px] sm:min-h-[200px] md:min-h-full bg-gradient-to-br from-[#1b4332] via-[#2d6a4f] to-[#1b4332] text-white flex flex-col justify-between p-5 overflow-hidden flex-shrink-0">
          {/* Subtle Background Pattern & Soft Glow */}
          <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-300 to-transparent" />

          {/* Photograph or Warm Companionship Visual */}
          {!imgError ? (
            <img
              src={eventData.image}
              alt="Companionship with Senior Citizens"
              onError={() => setImgError(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay transition-opacity"
              loading="lazy"
            />
          ) : null}

          {/* Top Brand Pill & Anniversary Ribbon */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold text-emerald-100 border border-white/20">
              <span>🌿</span>
              <span>Feel &amp; Heal Yoga</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-xs">
              <Sparkles size={11} /> 3rd Year
            </span>
          </div>

          {/* Center Graphic / Warm Companionship Motif */}
          <div className="relative z-10 my-auto py-3 text-center md:text-left">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center mb-3 shadow-md mx-auto md:mx-0">
              <HandHeart className="text-amber-300 w-8 h-8 md:w-9 md:h-9" />
            </div>
            <p className="text-[11px] uppercase tracking-widest text-amber-300 font-black mb-1">
              Community Outreach
            </p>
            <h3
              className="text-lg md:text-xl font-bold leading-tight text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Touching Lives with Love &amp; Mindfulness
            </h3>
            <p className="text-xs text-emerald-100/90 mt-1.5 hidden md:block leading-relaxed">
              Bringing smiles, wellness, and companionship to senior citizens at Kharghar.
            </p>
          </div>

          {/* Bottom Warm Gratitude Note */}
          <div className="relative z-10 hidden md:block pt-3 border-t border-white/15 text-[11px] text-emerald-200/90 font-medium italic">
            “True wellness is when we share our peace with those who nurtured generations.” 🙏
          </div>
        </div>

        {/* ── RIGHT COLUMN: Content, Details & Action CTAs ── */}
        <div className="w-full md:w-[62%] p-5 sm:p-6 md:p-7 overflow-y-auto flex flex-col justify-between">
          <div>
            {/* Header Badge & Title */}
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                <Heart size={11} className="fill-rose-500 text-rose-500" />
                Giving Back Initiative
              </span>
            </div>

            <h2
              id="giving-back-title"
              className="text-2xl sm:text-3xl font-extrabold text-[#1b4332] leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {eventData.title}
            </h2>

            <p className="text-xs sm:text-sm font-semibold text-amber-800 mt-1">
              {eventData.subtitle}
            </p>

            <p className="text-xs sm:text-[13px] text-stone-600 mt-2 leading-relaxed">
              {eventData.description}
            </p>

            {/* Event Details Grid (Date, Time, Location) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-4 bg-emerald-50/70 p-3 sm:p-3.5 rounded-2xl border border-emerald-100">
              <div className="flex items-center sm:flex-col sm:items-start gap-2.5 sm:gap-1">
                <div className="w-7 h-7 rounded-lg bg-[#1b4332] text-amber-300 flex items-center justify-center flex-shrink-0">
                  <Calendar size={14} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                    Date
                  </span>
                  <span className="text-xs font-bold text-stone-800">
                    {eventData.displayDate}
                  </span>
                </div>
              </div>

              <div className="flex items-center sm:flex-col sm:items-start gap-2.5 sm:gap-1">
                <div className="w-7 h-7 rounded-lg bg-[#1b4332] text-amber-300 flex items-center justify-center flex-shrink-0">
                  <Clock size={14} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                    Time
                  </span>
                  <span className="text-xs font-bold text-stone-800">
                    {eventData.displayTime}
                  </span>
                </div>
              </div>

              <div className="flex items-center sm:flex-col sm:items-start gap-2.5 sm:gap-1">
                <div className="w-7 h-7 rounded-lg bg-[#1b4332] text-amber-300 flex items-center justify-center flex-shrink-0">
                  <MapPin size={14} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                    Location
                  </span>
                  <span className="text-xs font-bold text-stone-800">
                    {eventData.location}
                  </span>
                </div>
              </div>
            </div>

            {/* Participation Options (Volunteer, Contribute, Be There) */}
            <div className="mb-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">
                How You Can Be a Part:
              </p>
              <div className="space-y-1.5">
                {eventData.participationOptions.map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-start gap-2.5 p-2 rounded-xl bg-white border border-stone-200/80 text-xs text-stone-700 hover:border-emerald-300 transition-colors"
                  >
                    <span className="w-5 h-5 rounded-md bg-emerald-100/80 text-[#1b4332] flex items-center justify-center flex-shrink-0 mt-0.5">
                      {opt.id === "volunteer" && <HandHeart size={13} />}
                      {opt.id === "contribute" && <Gift size={13} />}
                      {opt.id === "attend" && <Users size={13} />}
                    </span>
                    <div>
                      <strong className="text-stone-900 font-bold">{opt.label}</strong>{" "}
                      — <span className="text-stone-600">{opt.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tagline */}
            <div className="text-center sm:text-left mb-4">
              <span className="text-xs font-bold text-emerald-900 bg-emerald-100/70 px-3 py-1 rounded-full inline-block">
                💛 {eventData.tagline} (Free &amp; Open to All)
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 border-t border-stone-200/80 flex flex-col sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-semibold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 transition-all cursor-pointer text-center"
            >
              {eventData.secondaryCtaText}
            </button>

            <button
              type="button"
              onClick={handleJoinInitiative}
              className="w-full sm:w-auto px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm text-white transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg hover:brightness-105 cursor-pointer text-center"
              style={{
                background: "linear-gradient(135deg, #1b4332, #2d6a4f)",
              }}
            >
              <MessageSquare size={15} className="text-amber-300" />
              {eventData.primaryCtaText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
