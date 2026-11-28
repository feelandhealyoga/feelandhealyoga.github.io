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
  assert.strictEqual(c.discountPercent, 20, `Campaign ${idx + 1} discount must be 20%`);
  assert.ok(c.startDate <= c.endDate, `Campaign ${c.name} has invalid start/end dates`);
});
console.log('✅ All 12 scheduled campaigns exist and have complete metadata.\n');

// 2. Test All 12 Campaign Transitions by Calendar Date
console.log('--- 2. Testing 12 Campaign Date Transitions ---');
const dateMap = [
  { date: '2026-11-28', expectedName: '4th Anniversary Celebration' },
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
  { date: '2027-12-15', expectedName: 'Diwali & 5th Anniversary Grand Celebration' },
];

dateMap.forEach(({ date, expectedName }) => {
  const active = getActiveCampaign(date);
  assert.ok(active, `Failed to resolve active campaign for date ${date}`);
  assert.strictEqual(active.name, expectedName, `Date ${date} expected "${expectedName}" but got "${active.name}"`);
  console.log(`  ✓ ${date} -> "${active.name}" (${active.startDate} to ${active.endDate})`);
});
console.log('✅ All 12 date transitions verified correctly.\n');

// 3. Test Pricing Calculations & Savings
console.log('--- 3. Testing Exact Promotional Pricing & Savings ---');
const annivCampaign = ALL_SCHEDULED_CAMPAIGNS[0];
const calculations = getAllPlansPromoCalculation(annivCampaign);

// (A) General Yoga 5-Day Offline
const gen5dOffline = calculations.find(c => c.planId === 'offline_general_5d');
assert.strictEqual(gen5dOffline.monthly.originalPrice, 1999);
assert.strictEqual(gen5dOffline.monthly.promotionalPrice, 1599, '1999 * 0.8 must be 1599');
assert.strictEqual(gen5dOffline.monthly.savings, 400, 'Customer saves 400 on monthly 5d');
assert.strictEqual(gen5dOffline.quarterly.originalPrice, 5499);
assert.strictEqual(gen5dOffline.quarterly.promotionalPrice, 4399, '5499 * 0.8 must be 4399');
assert.strictEqual(gen5dOffline.quarterly.savings, 1100, 'Customer saves 1100 on quarterly 5d');
console.log('  ✓ General Yoga 5-Day Offline: Monthly ₹1,999 -> ₹1,599 (Saves ₹400), Quarterly ₹5,499 -> ₹4,399 (Saves ₹1,100)');

// (B) General Yoga 3-Day Offline
const gen3dOffline = calculations.find(c => c.planId === 'offline_general_3d');
assert.strictEqual(gen3dOffline.monthly.originalPrice, 1499);
assert.strictEqual(gen3dOffline.monthly.promotionalPrice, 1199, '1499 * 0.8 must be 1199');
assert.strictEqual(gen3dOffline.monthly.savings, 300, 'Customer saves 300 on monthly 3d');
assert.strictEqual(gen3dOffline.quarterly.originalPrice, 4299);
assert.strictEqual(gen3dOffline.quarterly.promotionalPrice, 3439, '4299 * 0.8 must be 3439');
assert.strictEqual(gen3dOffline.quarterly.savings, 860, 'Customer saves 860 on quarterly 3d');
console.log('  ✓ General Yoga 3-Day Offline: Monthly ₹1,499 -> ₹1,199 (Saves ₹300), Quarterly ₹4,299 -> ₹3,439 (Saves ₹860)');

// (C) Weight Loss Offline
const wlOffline = calculations.find(c => c.planId === 'offline_weightloss_5d');
assert.strictEqual(wlOffline.monthly.originalPrice, 2499);
assert.strictEqual(wlOffline.monthly.promotionalPrice, 1999, '2499 * 0.8 must be 1999');
assert.strictEqual(wlOffline.monthly.savings, 500, 'Customer saves 500 on monthly WL');
assert.strictEqual(wlOffline.quarterly.originalPrice, 6499);
assert.strictEqual(wlOffline.quarterly.promotionalPrice, 5199, '6499 * 0.8 must be 5199');
assert.strictEqual(wlOffline.quarterly.savings, 1300, 'Customer saves 1300 on quarterly WL');
console.log('  ✓ Weight Loss Offline: Monthly ₹2,499 -> ₹1,999 (Saves ₹500), Quarterly ₹6,499 -> ₹5,199 (Saves ₹1,300)');

// (D) Excluded Services: Drop-in Price
calculations.forEach(c => {
  assert.ok(c.dropInPrice === 199 || c.dropInPrice === 149, 'Drop in price must remain un-discounted');
});
console.log('  ✓ Drop-in sessions verified as strictly excluded from 20% promotional discount (₹199 / ₹149).');

// (E) Dynamic Starting Price
const startingPrice = getDynamicStartingPrice(annivCampaign);
assert.strictEqual(startingPrice, 1199, 'Dynamic starting price among eligible group memberships must be ₹1,199/month');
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
