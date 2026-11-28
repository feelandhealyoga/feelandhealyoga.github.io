import { useState, useRef, useEffect, useCallback } from "react";
import "./yogichatbot.css";
import {
  getActiveCampaign,
  formatReadableDate,
  formatINR,
  isMay2027AdvanceBooking,
} from "@/lib/campaign-engine";
import {
  GIVING_BACK_EVENT,
  isGivingBackEventActive,
  buildGivingBackWhatsAppUrl,
} from "@/lib/events-data";

const WA = "919920155875";
const waUrl = (msg) =>
  `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const WA_DEFAULT = waUrl("Namaste! 🙏 I found Feel & Heal Yoga and I'm interested in learning more about your classes.");
const WA_TRIAL = waUrl("Namaste! 🙏 I'd like to book a FREE trial yoga class at Feel & Heal Yoga. Could you please help me set up a slot?");

/* ── Time helpers ──────────────────────────────────────────────── */
const timeStr = () =>
  new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

const timeGreeting = () => {
  const h = new Date().getHours();
  if (h < 5) return "Hello 🌙";
  if (h < 12) return "Good morning ☀️";
  if (h < 17) return "Good afternoon 🌤️";
  if (h < 20) return "Good evening 🌅";
  return "Good evening 🌙";
};

/* ── Knowledge Base ────────────────────────────────────────────── */
const KB = {
  timings: `🌅 **Offline Studio Batches:**
• **Adhiraj Garden (Sec 5):** 6:00 – 7:00 AM, 8:00 – 9:00 AM, 7:30 – 8:30 PM (Mon – Fri)
• **Matchpoint (Sec 5 - NEW):** 7:00 – 8:00 AM (Mon, Wed, Fri · General Yoga & Fitness)

🌐 **Online Live Batches (Mon – Fri):**
• 6:00 – 7:00 AM
• 8:00 – 9:00 AM
• 7:30 – 8:30 PM

*Need custom timings? You can also submit a "Request Your Preferred Batch"!* 🌿`,

  location: `📍 **Offline Studio Locations:**
1. **Club House, Adhiraj Garden:** Sector 5, Kharghar, Navi Mumbai – 410210
2. **Matchpoint Studio (New):** Sector 5, Kharghar, Navi Mumbai (Active MWF 7:00–8:00 AM batch)

🌐 **Online Live Studio:** Join live interactive classes from anywhere in the world!`,

  about: `Feel & Heal Yoga is a certified yoga studio based in Kharghar, Navi Mumbai.\n\nOur teacher **Priyanka** specialises in **Hatha Yoga, Vinyasa Flow, Pranayama**, and therapeutic yoga — with a holistic focus on healing, mindfulness, and personal transformation.\n\nWith small intimate batch sizes and a caring approach, every student gets genuine personal attention. 🙏`,

  free_trial: `Absolutely! 🎉 We offer a **FREE trial class** so you can experience the vibe before committing.\n\nNo strings attached — just show up with an open mind! 🌿\n\nTap below to send us a WhatsApp message and our team will confirm your free trial slot within minutes. ✅`,

  pricing_offline: `🏠 **Offline Membership Plans (In-Studio, Kharghar):**

🌿 **General Yoga & Fitness – 5 Days/Week:**
• Monthly: ~~₹1,999~~ → **₹1,599** *(20% OFF · Save ₹400)*
• Quarterly: ~~₹5,499~~ → **₹4,399** *(20% OFF · Save ₹1,100)* ⭐
• Single Drop-in: **₹199** *(Regular Rate · Excluded from promo)*

🌿 **General Yoga & Fitness – 3 Days/Week (Mon, Wed, Fri):**
• Monthly: ~~₹1,499~~ → **₹1,199** *(20% OFF · Save ₹300)*
• Quarterly: ~~₹4,299~~ → **₹3,439** *(20% OFF · Save ₹860)*
• Single Drop-in: **₹199**
*(Active at Matchpoint Sector 5 · 7–8 AM MWF. Exclusively for General Yoga).*

🔥 **Weight Loss & Fitness Program (5 Days/Week):**
• Monthly: ~~₹2,499~~ → **₹1,999** *(20% OFF · Save ₹500)*
• Quarterly: ~~₹6,499~~ → **₹5,199** *(20% OFF · Save ₹1,300)* ⭐
• Single Drop-in: **₹199**
*(Includes structured yoga, bodyweight workouts, personalised diet chart & progress monitoring).*

🎁 **Referral Discount:** Additional ₹500 off upon admin verification!`,

  pricing_online: `🌐 **Online Membership Plans (Live Interactive):**

🌿 **General Yoga & Fitness – 5 Days/Week:**
• Monthly: ~~₹1,499~~ → **₹1,199** *(20% OFF · Save ₹300)*
• Quarterly: ~~₹3,999~~ → **₹3,199** *(20% OFF · Save ₹800)* ⭐
• Single Drop-in: **₹149**

🔥 **Weight Loss & Fitness Program (5 Days/Week):**
• Monthly: ~~₹1,999~~ → **₹1,599** *(20% OFF · Save ₹400)*
• Quarterly: ~~₹4,999~~ → **₹3,999** *(20% OFF · Save ₹1,000)* ⭐
• Single Drop-in: **₹149**
*(Includes yoga & functional workouts, diet chart & progress monitoring).*

🎁 **Referral Discount:** Additional ₹500 off when joining through a member referral!`,

  pricing_compare: `We maintain crystal clear, verified promotional pricing (20% OFF active):
• **Offline General Yoga:** ~~₹1,999~~ → **₹1,599/mo** (5 days) or ~~₹1,499~~ → **₹1,199/mo** (3 days)
• **Offline Weight Loss:** ~~₹2,499~~ → **₹1,999/mo** (5 days only)
• **Online General Yoga:** ~~₹1,499~~ → **₹1,199/mo** (5 days)
• **Online Weight Loss:** ~~₹1,999~~ → **₹1,599/mo** (5 days)

⭐ Choosing **Quarterly** saves you between ₹800 and ₹1,300 with the 20% promotional offer! Plus ₹500 referral discount upon admin verification.`,

  which_plan: `Great question! 🌿 Here is how to choose:
• **For daily fitness & stress release:** General Yoga (5 Days/Wk)
• **For busy schedules:** General Yoga 3 Days/Wk at Matchpoint Kharghar (MWF 7–8 AM)
• **For dedicated body transformation & fat loss:** Weight Loss & Fitness Program (5 Days/Wk with diet chart)
• **Online vs Offline:** Offline if you're in Kharghar; Online if you travel or prefer home practice.

🌟 You can also start with a **FREE trial class** first!`,

  referral: `🎁 **Referral Benefit Program:**
Members joining through a referral receive an **additional ₹500 discount**!
• Simply provide your referrer's name or referral code during enquiry or registration.
• The discount is applied upon verification by the admin team.`,

  preferred_batch: `🌿 **Request Your Preferred Batch:**
If our current schedules don't fit your daily routine, you can submit your preferred yoga timings and days!
We collect community preferences to introduce new batches based on demand in Kharghar and Online.`,

  online_offline: `We offer **both** — and you can switch anytime! 🌐📍\n\n• **Online**: Join via video call from anywhere in the world\n• **Offline**: In-person at our Kharghar studio\n\nLots of students mix both depending on their schedule. Very flexible!`,

  what_to_bring: `For offline classes, just bring:\n• Comfortable, stretchable clothing\n• A water bottle\n• A yoga mat (optional — extras are available)\n• An open, curious mind 🧘\n\nNo special equipment needed. You're all set!`,

  dress_code: `Wear **comfortable, stretchy clothing** — yoga pants, track pants, or leggings are perfect.\n\nJust avoid jeans or anything restrictive. Breathability is key since you'll be moving and breathing deeply! 😊`,

  benefits: `Regular yoga at Feel & Heal can help you:\n✅ Lose weight & tone your body naturally\n✅ Relieve back pain, stiffness & body aches\n✅ Reduce stress, anxiety & overthinking\n✅ Improve flexibility, strength & posture\n✅ Sleep deeply & wake up energised\n✅ Balance hormones & boost immunity\n✅ Sharpen focus & cultivate inner calm\n✅ Build a consistent wellness habit\n\nThe results speak for themselves! 🌸`,

  women_batch: `👩 **Women's Wellness Yoga**\n\nOur classes warmly welcome women of all ages and fitness levels! 🌸\n\nPopular goals among our women students:\n• Weight management & body toning\n• PCOD/PCOS & hormonal balance\n• Stress relief & better sleep\n• Postnatal recovery & core strengthening\n\nFor current batch availability and timings, please reach out to our team — we'll match you with the perfect slot!\n\n📞 **+91 99201 55875** (WhatsApp / Call)`,

  injury: `If you have a health condition, injury, or medical concern — please share it with our team before starting.\n\nOur teacher carefully adapts poses to suit individual needs, ensuring a completely safe practice.\n\nYoga actually **helps many conditions** when practiced correctly — back pain, knee issues, PCOD, thyroid, and more. Our team will guide you safely. 🙏`,

  meditation: `Yes! **Pranayama** (breathing techniques) and **Dhyana** (meditation) are woven into many sessions.\n\nThese practices help students:\n• Manage stress and anxiety\n• Develop deep mindfulness\n• Cultivate lasting inner calm and clarity\n• Improve sleep quality\n\nIt's not just physical — it's a complete wellness experience. 🧘`,

  duration: `Each class runs for approximately **60 minutes**.\n\nThe Weight Loss Program is also 60 minutes, 4 days a week — structured and progressive for results.`,

  group_size: `Batches are intentionally **small** 🙏\n\nThis isn't a crowd workout — our team keeps class sizes intimate so every student gets genuine individual attention.\n\nYou'll never feel lost in a big group here.`,

  weight_loss: `Weight loss is one of the most common goals our team works with! 🌿\n\nYour weight loss journey happens within the **regular batch timings** (Mon – Fri), where our teacher incorporates dynamic yoga sequences, pranayama, and lifestyle guidance tailored to your goals.\n\nMany students have seen significant results:\n• Fat loss and body toning\n• Improved metabolism\n• Reduced bloating\n• Better eating habits naturally\n\nThe best first step? A **free trial class** — see for yourself! 💪`,

  contact: `You can reach Team Feel & Heal Yoga directly:\n📞 **+91 99201 55875** (Call or WhatsApp)\n✉️ feelandhealyoga@gmail.com\n📍 Kharghar, Navi Mumbai\n\nWe're typically available **Mon–Sat, 6 AM – 9 PM**. Don't hesitate to reach out — we're very responsive! 💬`,

  hormones: `Yoga is **deeply effective** for hormonal balance! 🌸\n\nSpecific sequences and pranayama practices at Feel & Heal can help with:\n• PCOD/PCOS management\n• Thyroid regulation\n• Stress hormone (cortisol) reduction\n• Menstrual health and regularity\n• Menopause symptoms\n\nSessions are tailored to your specific needs — many students have seen wonderful results with these exact concerns. 🌿`,

  personal_session: `Great choice! 🧘 We do offer **1-on-1 personal yoga sessions** at Feel & Heal Yoga.\n\nA personalised session gives you:\n• Dedicated time with our teacher Priyanka\n• A practice tailored entirely to your goals & body\n• Flexible scheduling that suits YOU\n• Faster progress with individual feedback\n\nTo get started, just share your details and our team will call you back to discuss and schedule your session! 📞`,

  society_yoga: `Great question! 🏘️\n\nFeel & Heal Yoga offers **community yoga programs** for residential societies and community groups.\n\n🌿 **Programs we offer:**\n• Regular group yoga (all levels)\n• Beginner yoga\n• Weight management yoga\n• Women's wellness yoga\n• Kids yoga & senior citizen yoga\n• Meditation & breathwork\n• Weekend wellness workshops\n\n👥 **Minimum participants:** Usually 8–10 people, but flexible based on the program.\n\n📍 **We come to you:** Our certified teachers travel to your society or location.\n\n💰 **Pricing:** Customized based on group size, frequency, and program type.\n\n🎏 **Free trial:** Yes! We offer an introductory session before any commitment.\n\nWould you like to submit a society yoga enquiry? 🙏`,

  franchise: `Exciting opportunity! 🤝\n\nFeel & Heal Yoga offers a **Franchise Partnership** program — bring the Feel & Heal experience to your city or community!\n\n🌿 **Why partner with us?**\n• Established brand with 5★ reputation\n• Complete training & certification support\n• Marketing & operational guidance\n• Proven curriculum and teaching methodology\n• Low investment, high community impact\n\n📋 **Who can apply?**\n• Certified yoga teachers looking to scale\n• Wellness entrepreneurs\n• Studio owners looking for a trusted brand\n\nOur team will walk you through the complete franchise model.\n\nInterested? Fill out our enquiry form and we'll get back to you within 24 hours! 🙏`,
};

