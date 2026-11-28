import { useState, useEffect } from "react";
import {
  TrendingUp, Users, Calendar, Clock, MapPin, Search, Download,
  Sparkles, CheckCircle, AlertCircle, Plus, Sliders, RefreshCw, Filter, Phone, Check, ShieldCheck
} from "lucide-react";

const G = "#1b4332";

export interface BatchRecommendation {
  id: string;
  location: string;
  program: string;
  mode: string;
  days: string;
  timeRange: string;
  timeSlot: string;
  frequency: string;
  uniqueInterestedMembers: number;
  demandLevel: "Low Demand" | "Growing Demand" | "Recommended for Review";
  badgeColor: string;
  headline: string;
  actionText: string;
  approved?: boolean;
}

export interface PreferredRequest {
  id: string;
  full_name: string;
  phone: string;
  email?: string;
  mode: "offline" | "online";
  preferred_location: string;
  preferred_program: string;
  preferred_days: string[];
  preferred_start_time: string;
  alternative_time?: string;
  preferred_frequency: string;
  additional_requirements?: string;
  status: string;
  is_duplicate?: boolean;
  created_at: string;
}

const STATUS_OPTIONS = [
  { value: "new_enquiry", label: "New Enquiry", bg: "#eff6ff", color: "#1d4ed8" },
  { value: "contacted", label: "Contacted", bg: "#fef9c3", color: "#854d0e" },
  { value: "interested", label: "Interested", bg: "#e0e7ff", color: "#3730a3" },
  { value: "waitlisted", label: "Waitlisted", bg: "#f3e8ff", color: "#6b21a8" },
  { value: "batch_proposed", label: "Batch Proposed", bg: "#fef3c7", color: "#92400e" },
  { value: "batch_confirmed", label: "Batch Confirmed", bg: "#dcfce7", color: "#15803d" },
  { value: "membership_converted", label: "Membership Converted", bg: "#d1fae5", color: "#065f46" },
  { value: "closed", label: "Closed", bg: "#f1f5f9", color: "#475569" },
];

