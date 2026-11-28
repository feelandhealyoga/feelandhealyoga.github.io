// ═══════════════════════════════════════════════════════════════════════════════
// FEEL & HEAL YOGA — GIVING BACK COMMUNITY EVENT CONFIGURATION (ESM JS)
// Shared across Astro frontend and Vercel serverless APIs
// ═══════════════════════════════════════════════════════════════════════════════

export const GIVING_BACK_EVENT = {
  id: 'giving_back_2026',
  title: 'GIVING BACK ❤️',
  subtitle: 'Celebrating 3 Years of Feel & Heal Yoga with a Purpose.',
  anniversaryMilestone: '3 Years of Feel & Heal Yoga',
  purpose: 'Visiting an Old Age Home, spending meaningful time with senior citizens, and conducting a special Yoga & Wellness Session.',
  description: "As we celebrate our third anniversary, we're giving back to the community by visiting an Old Age Home, spending meaningful time with senior citizens, and conducting a special Yoga & Wellness Session.",
  eventDate: '2026-12-01',
  displayDate: '1st December 2026',
  startTime: '9:30 AM',
  endTime: '10:30 AM',
  displayTime: '9:30 AM – 10:30 AM IST',
  location: 'Sector 12, Kharghar',
  venueDescription: 'Old Age Home, Sector 12, Kharghar, Navi Mumbai',
  participationOptions: [
    {
      id: 'volunteer',
      label: 'Volunteer',
      subtitle: 'Join us & spend time',
      description: 'Join us and spend quality time with senior citizens.',
      iconName: 'HandHeart',
    },
    {
      id: 'contribute',
      label: 'Contribute',
      subtitle: 'Daily essentials',
      description: 'Provide useful daily essentials.',
      iconName: 'Gift',
    },
    {
      id: 'attend',
      label: 'Be There',
      subtitle: 'Share your presence',
      description: 'Simply come, interact and share your time.',
      iconName: 'Users',
    },
  ],
  tagline: 'Everyone is welcome!',
  primaryCtaText: 'Join the Initiative',
  secondaryCtaText: 'Maybe Later',
  whatsappGroupUrl: 'https://chat.whatsapp.com/FeelAndHealGivingBack',
  whatsappFallbackUrl:
    'https://wa.me/919920155875?text=Namaste!%20%F0%9F%99%8F%20I%20would%20love%20to%20join%20the%20Giving%20Back%20Initiative%20with%20Feel%20%26%20Heal%20Yoga%20on%201st%20December%202026%20at%20Sector%2012%2C%20Kharghar.',
  isActive: true,
  expiryDateTime: '2026-12-01T10:30:00+05:30',
  image: '/assets/images/giving-back-seniors.jpg',
};

export function isGivingBackEventActive(customDateTime) {
  if (!GIVING_BACK_EVENT.isActive) return false;
  const now = customDateTime ? new Date(customDateTime) : new Date();
  const expiry = new Date(GIVING_BACK_EVENT.expiryDateTime);
  return now.getTime() <= expiry.getTime();
}

export function getGivingBackDetails(customDateTime) {
  const active = isGivingBackEventActive(customDateTime);
  return {
    ...GIVING_BACK_EVENT,
    isCurrentlyActive: active,
    isExpired: !active,
  };
}

export function buildGivingBackWhatsAppUrl(option) {
  let msg = `Namaste Feel & Heal Yoga! 🙏\n\nI want to join the *Giving Back* initiative celebrating 3 Years on *1st December 2026* (9:30 AM – 10:30 AM, Sector 12, Kharghar).\n\n`;

  if (option === 'volunteer') {
    msg += `• *My Preference:* 🙋 I want to Volunteer and spend meaningful time with senior citizens.\n\n`;
  } else if (option === 'contribute') {
    msg += `• *My Preference:* 🎁 I want to Contribute useful daily essentials for the senior citizens.\n\n`;
  } else if (option === 'attend') {
    msg += `• *My Preference:* ❤️ I want to Be There, interact, and share warm smiles.\n\n`;
  }

  msg += `Please add me to the event coordination group and share venue directions! 🌿`;

  return `https://wa.me/919920155875?text=${encodeURIComponent(msg)}`;
}