/* ── Intent Definitions ────────────────────────────────────────── */
const RETREAT_INFO = {
  dates: "28–29 November 2026 (Saturday–Sunday)",
  location: "Karjat, Maharashtra",
  activities: "Yoga & Meditation, Breathwork & Mindfulness, Mindful Tea, Meaningful Connections, Music, and Fun Games",
  page: "https://feelandhealyoga.com/retreat/karjat-2026",
};

const intents = [
  {
    id: "giving_back",
    keys: [
      "giving back", "old age home", "anniversary", "3 years", "volunteer",
      "contribute", "senior citizen", "senior citizens", "1st december",
      "1 december", "december event", "anniversary event", "charity",
      "community visit", "kharghar sector 12", "sector 12 event",
      "giving back ❤️", "old age", "be there", "attend event"
    ],
    answer: () => {
      const active = isGivingBackEventActive();
      if (!active) {
        return `🌿 **Giving Back Community Initiative**\n\nOn 1st December 2026, Feel & Heal Yoga celebrated its 3rd anniversary with a heartwarming visit to an Old Age Home in Sector 12, Kharghar — sharing smiles, companionship and yoga with senior citizens.\n\nStay tuned for our upcoming community events! 🙏`;
      }
      return `❤️ **Giving Back — 3 Years of Feel & Heal Yoga**\n\nTo celebrate our 3rd anniversary, we are visiting an **Old Age Home in Sector 12, Kharghar** on **1st December 2026 (9:30 AM – 10:30 AM)** to spend meaningful time with senior citizens and conduct a gentle Yoga & Wellness session.\n\n🌿 **How you can take part:**\n• **Volunteer:** Join us and spend quality time with senior citizens.\n• **Contribute:** Provide useful daily essentials.\n• **Be There:** Simply come, interact and share your warmth.\n\n*Everyone is welcome — completely free and open to all!* 🙏`;
    },
    chips: [
      "🙋 I Want to Volunteer",
      "🎁 I Want to Contribute",
      "❤️ I Want to Attend",
      "📋 Event Details",
      "💬 Join WhatsApp Group",
    ],
    noLead: true,
  },
  {
    id: "retreat",
    keys: ["retreat", "karjat", "mindfulness retreat", "1 night", "one night", "november retreat", "october retreat", "camp", "getaway", "weekend retreat", "nature retreat", "28 november", "29 november", "24 october", "25 october", "register interest", "register retreat"],
    answer: () => `Namaste! 🌿\n\nFeel & Heal Yoga is organising a **1-Night Mindfulness Retreat in Karjat** on **${RETREAT_INFO.dates}**.\n\nActivities: ${RETREAT_INFO.activities}.\n\nTap **"💬 Register on WhatsApp"** below to connect with our team — they'll share all the details and confirm your spot! 🙏`,
    chips: ["🧘 Activities", "📍 Karjat Location", "❓ FAQ", "💬 WhatsApp"],
    noLead: true,
  },

  {
    id: "greeting",
    keys: ["hi", "hello", "hey", "namaste", "hii", "helo", "good morning", "good evening", "good afternoon", "sup", "howdy", "namaskar"],
    answer: () => `${timeGreeting()}! Namaste 🙏\n\nI'm **Yogi**, your AI-powered wellness guide for Feel & Heal Yoga.\n\nI can help you discover the right class, check timings, learn about our batches, and more!\n\nWhat would you like to explore? 🌿`,
    chips: ["⏰ Class Timings", "🍯 Free Trial", "💪 Weight Loss", "👩 Women's Batch", "🌿 Benefits"],
    noLead: true,
  },
  {
    id: "farewell",
    keys: ["bye", "goodbye", "see you", "thanks", "thank you", "thankyou", "thnks", "thx", "great", "perfect", "awesome", "amazing", "ok thanks", "got it"],
    answer: (name) =>
      name
        ? `You're welcome, **${name}**! 🌸\n\nWishing you a beautiful yoga journey. Our team is always just a WhatsApp message away. See you on the mat! 🧘`
        : `You're most welcome! 🌸\n\nWishing you a wonderful wellness journey. Feel free to come back anytime — and we'll keep a free trial slot warm for you! 🧘`,
    chips: ["🍯 Book Free Trial", "💬 WhatsApp"],
    noLead: true,
  },
  {
    id: "timing",
    keys: ["time", "timing", "batch", "class", "schedule", "slot", "morning", "evening", "when", "6am", "8am", "7pm", "10am", "what time", "class time"],
    answer: () => KB.timings,
    followUp: "Would you like to book one of these slots? 😊",
    chips: ["🍯 Book Free Trial", "📍 Location", "👩 Women's Batch"],
  },
  {
    id: "location",
    keys: ["where", "location", "address", "place", "studio", "kharghar", "navi mumbai", "offline", "come", "visit", "directions", "map"],
    answer: () => KB.location,
    followUp: "Would you like to come in for a free trial? 🌿",
    chips: ["🍯 Book Free Trial", "⏰ Class Timings"],
  },
  {
    id: "online",
    keys: ["online", "virtual", "zoom", "remote", "video", "anywhere", "home", "digital", "internet"],
    answer: () => KB.online_offline,
    chips: ["🍯 Book Free Trial", "⏰ See Timings"],
  },
  {
    id: "free_trial",
    keys: ["free", "trial", "try", "demo", "sample", "first class", "test", "free class", "trial class", "free trial"],
    answer: () => KB.free_trial,
    chips: [],
    cta: "wa",
    ctaText: "💬 Book FREE Trial on WhatsApp",
    ctaMsg: "Namaste! 🙏 I'd like to book a FREE trial yoga class at Feel & Heal Yoga. Could you please help me set up a slot?",
  },
  {
    id: "pricing_offline",
    keys: ["offline price", "offline fee", "offline cost", "offline rate", "offline package", "in person price", "studio fee", "offline plan"],
    answer: () => KB.pricing_offline,
    chips: ["💬 WhatsApp", "🍯 Book Free Trial"],
  },
  {
    id: "pricing_online",
    keys: ["online price", "online fee", "online cost", "online rate", "online package", "virtual price", "zoom price", "online plan"],
    answer: () => KB.pricing_online,
    chips: ["💬 WhatsApp", "🍯 Book Free Trial"],
  },
  {
    id: "pricing",
    keys: ["fee", "price", "cost", "charge", "rate", "how much", "package", "offer", "fees", "monthly", "payment", "plan", "plans", "membership", "subscription", "discount", "promo", "promotional", "20%", "anniversary"],
    answer: () => {
      const activePromo = getActiveCampaign();
      if (!activePromo) return KB.pricing_compare;
      const isMay = isMay2027AdvanceBooking(activePromo);
      return `🎉 **${activePromo.headline}**\n\nCelebrate with an exclusive **${activePromo.discountPercent}% OFF** on eligible group yoga memberships!\n\n🌿 **General Yoga & Fitness — 5 Days a Week:**\n• Monthly: ~~₹1,999~~ → **₹1,599** *(Save ₹400)*\n• Quarterly: ~~₹5,499~~ → **₹4,399** *(Save ₹1,100)* ⭐\n\n🌿 **General Yoga & Fitness — 3 Days a Week (MWF):**\n• Monthly: ~~₹1,499~~ → **₹1,199** *(Save ₹300)*\n• Quarterly: ~~₹4,299~~ → **₹3,439** *(Save ₹860)*\n*(Active at Matchpoint Kharghar 7–8 AM)*\n\n🔥 **Weight Loss & Fitness Program:**\n• Monthly: ~~₹2,499~~ → **₹1,999** *(Save ₹500)*\n• Quarterly: ~~₹6,499~~ → **₹5,199** *(Save ₹1,300)* ⭐\n\n🌐 **Online Live Studio:** Starting at just **₹1,199/month**!\n\n⏳ Offer valid until **${formatReadableDate(activePromo.endDate)}**.\n${isMay ? '🗓️ Advance registration for June 2027 batch. Regular sessions commence June 1, 2027.\n' : ''}\nWould you like to register for a membership with this 20% discount? 🙏`;
    },
    chips: ["🎉 View 20% OFF Offer", "🏠 Offline Plans", "🌐 Online Plans", "🎁 Referral Discount", "🌿 Request Preferred Batch"],
  },
  {
    id: "referral",
    keys: ["referral", "refer", "referral discount", "referral code", "friend discount", "500 discount"],
    answer: () => KB.referral,
    chips: ["🏠 Offline Plans", "🌐 Online Plans", "💬 WhatsApp"],
  },
  {
    id: "preferred_batch",
    keys: ["preferred batch", "request batch", "custom timing", "custom batch", "new batch", "other timing", "different timing", "suitable batch", "my timing", "schedule request"],
    answer: () => KB.preferred_batch,
    chips: ["🌿 Request Preferred Batch", "💬 WhatsApp"],
  },
  {
    id: "pricing_compare",
    keys: ["compare", "comparison", "difference", "vs", "versus", "better plan", "which is better", "1 month vs", "3 month vs"],
    answer: () => KB.pricing_compare,
    chips: ["🤔 Which Plan?", "🍯 Book Free Trial", "💬 WhatsApp"],
  },
  {
    id: "which_plan",
    keys: ["which plan", "what plan", "recommend", "suggestion", "which one", "best plan", "best option", "what should i", "help me choose", "not sure", "confused", "which membership"],
    answer: () => KB.which_plan,
    chips: ["🍯 Book Free Trial First", "💬 WhatsApp"],
  },
  {
    id: "three_month",
    keys: ["3 month", "three month", "3month", "quarterly", "3 months plan", "three months"],
    answer: () => `The **3-Month Plan** is our most popular choice! ⭐\n\nIt gives you enough time to build a real yoga habit and see visible results, without a huge commitment. 🌿\n\nFor exact pricing and to enrol, please reach out to our team on WhatsApp — they'll get you started right away! 🙏`,
    chips: ["💬 Enroll on WhatsApp", "🍯 Try Free First"],
  },
  {
    id: "six_month",
    keys: ["6 month", "six month", "6month", "half year", "6 months plan", "six months"],
    answer: () => `The **6-Month Plan** is our best value option for committed practitioners! 🏆\n\n✅ Lowest per-month rate\n✅ Maximum savings\n✅ Best for those who know they love yoga\n\n💡 **Not sure yet?** We recommend starting with a **free trial** first. Our team will then help you pick the ideal plan. 🌿`,
    chips: ["💬 Enroll on WhatsApp", "🍯 Try Free First"],
  },
  {
    id: "couple_pricing",
    keys: ["couple", "partner", "husband", "wife", "spouse", "together", "two people", "both of us", "me and my", "family plan", "for two"],
    answer: () => KB.couple_pricing,
    chips: ["👨‍👩‍👧 Family Plan", "🍯 Book Free Trial", "💬 WhatsApp"],
  },
  {
    id: "family_pricing",
    keys: ["family", "family plan", "family membership", "kids and parents", "3 members", "4 members", "family pricing"],
    answer: () => KB.family_pricing,
    chips: ["👫 Couple Plan", "🍯 Book Free Trial", "💬 WhatsApp"],
  },
  {
    id: "beginner",
    keys: ["beginner", "never done yoga", "first time", "no experience", "fresh to yoga", "absolute beginner", "zero experience", "brand new to yoga", "newbie", "just starting yoga", "never tried yoga", "can i start", "am i too old"],
    answer: () => KB.beginner,
    followUp: "Shall I set up a free trial so you can experience it firsthand? 🌱",
    chips: ["🍯 Yes, Book Trial!", "⏰ See Timings"],
  },
  {
    id: "bring",
    keys: ["bring", "carry", "mat", "equipment", "need", "prepare", "what to", "carry along"],
    answer: () => KB.what_to_bring,
    chips: ["⏰ See Timings", "🍯 Book Free Trial"],
  },
  {
    id: "dress",
    keys: ["dress", "wear", "clothes", "clothing", "outfit", "attire", "what should i wear"],
    answer: () => KB.dress_code,
    chips: ["⏰ See Timings", "🍯 Book Free Trial"],
  },
  {
    id: "benefits",
    keys: ["benefit", "help", "loss", "stress", "anxiety", "pain", "back", "flexible", "stamina", "energy", "immune", "good for", "does yoga help", "why yoga"],
    answer: () => KB.benefits,
    followUp: "Ready to start your healing journey? 🌸",
    chips: ["🍯 Book Free Trial", "⏰ See Timings"],
  },
  {
    id: "hormones",
    keys: ["hormone", "pcod", "pcos", "thyroid", "period", "menstrual", "menopause", "cortisol", "hormonal"],
    answer: () => KB.hormones,
    followUp: "Would you like to speak with our team about your specific condition?",
    chips: ["💬 WhatsApp", "🍯 Book Free Trial"],
    triggerLead: true,
  },
  {
    id: "weight_loss",
    keys: ["weight", "fat", "burn", "slim", "tone", "inch", "obesity", "overweight", "reduce weight", "lose weight", "weight gain"],
    answer: () => KB.weight_loss,
    followUp: "Would you like to book a free trial to get started? 💪",
    chips: ["🍯 Book Free Trial", "⏰ See Timings"],
  },
  {
    id: "kids",
    keys: ["kid", "child", "children", "son", "daughter", "age", "boy", "girl", "school", "teenager", "teen", "young"],
    answer: () => `Children are welcome to join our **regular adult batches**! 🌱\n\nOur instructors give individual attention to every student in a warm, inclusive environment.\n\nFor specific queries about kids joining, please reach out to our team on WhatsApp. 🙏`,
    followUp: "Would you like to book a trial for your child?",
    chips: ["🍯 Book Free Trial", "⏰ See Timings"],
  },
  {
    id: "injury",
    keys: ["injury", "health", "condition", "medical", "diabetes", "bp", "pregnant", "spine", "knee", "safe", "chronic", "arthritis", "sciatica", "heart"],
    answer: () => KB.injury,
    followUp: "Would you like to speak directly with our team about your condition?",
    chips: ["💬 WhatsApp", "🍯 Book Trial"],
    triggerLead: true,
  },
  {
    id: "personal_session",
    keys: [
      "personal training", "personal session", "personal sesson",
      "private session", "private class", "private training",
      "one on one", "one-on-one", "1 on 1", "1on1", "1-on-1",
      "personal", "private", "individual", "solo", "dedicated",
      "exclusive", "customised", "personalized", "personalised",
      "custom session", "my own", "just me", "alone", "training", "session", "sessions"
    ],
    answer: () => KB.personal_session,
    followUp: "Shall I collect your details so our team can call you back to schedule your 1-on-1 session? 🌿",
    chips: ["🧘 Book 1-on-1 Session", "💬 WhatsApp", "⏰ Class Timings"],
    triggerLead: true,
  },
  {
    id: "meditation",
    keys: ["meditation", "breathe", "pranayama", "mindful", "calm", "dhyana", "breath", "breathing", "inner peace", "relax", "relaxation"],
    answer: () => KB.meditation,
    chips: ["⏰ See Timings", "🍯 Book Free Trial"],
  },
  {
    id: "duration",
    keys: ["how long", "duration", "minute", "hour", "length", "long is", "how many minutes"],
    answer: () => KB.duration,
    chips: ["⏰ See Timings", "🍯 Book Free Trial"],
  },
  {
    id: "group",
    keys: ["group", "batch size", "how many", "people", "class size", "crowd", "big class", "small class"],
    answer: () => KB.group_size,
    chips: ["⏰ See Timings", "🍯 Book Free Trial"],
  },
  {
    id: "about",
    keys: ["about", "who", "instructor", "teacher", "certified", "ryt", "background", "experience", "qualified", "priyanka"],
    answer: () => KB.about,
    followUp: "Would you like to connect with our team directly?",
    chips: ["💬 WhatsApp", "🍯 Book Free Trial"],
    triggerLead: true,
  },
  {
    id: "contact",
    keys: ["contact", "phone", "email", "number", "reach", "call", "message", "whatsapp", "get in touch"],
    answer: () => KB.contact,
    chips: ["💬 WhatsApp", "📍 Location"],
  },
  {
    id: "women_batch",
    keys: ["women", "ladies", "female", "woman", "women only", "women's", "10 am", "ladies batch", "women batch"],
    answer: () => KB.women_batch,
    followUp: "Would you like our team to reach out when the batch opens? 🌸",
    chips: ["💬 WhatsApp", "⏰ Class Timings", "🍯 Book Free Trial"],
  },
  {
    id: "join",
    keys: ["join", "enroll", "register", "sign up", "book", "yes", "interested", "want to", "i want", "i would like", "let me join"],
    answer: null,
    triggerLead: true,
  },
  {
    id: "society_yoga",
    keys: [
      "society", "apartment complex", "residential society", "housing society",
      "community yoga", "community group", "bulk classes",
      "group yoga", "yoga for society", "yoga at society", "society yoga",
      "bring yoga", "yoga classes in society",
      "start yoga in society", "yoga in my society", "yoga in our society",
      "society classes", "yoga for my building", "colony yoga",
      "yoga in colony", "yoga in apartment", "flat yoga", "tower yoga",
    ],
    answer: () => KB.society_yoga,
    chips: ["🏘️ Submit Society Request", "💬 WhatsApp", "⏰ Class Timings"],
  },
  {
    id: "franchise",
    keys: [
      "franchise", "partner", "partnership", "business", "investor", "invest",
      "open a studio", "start a studio", "own a studio", "my own studio",
      "franchise opportunity", "collaborate", "collaboration", "dealership",
      "run a class", "start yoga business",
    ],
    answer: () => KB.franchise,
    followUp: "Would you like to visit our Franchise page or connect with our team directly? 🤝",
    chips: ["🏘️ View Franchise Page", "💬 WhatsApp"],
  },
];