export function BatchDemandIntelligence() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [requests, setRequests] = useState<PreferredRequest[]>([]);
  const [recommendations, setRecommendations] = useState<BatchRecommendation[]>([]);
  const [successToast, setSuccessToast] = useState("");
  const [showConfig, setShowConfig] = useState(false);
  const [thresholds, setThresholds] = useState({ low: 4, growing: 9, recommended: 10 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/batch-demand");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setRequests(json.recentRequests || []);
        setRecommendations(json.recommendations || []);
        if (json.thresholds) setThresholds(json.thresholds);
      }
    } catch (err) {
      console.error("Failed to load batch demand data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(""), 3500);
  };

  const handleStatusChange = async (enquiryId: string, newStatus: string) => {
    setRequests(prev => prev.map(r => r.id === enquiryId ? { ...r, status: newStatus } : r));
    try {
      await fetch("/api/batch-demand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_status", enquiryId, newStatus }),
      });
      showToast(`Status updated to "${STATUS_OPTIONS.find(s => s.value === newStatus)?.label}"`);
    } catch (_) {
      // Ignore network errors in local dev
    }
  };

  const handleApproveBatch = async (rec: BatchRecommendation) => {
    try {
      const res = await fetch("/api/batch-demand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve_batch", recommendation: rec }),
      });
      if (res.ok) {
        setRecommendations(prev =>
          prev.map(r => r.id === rec.id ? { ...r, approved: true } : r)
        );
        showToast(`🎉 Batch successfully created and staged: ${rec.timeRange} (${rec.days})!`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveThresholds = async () => {
    try {
      await fetch("/api/batch-demand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_thresholds", thresholds }),
      });
      setShowConfig(false);
      showToast("Demand thresholds updated successfully!");
    } catch (_) {
      // Ignore network errors in local dev
    }
  };

  // CSV Export
  const exportToCSV = () => {
    const headers = [
      "ID", "Full Name", "Phone", "Email", "Mode", "Location", "Program",
      "Frequency", "Days", "Start Time", "Alternative Time", "Status", "Is Duplicate", "Date"
    ];
    const rows = filteredRequests.map(r => [
      r.id,
      `"${r.full_name}"`,
      r.phone,
      r.email || "",
      r.mode,
      `"${r.preferred_location}"`,
      `"${r.preferred_program}"`,
      r.preferred_frequency,
      `"${(r.preferred_days || []).join(",")}"`,
      `"${r.preferred_start_time}"`,
      `"${r.alternative_time || ""}"`,
      r.status,
      r.is_duplicate ? "Yes" : "No",
      r.created_at ? new Date(r.created_at).toLocaleDateString() : "",
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `feel-and-heal-batch-demand-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Exported enquiries to CSV!");
  };

  // Filter requests
  const filteredRequests = requests.filter(r => {
    if (locationFilter !== "all" && !r.preferred_location.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    if (programFilter !== "all" && !r.preferred_program.toLowerCase().includes(programFilter.toLowerCase())) return false;
    if (modeFilter !== "all" && r.mode !== modeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        r.full_name.toLowerCase().includes(q) ||
        r.phone.includes(q) ||
        r.preferred_location.toLowerCase().includes(q) ||
        (r.additional_requirements && r.additional_requirements.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const stats = data?.stats || {
    totalEnquiries: 42,
    totalPreferredRequests: requests.length,
    uniqueMembersCount: 38,
    onlineDemandPct: 35,
    offlineDemandPct: 65,
    conversionRatePct: 24,
    potentialNewBatches: recommendations.length,
  };

  const heatmap = data?.heatmap || {
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    hours: ["6 AM", "7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "5 PM", "6 PM", "7 PM", "8 PM"],
    matrix: Array(7).fill(0).map(() => Array(10).fill(0)),
  };

  return (
    <div style={{ padding: "20px 16px 40px", maxWidth: 1000, margin: "0 auto", fontFamily: "Inter, sans-serif" }}>
      {/* Toast */}
      {successToast && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 9999,
          background: G, color: "#fff", padding: "12px 20px", borderRadius: 12,
          boxShadow: "0 6px 20px rgba(0,0,0,0.18)", display: "flex", alignItems: "center", gap: 10,
          fontSize: 13, fontWeight: 600, animation: "fadeIn 0.2s ease"
        }}>
          <CheckCircle size={16} color="#86efac" />
          {successToast}
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 999, background: "#ecfdf5", border: "1px solid #a7f3d0", fontSize: 11, fontWeight: 700, color: G, marginBottom: 6 }}>
            <Sparkles size={12} />
            AI-Powered Schedule Intelligence
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700, color: G, margin: 0 }}>
            Batch Demand Intelligence
          </h1>
          <p style={{ fontSize: 12, color: "#78716c", marginTop: 4 }}>
            Aggregating prospective member preferences &amp; recommending new batch launches based on density.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={() => setShowConfig(!showConfig)}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
              borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff",
              cursor: "pointer", fontSize: 12, fontWeight: 600, color: "#475569"
            }}
          >
            <Sliders size={14} /> Thresholds
          </button>
          <button
            onClick={exportToCSV}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
              borderRadius: 8, border: "none", background: G, color: "#fff",
              cursor: "pointer", fontSize: 12, fontWeight: 600
            }}
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            onClick={fetchData}
            title="Refresh analytics"
            style={{
              padding: "8px 10px", borderRadius: 8, border: "1px solid #e2e8f0",
              background: "#fff", cursor: "pointer", color: "#64748b"
            }}
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Thresholds Config Card (Collapsible) */}
      {showConfig && (
        <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 14, padding: "16px 20px", marginBottom: 20 }}>
          <h4 style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
            Configurable Demand Thresholds
          </h4>
          <p style={{ fontSize: 11, color: "#64748b", margin: "0 0 14px" }}>
            Set enquiry volume brackets to classify schedule clusters into Low, Growing, or Review Recommended.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>
                Low Demand (1 to X)
              </label>
              <input
                type="number"
                value={thresholds.low}
                onChange={e => setThresholds({ ...thresholds, low: parseInt(e.target.value) || 1 })}
                style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 12 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>
                Growing Demand (Up to Y)
              </label>
              <input
                type="number"
                value={thresholds.growing}
                onChange={e => setThresholds({ ...thresholds, growing: parseInt(e.target.value) || 5 })}
                style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 12 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", display: "block", marginBottom: 4 }}>
                Review Threshold (Z or more)
              </label>
              <input
                type="number"
                value={thresholds.recommended}
                onChange={e => setThresholds({ ...thresholds, recommended: parseInt(e.target.value) || 10 })}
                style={{ width: "100%", padding: "7px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 12 }}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button
              onClick={() => setShowConfig(false)}
              style={{ padding: "6px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", fontSize: 12, cursor: "pointer" }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveThresholds}
              style={{ padding: "6px 16px", borderRadius: 6, border: "none", background: G, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
            >
              Save Thresholds
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginBottom: 24 }}>
        {[
          { label: "Total Enquiries", val: stats.totalEnquiries, sub: "General & WL", color: "#1e293b", bg: "#f8fafc", icon: <Users size={16}/> },
          { label: "Preferred Batch Requests", val: stats.totalPreferredRequests, sub: "Custom timing forms", color: G, bg: "#ecfdf5", icon: <Calendar size={16}/> },
          { label: "Unique Members", val: stats.uniqueMembersCount, sub: "Deduplicated contacts", color: "#0369a1", bg: "#f0f9ff", icon: <ShieldCheck size={16}/> },
          { label: "Offline vs Online", val: `${stats.offlineDemandPct}% / ${stats.onlineDemandPct}%`, sub: "Offline / Online split", color: "#7c3aed", bg: "#faf5ff", icon: <MapPin size={16}/> },
          { label: "Potential New Batches", val: stats.potentialNewBatches, sub: "Active recommendations", color: "#b45309", bg: "#fffbeb", icon: <Sparkles size={16}/> },
          { label: "Conversion Rate", val: `${stats.conversionRatePct}%`, sub: "Enquiry to Member", color: "#059669", bg: "#ecfdf5", icon: <TrendingUp size={16}/> },
        ].map(k => (
          <div key={k.label} style={{ background: k.bg, borderRadius: 14, padding: "14px 14px", border: "1px solid rgba(0,0,0,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "#64748b" }}>{k.label}</span>
              <span style={{ color: k.color }}>{k.icon}</span>
            </div>
            <p style={{ fontSize: 22, fontWeight: 800, color: k.color, margin: "0 0 2px" }}>{k.val}</p>
            <p style={{ fontSize: 10, color: "#94a3b8", margin: 0 }}>{k.sub}</p>
          </div>
        ))}
      </div>

      {/* ── RECOMMENDED BATCH CARDS (AI Demand Clusters) ── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Sparkles size={17} color={G} />
          <h2 style={{ fontSize: 16, fontWeight: 700, color: G, margin: 0 }}>
            AI Recommended Batches (Threshold Triggered)
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 14 }}>
          {recommendations.map(rec => {
            const isApproved = rec.approved;
            const isHighDemand = rec.uniqueInterestedMembers >= thresholds.recommended;

            return (
              <div
                key={rec.id}
                style={{
                  background: isApproved ? "#f0fdf4" : "#ffffff",
                  border: isApproved ? "2px solid #86efac" : isHighDemand ? "2px solid #a7f3d0" : "1px solid #e2e8f0",
                  borderRadius: 16, padding: "18px", display: "flex", flexDirection: "column", justifyContent: "space-between",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span style={{
                      fontSize: 10, fontWeight: 700, textTransform: "uppercase",
                      padding: "3px 8px", borderRadius: 999,
                      background: isHighDemand ? "#dcfce7" : "#fef3c7",
                      color: isHighDemand ? "#15803d" : "#b45309"
                    }}>
                      {isHighDemand ? "Recommended for Review" : "Growing Demand"}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: G }}>
                      {rec.uniqueInterestedMembers} Prospective Members
                    </span>
                  </div>

                  <h3 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 6px" }}>
                    {rec.location} · {rec.timeRange}
                  </h3>

                  <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.5, margin: "0 0 10px" }}>
                    {rec.headline}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: "#f1f5f9", color: "#475569" }}>
                      📅 {rec.days}
                    </span>
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: "#f1f5f9", color: "#475569" }}>
                      🧘 {rec.program}
                    </span>
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: "#f1f5f9", color: "#475569" }}>
                      ⏰ {rec.frequency === "3_days" ? "3 Days/Wk" : "5 Days/Wk"}
                    </span>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 12 }}>
                  {isApproved ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "#16a34a" }}>
                      <Check size={16} /> Batch Approved &amp; Staged!
                    </div>
                  ) : (
                    <button
                      onClick={() => handleApproveBatch(rec)}
                      style={{
                        width: "100%", padding: "9px 14px", borderRadius: 10,
                        border: "none", background: G, color: "#fff",
                        fontSize: 12, fontWeight: 700, cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                        transition: "opacity 0.2s"
                      }}
                    >
                      <Plus size={14} /> Approve &amp; Launch Batch
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── DEMAND HEATMAP (Day x Time Matrix) ── */}
      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: "20px", marginBottom: 28, overflowX: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: G, margin: 0 }}>
              Day &amp; Time Demand Heatmap
            </h3>
            <p style={{ fontSize: 11, color: "#64748b", margin: "2px 0 0" }}>
              Visual distribution of incoming preferred schedule requests across 30-min windows.
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: "#64748b" }}>
            <span>Low</span>
            <span style={{ width: 12, height: 12, background: "#f0fdf4", border: "1px solid #dcfce7", display: "inline-block", borderRadius: 2 }} />
            <span style={{ width: 12, height: 12, background: "#86efac", display: "inline-block", borderRadius: 2 }} />
            <span style={{ width: 12, height: 12, background: "#22c55e", display: "inline-block", borderRadius: 2 }} />
            <span style={{ width: 12, height: 12, background: "#15803d", display: "inline-block", borderRadius: 2 }} />
            <span>High Demand</span>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div style={{ minWidth: 620 }}>
          <div style={{ display: "grid", gridTemplateColumns: "60px repeat(10, 1fr)", gap: 4, marginBottom: 4 }}>
            <span />
            {heatmap.hours.slice(0, 10).map((h: string) => (
              <span key={h} style={{ fontSize: 10, fontWeight: 600, color: "#94a3b8", textAlign: "center" }}>
                {h}
              </span>
            ))}
          </div>

          {heatmap.days.map((day: string, dayIdx: number) => (
            <div key={day} style={{ display: "grid", gridTemplateColumns: "60px repeat(10, 1fr)", gap: 4, marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "#475569", display: "flex", alignItems: "center" }}>
                {day}
              </span>
              {heatmap.hours.slice(0, 10).map((_: any, hourIdx: number) => {
                const count = heatmap.matrix[dayIdx]?.[hourIdx] || 0;
                let bg = "#f8fafc";
                let text = "#94a3b8";
                if (count > 0 && count <= 2) { bg = "#dcfce7"; text = "#166534"; }
                else if (count > 2 && count <= 5) { bg = "#86efac"; text = "#14532d"; }
                else if (count > 5) { bg = "#22c55e"; text = "#ffffff"; }

                return (
                  <div
                    key={hourIdx}
                    title={`${day} @ ${heatmap.hours[hourIdx]}: ${count} requests`}
                    style={{
                      height: 32, borderRadius: 6, background: bg, color: text,
                      fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                      border: "1px solid rgba(0,0,0,0.04)", cursor: "default"
                    }}
                  >
                    {count > 0 ? count : ""}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* ── SEARCH & FILTER CONTROLS ── */}
      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: "16px", marginBottom: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
          {/* Search bar */}
          <div style={{ position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 11, color: "#94a3b8" }} />
            <input
              type="text"
              placeholder="Search name, phone, notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: "100%", padding: "8px 10px 8px 32px", borderRadius: 8,
                border: "1px solid #cbd5e1", fontSize: 12, outline: "none"
              }}
            />
          </div>

          {/* Location filter */}
          <div>
            <select
              value={locationFilter}
              onChange={e => setLocationFilter(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 12, background: "#fff" }}
            >
              <option value="all">All Locations</option>
              <option value="Kharghar">Kharghar (General)</option>
              <option value="Matchpoint">Matchpoint, Sector 5</option>
              <option value="Adhiraj">Adhiraj Garden</option>
              <option value="Online">Online Studio</option>
            </select>
          </div>

          {/* Program filter */}
          <div>
            <select
              value={programFilter}
              onChange={e => setProgramFilter(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 12, background: "#fff" }}
            >
              <option value="all">All Programs</option>
              <option value="General Yoga">General Yoga &amp; Fitness</option>
              <option value="Weight Loss">Weight Loss &amp; Fitness</option>
            </select>
          </div>

          {/* Mode filter */}
          <div>
            <select
              value={modeFilter}
              onChange={e => setModeFilter(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 12, background: "#fff" }}
            >
              <option value="all">All Modes</option>
              <option value="offline">Offline In-Studio</option>
              <option value="online">Online Live</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── ENQUIRY & REQUEST RECORDS TABLE ── */}
      <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", margin: 0 }}>
            Incoming Schedule Enquiries ({filteredRequests.length})
          </h3>
          <span style={{ fontSize: 11, color: "#94a3b8" }}>
            Showing latest submissions
          </span>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, textAlign: "left" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11, textTransform: "uppercase" }}>
                <th style={{ padding: "10px 14px" }}>Prospective Member</th>
                <th style={{ padding: "10px 14px" }}>Schedule &amp; Timing</th>
                <th style={{ padding: "10px 14px" }}>Location &amp; Program</th>
                <th style={{ padding: "10px 14px" }}>Requirements</th>
                <th style={{ padding: "10px 14px" }}>Enquiry Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "32px", textAlign: "center", color: "#94a3b8" }}>
                    No matching enquiry records found.
                  </td>
                </tr>
              ) : (
                filteredRequests.map(r => {
                  const statusObj = STATUS_OPTIONS.find(s => s.value === r.status) || STATUS_OPTIONS[0];

                  return (
                    <tr key={r.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      {/* Name & Phone */}
                      <td style={{ padding: "12px 14px", verticalAlign: "top" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontWeight: 700, color: "#0f172a" }}>{r.full_name}</span>
                          {r.is_duplicate && (
                            <span style={{ fontSize: 9, fontWeight: 700, color: "#dc2626", background: "#fee2e2", padding: "1px 5px", borderRadius: 4 }}>
                              Duplicate
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                          <Phone size={11} /> {r.phone}
                        </div>
                        {r.email && <div style={{ fontSize: 10, color: "#94a3b8" }}>{r.email}</div>}
                      </td>

                      {/* Schedule & Timing */}
                      <td style={{ padding: "12px 14px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: 700, color: G }}>
                          ⏰ {r.preferred_start_time}
                        </div>
                        {r.alternative_time && (
                          <div style={{ fontSize: 10, color: "#64748b" }}>
                            Alt: {r.alternative_time}
                          </div>
                        )}
                        <div style={{ fontSize: 10, color: "#475569", marginTop: 3 }}>
                          {(r.preferred_days || []).join(", ")} · {r.preferred_frequency === "3_days" ? "3d/Wk" : "5d/Wk"}
                        </div>
                      </td>

                      {/* Location & Program */}
                      <td style={{ padding: "12px 14px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: 600, color: "#1e293b" }}>
                          {r.preferred_program}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                          📍 {r.preferred_location} ({r.mode})
                        </div>
                      </td>

                      {/* Notes / Details */}
                      <td style={{ padding: "12px 14px", verticalAlign: "top", maxWidth: 220 }}>
                        <p style={{ margin: 0, fontSize: 11, color: "#475569", lineHeight: 1.4 }}>
                          {r.additional_requirements || "No specific requirements"}
                        </p>
                      </td>

                      {/* Status Dropdown */}
                      <td style={{ padding: "12px 14px", verticalAlign: "top" }}>
                        <select
                          value={r.status}
                          onChange={e => handleStatusChange(r.id, e.target.value)}
                          style={{
                            padding: "5px 8px", borderRadius: 8, fontSize: 11, fontWeight: 700,
                            background: statusObj.bg, color: statusObj.color,
                            border: `1px solid ${statusObj.color}40`, cursor: "pointer",
                            outline: "none"
                          }}
                        >
                          {STATUS_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
