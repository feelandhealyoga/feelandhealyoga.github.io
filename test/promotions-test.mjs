import assert from 'node:assert';
import {
  ALL_SCHEDULED_CAMPAIGNS,
  getActiveCampaign,
  getAllPlansPromoCalculation,
  getDynamicStartingPrice,
  calculatePromotionalPrice,
  calculateCustomerSavings,
  formatINR,
  formatReadableDate,
  isMay2027AdvanceBooking,
} from '../src/lib/campaign-engine.js';
import { MEMBERSHIP_PLANS } from '../src/lib/membership-data.js';

console.log('🧪 Starting Promotional Campaigns & Pricing Engine Test Suite...\n');

// 1. Verify 12 Campaigns Existence
console.log('--- 1. Verifying 12 Scheduled Campaigns Count and Metadata ---');
assert.strictEqual(ALL_SCHEDULED_CAMPAIGNS.length, 12, 'Expected exactly 12 campaigns');
ALL_SCHEDULED_CAMPAIGNS.forEach((c, idx) => {
  assert.ok(c.id, `Campaign ${idx + 1} missing id`);
  assert.ok(c.name, `Campaign ${idx + 1} missing name`);
  assert.ok(c.headline, `Campaign ${idx + 1} missing headline`);
  assert.ok(c.startDate, `Campaign ${idx + 1} missing startDate`);
  assert.ok(c.endDate, `Campaign ${idx + 1} missing endDate`);
  assert.strictEqual(c.discountPercent, 15, `Campaign ${idx + 1} discount must be 15%`);
  assert.ok(c.startDate <= c.endDate, `Campaign ${c.name} has invalid start/end dates`);
});
console.log('✅ All 12 scheduled campaigns exist and have complete metadata.\n');

// 2. Test All 12 Campaign Transitions by Calendar Date
console.log('--- 2. Testing 12 Campaign Date Transitions ---');
const dateMap = [
  { date: '2026-11-28', expectedName: null },
  { date: '2027-01-15', expectedName: 'New Year, New You 2027' },
  { date: '2027-02-14', expectedName: "Valentine's Self-Love & Wellness" },
  { date: '2027-03-15', expectedName: 'Spring Renewal & Holi Wellness' },
  { date: '2027-04-10', expectedName: 'Summer Vitality & Mind-Body Detox' },
  { date: '2027-05-15', expectedName: 'Summer Advance Booking (June Batch Early Bird)' },
  { date: '2027-06-21', expectedName: 'International Yoga Day & Monsoon Welcome' },
  { date: '2027-07-20', expectedName: 'Monsoon Flow & Immunity Boost' },
  { date: '2027-08-15', expectedName: 'Freedom to Heal (Independence Special)' },
  { date: '2027-09-22', expectedName: 'Autumn Equinox & Harmony' },
  { date: '2027-10-18', expectedName: 'Navratri & Festive Glow' },
  { date: '2027-12-15', expectedName: 'Diwali Grand Celebration' },
];

dateMap.forEach(({ date, expectedName }) => {
  const active = getActiveCampaign(date);
  if (expectedName === null) {
    assert.strictEqual(active, null, `Date ${date} expected no active campaign but got "${active?.name}"`);
    console.log(`  ✓ ${date} -> none (anniversary campaign disabled)`);
  } else {
    assert.ok(active, `Failed to resolve active campaign for date ${date}`);
    assert.strictEqual(active.name, expectedName, `Date ${date} expected "${expectedName}" but got "${active.name}"`);
    console.log(`  ✓ ${date} -> "${active.name}" (${active.startDate} to ${active.endDate})`);
  }
});
console.log('✅ All 12 date transitions verified correctly.\n');

// 3. Test Pricing Calculations & Savings
console.log('--- 3. Testing Exact Promotional Pricing & Savings ---');
const annivCampaign = { ...ALL_SCHEDULED_CAMPAIGNS[0], isActive: true };
const calculations = getAllPlansPromoCalculation(annivCampaign);