const MENU_CHIPS = [
  "1️⃣ Personal 1-to-1 Yoga",
  "2️⃣ Group Memberships & Batches",
  "3️⃣ Request Preferred Batch 🌿",
  "4️⃣ Start Yoga in Your Society",
  "5️⃣ Corporate Wellness",
  "6️⃣ Specific Goals",
  "7️⃣ Other Enquiry",
];

const PERSONAL_SUB_CHIPS = [
  "1️⃣ Fitness, Strength & Mobility",
  "2️⃣ Weight Loss / Gain",
  "3️⃣ Stress Relief & Women's Wellness",
  "4️⃣ Prenatal or Postnatal",
  "5️⃣ Specific Needs",
];

const DEFAULT_CHIPS = [
  "⏰ Class Timings",
  "🍯 Free Trial",
  "💪 Weight Loss",
  "🌿 Benefits",
  "💬 WhatsApp",
];

const CHIP_MAP = {
  "⏰ class timings": "class timings",
  "see timings": "class timings",
  "⏰ see timings": "class timings",
  "book a slot": "join",
  "book online": "online",
  "📍 location": "location",
  "book offline": "location",
  "book free trial": "free trial",
  "🍯 book free trial": "free trial",
  "🍯 yes, book trial!": "free trial",
  "🍯 try free first": "free trial",
  "🍯 book free trial first": "free trial",
  "book trial": "free trial",
  "free trial": "free trial",
  "🍯 free trial": "free trial",
  "💪 weight loss": "weight loss",
  "book weight loss slot": "weight loss",
  "💪 book weight loss slot": "weight loss",
  "👩 women's batch": "women_batch",
  "👩 book women's": "women_batch",
  "🌿 benefits": "benefit",
  "🏘️ society yoga": "society yoga",
  "🏘️ submit society request": "__society_link__",
  "🏘️ view franchise page": "__franchise_link__",
  "🏠 offline plans": "pricing_offline",
  "🌐 online plans": "pricing_online",
  "🎁 referral discount": "referral",
  "🎉 view 20% off offer": "__promo_popup__",
  "🎉 20% off offer": "__promo_popup__",
  "20% off offer": "__promo_popup__",
  "view offer": "__promo_popup__",
  "🌿 request preferred batch": "__preferred_batch_modal__",
  "request preferred batch": "__preferred_batch_modal__",
  "3️⃣ request preferred batch 🌿": "__preferred_batch_modal__",
  "3️⃣ request preferred batch": "__preferred_batch_modal__",
  "request your preferred batch": "__preferred_batch_modal__",
  "🧘 book 1-on-1 session": "join",
  "💬 whatsapp": "__wa__",
  "💬 enroll on whatsapp": "__wa_enroll__",
  "🆚 compare plans": "compare plans",
  "🤔 which plan?": "which plan",
  "👫 couple plans": "couple pricing",
  "👫 couple plan": "couple pricing",
  "👨‍👩‍👧 family plan": "family pricing",
  "🙋 i want to volunteer": "__giving_back_volunteer__",
  "i want to volunteer": "__giving_back_volunteer__",
  "volunteer": "__giving_back_volunteer__",
  "🎁 i want to contribute": "__giving_back_contribute__",
  "i want to contribute": "__giving_back_contribute__",
  "contribute": "__giving_back_contribute__",
  "❤️ i want to attend": "__giving_back_attend__",
  "i want to attend": "__giving_back_attend__",
  "attend": "__giving_back_attend__",
  "📋 event details": "__giving_back_modal__",
  "event details": "__giving_back_modal__",
  "💬 join whatsapp group": "__giving_back_wa_group__",
  "join whatsapp group": "__giving_back_wa_group__",
  "giving back": "giving back",
  "giving back ❤️": "giving back",
};

