import type {
  AssistantConfig,
  KnowledgeEntry,
} from '@shared/assistantTypes'
import type { AnnouncementCategory, LanguageCode } from '@shared/types'
import type { Announcement } from '@/types/announcement'
import {
  EDUCATION_FAQS,
  EMERGENCY_FAQS,
  GENERAL_ORG_FAQS,
  HEALTHCARE_FAQS,
  WOMENS_SKILLS_FAQS,
} from './hopeFoundationFaqs'

export const DEMO_ENTRY_ID_PREFIX = 'hope-demo-'
export const DEMO_UPDATE_ID_PREFIX = 'hope-update-'

export const HOPE_FOUNDATION_META = {
  name: 'Hope Foundation',
  location: 'Kolkata, West Bengal, India',
  mission:
    'Supporting underserved communities in Kolkata through free education, community healthcare, women’s skill development, and dignified emergency assistance.',
  isFictionalDemo: true,
  mainHelpline: '98765-43210',
  emergencyHelpline: '98765-43299',
  healthDesk: '98765-43211',
  skillsDesk: '98765-43212',
} as const

export const HOPE_FOUNDATION_DEMO_CONFIG: AssistantConfig = {
  name: 'Hope Sahayak',
  organisationName: 'Hope Foundation (Kolkata · Demo)',
  welcomeMessage:
    'Welcome to Hope Foundation, Kolkata! Ask me about our Free Education Support, Community Healthcare clinics, Women’s Skill Development courses, Food & Emergency Assistance, or our latest published community announcements — in English, Hindi (हिन्दी), or Bengali (বাংলা).',
  supportedLanguages: ['en', 'hi', 'bn'],
  communicationInstructions:
    'Respond with warmth, clarity, and respect using simple everyday language suitable for parents, elders, and community members in Kolkata. Combine relevant programme details and published community updates naturally, and always share the relevant phone number when inviting follow-up.',
  enabled: true,
  updatedAt: '',
}

export const HOPE_FOUNDATION_PROTECTED_TERMS = [
  'Hope Foundation',
  '98765-43210',
  '98765-43211',
  '98765-43212',
  '98765-43299',
  'Ward 12',
]

