import { useState, useEffect } from "react";
import { LOCATIONS } from "@/lib/membership-data";
import { X, CheckCircle, Clock, Calendar, MapPin, Sparkles, Send } from "lucide-react";

interface PreferredBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "offline" | "online";
  initialLocation?: string;
  initialProgram?: string;
}

const DAYS_OF_WEEK = [
  { id: "Mon", label: "Monday" },
  { id: "Tue", label: "Tuesday" },
  { id: "Wed", label: "Wednesday" },
  { id: "Thu", label: "Thursday" },
  { id: "Fri", label: "Friday" },
  { id: "Sat", label: "Saturday" },
  { id: "Sun", label: "Sunday" },
];

const TIME_CHIPS = [
  "6:00 AM", "6:30 AM", "7:00 AM", "7:30 AM", "8:00 AM", "8:30 AM",
  "10:00 AM", "11:00 AM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM"
];

export const PreferredBatchModal = ({
  isOpen,
  onClose,
  initialMode = "offline",
  initialLocation,
  initialProgram,
}: PreferredBatchModalProps) => {
  const [internalOpen, setInternalOpen] = useState(false);

  useEffect(() => {
    const handler = () => setInternalOpen(true);
    window.addEventListener("open-preferred-batch-modal", handler);
    return () => window.removeEventListener("open-preferred-batch-modal", handler);
  }, []);

  const effectivelyOpen = isOpen || internalOpen;
  const handleClose = () => {
    setInternalOpen(false);
    onClose();
  };

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    mode: initialMode,
    location: initialLocation || "Matchpoint, Sector 5, Kharghar",
    program: initialProgram || "General Yoga & Fitness",
    frequency: "5_days" as "5_days" | "3_days",
    days: ["Mon", "Wed", "Fri"],
    startTime: "6:30 AM",
    customStartTime: "",
    alternativeTime: "",
    notes: "",
    consent: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");

  if (!effectivelyOpen) return null;

  const isWeightLoss = form.program.toLowerCase().includes("weight loss");

  const toggleDay = (dayId: string) => {
    setForm(prev => {
      const exists = prev.days.includes(dayId);
      const nextDays = exists
        ? prev.days.filter(d => d !== dayId)
        : [...prev.days, dayId];
      return { ...prev, days: nextDays };
    });
  };

  const handleProgramChange = (prog: string) => {
    const isWl = prog.toLowerCase().includes("weight loss");
    setForm(prev => ({
      ...prev,
      program: prog,
      // 3-day frequency must NOT be allowed for Weight Loss Program
      frequency: isWl ? "5_days" : prev.frequency,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setErrorMsg("Please provide your full name.");
      return;
    }
    const cleanPhone = form.phone.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      setErrorMsg("Please provide a valid 10-digit mobile number.");
      return;
    }
    if (form.days.length === 0) {
      setErrorMsg("Please select at least one preferred day of the week.");
      return;
    }
    if (!form.consent) {
      setErrorMsg("Please agree to receive updates about new batches.");
      return;
    }

    // Strict validation
    if (isWeightLoss && form.frequency === "3_days") {
      setErrorMsg("The 3-day option is exclusively for General Yoga & Fitness. Weight Loss requires a 5-day schedule.");
      return;
    }

    const effectiveStartTime = form.customStartTime.trim() || form.startTime;

    setSubmitting(true);
    try {
      const res = await fetch("/api/preferred-batch-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.fullName.trim(),
          phone: cleanPhone,
          email: form.email.trim(),
          mode: form.mode,
          preferred_location: form.mode === "offline" ? form.location : "Online Studio",
          preferred_program: form.program,
          preferred_days: form.days,
          preferred_start_time: effectiveStartTime,
          alternative_time: form.alternativeTime.trim(),
          preferred_frequency: form.frequency,
          additional_requirements: form.notes.trim(),
          consent_updates: form.consent,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit request.");

      setSuccess(true);
      if (data.whatsapp_url) setWhatsappUrl(data.whatsapp_url);
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong. Please try again or WhatsApp us.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-[hsl(38,25%,86%)] p-6 sm:p-8">
        {/* Close button */}
        <button
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 flex items-center justify-center transition-all"
        >
          <X size={18} />
        </button>

        {success ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle size={36} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
              Request Received! 🌿
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-6 max-w-md mx-auto">
              “Thank you for sharing your preferred yoga schedule! We are collecting preferences to introduce new batches based on demand. Our team will contact you when a suitable batch becomes available.”
            </p>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 mb-6 text-xs text-amber-800 text-left">
              <strong>Notice:</strong> Submitting this request allows our batch planning team to aggregate neighborhood demand. It does not promise a confirmed batch or membership.
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-white font-semibold text-sm transition-all hover:opacity-90 shadow-md"
                  style={{ background: "linear-gradient(135deg,hsl(145,45%,34%),hsl(160,42%,44%))" }}
                >
                  <Send size={16} /> Share on WhatsApp
                </a>
              )}
              <button
                onClick={handleClose}
                className="px-6 py-3 rounded-full bg-slate-100 text-slate-700 font-semibold text-sm hover:bg-slate-200 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 mb-2">
                <Sparkles size={13} />
                Intelligent Batch Planning
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900" style={{ fontFamily: "'Playfair Display', serif" }}>
                Request Your Preferred Batch
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Tell us your ideal schedule. We introduce new batches based on community demand!
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              {/* Full Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aditi Sharma"
                    value={form.fullName}
                    onChange={e => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit number"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-slate-50/50"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. aditi@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-slate-50/50"
                />
              </div>

              {/* Mode & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Class Mode *</label>
                  <div className="flex gap-2">
                    {(["offline", "online"] as const).map(m => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setForm({ ...form, mode: m })}
                        className={`flex-1 py-2 rounded-xl font-semibold border text-xs capitalize transition-all ${
                          form.mode === m
                            ? "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {m === "offline" ? "📍 Offline Studio" : "🌐 Online Live"}
                      </button>
                    ))}
                  </div>
                </div>

                {form.mode === "offline" ? (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Preferred Location *</label>
                    <select
                      value={form.location}
                      onChange={e => setForm({ ...form, location: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 bg-slate-50/50 text-xs"
                    >
                      {LOCATIONS.filter(l => l.type === "offline").map(loc => (
                        <option key={loc.id} value={loc.name}>
                          {loc.shortName}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Virtual Platform</label>
                    <div className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-100/60 text-slate-600 text-xs flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Live Zoom / Google Meet (Join Worldwide)
                    </div>
                  </div>
                )}
              </div>

              {/* Program & Frequency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Yoga Program *</label>
                  <select
                    value={form.program}
                    onChange={e => handleProgramChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 bg-slate-50/50 text-xs"
                  >
                    <option value="General Yoga & Fitness">General Yoga & Fitness</option>
                    <option value="Weight Loss & Fitness Program">Weight Loss & Fitness Program</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Frequency *
                    {isWeightLoss && (
                      <span className="text-[10px] text-amber-700 font-normal ml-1">
                        (5-days only for Weight Loss)
                      </span>
                    )}
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, frequency: "5_days" })}
                      className={`flex-1 py-2 rounded-xl font-semibold border text-xs transition-all ${
                        form.frequency === "5_days"
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      5 Days / Wk
                    </button>
                    <button
                      type="button"
                      disabled={isWeightLoss}
                      onClick={() => setForm({ ...form, frequency: "3_days" })}
                      className={`flex-1 py-2 rounded-xl font-semibold border text-xs transition-all ${
                        isWeightLoss
                          ? "opacity-40 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200"
                          : form.frequency === "3_days"
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      3 Days / Wk
                    </button>
                  </div>
                </div>
              </div>

              {/* Preferred Days (Multiple Selection) */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Preferred Days of the Week * <span className="text-slate-400 font-normal">(Select multiple)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS_OF_WEEK.map(d => {
                    const active = form.days.includes(d.id);
                    return (
                      <button
                        type="button"
                        key={d.id}
                        onClick={() => toggleDay(d.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          active
                            ? "bg-emerald-700 text-white border-emerald-700 shadow-xs"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {d.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Start Time & Quick Chips */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Preferred Start Time *
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {TIME_CHIPS.map(chip => (
                    <button
                      type="button"
                      key={chip}
                      onClick={() => setForm({ ...form, startTime: chip, customStartTime: "" })}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all ${
                        form.startTime === chip && !form.customStartTime
                          ? "bg-emerald-100 border-emerald-500 text-emerald-800 font-bold"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Or type custom time (e.g. 6:15 AM)"
                      value={form.customStartTime}
                      onChange={e => setForm({ ...form, customStartTime: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Alternative time (e.g. 7:00 PM)"
                      value={form.alternativeTime}
                      onChange={e => setForm({ ...form, alternativeTime: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-xs bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Notes */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Additional Requirements (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Looking for beginner-friendly batch, prenatal considerations, etc."
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-xs bg-slate-50/50"
                />
              </div>

              {/* Consent Checkbox */}
              <div className="flex items-start gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="consent_checkbox"
                  checked={form.consent}
                  onChange={e => setForm({ ...form, consent: e.target.checked })}
                  className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="consent_checkbox" className="text-[11px] text-slate-500 leading-tight">
                  I consent to receive updates from Feel &amp; Heal Yoga when a suitable batch matching my preferred schedule becomes available.
                </label>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-full font-bold text-sm text-white shadow-lg transition-all hover:opacity-90 active:scale-[0.99] flex items-center justify-center gap-2"
                  style={{
                    background: "linear-gradient(135deg,hsl(145,45%,34%),hsl(160,42%,44%))",
                    boxShadow: "0 4px 18px hsla(145,45%,34%,0.35)",
                  }}
                >
                  {submitting ? "Submitting Request..." : "🌿 Submit Preferred Schedule"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
