// ═══════════════════════════════════════════════════════════════════════════════
// FEEL & HEAL YOGA — GIVING BACK COMMUNITY EVENT CONFIGURATION
// Central source of truth for "Giving Back: 3 Years of Feel & Heal Yoga"
// ═══════════════════════════════════════════════════════════════════════════════

export interface ParticipationOption {
  id: 'volunteer' | 'contribute' | 'attend';
  label: string;
  subtitle: string;
  description: string;
  iconName: string;
}

export interface GivingBackEvent {
  id: string;
  title: string;
  subtitle: string;
  anniversaryMilestone: string;
  purpose: string;
  description: string;
  eventDate: string;        // YYYY-MM-DD
  displayDate: string;      // "1st December 2026"
  startTime: string;        // "9:30 AM"
  endTime: string;          // "10:30 AM"
  displayTime: string;      // "9:30 AM – 10:30 AM IST"
  location: string;         // "Sector 12, Kharghar"
  venueDescription: string; // "Old Age Home, Sector 12, Kharghar, Navi Mumbai"
  participationOptions: ParticipationOption[];
  tagline: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  whatsappGroupUrl: string;
  whatsappFallbackUrl: string;
  isActive: boolean;
  expiryDateTime: string;   // ISO 8601 with Asia/Kolkata offset
  image: string;
}

export const GIVING_BACK_EVENT: GivingBackEvent = {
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
  // Configurable WhatsApp Group URL (or fallback to coordinator direct channel)
  whatsappGroupUrl: 'https://chat.whatsapp.com/FeelAndHealGivingBack',
  whatsappFallbackUrl:
    'https://wa.me/919920155875?text=Namaste!%20%F0%9F%99%8F%20I%20would%20love%20to%20join%20the%20Giving%20Back%20Initiative%20with%20Feel%20%26%20Heal%20Yoga%20on%201st%20December%202026%20at%20Sector%2012%2C%20Kharghar.',
  isActive: true,
  // Event concludes at 10:30 AM IST on 1st Dec 2026 (Asia/Kolkata is UTC+05:30)
  expiryDateTime: '2026-12-01T10:30:00+05:30',
  image: '/assets/images/giving-back-seniors.jpg',
};

/**
 * Checks if the Giving Back event is currently active in Asia/Kolkata timezone.
 * Returns false after 1st December 2026, 10:30 AM IST.
 */
export function isGivingBackEventActive(customDateTime?: Date | string): boolean {
  if (!GIVING_BACK_EVENT.isActive) return false;
  const now = customDateTime ? new Date(customDateTime) : new Date();
  const expiry = new Date(GIVING_BACK_EVENT.expiryDateTime);
  return now.getTime() <= expiry.getTime();
}

/**
 * Returns event details with current active status computed.
 */
export function getGivingBackDetails(customDateTime?: Date | string) {
  const active = isGivingBackEventActive(customDateTime);
  return {
    ...GIVING_BACK_EVENT,
    isCurrentlyActive: active,
    isExpired: !active,
  };
}

/**
 * Generates an option-specific WhatsApp link.
 */
export function buildGivingBackWhatsAppUrl(option?: 'volunteer' | 'contribute' | 'attend' | null): string {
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