export function createHopeFoundationDemoEntries(): KnowledgeEntry[] {
  const now = new Date().toISOString()

  return [
    {
      id: `${DEMO_ENTRY_ID_PREFIX}education`,
      title: 'Free Education Support Programme',
      category: 'Education',
      status: 'published',
      description:
        'Hope Foundation operates a comprehensive Free Education Support Programme in Kolkata for children from low-income families. Its objective is to build strong foundational reading, writing, numeracy, basic science, and homework skills across Bengali, Hindi, and English mediums. After-school classes, notebooks, stationery, practice worksheets, and a light nutritious weekday evening snack at 4:45 PM are 100% free. Enrolled Class 8 students with 80%+ attendance transitioning to Class 9 qualify for a ₹1,500 Merit Book-Grant for high-school books. Out-of-school children aged 8–14 can join our bridge group and receive formal government-school admission help. Facilities include three ventilated classrooms, filtered drinking water, separate washrooms for girls and boys, a 400-book trilingual reading corner, and female teachers on site. Limitations: no school bus transport service is provided, and classes are limited strictly to ages 8–14 (Classes 3–8).',
      importantDates:
        'Ongoing throughout the academic year. Monthly Parent-Teacher Meetings: Last Saturday of every month, 10:30 AM to 12:30 PM. Upcoming Free Education Awareness & New Batch Enrolment Camp: Saturday, 16 January 2027, 10:00 AM to 1:30 PM at Ward 12 Community Centre, Behala.',
      eligibility:
        'Children aged 8 to 14 years (Classes 3 to 8), including multiple siblings and out-of-school bridge learners, residing in Behala, Tollygunge, and nearby Kolkata wards.',
      contactDetails:
        'Education Coordinator Ananya Sen — Phone: 98765-43210 (Monday to Saturday, 10:00 AM to 6:00 PM).',
      locationAndHours:
        'Hope Foundation Community Centre, 14 Station Lane, Ward 12, Behala, Kolkata 700034 (5-minute walk from Behala Chowrasta Metro). Regular classes: Monday to Friday, 3:00 PM to 5:00 PM. No regular classes on Saturday or Sunday, but the Parent Registration Helpdesk is open every Saturday from 10:00 AM to 1:00 PM.',
      instructions:
        'To register, a parent or guardian visits Ward 12 Community Centre (Mon–Fri, 2:30 PM–5:00 PM, or Saturday Helpdesk, 10:00 AM–1:00 PM) with: (1) child’s birth certificate or school ID card, (2) one passport-size photo of the child, and (3) parent/guardian’s Aadhaar card or local address proof. If a document is temporarily unavailable, 30-day provisional admission is granted immediately. Working parents who cannot visit on weekdays may visit Saturday morning (10:00 AM–1:00 PM) or call 98765-43210 to schedule a volunteer home-visit registration. Maintain 75%+ monthly attendance; inform coordinator if absent over 5 consecutive days.',
      faqs: EDUCATION_FAQS,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_ENTRY_ID_PREFIX}healthcare`,
      title: 'Community Healthcare Programme',
      category: 'Healthcare',
      status: 'published',
      description:
        'Provides free primary outpatient healthcare across Behala and Tollygunge in Kolkata: MBBS doctor consultations, blood pressure and finger-prick blood sugar screening, maternal and child nutrition counselling, free basic generic medicines (subject to clinic stock), monthly eye check-up camps with free ready-made reading glasses for eligible adults aged 40+, and Friday-morning home nurse visits for bedridden elderly residents in Ward 12 and Ward 97. Led by Dr. Subir Roy and Health Desk Coordinator Meena Devi with two community nurses (including female health staff every day and a visiting female gynaecologist at first-Saturday camps). Facilities include wheelchair-accessible ground-floor entry, shaded seating, private consultation room, drinking water, and clean washrooms. Limitations: primary outpatient care only — no surgeries, X-rays/scans, dental surgery, inpatient beds, or emergency ambulance service.',
      importantDates:
        'Monthly Free General & Eye Check-up Camp: First Saturday of every month, 9:30 AM to 2:00 PM at Ward 12 Community Centre, Behala. Home nurse visits for bedridden seniors: Every Friday morning by prior call.',
      eligibility:
        'Open to all underserved Kolkata residents; priority tokens for senior citizens (60+), pregnant mothers, and infants. No income certificate required.',
      contactDetails:
        'Health Desk Coordinator Meena Devi & Clinic Lead Dr. Subir Roy — Phone: 98765-43211 (Tue–Sat, 9:30 AM–5:00 PM) or Main Helpline: 98765-43210.',
      locationAndHours:
        'Primary Health Clinic: 14 Station Lane, Ward 12, Behala, Kolkata 700034 — regular hours Tuesday, Thursday, and Saturday, 10:00 AM to 2:00 PM (check Published Community Updates for temporary extended hours). Mobile Health Van: Tollygunge Sub-Centre, 8B Netaji Subhas Road, Ward 97, Kolkata 700040 — every Wednesday, 10:00 AM to 1:30 PM.',
      instructions:
        'No online booking required. Walk-in tokens begin at 9:00 AM on clinic and camp days; senior citizens (60+) and pregnant women get priority tokens. Follow-up patients may call 98765-43211 one day ahead. Bring previous prescriptions, lab reports, or medicine strips. For life-threatening emergencies, go directly to Vidyasagar State General Hospital or SSKM Hospital or call 108 / 112.',
      faqs: HEALTHCARE_FAQS,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_ENTRY_ID_PREFIX}womens-skills`,
      title: 'Women’s Skill Development Programme',
      category: 'Community Programmes',
      status: 'published',
      description:
        'Free, hands-on livelihood training for women in Kolkata across three structured courses: (1) Basic & Advanced Tailoring and Garment Making (4 months), (2) Jute & Handloom Craft Production (3 months), and (3) Digital Literacy & Small-Business Bookkeeping (2 months — smartphone use, UPI safety, WhatsApp Business orders, expense tracking, and welfare portals). All instruction is women-only, led by experienced female trainers, capped at 20 trainees per shift. Practice cloth, shared sewing machines at the centre, jute starter kits, and practice Android tablets are provided free during class. A free supervised children’s play-corner (ages 2–6) operates on-site during training hours. Graduates receive a Hope Foundation Vocational Completion Certificate (80%+ attendance + practical assessment) and linkage to self-help groups (SHGs) and local boutique/craft orders. Limitations: salaried job placement is not guaranteed.',
      importantDates:
        'New training batches start every January, May, and September. Registrations stay open until 5 days before each batch begins.',
      eligibility:
        'Women aged 18 to 45 years from low-income households in Kolkata. No formal schooling required for Tailoring or Jute Craft; basic reading ability in Bengali, Hindi, or English is helpful for Digital Literacy.',
      contactDetails:
        'Vocational Coordinator Ruma Banerjee — Phone: 98765-43212 (Mon–Fri, 10:00 AM–5:30 PM) or Main Helpline: 98765-43210.',
      locationAndHours:
        'Conducted at both Ward 12 Community Centre (14 Station Lane, Behala, Kolkata 700034) and Tollygunge Sub-Centre (8B Netaji Subhas Road, Ward 97, Kolkata 700040). Monday to Friday in two flexible shifts: Morning Batch 10:30 AM to 1:00 PM, or Afternoon Batch 2:00 PM to 4:30 PM.',
      instructions:
        'Visit either centre Monday to Friday with your Aadhaar card (or voter ID) and two passport-size photos, or call Ruma Banerjee at 98765-43212. Shift changes or medical/maternity pauses can be arranged with the coordinator without penalty. Trainees may enrol in a second course after completing their first.',
      faqs: WOMENS_SKILLS_FAQS,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_ENTRY_ID_PREFIX}emergency`,
      title: 'Food and Emergency Assistance',
      category: 'Emergency Information',
      status: 'published',
      description:
        'Provides free, dignified crisis relief for Kolkata households facing acute hardship: emergency 10-day family dry-ration kits (10 kg rice, 2 kg masoor dal, 1 L cooking oil, 1 kg salt, 500 g soyabean, hygiene soap), monsoon/waterlogging relief packets (muri, chira, jaggery, drinking water, ORS, candles, and tarpaulins subject to stock), fortified infant nutrition add-ons (suji/dalia) for families with children under 2, KMC night-shelter & hospital social-work referrals, and weekly West Bengal Khadya Sathi digital ration-card application help. Short-term crisis support runs up to 2 kits/month for up to 3 months alongside referral to long-term livelihood support. Home delivery is free for elderly or mobility-limited residents. Limitations: in-kind food and referrals only — Hope Foundation does not issue cash loans, direct cash transfers, or run an overnight residential shelter.',
      importantDates:
        'Weekly scheduled ration distribution: Every Friday, 11:00 AM to 2:00 PM. Khadya Sathi Ration Card Helpdesk: Every Wednesday, 2:00 PM to 4:30 PM. Urgent crisis packets dispatched within 6–12 hours of verification.',
      eligibility:
        'Kolkata families facing sudden crisis (loss of breadwinner, medical emergency, fire/waterlogging displacement, elderly living alone, single-parent food insecurity). Neighbours or volunteers may also report households in distress.',
      contactDetails:
        '24/7 Emergency Relief Helpline: 98765-43299 (Relief Coordinator Tapas Ghosh, open Sundays & holidays). Routine queries & grocery donations: 98765-43210.',
      locationAndHours:
        'Weekly distribution at Hope Foundation Community Centre, 14 Station Lane, Ward 12, Behala, Kolkata 700034 (Fridays, 11:00 AM–2:00 PM). Free home delivery for elderly and mobility-limited beneficiaries.',
      instructions:
        'Call 98765-43299 anytime or visit Ward 12 helpdesk. Same-day urgent relief packets do NOT require ID documents upfront — help is delivered first and a brief volunteer check follows within 24 hours.',
      faqs: EMERGENCY_FAQS,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_ENTRY_ID_PREFIX}general`,
      title: 'General Organisation Information — Hope Foundation (Kolkata)',
      category: 'General Organisation Information',
      status: 'published',
      description:
        'Hope Foundation is a fictional demonstration nonprofit organisation based in Kolkata, West Bengal, India. Its mission is to support underserved urban communities through four interconnected programmes: (1) Free Education Support (ages 8–14), (2) Community Healthcare clinics & monthly eye camps, (3) Women’s Skill Development (ages 18–45), and (4) Food & Emergency Assistance. Staff speak Bengali, Hindi, and English. Community members aged 18+ may also volunteer after attending monthly orientation.',
      importantDates:
        'Open year-round Monday to Saturday; closed Sundays and gazetted public holidays (24/7 Emergency Helpline 98765-43299 remains active every day).',
      eligibility:
        'Residents across Behala, Tollygunge, and neighbouring wards of Kolkata may visit or call for guidance to the right programme.',
      contactDetails:
        'Main Helpline & Programme Director Debashis Mitra: 98765-43210 | Health Desk (Meena Devi): 98765-43211 | Women’s Skills (Ruma Banerjee): 98765-43212 | 24/7 Emergency Relief (Tapas Ghosh): 98765-43299 | Email: help@hopefoundation-demo.org',
      locationAndHours:
        'Main Community Centre: 14 Station Lane, Ward 12, Behala, Kolkata 700034 (5-minute walk from Behala Chowrasta Metro; Mon–Sat, 10:00 AM–6:00 PM; closed Sundays). Tollygunge Sub-Centre: 8B Netaji Subhas Road, Ward 97, Kolkata 700040 (Mon–Fri, 10:00 AM–4:00 PM).',
      instructions:
        'For suggestions or confidential complaints about any programme or staff interaction, drop a written note in the locked Suggestion Box at Ward 12 Community Centre, email help@hopefoundation-demo.org, or call Programme Director Debashis Mitra on 98765-43210. All complaints are acknowledged within 3 working days.',
      faqs: GENERAL_ORG_FAQS,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_ENTRY_ID_PREFIX}draft-winter`,
      title: 'Annual Winter Blanket & Sweater Drive 2027 (Internal Draft)',
      category: 'Events and Activities',
      status: 'draft',
      description:
        'Internal planning notes for a proposed winter blanket distribution across Ward 12 and Ward 97. Supplier quotes and distribution dates are tentative and awaiting board approval.',
      importantDates: 'Tentative — December 2027 (not yet approved)',
      eligibility: 'To be finalised by relief committee',
      contactDetails: 'Internal planning team only',
      locationAndHours: 'Pending venue approval',
      instructions:
        'Keep as Draft until confirmed. Must NOT be shared by the public chatbot.',
      faqs: [],
      createdAt: now,
      updatedAt: now,
    },
  ]
}

/**
 * Cohesive Hope Foundation (Kolkata) demo community announcements covering
 * Published (active event + schedule override), Draft, Scheduled, and Withdrawn states.
 */
export function createHopeFoundationDemoAnnouncements(): Announcement[] {
  const now = new Date().toISOString()

  const eduCampEn =
    'Free Education Awareness Camp — Hope Foundation\n\nHope Foundation (Kolkata) is organising a Free Education Awareness and New Batch Enrolment Camp on Saturday, 16 January 2027 from 10:00 AM to 1:30 PM at Hope Foundation Community Centre, 14 Station Lane, Ward 12, Behala, Kolkata 700034.\n\nChildren aged 8 to 14 years (Classes 3 to 8) can enrol for our free after-school classes (Monday to Friday, 3:00 PM to 5:00 PM). Free notebooks and worksheets are provided.\n\nRegistration is done on the spot at the camp — please bring the child’s birth certificate or school ID, one passport-size photo, and guardian Aadhaar card. If any document is missing, 30-day provisional admission is still available. For queries, contact Ananya Sen at 98765-43210.'
  const eduCampHi =
    'मुफ़्त शिक्षा जागरूकता और नामांकन शिविर — होप फाउंडेशन\n\nहोप फाउंडेशन (कोलकाता) शनिवार, 16 जनवरी 2027 को सुबह 10:00 बजे से दोपहर 1:30 बजे तक होप फाउंडेशन कम्युनिटी सेंटर, 14 स्टेशन लेन, वार्ड 12, बेहाला, कोलकाता 700034 में मुफ़्त शिक्षा जागरूकता और नए बैच में नामांकन शिविर आयोजित कर रहा है।\n\n8 से 14 वर्ष (कक्षा 3 से 8) के बच्चे हमारी मुफ़्त स्कूल-बाद कक्षाओं (सोमवार से शुक्रवार, दोपहर 3:00 से शाम 5:00 बजे) में जुड़ सकते हैं। कॉपियाँ और वर्कशीट मुफ़्त दी जाती हैं।\n\nशिविर में ही पंजीकरण किया जाएगा — कृपया बच्चे का जन्म प्रमाण-पत्र या स्कूल आईडी, एक पासपोर्ट फ़ोटो और अभिभावक का आधार कार्ड लाएं। दस्तावेज़ अधूरे होने पर 30 दिन का अस्थायी दाखिला मिल सकता है। संपर्क: अनन्या सेन, 98765-43210।'
  const eduCampBn =
    'বিনামূল্যে শিক্ষা সচেতনতা ও ভর্তি শিবির — হোপ ফাউন্ডেশন\n\nহোপ ফাউন্ডেশন (কলকাতা) আগামী শনিবার, ১৬ জানুয়ারি ২০২৭ সকাল ১০:০০টা থেকে দুপুর ১:৩০টা পর্যন্ত হোপ ফাউন্ডেশন কমিউনিটি সেন্টার, ১৪ স্টেশন লেন, ওয়ার্ড ১২, বেহালা, কলকাতা ৭০০০৩৪-এ বিনামূল্যে শিক্ষা সচেতনতা ও নতুন ব্যাচে ভর্তির শিবির আয়োজন করছে।\n\n৮ থেকে ১৪ বছর বয়সী (তৃতীয় থেকে অষ্টম শ্রেণি) শিশুরা আমাদের বিনামূল্যের স্কুল-পরবর্তী ক্লাসে (সোমবার থেকে শুক্রবার, বিকেল ৩:০০টা থেকে ৫:০০টা) ভর্তি হতে পারবে। খাতা ও ওয়ার্কশিট বিনামূল্যে দেওয়া হয়।\n\nশিবিরেই সরাসরি নাম নথিভুক্ত করা যাবে — অনুগ্রহ করে শিশুর বার্থ সার্টিফিকেট বা স্কুল আইডি, একটি পাসপোর্ট ছবি এবং অভিভাবকের আধার কার্ড সাথে আনুন। কোনো কাগজ না থাকলে ৩০ দিনের অস্থায়ী ভর্তিও করা যাবে। যোগাযোগ: অনন্যা সেন, ৯৮৭৬৫-৪৩২১০।'

  const clinicExtEn =
    'Extended Saturday Clinic Hours — January 2027\n\nDue to high winter patient turnout, Hope Foundation’s Saturday Primary Health Clinic at 14 Station Lane, Ward 12, Behala will run extended hours from 9:30 AM to 3:00 PM (instead of the regular 10:00 AM to 2:00 PM) on all Saturdays in January 2027.\n\nWalk-in tokens start at 9:00 AM, with priority for senior citizens (60+) and pregnant women. Call Meena Devi at 98765-43211 for details.'
  const clinicExtHi =
    'जनवरी 2027 में शनिवार क्लिनिक का समय बढ़ाया गया\n\nसर्दियों में मरीज़ों की संख्या बढ़ने के कारण, जनवरी 2027 के सभी शनिवारों को 14 स्टेशन लेन, वार्ड 12, बेहाला स्थित होप फाउंडेशन का प्राथमिक स्वास्थ्य क्लिनिक सुबह 10:00 से दोपहर 2:00 बजे के बजाय सुबह 9:30 बजे से दोपहर 3:00 बजे तक खुला रहेगा।\n\nवॉक-इन टोकन सुबह 9:00 बजे से मिलेंगे; वरिष्ठ नागरिकों (60+) और गर्भवती महिलाओं को प्राथमिकता दी जाएगी। संपर्क: मीना देवी, 98765-43211।'
  const clinicExtBn =
    'জানুয়ারি ২০২৭-এ শনিবার ক্লিনিকের সময় বাড়ানো হয়েছে\n\nশীতকালে রোগীর ভিড় বেশি থাকায়, জানুয়ারি ২০২৭-এর প্রতিটি শনিবার ১৪ স্টেশন লেন, ওয়ার্ড ১২, বেহালায় হোপ ফাউন্ডেশনের প্রাথমিক স্বাস্থ্য ক্লিনিক সাধারণ সকাল ১০:০০টা–দুপুর ২:০০টার বদলে সকাল ৯:৩০টা থেকে বিকেল ৩:০০টা পর্যন্ত খোলা থাকবে।\n\nসকাল ৯:০০টা থেকে ওয়াক-ইন টোকেন দেওয়া হবে; প্রবীণ নাগরিক (৬০+) ও গর্ভবতী মহিলাদের অগ্রাধিকার দেওয়া হবে। যোগাযোগ: মিনা দেবী, ৯৮৭৬৫-৪৩২১১।'

  return [
    {
      id: `${DEMO_UPDATE_ID_PREFIX}edu-camp`,
      title: 'Free Education Awareness Camp',
      category: 'Education',
      sourceLanguage: 'en',
      targetLanguages: ['en', 'hi', 'bn'],
      message:
        'Hope Foundation (Kolkata) is organising a Free Education Awareness and New Batch Enrolment Camp on Saturday, 16 January 2027 from 10:00 AM to 1:30 PM at Hope Foundation Community Centre, 14 Station Lane, Ward 12, Behala, Kolkata 700034. Children aged 8 to 14 years (Classes 3 to 8) can enrol for our free after-school classes (Monday to Friday, 3:00 PM to 5:00 PM). On-the-spot registration is available — please bring the child’s birth certificate or school ID, one passport-size photo, and guardian Aadhaar card (30-day provisional admission available if any document is missing). Contact Ananya Sen at 98765-43210.',
      translations: [
        { language: 'en', originalAiText: eduCampEn, editedText: eduCampEn, isEdited: false },
        { language: 'hi', originalAiText: eduCampHi, editedText: eduCampHi, isEdited: false },
        { language: 'bn', originalAiText: eduCampBn, editedText: eduCampBn, isEdited: false },
      ],
      status: 'published',
      publishedAt: now,
      effectiveDate: '2027-01-16',
      expiresAt: '2027-01-17',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_UPDATE_ID_PREFIX}clinic-hours`,
      title: 'Extended Saturday Clinic Hours — January 2027',
      category: 'Healthcare',
      sourceLanguage: 'en',
      targetLanguages: ['en', 'hi', 'bn'],
      message:
        'Due to high winter turnout, Hope Foundation’s Saturday Primary Health Clinic at 14 Station Lane, Ward 12, Behala will operate from 9:30 AM to 3:00 PM (instead of regular 10:00 AM to 2:00 PM) on all Saturdays in January 2027. Walk-in tokens start at 9:00 AM. Call Meena Devi at 98765-43211.',
      translations: [
        { language: 'en', originalAiText: clinicExtEn, editedText: clinicExtEn, isEdited: false },
        { language: 'hi', originalAiText: clinicExtHi, editedText: clinicExtHi, isEdited: false },
        { language: 'bn', originalAiText: clinicExtBn, editedText: clinicExtBn, isEdited: false },
      ],
      status: 'published',
      publishedAt: now,
      effectiveDate: '2027-01-02',
      expiresAt: '2027-02-01',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_UPDATE_ID_PREFIX}draft-reading`,
      title: 'Summer Reading & Storytelling Festival 2027 (Internal Draft)',
      category: 'Community Events',
      sourceLanguage: 'en',
      targetLanguages: ['en'],
      message:
        'Draft notice for a proposed May 2027 storytelling festival for children. Venue and guest storytellers are not confirmed yet.',
      translations: [
        {
          language: 'en',
          originalAiText:
            'Draft notice for a proposed May 2027 storytelling festival for children. Venue and guest storytellers are not confirmed yet.',
          editedText:
            'Draft notice for a proposed May 2027 storytelling festival for children. Venue and guest storytellers are not confirmed yet.',
          isEdited: false,
        },
      ],
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_UPDATE_ID_PREFIX}scheduled-skills`,
      title: 'May 2027 Women’s Skill Batch Orientation (Scheduled)',
      category: 'Public Announcements',
      sourceLanguage: 'en',
      targetLanguages: ['en'],
      message:
        'Orientation for the May 2027 Women’s Skill Development batch will be announced publicly in April 2027. Contact Ruma Banerjee at 98765-43212.',
      translations: [
        {
          language: 'en',
          originalAiText:
            'Orientation for the May 2027 Women’s Skill Development batch will be announced publicly in April 2027. Contact Ruma Banerjee at 98765-43212.',
          editedText:
            'Orientation for the May 2027 Women’s Skill Development batch will be announced publicly in April 2027. Contact Ruma Banerjee at 98765-43212.',
          isEdited: false,
        },
      ],
      status: 'scheduled',
      scheduledFor: '2027-04-01T09:00:00Z',
      effectiveDate: '2027-04-20',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${DEMO_UPDATE_ID_PREFIX}withdrawn-camp`,
      title: 'December 2026 Special Relief Counter (Withdrawn)',
      category: 'Important Reminders',
      sourceLanguage: 'en',
      targetLanguages: ['en'],
      message:
        'The temporary December 2026 special relief counter at Park Street has closed and this notice has been withdrawn.',
      translations: [
        {
          language: 'en',
          originalAiText:
            'The temporary December 2026 special relief counter at Park Street has closed and this notice has been withdrawn.',
          editedText:
            'The temporary December 2026 special relief counter at Park Street has closed and this notice has been withdrawn.',
          isEdited: false,
        },
      ],
      status: 'withdrawn',
      createdAt: now,
      updatedAt: now,
    },
  ]
}

export interface DemoConversationScenario {
  id: 'education' | 'healthcare' | 'womens-skills' | 'updates'
  title: string
  subtitle: string
  prompts: Record<LanguageCode, string[]>
  safeBoundaryPrompt: Record<LanguageCode, string>
}

export const DEMO_CONVERSATION_SCENARIOS: DemoConversationScenario[] = [
  {
    id: 'updates',
    title: 'Latest Updates',
    subtitle: 'Upcoming camps, extended clinic hours & announcements',
    prompts: {
      en: [
        'Are there any upcoming events or announcements?',
        'Tell me about the Free Education Awareness Camp — where is it and do I need to register?',
        'Has the Saturday healthcare clinic schedule changed for January?',
        'Can you explain the upcoming education camp in Bengali?',
      ],
      hi: [
        'क्या कोई आगामी कार्यक्रम या नई घोषणा है?',
        'मुफ़्त शिक्षा जागरूकता शिविर कब और कहाँ है?',
        'क्या जनवरी में शनिवार क्लिनिक का समय बदला है?',
        'क्या शिविर के लिए पंजीकरण ज़रूरी है?',
      ],
      bn: [
        'কোনো আসন্ন অনুষ্ঠান বা নতুন ঘোষণা আছে কি?',
        'বিনামূল্যে শিক্ষা সচেতনতা শিবির কবে, কোথায় এবং কীভাবে নাম লেখাবো?',
        'জানুয়ারি মাসে শনিবারের স্বাস্থ্য ক্লিনিকের সময় কি বদলেছে?',
        'শিবিরে কী কী কাগজপত্র নিয়ে আসতে হবে?',
      ],
    },
    safeBoundaryPrompt: {
      en: 'Is the Summer Reading Festival confirmed?',
      hi: 'क्या समर रीडिंग फेस्टिवल की तारीख तय हो गई है?',
      bn: 'সামার রিডিং ফেস্টিভ্যালের তারিখ কি চূড়ান্ত হয়েছে?',
    },
  },
  {
    id: 'education',
    title: 'Education Support',
    subtitle: 'Classes, age, documents, scholarships & Saturday helpdesk',
    prompts: {
      en: [
        'Is the education programme free?',
        'Can my 12-year-old daughter join and what documents do I need?',
        'Where is the centre and can I visit on Saturday?',
        'Are there any scholarships or evening snacks for students?',
        'Can you explain this in Bengali?',
      ],
      hi: [
        'क्या शिक्षा सहायता कार्यक्रम पूरी तरह मुफ़्त है?',
        'क्या मेरी 12 साल की बेटी इसमें शामिल हो सकती है?',
        'पंजीकरण के लिए कौन से दस्तावेज़ चाहिए और क्या शनिवार को आ सकते हैं?',
        'क्या बच्चों को छात्रवृत्ति या नाश्ता मिलता है?',
      ],
      bn: [
        'শিক্ষা সহায়তা কর্মসূচিটি কি সম্পূর্ণ বিনামূল্যে?',
        'আমার ১২ বছরের মেয়ে কি এতে ভর্তি হতে পারবে?',
        'ভর্তির জন্য কী কী কাগজপত্র লাগবে এবং শনিবার কি যাওয়া যাবে?',
        'ক্লাস ৮-এর ছাত্রছাত্রীদের জন্য কি কোনো বৃত্তি বা বইয়ের অনুদান আছে?',
      ],
    },
    safeBoundaryPrompt: {
      en: 'What is the registration fee?',
      hi: 'इस कार्यक्रम का पंजीकरण शुल्क कितना है?',
      bn: 'এই কর্মসূচির রেজিস্ট্রেশন ফি কত?',
    },
  },
  {
    id: 'healthcare',
    title: 'Healthcare Assistance',
    subtitle: 'Clinic services, monthly eye camp, tokens & home visits',
    prompts: {
      en: [
        'What healthcare services does Hope Foundation offer?',
        'When is the next monthly medical and eye camp?',
        'Do I need an appointment or can senior citizens walk in?',
        'Can a bedridden elderly person get a home health check?',
      ],
      hi: [
        'होप फाउंडेशन कौन-कौन सी स्वास्थ्य सेवाएँ देता है?',
        'मासिक मुफ़्त स्वास्थ्य और नेत्र शिविर कब लगता है?',
        'क्या पहले से अपॉइंटमेंट लेना ज़रूरी है?',
        'क्या बिस्तर पर पड़े बुजुर्गों के लिए घर पर जांच हो सकती है?',
      ],
      bn: [
        'হোপ ফাউন্ডেশন কী কী স্বাস্থ্য পরিষেবা দেয়?',
        'মাসিক বিনামূল্যে স্বাস্থ্য ও চক্ষু শিবির কবে হয়?',
        'ডাক্তার দেখাতে কি আগে থেকে অ্যাপয়েন্টমেন্ট নিতে হয়?',
        'শয্যাশায়ী প্রবীণদের জন্য কি বাড়িতে গিয়ে স্বাস্থ্য পরীক্ষার ব্যবস্থা আছে?',
      ],
    },
    safeBoundaryPrompt: {
      en: 'Do you provide free dental surgery or X-rays?',
      hi: 'क्या यहाँ मुफ़्त डेंटल सर्जरी या एक्स-रे होता है?',
      bn: 'এখানে কি বিনামূল্যে ডেন্টাল সার্জারি বা এক্স-রে করা হয়?',
    },
  },
  {
    id: 'womens-skills',
    title: 'Women’s Skills',
    subtitle: 'Courses, duration, shift timings, childcare & certification',
    prompts: {
      en: [
        'What skill courses are available for women?',
        'How long is the tailoring course and who can join?',
        'What are the training timings and is childcare available?',
        'Will I get a certificate and how do I register?',
      ],
      hi: [
        'महिलाओं के लिए कौन-कौन से कौशल प्रशिक्षण कोर्स उपलब्ध हैं?',
        'सिलाई कोर्स कितने महीने का है और कौन जुड़ सकता है?',
        'प्रशिक्षण का समय क्या है और क्या बच्चों के लिए जगह है?',
        'क्या कोर्स पूरा करने पर प्रमाण-पत्र मिलेगा?',
      ],
      bn: [
        'মহিলাদের জন্য কী কী দক্ষতা উন্নয়ন কোর্স আছে?',
        'সেলাই প্রশিক্ষণ কত মাসের এবং কারা যোগ দিতে পারবেন?',
        'ক্লাসের সময়সূচি কী এবং শিশুদের দেখাশোনার ব্যবস্থা আছে কি?',
        'কোর্স শেষে কি সার্টিফিকেট দেওয়া হয়?',
      ],
    },
    safeBoundaryPrompt: {
      en: 'Will graduates receive a free sewing machine to take home?',
      hi: 'क्या कोर्स के बाद घर ले जाने के लिए मुफ़्त सिलाई मशीन मिलेगी?',
      bn: 'কোর্স শেষে কি বাড়ি নিয়ে যাওয়ার জন্য বিনামূল্যে সেলাই মেশিন দেওয়া হয়?',
    },
  },
]

export interface HopeAnnouncementSample {
  label: string
  title: string
  category: AnnouncementCategory
  sourceLanguage: LanguageCode
  targetLanguages: LanguageCode[]
  message: string
}

export const HOPE_FOUNDATION_ANNOUNCEMENT_SAMPLES: HopeAnnouncementSample[] = [
  {
    label: 'Free Education Awareness Camp',
    title: 'Free Education Awareness Camp',
    category: 'Education',
    sourceLanguage: 'en',
    targetLanguages: ['en', 'hi', 'bn'],
    message:
      'Hope Foundation (Kolkata) is organising a Free Education Awareness and New Batch Enrolment Camp on Saturday, 16 January 2027 from 10:00 AM to 1:30 PM at Hope Foundation Community Centre, 14 Station Lane, Ward 12, Behala, Kolkata 700034. Children aged 8 to 14 years (Classes 3 to 8) can enrol for our free after-school classes held Monday to Friday from 3:00 PM to 5:00 PM. Notebooks and study worksheets are provided free of cost. On-the-spot registration is available at the camp — parents are requested to bring the child’s birth certificate or school ID, one passport-size photo, and guardian Aadhaar card. If any document is not ready yet, 30-day provisional admission is still available. For assistance, call Ananya Sen at 98765-43210.',
  },
  {
    label: 'Monthly Healthcare & Eye Camp',
    title: 'Monthly Free General Health & Eye Check-up Camp',
    category: 'Healthcare',
    sourceLanguage: 'en',
    targetLanguages: ['hi', 'bn'],
    message:
      'Hope Foundation is holding its Monthly Free General Health and Eye Check-up Camp on the first Saturday of the month from 9:30 AM to 2:00 PM at Hope Foundation Community Centre, 14 Station Lane, Ward 12, Behala, Kolkata 700034. Free doctor consultations, blood pressure and sugar screening, eye checks, and basic generic medicines will be available. Walk-in tokens start at 9:00 AM with priority for senior citizens aged 60 and above and pregnant women. Please bring any previous prescriptions. Contact Meena Devi at 98765-43211 for details.',
  },
  {
    label: 'Women’s Skill Batch',
    title: 'New Batch Admissions — Free Women’s Skill Development',
    category: 'Community Events',
    sourceLanguage: 'en',
    targetLanguages: ['hi', 'bn'],
    message:
      'Admissions are open for Hope Foundation’s free Women’s Skill Development courses for women aged 18 to 45 in Kolkata: Tailoring and Garment Making (4 months), Jute and Handloom Craft (3 months), and Digital Literacy and Bookkeeping (2 months). Classes run Monday to Friday in Morning (10:30 AM to 1:00 PM) and Afternoon (2:00 PM to 4:30 PM) batches at Ward 12 Community Centre, Behala and Tollygunge Sub-Centre, Ward 97. A supervised children’s play-corner is available on-site, and trainees with 80% attendance receive a completion certificate. Bring your Aadhaar card and two passport photos, or call Ruma Banerjee at 98765-43212.',
  },
]

export function isDemoEntryId(id: string): boolean {
  return id.startsWith(DEMO_ENTRY_ID_PREFIX) || id.startsWith('hope-')
}

export function isDemoUpdateId(id: string): boolean {
  return id.startsWith(DEMO_UPDATE_ID_PREFIX)
}