/* ── Smart Intent Engine ─────────────────────────────────────────── */
function scoreIntent(msg, intent) {
  const lower = msg.toLowerCase();
  let score = 0;
  for (const key of intent.keys) {
    // Word-boundary matching: prevents "son" firing inside "personal" or "session"
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(?<![a-z])${escaped}(?![a-z])`);
    if (pattern.test(lower)) {
      score += key.split(" ").length;
    }
  }
  return score;
}


function findBestIntent(msg) {
  let best = null;
  let bestScore = 0;
  for (const intent of intents) {
    const s = scoreIntent(msg, intent);
    if (s > bestScore) {
      bestScore = s;
      best = intent;
    }
  }
  return bestScore > 0 ? best : null;
}

/* ── Helpers ─────────────────────────────────────────────────────── */
const cleanPhone = (s) =>
  s.replace(/[\s\-()+]/g, "").replace(/^91(?=\d{10})|^0(?=\d{10})/, "");
const phoneRe = /^[6-9]\d{9}$/;
const validatePhone = (s) => phoneRe.test(cleanPhone(s));

const LEAD_STEPS = ["name", "phone", "session_type"];
const LEAD_LABELS = {
  name: "Step 1 of 3 — Your name",
  phone: "Step 2 of 3 — Mobile number",
  session_type: "Step 3 of 3 — Session type",
};
const LEAD_PROGRESS = { name: 33, phone: 66, session_type: 100 };

const TYPING_SPEED = 18;
const typingDelay = (text) =>
  Math.min(400 + text.length * TYPING_SPEED, 2200);

/* ── WhatsApp SVG Icon ───────────────────────────────────────────── */
const WAIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

/* ── Component ────────────────────────────────────────────────────── */
export default function YogiChatbot() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(1);
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: `🌿 *Namaste! Welcome to Feel & Heal Yoga* 🙏\n\nHow can we help you today?\n\n1️⃣ Personal 1-to-1 Yoga\n2️⃣ Group Memberships & Batches\n3️⃣ Request Preferred Batch 🌿\n4️⃣ Start Yoga in Your Society\n5️⃣ Corporate / Group Wellness\n6️⃣ Yoga for Specific Goals\n7️⃣ Other Enquiry\n\n👉 *Reply with a number or tap an option below.*`,
      time: timeStr(),
    },
  ]);
  const [chips, setChips] = useState(MENU_CHIPS);
  const [cta, setCta] = useState(null);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const [step, setStep] = useState("");
  const [lead, setLead] = useState({ name: "", phone: "", timing: "" });
  const [userName, setUserName] = useState("");
  const [ctx, setCtx] = useState([]);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [leadType, setLeadType] = useState("batch");
  const [isListening, setIsListening] = useState(false);
  const [micStatus, setMicStatus] = useState("");
  // ── Structured Menu State ──
  const [menuStage, setMenuStage] = useState("main"); // 'main' | 'personal_sub' | null
  const [personalGoal, setPersonalGoal] = useState("");
  const [personalInfo, setPersonalInfo] = useState({ name:"", age:"", gender:"", mode:"", timing:"", address:"" });
  const [personalStep, setPersonalStep] = useState(""); // collecting personal session info
  const messagesEndRef = useRef(null);
  const idleTimerRef = useRef(null);
  const recognitionRef = useRef(null);

  // ── Callbacks declared BEFORE effects that reference them ──────────
  const touch = () => setLastActivity(Date.now());

  const addMsg = useCallback((from, text) => {
    setMessages((p) => [...p, { from, text, time: timeStr() }]);
  }, []);

  const addSpecial = useCallback((type, data) => {
    setMessages((p) => [...p, { from: "bot", special: type, data, time: timeStr() }]);
  }, []);

  const botReply = useCallback((text, delay) => {
    const d = delay ?? typingDelay(text);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      addMsg("bot", text);
    }, d);
  }, [addMsg]);

  /* ── Gemini LLM call ─────────────────────────────────────────────── */
  const askGemini = useCallback(async (userMessage, currentMessages) => {
    setTyping(true);
    try {
      const res = await fetch("/api/yogi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage,
          messages: currentMessages.slice(-14), // last 14 msgs for context
        }),
      });
      if (!res.ok) throw new Error("API error");
      const { reply } = await res.json();
      setTyping(false);
      addMsg("bot", reply);
      // Show main menu chips after LLM reply
      setTimeout(() => setChips(MENU_CHIPS), 600);
    } catch {
      setTyping(false);
      // Fallback: show helpful default message
      addMsg("bot", `Great question! 🌿 Let me get our team to help you with that.\n\nYou can also reach us directly on WhatsApp — we're very responsive! 🙏`);
      setTimeout(() => {
        addSpecial("wa", { text: "💬 Ask on WhatsApp", url: waUrl(`Hi! I have a question: ${userMessage}`) });
        setChips(MENU_CHIPS);
      }, 600);
    }
  }, [addMsg, addSpecial, setChips]);

  // ── Effects ────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => { if (open) setUnread(0); }, [open]);

  // Proactive Giving Back event announcement on open (once per session if active)
  useEffect(() => {
    if (!open) return;
    if (typeof window === "undefined") return;
    if (isGivingBackEventActive()) {
      const alreadyAnnounced = sessionStorage.getItem("fhy_chat_announced_giving_back");
      if (!alreadyAnnounced) {
        sessionStorage.setItem("fhy_chat_announced_giving_back", "true");
        setTimeout(() => {
          botReply(
            `❤️ **Let's Give Back Together!**\n\nFeel & Heal Yoga is celebrating 3 wonderful years by bringing smiles, companionship and wellness to senior citizens.\n\n📅 **Date:** ${GIVING_BACK_EVENT.displayDate}\n🕘 **Time:** ${GIVING_BACK_EVENT.displayTime}\n📍 **Location:** ${GIVING_BACK_EVENT.venueDescription}\n\nWould you like to be part of this meaningful initiative? 🌿`,
            400
          );
          setTimeout(() => {
            setChips([
              "🙋 I Want to Volunteer",
              "🎁 I Want to Contribute",
              "❤️ I Want to Attend",
              "📋 Event Details",
              "💬 Join WhatsApp Group",
              "🏠 Main Menu",
            ]);
          }, 1200);
        }, 500);
      }
    }
  }, [open, botReply]);

  // Listen for open-yogi-giving-back
  useEffect(() => {
    const handler = () => {
      setOpen(true);
      setUnread(0);
      setTimeout(() => {
        botReply(
          `❤️ **Giving Back — 3 Years of Feel & Heal Yoga**\n\nWe are visiting an **Old Age Home in Sector 12, Kharghar** on **1st December 2026 (9:30 AM – 10:30 AM)** to spend meaningful time with senior citizens and conduct a gentle Yoga & Wellness session.\n\n🌿 **How you can take part:**\n• **Volunteer:** Join us and spend quality time with senior citizens.\n• **Contribute:** Provide useful daily essentials.\n• **Be There:** Simply come, interact and share your warmth.\n\n*Everyone is welcome — completely free and open to all!* 🙏`,
          300
        );
        setTimeout(() => {
          setChips([
            "🙋 I Want to Volunteer",
            "🎁 I Want to Contribute",
            "❤️ I Want to Attend",
            "📋 Event Details",
            "💬 Join WhatsApp Group",
          ]);
        }, 800);
      }, 350);
    };
    window.addEventListener("open-yogi-giving-back", handler);
    return () => window.removeEventListener("open-yogi-giving-back", handler);
  }, [botReply]);

  // Listen for Book Free Trial button in hero/nav
  useEffect(() => {
    const handler = () => {
      setOpen(true);
      setUnread(0);
      setTimeout(() => {
        botReply(`🎉 Great news! **Yogi AI** has reserved a FREE trial class for you!\n\nYour first session is completely free — just show up with an open mind and we'll handle everything else. 🌿\n\nTap below to confirm your spot instantly:`, 300);
        setTimeout(() => {
          addSpecial("wa", { text: "💬 Book Your FREE Trial on WhatsApp", url: WA_TRIAL });
          setChips(["⏰ Class Timings", "📍 Location"]);
        }, 1600);
      }, 350);
    };
    window.addEventListener("open-yogi-trial", handler);
    return () => window.removeEventListener("open-yogi-trial", handler);
  }, [botReply, addSpecial]);

  // Listen for open-yogi-chat — dispatched by MobileApp Chat tab/card
  useEffect(() => {
    const handler = () => {
      setOpen(true);
      setUnread(0);
    };
    window.addEventListener("open-yogi-chat", handler);
    return () => window.removeEventListener("open-yogi-chat", handler);
  }, []);

  // Listen for open-yogi-retreat — dispatched by retreat banner/page buttons
  useEffect(() => {
    const handler = () => {
      setOpen(true);
      setUnread(0);
      setTimeout(() => {
        botReply(
          `Namaste! 🌿\n\nFeel & Heal Yoga is organising a **1-Night Mindfulness Retreat in Karjat** on **28–29 November 2026**.\n\nActivities include Yoga & Meditation, Breathwork, Mindful Tea, Music, and meaningful connections in nature.\n\nTap below to register your interest on WhatsApp — our team will reach out with all the details and confirm your spot! 🙏`,
          300,
          ["🧘 Activities", "📍 Where is Karjat?", "❓ More Questions"]
        );
        setTimeout(() => {
          addSpecial("wa", { text: "💬 Register on WhatsApp", url: waUrl("Namaste! 🙏 I am interested in the Feel & Heal Yoga Karjat Mindfulness Retreat on 28–29 November 2026. Please share registration details and availability.") });
        }, 800);
      }, 350);
    };
    window.addEventListener("open-yogi-retreat", handler);
    return () => window.removeEventListener("open-yogi-retreat", handler);
  }, [botReply, addSpecial]);

  useEffect(() => {
    if (!open || collecting) return;
    clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      const nudge = userName
        ? `Still there, **${userName}**? 😊 If you'd like, I can book a free trial for you in just a few seconds!`
        : `Still thinking? 😊 I can book you a **free trial class** with our team — no commitment needed!`;
      addMsg("bot", nudge);
      setChips(["🎯 Book Free Trial", "⏰ See Timings"]);
    }, 55000);
    return () => clearTimeout(idleTimerRef.current);
  }, [open, lastActivity, collecting, userName, addMsg]);

  const saveLead = (l) => {
    const prev = JSON.parse(localStorage.getItem("yogi_leads") || "[]");
    localStorage.setItem("yogi_leads", JSON.stringify([...prev, { ...l, date: new Date().toISOString() }]));
  };

  const startLead = (topicMsg = null, type = "batch") => {
    setCollecting(true);
    setLeadType(type);
    setStep("name");
    setChips([]);
    setCta(null);
    const greeting = userName ? `Great, **${userName}**! 😊` : "Let's get you set up! 😊";
    const extra = topicMsg ? `\n${topicMsg}` : "";
    botReply(`${greeting}${extra}\n\nMay I know your **name** first?`, 420);
  };

  const handleLeadStep = (text) => {
    if (step === "name") {
      const name = text.trim().split(" ")[0];
      setUserName(name);
      setLead((l) => ({ ...l, name: text.trim() }));
      setStep("phone");
      botReply(`Nice to meet you, **${name}**! 🙏\n\nWhat's your **mobile number**? (Our team will reach out to you to confirm your slot)`, 380);
      return;
    }
    if (step === "phone") {
      if (!validatePhone(text)) {
        botReply("Hmm, that doesn't look right 🤔\nPlease enter a valid **10-digit** Indian mobile number.\n\nExample: 98765 43210", 300);
        return;
      }
      setLead((l) => ({ ...l, phone: text }));
      setStep("session_type");
      setChips(["🧘 1-on-1 Session", "👥 Group Class"]);
      botReply(`Got it! 📲\n\nWhat are you looking for?`, 350);
      return;
    }
    if (step === "session_type") {
      const lower = text.toLowerCase();
      const isPersonal =
        lower.includes("1-on-1") || lower.includes("1 on 1") ||
        lower.includes("personal") || lower.includes("private") ||
        lower.includes("individual") || lower.includes("solo") ||
        lower.includes("one") || lower.includes("1-1");
      setCollecting(false);
      setStep("");
      setChips([]);

      if (isPersonal) {
        const finalLead = { ...lead, type: "1-on-1 Session" };
        setLead(finalLead);
        saveLead(finalLead);

        // Email alert to team
        fetch("https://formsubmit.co/ajax/vishalnair198@gmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            _subject: `🧘 1-on-1 Session Enquiry — ${finalLead.name} (${finalLead.phone})`,
            _template: "table",
            "Name": finalLead.name,
            "Phone": finalLead.phone,
            "Session Type": "1-on-1 Personal Session",
            "Source": "Yogi Chatbot",
            "Submitted At": new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
          }),
        }).catch(() => {});

        const waMsg = `Namaste! 🙏 My name is ${finalLead.name}. I'm interested in a **1-on-1 personal yoga session** at Feel & Heal Yoga. My number is ${finalLead.phone}. Please get in touch! 🌿`;
        botReply(`Thank you, **${finalLead.name}**! 🙏\n\nYour enquiry for a **1-on-1 session** has been received. Our team will contact you at **${finalLead.phone}** shortly.\n\nYou can also reach us directly on WhatsApp right now 👇`, 600);
        setTimeout(() => {
          addSpecial("wa", { text: "💬 WhatsApp Us for 1-on-1 Session", url: waUrl(waMsg) });
          setChips(["⏰ Class Timings", "🌿 Benefits"]);
        }, 1800);
      } else {
        // Group class → registration form directly
        const finalLead = { ...lead, type: "Group Class" };
        setLead(finalLead);
        saveLead(finalLead);

        // Email alert to team
        fetch("https://formsubmit.co/ajax/vishalnair198@gmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            _subject: `👥 Group Class Interest — ${finalLead.name} (${finalLead.phone})`,
            _template: "table",
            "Name": finalLead.name,
            "Phone": finalLead.phone,
            "Session Type": "Group Class",
            "Source": "Yogi Chatbot",
            "Submitted At": new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
          }),
        }).catch(() => {});

        botReply(`Awesome, **${finalLead.name}**! 🌿\n\nOur group classes are welcoming, fun, and suitable for all levels. Tap below to send us a WhatsApp message — our team will confirm your slot in minutes! 👇`, 500);
        setTimeout(() => {
          addSpecial("wa", { text: "💬 Book Group Class on WhatsApp", url: waUrl(`Namaste! 🙏 My name is ${finalLead.name}. I'm interested in joining a group yoga class at Feel & Heal Yoga. My number is ${finalLead.phone}. Please help me book a slot!`) });
          setChips(["⏰ Class Timings", "💬 WhatsApp"]);
        }, 1500);
      }
      return;
    }
  };

  /* ── Personal Session Info Collector ───────────────────────────── */
  const PERSONAL_STEPS = ["name","age","gender","mode","timing","address"];

  const startPersonalCollection = (goal) => {
    setPersonalGoal(goal);
    setPersonalStep("name");
    setChips([]);
    botReply(
      `🌿 *Personal 1-to-1 Yoga*\n\nYour session will be customised according to your selected goal, experience, lifestyle and individual needs.\n\n*Sessions available:*\n•  Online & Offline\n•  45–60 minutes\n•  Personalised 1-to-1 guidance\n\nTo check availability, please share:\n•  Name\n•  Age\n•  Gender\n•  Online / Offline\n•  Preferred days in a week & timing\n•  Your complete address, if offline\n\nWe'll then share the available slots, fees & booking details. 🙏\n\nLet's start — what is your **Name**?`,
      700
    );
  };

  const handlePersonalStep = (text) => {
    const val = text.trim();
    if (personalStep === "name") {
      // Check if user answered with name + age + gender (e.g. "Rahul, 28 male" or "28 male")
      const ageGenderMatch = val.match(/(.*?)(?:,\s*|\s+)(\d{1,2})\s*(male|female|other|m|f)\b/i);
      if (ageGenderMatch) {
        const rawName = ageGenderMatch[1].trim();
        const namePart = rawName && !/^\d+$/.test(rawName) ? rawName : "Friend";
        const agePart = ageGenderMatch[2];
        let genderPart = ageGenderMatch[3].toLowerCase();
        if (genderPart === "m") genderPart = "Male";
        else if (genderPart === "f") genderPart = "Female";
        else genderPart = genderPart.charAt(0).toUpperCase() + genderPart.slice(1);

        setPersonalInfo(p => ({ ...p, name: namePart, age: agePart, gender: genderPart }));
        if (namePart !== "Friend") setUserName(namePart);
        setPersonalStep("mode");
        setChips(["Online", "Offline"]);
        botReply(`Thank you${namePart !== "Friend" ? `, **${namePart}**` : ""}! (Age ${agePart}, ${genderPart}) 🙏\n\nWould you prefer **Online** or **Offline** sessions?`, 350);
        return;
      }

      setPersonalInfo(p => ({ ...p, name: val }));
      setUserName(val.split(" ")[0]);
      setPersonalStep("age");
      botReply(`Lovely, **${val.split(" ")[0]}**! 🙏\n\nWhat is your **Age**?`, 350);
      return;
    }
    if (personalStep === "age") {
      // Check if user typed both age and gender (e.g. "28 male", "28, female", "28M")
      const genderMatch = val.match(/\b(male|female|other|man|woman|m|f)\b/i);
      const ageMatch = val.match(/\b(\d{1,3})\b/);

      const parsedNum = ageMatch ? parseInt(ageMatch[1], 10) : null;
      const isValidAge = parsedNum && parsedNum >= 5 && parsedNum <= 110;

      if (!isValidAge && !genderMatch) {
        botReply("Please enter a valid age (e.g. 28, 35, 42) 😊", 300);
        return;
      }

      if (genderMatch && isValidAge) {
        const extractedAge = parsedNum.toString();
        let extractedGender = genderMatch[1].toLowerCase();
        if (extractedGender === "m" || extractedGender === "man") extractedGender = "Male";
        else if (extractedGender === "f" || extractedGender === "woman") extractedGender = "Female";
        else extractedGender = extractedGender.charAt(0).toUpperCase() + extractedGender.slice(1);

        setPersonalInfo(p => ({ ...p, age: extractedAge, gender: extractedGender }));
        setPersonalStep("mode");
        setChips(["Online", "Offline"]);
        botReply(`Got it! Age **${extractedAge}**, **${extractedGender}**. 🌿\n\nWould you prefer **Online** or **Offline** sessions?`, 300);
        return;
      }

      const finalAge = isValidAge ? parsedNum.toString() : val;
      setPersonalInfo(p => ({ ...p, age: finalAge }));
      setPersonalStep("gender");
      setChips(["Male", "Female", "Other"]);
      botReply(`Got it! What is your **Gender**?`, 300);
      return;
    }
    if (personalStep === "gender") {
      setPersonalInfo(p => ({ ...p, gender: val }));
      setPersonalStep("mode");
      setChips(["Online", "Offline"]);
      botReply(`Would you prefer **Online** or **Offline** sessions?`, 300);
      return;
    }
    if (personalStep === "mode") {
      setPersonalInfo(p => ({ ...p, mode: val }));
      setPersonalStep("timing");
      const TIMING_CHIPS = [
        "Mon–Fri, 6:00–7:00 AM",
        "Mon–Fri, 7:00–8:00 AM",
        "Mon–Fri, 8:00–9:00 AM",
        "Mon–Fri, 10:00 AM–12:00 PM",
        "Mon–Fri, 4:00–6:00 PM",
        "Sat–Sun, Morning",
      ];
      setChips(TIMING_CHIPS);
      botReply(
        `What are your **preferred days & timing**?\n\n⏰ *Personal sessions are available:*\n• Mon – Sat: 6:00 AM – 7:00 PM\n• No sessions after 7:00 PM\n\nTap a slot below or type your preferred timing 👇`,
        400
      );
      return;
    }
    if (personalStep === "timing") {
      const lower = val.toLowerCase();

      /* ── Detect invalid / out-of-hours timings ── */
      const isNightWord = /\b(night|midnight|late night|after midnight|12\s*am|1\s*am|2\s*am|3\s*am|4\s*am|5\s*am)\b/.test(lower);

      // Extract PM hour if present (e.g. "8 pm", "9pm", "20:00")
      const pmMatch = lower.match(/\b([7-9]|1[0-9]|2[0-3])\s*(?::|\.)?(?:\d{2})?\s*pm\b/)
        || lower.match(/\b(19|20|21|22|23):?\d{0,2}\b/);
      const isLatePM = !!pmMatch;

      // 7:30 PM and later is also invalid for personal sessions
      const sevenThirtyMatch = lower.match(/7\s*[:.]?\s*30\s*pm/) || lower.match(/19\s*[:.]?\s*30/);

      const vagueLate = /\b(evening after 7|late evening|post 7|after 7|after seven|7\.30\s*pm|7:30\s*pm)\b/.test(lower);

      if (isNightWord || isLatePM || sevenThirtyMatch || vagueLate) {
        const TIMING_CHIPS = [
          "Mon–Fri, 6:00–7:00 AM",
          "Mon–Fri, 7:00–8:00 AM",
          "Mon–Fri, 8:00–9:00 AM",
          "Mon–Fri, 10:00 AM–12:00 PM",
          "Mon–Fri, 4:00–6:00 PM",
          "Sat–Sun, Morning",
        ];
        setChips(TIMING_CHIPS);
        botReply(
          `Sorry, we don't accept personal 1-to-1 session bookings after **7:00 PM**. 🙏\n\n⏰ *Available timings for personal sessions:*\n• Mon – Sat: **6:00 AM – 7:00 PM**\n\n_Our 7:30–8:30 PM slot is a group class only and is not available for personal sessions._\n\nCould you please choose a timing that works for you? 👇`,
          500
        );
        // Do NOT advance the step — re-ask
        return;
      }

      /* ── Detect completely vague responses ── */
      const isVague = val.trim().length < 3
        || /^(any|anytime|flexible|whenever|don't know|not sure|idk|ok|okay|yes|no|fine)$/i.test(val.trim());

      if (isVague) {
        const TIMING_CHIPS = [
          "Mon–Fri, 6:00–7:00 AM",
          "Mon–Fri, 7:00–8:00 AM",
          "Mon–Fri, 8:00–9:00 AM",
          "Mon–Fri, 4:00–6:00 PM",
          "Sat–Sun, Morning",
        ];
        setChips(TIMING_CHIPS);
        botReply(
          `No worries! 😊 To help our team find you the right slot, could you share:\n\n• **Which days** work best? (e.g. Mon/Wed/Fri or weekdays)\n• **What time of day** do you prefer?\n\n⏰ *We're available Mon – Sat, 6:00 AM – 7:00 PM.*\n\nTap a slot below or type your preference 👇`,
          450
        );
        return;
      }

      /* ── Valid timing — proceed ── */
      const info = { ...personalInfo, timing: val };
      setPersonalInfo(info);
      const isOffline = info.mode.toLowerCase().includes("offline");
      setChips([]);
      if (isOffline) {
        setPersonalStep("address");
        botReply(`Perfect! 🌿 Please share your **complete address** (for the offline session):`, 300);
      } else {
        setPersonalStep("");
        submitPersonalEnquiry({ ...info, address: "N/A (Online)" });
      }
      return;
    }
    if (personalStep === "address") {
      setPersonalStep("");
      const info = { ...personalInfo, address: val };
      setPersonalInfo(info);
      submitPersonalEnquiry(info);
      return;
    }
  };

  const submitPersonalEnquiry = (info) => {
    const subject = `🧘 1-on-1 Session Enquiry — ${info.name} | Goal: ${personalGoal}`;
    fetch("https://formsubmit.co/ajax/vishalnair198@gmail.com", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        _subject: subject,
        _template: "table",
        "Name": info.name,
        "Age": info.age,
        "Gender": info.gender,
        "Session Mode": info.mode,
        "Preferred Days & Timing": info.timing,
        "Address": info.address,
        "Goal": personalGoal,
        "Session Type": "1-on-1 Personal Yoga",
        "Source": "Yogi Chatbot",
        "Submitted At": new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      }),
    }).catch(() => {});

    const waMsg = `Namaste! 🙏 I'm interested in a *1-on-1 Personal Yoga Session* at Feel & Heal Yoga.\n\n*Name:* ${info.name}\n*Age:* ${info.age}\n*Gender:* ${info.gender}\n*Mode:* ${info.mode}\n*Goal:* ${personalGoal}\n*Preferred Timing:* ${info.timing}${info.address && info.address !== "N/A (Online)" ? `\n*Address:* ${info.address}` : ""}\n\nPlease share available slots, fees & booking details. 🌿`;

    setMenuStage("main");
    botReply(
      `Thank you, **${info.name}**! 🙏\n\nYour enquiry has been received. Our team will review your details and contact you shortly with available slots, fees and booking details.\n\nYou can also connect with us directly on WhatsApp right now 👇`,
      700
    );
    setTimeout(() => {
      addSpecial("wa", { text: "💬 Connect on WhatsApp", url: waUrl(waMsg) });
      setChips(["⏰ Class Timings", "🌿 Benefits", "🏠 Main Menu"]);
    }, 2000);
  };

  /* ── Structured Menu Handler ────────────────────────────────────── */
  const getMenuNumber = (text, maxDigit = 6) => {
    // Exact standalone digit match: "1", "1.", "1)", "#1", "option 1", etc.
    // MUST NOT match multi-digit numbers or ages or quantities like "28 male", "25", "30 years", "6 pm", "3 months"
    const regex = new RegExp(`^(?:option\\s*|#\\s*)?([1-${maxDigit}])(?!\\d|\\s*(?:am|pm|month|months|year|years|yr|yrs|k|rupees|rs))\\b(?:[.)\\s-]|$|️⃣)`, "i");
    const m = text.match(regex);
    if (m) return m[1];
    return null;
  };

  const handleMenuInput = (text) => {
    const t = text.trim().toLowerCase();
    // Extract menu choice number safely — MUST NOT match "28 male", "25", etc.
    const num = getMenuNumber(t, 7)
      || (t.includes("1️⃣") ? "1"
      : t.includes("2️⃣") ? "2"
      : t.includes("3️⃣") ? "3"
      : t.includes("4️⃣") ? "4"
      : t.includes("5️⃣") ? "5"
      : t.includes("6️⃣") ? "6"
      : t.includes("7️⃣") ? "7"
      : t === "1" || t === "personal" || t === "personal yoga" ? "1"
      : t === "2" || t === "group" || t === "group yoga" || t.includes("membership") ? "2"
      : t === "3" || t === "preferred batch" || t.includes("request batch") ? "3"
      : t === "4" || t === "society" || t === "society yoga" ? "4"
      : t === "5" || t === "corporate" || t === "corporate wellness" ? "5"
      : t === "6" || t === "specific goals" ? "6"
      : t === "7" || t === "other" || t === "other enquiry" ? "7"
      : null);

    if (menuStage === "main") {
      if (num === "1") {
        setMenuStage("personal_sub");
        setChips(PERSONAL_SUB_CHIPS);
        botReply(
          `🌿 *Personal 1-to-1 Yoga*\n\nPersonalised sessions designed around your goals, lifestyle and individual needs.\n\nWhat would you like to work on?\n\n1️⃣ Fitness, Strength & Mobility\n2️⃣ Weight Loss / Gain\n3️⃣ Stress Relief & Women's Wellness\n4️⃣ Prenatal or Postnatal\n5️⃣ Specific Needs\n\n👉 *Reply with a number to continue.*`,
          500
        );
        return true;
      }
      if (num === "2") {
        setMenuStage("main");
        setChips(["🏠 Offline Plans", "🌐 Online Plans", "🌿 Request Preferred Batch", "🍯 Book Free Trial"]);
        botReply(
          `🌿 *Group Yoga Memberships & Active Batches*\n\nWe offer General Yoga & Fitness and Weight Loss programs with small, focused batches:\n\n📍 **Adhiraj Garden Studio (Sec 5, Kharghar - Mon to Fri):**\n• 6:00 – 7:00 AM\n• 8:00 – 9:00 AM\n• 7:30 – 8:30 PM\n\n📍 **Matchpoint Studio (Sec 5, Kharghar - Mon, Wed, Fri):**\n• 7:00 – 8:00 AM (General Yoga 3 Days/Wk: ₹1,499/mo)\n\n🌐 **Online Live Studio (Mon to Fri):**\n• 6:00 – 7:00 AM, 8:00 – 9:00 AM, 7:30 – 8:30 PM\n\nWhich format would you like to explore? 👇`,
          500
        );
        return true;
      }
      if (num === "3") {
        setMenuStage("main");
        botReply(
          `🌿 *Request Your Preferred Batch*\n\nIf our current timings don't suit your routine, we collect community schedule requests to launch new batches in Kharghar and Online based on demand!\n\nTap below to share your preferred days and timings 👇`,
          400
        );
        window.dispatchEvent(new CustomEvent("open-preferred-batch-modal"));
        setTimeout(() => {
          setChips(["🏠 Main Menu", "🍯 Book Free Trial", "💬 WhatsApp"]);
        }, 1200);
        return true;
      }
      if (num === "4") {
        setMenuStage("main");
        botReply(
          `🏡 *Start Yoga in Your Society*\n\nBring Feel & Heal Yoga to your residential society or community! 🌿\n\nWe offer regular group yoga classes conducted at your society — for all age groups.\n\nTap below to submit your enquiry and our team will get in touch within 24 hours. 🙏`,
          500
        );
        setTimeout(() => {
          addSpecial("gform", { text: "🏘️ Submit Society Yoga Request", url: "/bring-yoga-to-your-society" });
          setChips(["💬 WhatsApp", "🏠 Main Menu"]);
        }, 1800);
        return true;
      }
      if (num === "5") {
        setMenuStage("main");
        const waMsg = "Namaste! 🙏 I'm interested in Corporate / Group Wellness Yoga sessions from Feel & Heal Yoga. Please share more details.";
        botReply(
          `🏢 *Corporate / Group Wellness*\n\nWe offer customised corporate wellness yoga programs for teams and organisations.\n\n🌿 *Program includes:*\n• Stress management yoga & breathwork\n• Desk yoga & mobility sessions\n• Group meditation workshops\n• Flexible scheduling (online or at your office)\n\nConnect with our team to discuss a customised program for your organisation 👇`,
          500
        );
        setTimeout(() => {
          addSpecial("wa", { text: "💬 Enquire on WhatsApp", url: waUrl(waMsg) });
          setChips(["🏠 Main Menu", "💬 WhatsApp"]);
        }, 1800);
        return true;
      }
      if (num === "6") {
        setMenuStage("personal_sub");
        setChips(PERSONAL_SUB_CHIPS);
        botReply(
          `🌿 *Yoga for Specific Goals*\n\nOur personalised sessions are designed around your specific needs.\n\nWhat would you like to work on?\n\n1️⃣ Fitness, Strength & Mobility\n2️⃣ Weight Loss / Gain\n3️⃣ Stress Relief & Women's Wellness\n4️⃣ Prenatal or Postnatal\n5️⃣ Specific Needs\n\n👉 *Reply with a number to continue.*`,
          500
        );
        return true;
      }
      if (num === "7") {
        setMenuStage("main");
        const waMsg = "Namaste! 🙏 I have an enquiry about Feel & Heal Yoga. Could you please help me?";
        botReply(
          `🌿 *Other Enquiry*\n\nHappy to help! You can reach our team directly:\n\n📞 **+91 99201 55875** (Call or WhatsApp)\n✉️ feelandhealyoga@gmail.com\n📍 Kharghar, Navi Mumbai\n\nOr tap below to open WhatsApp and we'll respond instantly 👇`,
          500
        );
        setTimeout(() => {
          addSpecial("wa", { text: "💬 WhatsApp Us", url: waUrl(waMsg) });
          setChips(["🏠 Main Menu"]);
        }, 1600);
        return true;
      }
      return false;
    }

    if (menuStage === "personal_sub") {
      const subNum = getMenuNumber(t, 5)
        || (t.includes("1️⃣") ? "1"
        : t.includes("2️⃣") ? "2"
        : t.includes("3️⃣") ? "3"
        : t.includes("4️⃣") ? "4"
        : t.includes("5️⃣") ? "5"
        : t === "fitness" || t === "strength" || t === "mobility" ? "1"
        : t === "weight loss" || t === "weight gain" ? "2"
        : t === "stress relief" || t === "women's wellness" ? "3"
        : t === "prenatal" || t === "postnatal" ? "4"
        : t === "specific needs" ? "5"
        : null);

      const GOALS = {
        "1": "Fitness, Strength & Mobility",
        "2": "Weight Loss / Gain",
        "3": "Stress Relief & Women's Wellness",
        "4": "Prenatal or Postnatal",
        "5": "Specific Needs",
      };

      if (subNum && GOALS[subNum]) {
        setMenuStage("personal_details");
        startPersonalCollection(GOALS[subNum]);
        return true;
      }
      return false;
    }

    return false;
  };

  const resolveIntent = (msg) => {
    touch();
    const lower = msg.toLowerCase().trim();
    const mapped = CHIP_MAP[lower];

    /* ── Special chip actions — handled directly, no LLM needed ── */
    if (mapped === "__wa__") {
      addSpecial("wa", { text: "💬 Open WhatsApp Chat", url: WA_DEFAULT });
      setChips(DEFAULT_CHIPS);
      return;
    }
    if (mapped === "__wa_enroll__") {
      addSpecial("wa", { text: "💬 Enroll via WhatsApp", url: waUrl("Namaste! 🙏 I'd like to enroll in a Feel & Heal Yoga membership. Can you help me choose the right plan?") });
      setChips(["🍯 Book Free Trial", "🆚 Compare Plans"]);
      return;
    }
    if (mapped === "__society_link__") {
      botReply("I'll take you to our Society Yoga enquiry page! 🏘️\n\nYou can fill in your society details and our team will design a customized wellness program for your community. 🌿", 400);
      setTimeout(() => {
        addSpecial("gform", { text: "🏘️ Submit Society Yoga Request", url: "/bring-yoga-to-your-society" });
        setChips(["💬 WhatsApp", "⏰ Class Timings"]);
      }, 1600);
      return;
    }
    if (mapped === "__franchise_link__") {
      botReply("Taking you to our Franchise page! 🤝\n\nDiscover how you can bring Feel & Heal Yoga to your community and build a wellness business you're proud of. 🌿", 400);
      setTimeout(() => {
        addSpecial("gform", { text: "🤝 View Franchise Opportunity", url: "/franchise-with-us" });
        setChips(["💬 WhatsApp", "⏰ Class Timings"]);
      }, 1600);
      return;
    }
    if (mapped === "__preferred_batch_modal__") {
      botReply("Opening the **Preferred Batch Request** form! 🌿\n\nTell us your preferred days and timings, and we will collect community demand to introduce new batches matching your schedule.", 400);
      window.dispatchEvent(new CustomEvent("open-preferred-batch-modal"));
      setTimeout(() => {
        setChips(["🏠 Main Menu", "🍯 Book Free Trial", "💬 WhatsApp"]);
      }, 1000);
      return;
    }
    if (mapped === "__promo_popup__") {
      botReply("Opening our **Active 20% OFF Promotional Offer**! ✨\n\nEnjoy guaranteed celebratory pricing across all eligible group yoga memberships.", 400);
      window.dispatchEvent(new CustomEvent("open-promotional-popup"));
      setTimeout(() => {
        setChips(["🏠 Main Menu", "🍯 Book Free Trial", "💬 WhatsApp"]);
      }, 1000);
      return;
    }
    if (mapped === "__giving_back_volunteer__") {
      botReply(
        `Thank you for your warm heart! ❤️\n\nVolunteering and spending quality time with our seniors is the most priceless gift. We'll be interacting, sharing stories, and conducting gentle wellness sessions together.\n\nTap below to join our official WhatsApp coordination group:`,
        400
      );
      setTimeout(() => {
        addSpecial("wa", {
          text: "💬 Join WhatsApp Volunteer Group",
          url: GIVING_BACK_EVENT.whatsappGroupUrl || buildGivingBackWhatsAppUrl("volunteer"),
        });
        setChips(["🎁 I Want to Contribute", "📋 Event Details", "🏠 Main Menu"]);
      }, 1200);
      return;
    }
    if (mapped === "__giving_back_contribute__") {
      botReply(
        `Thank you so much! 🎁\n\nWe are gathering useful daily essentials (such as toiletries, warm wraps, fruits, healthy treats & wellness items) for the senior citizens.\n\nTap below to coordinate contributions with our team:`,
        400
      );
      setTimeout(() => {
        addSpecial("wa", {
          text: "💬 Coordinate Contribution on WhatsApp",
          url: GIVING_BACK_EVENT.whatsappGroupUrl || buildGivingBackWhatsAppUrl("contribute"),
        });
        setChips(["🙋 I Want to Volunteer", "📋 Event Details", "🏠 Main Menu"]);
      }, 1200);
      return;
    }
    if (mapped === "__giving_back_attend__") {
      botReply(
        `We would love to have you there! ❤️\n\nSimply coming, interacting, and sharing your time and warmth brings so much joy to the elderly residents. Everyone is welcome — members, friends and family.\n\nTap below to join the WhatsApp group for location and timing updates:`,
        400
      );
      setTimeout(() => {
        addSpecial("wa", {
          text: "💬 Join Event WhatsApp Group",
          url: GIVING_BACK_EVENT.whatsappGroupUrl || buildGivingBackWhatsAppUrl("attend"),
        });
        setChips(["📋 Event Details", "🏠 Main Menu"]);
      }, 1200);
      return;
    }
    if (mapped === "__giving_back_modal__") {
      botReply("Opening the **Giving Back** event announcement! ❤️\n\nHere are all the details about our 3rd Anniversary Old Age Home visit in Sector 12, Kharghar.", 350);
      window.dispatchEvent(new CustomEvent("open-giving-back-modal"));
      setTimeout(() => {
        setChips(["🙋 I Want to Volunteer", "🎁 I Want to Contribute", "💬 Join WhatsApp Group", "🏠 Main Menu"]);
      }, 1000);
      return;
    }
    if (mapped === "__giving_back_wa_group__") {
      botReply("Taking you to the official WhatsApp event group! 🌿", 300);
      window.open(GIVING_BACK_EVENT.whatsappGroupUrl || buildGivingBackWhatsAppUrl(), "_blank", "noopener,noreferrer");
      setTimeout(() => {
        setChips(["🏠 Main Menu", "🍯 Book Free Trial"]);
      }, 1000);
      return;
    }

    /* ── Intent Engine: Instant match for Giving Back ── */
    const matchedIntent = findBestIntent(lower);
    if (matchedIntent && matchedIntent.id === "giving_back") {
      botReply(matchedIntent.answer(), 400);
      setTimeout(() => {
        setChips(matchedIntent.chips);
      }, 1000);
      return;
    }

    /* ── Everything else → Gemini LLM ── */
    askGemini(mapped || msg, messages);
  };

  const send = (overrideText = null) => {
    const msg = (overrideText ?? input).trim();
    if (!msg) return;
    addMsg("user", msg);
    setInput("");
    setChips([]);
    setCta(null);
    touch();
    // Main menu back button
    if (msg.toLowerCase().includes("main menu") || msg.toLowerCase() === "menu") {
      setMenuStage("main");
      setPersonalStep("");
      setTimeout(() => setChips(MENU_CHIPS), 400);
      botReply(`🌿 *Namaste! Welcome to Feel & Heal Yoga* 🙏\n\nHow can we help you today?\n\n1️⃣ Personal 1-to-1 Yoga\n2️⃣ Group Memberships & Batches\n3️⃣ Request Preferred Batch 🌿\n4️⃣ Start Yoga in Your Society\n5️⃣ Corporate Wellness\n6️⃣ Specific Goals\n7️⃣ Other Enquiry\n\n👉 *Reply with a number or tap an option below.*`, 400);
      return;
    }
    if (menuStage === "personal_details" && personalStep) {
      handlePersonalStep(msg);
      return;
    }
    if ((menuStage === "main" || menuStage === "personal_sub") && handleMenuInput(msg)) return;
    if (collecting) { handleLeadStep(msg); return; }
    resolveIntent(msg);
  };

  const chipClick = (chip) => {
    addMsg("user", chip);
    setChips([]);
    setCta(null);
    touch();
    if (chip.toLowerCase().includes("main menu") || chip.toLowerCase() === "menu") {
      setMenuStage("main");
      setPersonalStep("");
      setTimeout(() => setChips(MENU_CHIPS), 400);
      botReply(`🌿 *Namaste! Welcome to Feel & Heal Yoga* 🙏\n\nHow can we help you today?\n\n1️⃣ Personal 1-to-1 Yoga\n2️⃣ Group Yoga – Online / Offline\n3️⃣ Start Yoga in Your Society\n4️⃣ Corporate / Group Wellness\n5️⃣ Yoga for Specific Goals\n6️⃣ Other Enquiry\n\n👉 *Reply with a number to continue.*`, 400);
      return;
    }
    if (menuStage === "personal_details" && personalStep) { handlePersonalStep(chip); return; }
    if ((menuStage === "main" || menuStage === "personal_sub") && handleMenuInput(chip)) return;
    if (collecting) { handleLeadStep(chip); return; }
    resolveIntent(chip);
  };

  const renderText = (text) =>
    text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
      i % 2 === 1 ? <strong key={i}>{part}</strong> : part
    );

  return (
    <>
      {/* Float Button — hidden when chat is open on mobile to avoid overlay */}
      {!open && (
        <button
          className="yogi-float"
          onClick={() => setOpen(true)}
          aria-label="Open Yogi chat"
          style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999 }}
        >
          {unread > 0 && <span className="yogi-badge">{unread}</span>}
          <span className="yogi-float-icon">🧘</span>
          <span>Yogi</span>
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div className="yogi-box">
          {/* Header */}
          <div className="yogi-header">
            <div className="yogi-header-left">
              <div className="yogi-avatar-wrap">
                <div className="yogi-avatar">🧘</div>
                <span className="yogi-online-dot" />
              </div>
              <div className="yogi-header-info">
                <strong>Yogi</strong>
                <small>Feel &amp; Heal Yoga · AI-Powered · Online now</small>
              </div>
            </div>
            <div className="yogi-header-actions">
              <button className="yogi-close-btn" onClick={() => setOpen(false)} aria-label="Close">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>

          {/* Sub-header strip */}
          <div className="yogi-subheader">
            <span>🌿 Feel &amp; Heal Yoga · Kharghar, Navi Mumbai</span>
          </div>

          {/* Messages */}
          <div className="yogi-messages">
            <div className="yogi-day-label">Today</div>

            {messages.map((m, i) => {
              if (m.special === "wa") {
                return (
                  <a key={i} href={m.data.url} target="_blank" rel="noopener noreferrer" className="yogi-wa-btn">
                    <WAIcon /> {m.data.text}
                  </a>
                );
              }
              if (m.special === "gform") {
                return (
                  <a key={i} href={m.data.url} target="_blank" rel="noopener noreferrer" className="yogi-gform-btn">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
                      <path d="M14 2H6C4.9 2 4 2.9 4 4v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6z" fill="hsl(145,44%,30%)" />
                      <path d="M14 2v6h6" fill="hsl(145,44%,46%)" />
                      <rect x="7" y="12" width="10" height="1.5" rx="0.75" fill="white" />
                      <rect x="7" y="15" width="7" height="1.5" rx="0.75" fill="white" />
                    </svg>
                    {m.data.text}
                  </a>
                );
              }
              return (
                <div key={i} className={`yogi-msg-wrap ${m.from}`}>
                  {m.from === "bot" ? (
                    <div className="yogi-bot-row">
                      <div className="yogi-mini-avatar">🧘</div>
                      <div className={`yogi-msg ${m.from}`}>{renderText(m.text)}</div>
                    </div>
                  ) : (
                    <div className={`yogi-msg ${m.from}`}>{m.text}</div>
                  )}
                  <span className="yogi-timestamp">{m.time}</span>
                </div>
              );
            })}

            {typing && (
              <div className="yogi-typing-wrap">
                <div className="yogi-mini-avatar">🧘</div>
                <div className="yogi-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}

            {!typing && chips.length > 0 && (
              <div className="yogi-chips">
                {chips.map((chip) => (
                  <button key={chip} className="yogi-chip" onClick={() => chipClick(chip)}>
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {cta && !typing && (
              <a href={cta.href} className="yogi-wa-btn yogi-call-btn" style={{ marginLeft: 32, maxWidth: "86%" }}>
                {cta.text}
              </a>
            )}

            <div ref={messagesEndRef} />
          </div>

          {collecting && step && (
            <div className="yogi-progress-wrap">
              <div className="yogi-progress-label">{LEAD_LABELS[step]}</div>
              <div className="yogi-progress-bar">
                <div className="yogi-progress-fill" style={{ width: `${LEAD_PROGRESS[step]}%` }} />
              </div>
            </div>
          )}



          {/* Input */}
          <div className="yogi-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              onFocus={touch}
              placeholder={
                collecting
                  ? step === "name" ? "Your name..."
                    : step === "phone" ? "10-digit mobile number..."
                      : "Your preferred timing..."
                  : "Ask Yogi anything... 🌿"
              }
              maxLength={200}
              autoComplete="off"
            />
            <button
              className={`yogi-mic-btn${isListening ? " yogi-mic-active" : ""}`}
              aria-label={isListening ? "Stop listening" : "Voice input"}
              title={isListening ? "Tap to stop" : "Speak your question"}
              onClick={() => {
                if (isListening && recognitionRef.current) {
                  recognitionRef.current.stop();
                  setIsListening(false);
                  setMicStatus("");
                  return;
                }
                const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
                if (!SR) {
                  setMicStatus("❌ Voice input not supported. Use Chrome or Edge.");
                  setTimeout(() => setMicStatus(""), 4000);
                  return;
                }
                const rec = new SR();
                rec.lang = "en-US";
                rec.continuous = false;
                rec.interimResults = true;
                rec.maxAlternatives = 1;
                recognitionRef.current = rec;
                setIsListening(true);
                setMicStatus("🎤 Listening... speak now");
                setInput("");
                rec.start();
                rec.onresult = (e) => {
                  let transcript = "";
                  let isFinal = false;
                  for (let i = e.resultIndex; i < e.results.length; i++) {
                    transcript += e.results[i][0].transcript;
                    if (e.results[i].isFinal) isFinal = true;
                  }
                  setInput(transcript);
                  if (isFinal) {
                    setIsListening(false);
                    setMicStatus("✅ Got it!");
                    recognitionRef.current = null;
                    setTimeout(() => setMicStatus(""), 1500);
                    setTimeout(() => send(transcript.trim()), 200);
                  }
                };
                rec.onerror = (e) => {
                  setIsListening(false);
                  recognitionRef.current = null;
                  const errorMessages = {
                    "not-allowed": "🔒 Mic blocked — click the 🔒 lock icon in address bar and Allow Microphone.",
                    "no-speech": "😐 No speech detected — please speak louder or closer to the mic.",
                    "audio-capture": "🚨 No microphone found — check your mic is connected.",
                    "network": "📡 Network error — Chrome Speech API needs internet. Check your connection.",
                    "aborted": "",
                  };
                  const msg = errorMessages[e.error] || `❌ Mic error: ${e.error}`;
                  if (msg) setMicStatus(msg);
                  setTimeout(() => setMicStatus(""), 5000);
                };
                rec.onend = () => {
                  setIsListening(false);
                  if (micStatus === "🎤 Listening... speak now") {
                    setMicStatus("😐 Nothing heard — try again and speak clearly.");
                    setTimeout(() => setMicStatus(""), 3000);
                  }
                };
              }}
            >
              {isListening ? "🔴" : "🎤"}
            </button>
            <button
              className="yogi-send-btn"
              onClick={() => send()}
              disabled={!input.trim()}
              aria-label="Send"
            >
              ➤
            </button>
          </div>
          {micStatus ? (
            <p style={{
              fontSize: "11px",
              color: micStatus.startsWith("❌") || micStatus.startsWith("🔒") || micStatus.startsWith("🚨") || micStatus.startsWith("📡")
                ? "hsl(0,72%,50%)" : "hsl(145,48%,32%)",
              textAlign: "center",
              margin: "4px 8px 0",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
            }}>
              {micStatus}
            </p>
          ) : null}
        </div>
      )}
    </>
  );
}
