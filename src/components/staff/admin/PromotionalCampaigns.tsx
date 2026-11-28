import { useState, useMemo } from 'react';
import {
  ALL_SCHEDULED_CAMPAIGNS,
  getActiveCampaign,
  getAllPlansPromoCalculation,
  calculatePromotionalPrice,
  calculateCustomerSavings,
  getCurrentKolkataDate,
  formatINR,
  formatReadableDate,
  type Campaign,
} from '../../../lib/campaign-engine';
import { MEMBERSHIP_PLANS } from '../../../lib/membership-data';
import {
  Tag,
  Calendar,
  Sparkles,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sliders,
  Percent,
  Check,
  Link,
  Info,
} from 'lucide-react';

const G = '#1b4332';

export function AdminPromotionalCampaigns() {
  // Load campaigns from localStorage if customized, else defaults
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fhy_custom_campaigns');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // Fall back to default scheduled campaigns
        }
      }
    }
    return ALL_SCHEDULED_CAMPAIGNS;
  });

  // Simulated test date (in Asia/Kolkata)
  const [testDate, setTestDate] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('fhy_admin_test_date') || getCurrentKolkataDate();
    }
    return getCurrentKolkataDate();
  });

  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(campaigns[0].id);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Determine active campaign based on simulator date
  const activeCampaign = useMemo(() => {
    return getActiveCampaign(testDate, campaigns);
  }, [testDate, campaigns]);

  // Selected campaign to edit
  const currentEditing = useMemo(() => {
    return campaigns.find(c => c.id === selectedCampaignId) || campaigns[0];
  }, [campaigns, selectedCampaignId]);

  // Live calculation for the selected campaign
  const promoCalculations = useMemo(() => {
    return getAllPlansPromoCalculation(currentEditing);
  }, [currentEditing]);

  const updateCurrent = (key: keyof Campaign, val: any) => {
    setCampaigns(prev =>
      prev.map(c => (c.id === currentEditing.id ? { ...c, [key]: val } : c))
    );
  };

  const updateVisual = (key: string, val: string) => {
    setCampaigns(prev =>
      prev.map(c =>
        c.id === currentEditing.id
          ? { ...c, visual: { ...c.visual, [key]: val } }
          : c
      )
    );
  };

  const togglePlanEligibility = (planId: string) => {
    const currentList = currentEditing.eligiblePlans || [];
    const updated = currentList.includes(planId)
      ? currentList.filter(id => id !== planId)
      : [...currentList, planId];
    updateCurrent('eligiblePlans', updated);
  };

  const handleSaveAll = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('fhy_custom_campaigns', JSON.stringify(campaigns));
      localStorage.setItem('fhy_admin_test_date', testDate);
      window.dispatchEvent(new Event('storage'));
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleResetDefaults = () => {
    if (confirm('Reset all 12 campaigns to original verified system defaults?')) {
      setCampaigns(ALL_SCHEDULED_CAMPAIGNS);
      const today = getCurrentKolkataDate();
      setTestDate(today);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('fhy_custom_campaigns');
        localStorage.setItem('fhy_admin_test_date', today);
        window.dispatchEvent(new Event('storage'));
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    }
  };

  return (
    <div style={{ padding: '24px 20px 60px', maxWidth: 1100, margin: '0 auto' }}>
      {/* ── Page Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 18 }}>🏷️</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: G, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Promotions &amp; Pricing Engine
          </span>
        </div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700, color: '#1c1917', margin: 0 }}>
          Promotional Campaigns &amp; Dynamic Pricing
        </h1>
        <p style={{ fontSize: 13, color: '#78716c', marginTop: 4 }}>
          Manage all 12 scheduled promotional campaigns for November 2026 – December 2027. Timezone: <strong>Asia/Kolkata</strong> (Inclusive dates).
        </p>
      </div>

      {/* ── Active Campaign Live Status & Date Simulator ── */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e7e5e4', padding: 20, marginBottom: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          {/* Active status */}
          <div style={{ flex: 1, minWidth: 280 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#78716c', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
              Currently Active Campaign
            </p>
            {activeCampaign ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 24 }}>{activeCampaign.visual.icon || '✨'}</span>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: G, margin: 0 }}>
                    {activeCampaign.name}
                  </h3>
                  <p style={{ fontSize: 12, color: '#44403c', margin: '2px 0 0' }}>
                    {activeCampaign.discountPercent}% OFF · Valid till {formatReadableDate(activeCampaign.endDate)}
                    {activeCampaign.isAdvanceRegistration && (
                      <span style={{ marginLeft: 8, color: '#d97706', fontWeight: 600 }}>
                        (Advance June Admission)
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 14, color: '#dc2626', fontWeight: 600, margin: 0 }}>
                No active campaign on this date. Regular pricing applies.
              </p>
            )}
          </div>

          {/* Date simulator */}
          <div style={{ background: '#f5f5f4', padding: '10px 14px', borderRadius: 12, border: '1px solid #e7e5e4', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#44403c', margin: 0 }}>
                📅 Schedule Simulator (Asia/Kolkata)
              </p>
              <input
                type="date"
                value={testDate}
                onChange={e => setTestDate(e.target.value)}
                style={{
                  marginTop: 4,
                  padding: '5px 8px',
                  borderRadius: 6,
                  border: '1px solid #d6d3d1',
                  fontSize: 12,
                  fontFamily: 'inherit',
                  background: '#fff',
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => setTestDate(getCurrentKolkataDate())}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                background: '#fff',
                border: '1px solid #d6d3d1',
                fontSize: 11,
                fontWeight: 600,
                color: '#44403c',
                cursor: 'pointer',
              }}
            >
              Today
            </button>
          </div>
        </div>
      </div>

      {/* ── 2-Column Main Workspace ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, alignItems: 'start' }}>
        {/* LEFT COLUMN: 12 Campaigns Selector & Quick Overview */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e7e5e4', padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: '#1c1917', margin: 0 }}>
              12 Scheduled Campaigns (Nov '26 – Dec '27)
            </h2>
            <span style={{ fontSize: 11, color: '#78716c' }}>{campaigns.length} total</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 580, overflowY: 'auto', paddingRight: 4 }}>
            {campaigns.map((c, idx) => {
              const isSelected = c.id === currentEditing.id;
              const isTodayActive = activeCampaign?.id === c.id;

              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedCampaignId(c.id)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: isSelected ? `2px solid ${G}` : '1px solid #e7e5e4',
                    background: isSelected ? '#f0fdf4' : isTodayActive ? '#fffbeb' : '#fafaf9',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 18 }}>{c.visual.icon || '✨'}</span>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#a8a29e' }}>
                            #{idx + 1}
                          </span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#1c1917' }}>
                            {c.name}
                          </span>
                        </div>
                        <p style={{ fontSize: 11, color: '#78716c', margin: '2px 0 0' }}>
                          {c.startDate} to {c.endDate}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 6,
                          background: c.isActive ? '#dcfce7' : '#fee2e2',
                          color: c.isActive ? '#15803d' : '#b91c1c',
                        }}
                      >
                        {c.isActive ? 'Active' : 'Disabled'}
                      </span>
                      {isTodayActive && (
                        <span style={{ fontSize: 9, fontWeight: 800, color: '#b45309', background: '#fef3c7', padding: '1px 5px', borderRadius: 4 }}>
                          LIVE NOW
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Selected Campaign Editor & Calculation Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Editor Card */}
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e7e5e4', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: G, textTransform: 'uppercase' }}>
                  Campaign Configuration
                </span>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1c1917', margin: '2px 0 0' }}>
                  {currentEditing.name}
                </h2>
              </div>

              {/* Activation Switch */}
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={currentEditing.isActive}
                  onChange={e => updateCurrent('isActive', e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: G }}
                />
                Enable Campaign
              </label>
            </div>

            {/* Editable Fields Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#44403c', marginBottom: 4 }}>
                  Campaign Name
                </label>
                <input
                  type="text"
                  value={currentEditing.name}
                  onChange={e => updateCurrent('name', e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#44403c', marginBottom: 4 }}>
                  Discount Percentage (%)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={currentEditing.discountPercent}
                    onChange={e => updateCurrent('discountPercent', Number(e.target.value))}
                    style={{ ...inputStyle, paddingRight: 30 }}
                  />
                  <Percent size={13} style={{ position: 'absolute', right: 10, top: 11, color: '#a8a29e' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#44403c', marginBottom: 4 }}>
                  Start Date (Asia/Kolkata)
                </label>
                <input
                  type="date"
                  value={currentEditing.startDate}
                  onChange={e => updateCurrent('startDate', e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#44403c', marginBottom: 4 }}>
                  End Date (Inclusive)
                </label>
                <input
                  type="date"
                  value={currentEditing.endDate}
                  onChange={e => updateCurrent('endDate', e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#44403c', marginBottom: 4 }}>
                Promotional Headline (Shown on Website Pop-up &amp; Banner)
              </label>
              <input
                type="text"
                value={currentEditing.headline}
                onChange={e => updateCurrent('headline', e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#44403c', marginBottom: 4 }}>
                Promotional Message
              </label>
              <textarea
                rows={2}
                value={currentEditing.message}
                onChange={e => updateCurrent('message', e.target.value)}
                style={{ ...inputStyle, resize: 'vertical' }}
              />
            </div>

            {/* Special May 2027 Advance Registration Controls */}
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 12, padding: 12, marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertCircle size={14} color="#0284c7" />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
                    Advance Registration Mode (e.g. May 2027)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(currentEditing.isAdvanceRegistration)}
                  onChange={e => updateCurrent('isAdvanceRegistration', e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: '#0284c7' }}
                />
              </div>
              <p style={{ fontSize: 11, color: '#475569', margin: '0 0 8px' }}>
                When enabled, communicates that regular classes are paused (e.g. teacher retreat in May) and accepts advance bookings for the upcoming month at 20% OFF.
              </p>
              {currentEditing.isAdvanceRegistration && (
                <div>
                  <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#334155', marginBottom: 2 }}>
                    Membership Commencement Date
                  </label>
                  <input
                    type="text"
                    value={currentEditing.commencementDate || 'June 1, 2027'}
                    onChange={e => updateCurrent('commencementDate', e.target.value)}
                    placeholder="e.g. June 1, 2027"
                    style={{ ...inputStyle, padding: '6px 10px', fontSize: 12 }}
                  />
                </div>
              )}
            </div>

            {/* Eligible Plans Checkbox List */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#44403c', marginBottom: 8 }}>
                Eligible Membership Plans (Receives {currentEditing.discountPercent}% Discount)
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {MEMBERSHIP_PLANS.map(plan => {
                  const checked = currentEditing.eligiblePlans.includes(plan.id);
                  return (
                    <label
                      key={plan.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        borderRadius: 8,
                        background: checked ? '#f0fdf4' : '#fafaf9',
                        border: checked ? '1px solid #86efac' : '1px solid #e7e5e4',
                        cursor: 'pointer',
                        fontSize: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePlanEligibility(plan.id)}
                          style={{ accentColor: G }}
                        />
                        <span style={{ fontWeight: checked ? 600 : 400, color: '#1c1917' }}>
                          {plan.name}
                        </span>
                      </div>
                      <span style={{ fontSize: 11, color: '#78716c' }}>
                        {plan.mode === 'offline' ? 'In-Studio' : 'Online'} · {plan.frequency === '5_days' ? '5d' : '3d'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                onClick={handleSaveAll}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: 10,
                  border: 'none',
                  background: saveSuccess ? '#16a34a' : G,
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  transition: 'background 0.2s',
                }}
              >
                <Save size={16} />
                {saveSuccess ? 'Saved to Website! ✓' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={handleResetDefaults}
                style={{
                  padding: '12px 16px',
                  borderRadius: 10,
                  border: '1px solid #d6d3d1',
                  background: '#fff',
                  color: '#57534e',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <RotateCcw size={15} />
                Reset Defaults
              </button>
            </div>
          </div>

          {/* Live Promotional Calculation Matrix Card */}
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e7e5e4', padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Sparkles size={16} color="#d97706" />
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1c1917', margin: 0 }}>
                Live Dynamic Calculation Matrix ({currentEditing.discountPercent}% OFF)
              </h3>
            </div>
            <p style={{ fontSize: 11, color: '#78716c', marginBottom: 12 }}>
              Calculated using formula: <code>Promotional Price = Math.round(Original × (1 - discount%))</code>
            </p>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                <thead>
                  <tr style={{ background: '#f5f5f4', borderBottom: '1px solid #e7e5e4', textAlign: 'left' }}>
                    <th style={{ padding: '8px 10px' }}>Plan</th>
                    <th style={{ padding: '8px 10px' }}>Monthly Original</th>
                    <th style={{ padding: '8px 10px' }}>Monthly Promo</th>
                    <th style={{ padding: '8px 10px' }}>Monthly Savings</th>
                    <th style={{ padding: '8px 10px' }}>Quarterly Original</th>
                    <th style={{ padding: '8px 10px' }}>Quarterly Promo</th>
                    <th style={{ padding: '8px 10px' }}>Quarterly Savings</th>
                  </tr>
                </thead>
                <tbody>
                  {promoCalculations.map(p => (
                    <tr key={p.planId} style={{ borderBottom: '1px solid #f5f5f4' }}>
                      <td style={{ padding: '8px 10px', fontWeight: 600, color: '#1c1917' }}>
                        {p.planName}
                      </td>
                      <td style={{ padding: '8px 10px', color: '#78716c', textDecoration: 'line-through' }}>
                        {p.monthly.formattedOriginal}
                      </td>
                      <td style={{ padding: '8px 10px', fontWeight: 700, color: G }}>
                        {p.monthly.formattedPromo}
                      </td>
                      <td style={{ padding: '8px 10px', fontWeight: 700, color: '#d97706' }}>
                        {p.monthly.formattedSavings}
                      </td>
                      <td style={{ padding: '8px 10px', color: '#78716c', textDecoration: 'line-through' }}>
                        {p.quarterly.formattedOriginal}
                      </td>
                      <td style={{ padding: '8px 10px', fontWeight: 700, color: G }}>
                        {p.quarterly.formattedPromo}
                      </td>
                      <td style={{ padding: '8px 10px', fontWeight: 700, color: '#d97706' }}>
                        {p.quarterly.formattedSavings}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 8, background: '#fffbeb', border: '1px solid #fef3c7', fontSize: 11, color: '#92400e' }}>
              <strong>Excluded Services:</strong> Single drop-in sessions (₹199 / ₹149) and 1-on-1 private sessions remain strictly at full standard price.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid #d6d3d1',
  fontSize: 13,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  outline: 'none',
};
