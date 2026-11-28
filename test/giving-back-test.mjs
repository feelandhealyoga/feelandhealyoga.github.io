// ═══════════════════════════════════════════════════════════════════════════════
// TEST: Giving Back Community Event Verification
// ═══════════════════════════════════════════════════════════════════════════════

import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {
  GIVING_BACK_EVENT,
  isGivingBackEventActive,
  getGivingBackDetails,
  buildGivingBackWhatsAppUrl,
} from '../src/lib/events-data.js';
import eventHandler from '../api/events.js';

console.log('🧪 Starting Giving Back Event Verification Tests...\n');

// 1. Image verification
const imagePath = path.resolve(process.cwd(), 'public/assets/images/giving-back-seniors.jpg');
assert(fs.existsSync(imagePath), 'Giving Back hero image must exist in public/assets/images/');
const stats = fs.statSync(imagePath);
assert(stats.size > 10000, `Image should have valid size, got ${stats.size} bytes`);
console.log(`✅ 1. Event Image Verified: ${imagePath} (${(stats.size / 1024).toFixed(1)} KB)`);

// 2. Active status logic verification
// Test 2a: Reference date before event
const beforeExpiry = '2026-11-28T15:00:00+05:30';
assert.strictEqual(isGivingBackEventActive(beforeExpiry), true, 'Event must be active on 28th Nov 2026');

// Test 2b: Reference date during event
const duringEvent = '2026-12-01T09:45:00+05:30';
assert.strictEqual(isGivingBackEventActive(duringEvent), true, 'Event must be active during the event at 9:45 AM');

// Test 2c: Exactly at 10:30 AM
const at1030AM = '2026-12-01T10:30:00+05:30';
assert.strictEqual(isGivingBackEventActive(at1030AM), true, 'Event must be active until exactly 10:30 AM');

// Test 2d: After 10:30 AM (Expiry)
const afterExpiry = '2026-12-01T10:31:00+05:30';
assert.strictEqual(isGivingBackEventActive(afterExpiry), false, 'Event must be expired after 10:30 AM on 1st Dec 2026');
console.log('✅ 2. Active/Expiry Timing Logic Verified (Expires precisely after 1st Dec 2026 10:30 AM IST)');

// 3. Event Details Structure
const detailsBefore = getGivingBackDetails(beforeExpiry);
assert.strictEqual(detailsBefore.isCurrentlyActive, true);
assert.strictEqual(detailsBefore.isExpired, false);
assert.strictEqual(detailsBefore.title, 'GIVING BACK ❤️');
assert.strictEqual(detailsBefore.displayDate, '1st December 2026');
assert.strictEqual(detailsBefore.displayTime, '9:30 AM – 10:30 AM IST');
assert.strictEqual(detailsBefore.location, 'Sector 12, Kharghar');
assert.strictEqual(detailsBefore.participationOptions.length, 3);
console.log('✅ 3. Event Details & Options Verified');

// 4. WhatsApp link generator
const volunteerWa = buildGivingBackWhatsAppUrl('volunteer');
assert(volunteerWa.includes('Volunteer'), 'Volunteer URL must mention Volunteer');
const contributeWa = buildGivingBackWhatsAppUrl('contribute');
assert(contributeWa.includes('Contribute'), 'Contribute URL must mention Contribute');
const attendWa = buildGivingBackWhatsAppUrl('attend');
assert(attendWa.includes('Be%20There') || attendWa.includes('Be+There'), 'Attend URL must mention Be There');
console.log('✅ 4. WhatsApp URL Generator Verified');

// 5. API Handler Verification (Mock req/res)
function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
    end() { return this; },
  };
}

// Test GET
const getReq = { method: 'GET', query: { date: beforeExpiry } };
const getRes = createMockRes();
await eventHandler(getReq, getRes);
assert.strictEqual(getRes.statusCode, 200);
assert.strictEqual(getRes.body.success, true);
assert.strictEqual(getRes.body.event.isCurrentlyActive, true);
console.log('✅ 5. API GET /api/events Verified');

// Test POST
const postReq = {
  method: 'POST',
  body: {
    name: 'Anjali Sharma',
    phone: '9876543210',
    preference: 'volunteer',
    notes: 'Excited to spend time with the seniors!',
  },
};
const postRes = createMockRes();
await eventHandler(postReq, postRes);
assert.strictEqual(postRes.statusCode, 200);
assert.strictEqual(postRes.body.success, true);
assert.strictEqual(postRes.body.preference, 'volunteer');
assert(postRes.body.whatsappRedirectUrl.includes('Volunteer'));
console.log('✅ 6. API POST /api/events Intent Submission Verified');

console.log('\n🎉 ALL GIVING BACK EVENT VERIFICATION TESTS PASSED SUCCESSFULLY!\n');
