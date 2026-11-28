import { useState, useEffect } from "react";
import { GIVING_BACK_EVENT, isGivingBackEventActive } from "@/lib/events-data";
import { Heart, Calendar, Clock, MapPin, HandHeart, Gift, Users, ArrowRight } from "lucide-react";

export const RetreatBanner = () => {
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    setIsActive(isGivingBackEventActive());
  }, []);

  if (!isActive) return null;

  const openEventModal = () => {
    window.dispatchEvent(new CustomEvent("open-giving-back-modal"));
  };

  const openWhatsAppGroup = () => {
    window.open(GIVING_BACK_EVENT.whatsappGroupUrl || GIVING_BACK_EVENT.whatsappFallbackUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="giving-back-banner"
      aria-label="Giving Back Community Initiative"
      style={{
        background: "linear-gradient(135deg, hsl(150, 45%, 15%) 0%, hsl(145, 38%, 20%) 50%, hsl(35, 30%, 18%) 100%)",
        position: "relative",
        overflow: "hidden",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}
      className="py-4 px-4 sm:px-6"
    >
      {/* Decorative ambient glow */}
      <div
        aria-hidden="true"
        className="absolute -top-20 -left-20 w-72 h-72 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(196,139,47,0.18) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(64,145,108,0.2) 0%, transparent 70%)",
        }}
      />

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4 relative z-10">
        {/* Left: Badge & Info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3.5">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg"
            style={{
              background: "linear-gradient(135deg, hsl(38, 80%, 55%), hsl(25, 75%, 45%))",
              color: "#fff",
            }}
          >
            <Heart className="w-6 h-6 fill-white text-white animate-pulse" />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
              <span
                className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full"
                style={{
                  background: "rgba(245, 158, 11, 0.2)",
                  color: "#fbbf24",
                  border: "1px solid rgba(245, 158, 11, 0.35)",
                }}
              >
                GIVING BACK ❤️
              </span>
              <span className="text-xs text-white/60 font-medium">
                Celebrating 3 Years with a Purpose
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-serif font-bold text-white tracking-tight">
              Visiting an Old Age Home · Yoga, Wellness &amp; Meaningful Time
            </h3>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-white/75 mt-1 font-sans">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                {GIVING_BACK_EVENT.displayDate}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                {GIVING_BACK_EVENT.displayTime}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {GIVING_BACK_EVENT.location}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={openEventModal}
            className="px-4 py-2 rounded-full text-xs font-semibold text-white/90 hover:text-white transition-colors"
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            📋 Event Details
          </button>

          <button
            onClick={openWhatsAppGroup}
            className="flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-md"
            style={{
              background: "linear-gradient(135deg, hsl(38, 85%, 52%), hsl(25, 80%, 46%))",
              color: "#1b4332",
            }}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Join the Initiative</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