// (A) General Yoga 5-Day Offline (Quarterly eligible for 4th Year 15% OFF)
const gen5dOffline = calculations.find(c => c.planId === 'offline_general_5d');
assert.strictEqual(gen5dOffline.monthly.originalPrice, 1999);
assert.strictEqual(gen5dOffline.monthly.promotionalPrice, 1999, 'Monthly must remain un-discounted for 4th Year offer');
assert.strictEqual(gen5dOffline.monthly.savings, 0, 'Monthly savings must be 0');
assert.strictEqual(gen5dOffline.quarterly.originalPrice, 5499);
assert.strictEqual(gen5dOffline.quarterly.promotionalPrice, 4674, '5499 * 0.85 must be 4674');
assert.strictEqual(gen5dOffline.quarterly.savings, 825, 'Customer saves 825 on quarterly 5d');
console.log('  ✓ General Yoga 5-Day Offline: Monthly ₹1,999 (un-discounted), Quarterly ₹5,499 -> ₹4,674 (Saves ₹825)');

// (B) General Yoga 3-Day Offline (Excluded from 4th Year offer)
const gen3dOffline = calculations.find(c => c.planId === 'offline_general_3d');
assert.strictEqual(gen3dOffline.isEligible, false, '3-day plan must not be eligible for 4th Year offer');
assert.strictEqual(gen3dOffline.monthly.originalPrice, 1499);
assert.strictEqual(gen3dOffline.monthly.promotionalPrice, 1499);
assert.strictEqual(gen3dOffline.quarterly.originalPrice, 4299);
assert.strictEqual(gen3dOffline.quarterly.promotionalPrice, 4299);
console.log('  ✓ General Yoga 3-Day Offline: Properly excluded (Monthly ₹1,499, Quarterly ₹4,299)');

// (C) Weight Loss Offline (Quarterly eligible for 4th Year 15% OFF)
const wlOffline = calculations.find(c => c.planId === 'offline_weightloss_5d');
assert.strictEqual(wlOffline.monthly.originalPrice, 2499);
assert.strictEqual(wlOffline.monthly.promotionalPrice, 2499, 'Monthly must remain un-discounted for 4th Year offer');
assert.strictEqual(wlOffline.monthly.savings, 0);
assert.strictEqual(wlOffline.quarterly.originalPrice, 6499);
assert.strictEqual(wlOffline.quarterly.promotionalPrice, 5524, '6499 * 0.85 must be 5524');
assert.strictEqual(wlOffline.quarterly.savings, 975, 'Customer saves 975 on quarterly WL');
console.log('  ✓ Weight Loss Offline: Monthly ₹2,499 (un-discounted), Quarterly ₹6,499 -> ₹5,524 (Saves ₹975)');

// (D) Excluded Services: Drop-in Price & Online plans
calculations.forEach(c => {
  assert.ok(c.dropInPrice === 199 || c.dropInPrice === 149, 'Drop in price must remain un-discounted');
  if (c.mode === 'online') {
    assert.strictEqual(c.isEligible, false, 'Online plans must be excluded from 4th Year offer');
  }
});
console.log('  ✓ Drop-in sessions (₹199 / ₹149) and online plans verified as strictly excluded from 15% offer.');

// (E) Dynamic Starting Price (effective monthly of lowest eligible quarterly plan: Math.round(4674 / 3) = 1558)
const startingPrice = getDynamicStartingPrice(annivCampaign);
assert.strictEqual(startingPrice, 1558, 'Dynamic starting price must be ₹1,558/month effective');
console.log(`  ✓ Dynamic starting price verified: ${formatINR(startingPrice)}/month`);

// 4. Test Special May 2027 Logic
console.log('\n--- 4. Testing Special May 2027 Advance Booking Logic ---');
const mayCampaign = ALL_SCHEDULED_CAMPAIGNS.find(c => c.id === 'campaign_may_advance_booking_2027');
assert.strictEqual(mayCampaign.isAdvanceRegistration, true);
assert.strictEqual(mayCampaign.commencementDate, 'June 1, 2027');
assert.strictEqual(isMay2027AdvanceBooking(mayCampaign), true);
assert.strictEqual(isMay2027AdvanceBooking(null, '2027-05-15'), true);
assert.strictEqual(isMay2027AdvanceBooking(null, '2027-06-15'), false);
console.log('  ✓ May 2027 advance booking detected correctly with commencement date: ' + mayCampaign.commencementDate);

console.log('\n🎉 ALL 12 CAMPAIGN AND PRICING TESTS PASSED PERFECTLY!\n');
