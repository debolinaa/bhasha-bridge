import { GoogleGenAI } from '@google/genai'
import type {
  ChatHistoryTurn,
  KnowledgeEntry,
  PublishedCommunityUpdate,
} from '../../shared/assistantTypes.ts'
import type { LanguageCode } from '../../shared/types.ts'

export type RagChunkKind =
  | 'overview'
  | 'eligibility_registration'
  | 'schedule_contact'
  | 'faq'
  | 'announcement'

export interface KnowledgeChunk {
  chunkId: string
  sourceId: string
  sourceType: 'knowledge' | 'announcement'
  kind: RagChunkKind
  title: string
  category: string
  text: string
  priorityBoost: number
  publishedAt?: string
  effectiveDate?: string
  expiresAt?: string
  isLatestAnnouncement?: boolean
}

export interface RetrievedChunk extends KnowledgeChunk {
  score: number
  matchedTerms: string[]
}

export interface RagRetrievalResult {
  queryUsed: string
  resolvedReference: string | null
  detectedUserLanguage: LanguageCode | null
  directorySummary: string
  retrievedKnowledgeChunks: RetrievedChunk[]
  retrievedAnnouncementChunks: RetrievedChunk[]
  totalIndexedChunks: number
  retrievalStrategy: 'hybrid-multilingual-bm25' | 'hybrid-embeddings-bm25'
}

export interface EmbeddingProvider {
  embedTexts(texts: string[]): Promise<number[][]>
}

export interface RetrieveOptions {
  userMessage: string
  selectedLanguage: LanguageCode
  history: ChatHistoryTurn[]
  publishedEntries: KnowledgeEntry[]
  activeUpdates: PublishedCommunityUpdate[]
  maxKnowledgeChunks?: number
  maxAnnouncementChunks?: number
  embeddingProvider?: EmbeddingProvider
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'being',
  'do',
  'does',
  'did',
  'can',
  'could',
  'will',
  'would',
  'shall',
  'should',
  'may',
  'might',
  'i',
  'me',
  'my',
  'we',
  'our',
  'you',
  'your',
  'he',
  'she',
  'it',
  'its',
  'they',
  'them',
  'their',
  'this',
  'that',
  'these',
  'those',
  'of',
  'in',
  'on',
  'at',
  'to',
  'for',
  'from',
  'with',
  'about',
  'by',
  'as',
  'or',
  'and',
  'but',
  'if',
  'so',
  'not',
  'no',
  'yes',
  'please',
  'tell',
  'know',
  'want',
  'need',
  'any',
  'some',
  'have',
  'has',
  'had',
  'get',
  'give',
  'there',
  'here',
  'what',
  'which',
  'who',
  'how',
  'का',
  'की',
  'के',
  'को',
  'में',
  'से',
  'पर',
  'है',
  'हैं',
  'हो',
  'क्या',
  'और',
  'या',
  'एक',
  'यह',
  'वह',
  'भी',
  'तो',
  'कि',
  'कर',
  'करने',
  'लिए',
  'এর',
  'একটি',
  'এই',
  'ওই',
  'কি',
  'কী',
  'এবং',
  'বা',
  'থেকে',
  'জন্য',
  'আছে',
  'হয়',
  'করে',
  'না',
  'আমি',
  'আমার',
])

/**
 * Cross-lingual domain concept expansion so colloquial questions in English,
 * Hindi (Devanagari + transliterated), or Bengali (Bengali + transliterated)
 * retrieve relevant chunks even when phrased completely differently from stored FAQs.
 */
const MULTILINGUAL_CONCEPTS: ReadonlyArray<{
  concept: string
  triggers: readonly string[]
}> = [
  {
    concept: 'concept_education',
    triggers: [
      'education',
      'school',
      'study',
      'studying',
      'student',
      'students',
      'tutor',
      'tuition',
      'homework',
      'class',
      'classes',
      'child',
      'children',
      'daughter',
      'son',
      'kid',
      'kids',
      'notebook',
      'books',
      'stationery',
      'teacher',
      'reading',
      'learning',
      'exam',
      'bridge',
      'शिक्षा',
      'पढ़ाई',
      'पढाई',
      'स्कूल',
      'बच्चा',
      'बच्चे',
      'बेटी',
      'बेटा',
      'कक्षा',
      'ट्यूशन',
      'किताब',
      'শিক্ষা',
      'পড়াশোনা',
      'পড়াশোনা',
      'পড়া',
      'পড়া',
      'স্কুল',
      'শিশু',
      'বাচ্চা',
      'মেয়ে',
      'মেয়ে',
      'ছেলে',
      'ক্লাস',
      'বই',
      'খাতা',
      'porashona',
      'padhai',
    ],
  },
  {
    concept: 'concept_healthcare',
    triggers: [
      'health',
      'healthcare',
      'doctor',
      'clinic',
      'medical',
      'medicine',
      'medicines',
      'checkup',
      'check-up',
      'hospital',
      'nurse',
      'patient',
      'sick',
      'fever',
      'illness',
      'blood',
      'pressure',
      'sugar',
      'diabetes',
      'bp',
      'treatment',
      'outpatient',
      'gynaecologist',
      'स्वास्थ्य',
      'डॉक्टर',
      'दवा',
      'दवाई',
      'इलाज',
      'क्लिनिक',
      'चिकित्सा',
      'जांच',
      'जाँच',
      'अस्पताल',
      'স্বাস্থ্য',
      'ডাক্তার',
      'ওষুধ',
      'চিকিৎসা',
      'ক্লিনিক',
      'হাসপাতাল',
      'পরীক্ষা',
      'রোগী',
      'daktar',
      'ilaj',
    ],
  },
  {
    concept: 'concept_eye_glasses',
    triggers: [
      'eye',
      'eyes',
      'vision',
      'glasses',
      'spectacles',
      'cataract',
      'optometrist',
      'आंख',
      'आँख',
      'चश्मा',
      'চোখ',
      'চশমা',
      'দৃষ্টি',
    ],
  },
  {
    concept: 'concept_women_skills',
    triggers: [
      'women',
      'woman',
      'ladies',
      'female',
      'wife',
      'mother',
      'sister',
      'skill',
      'skills',
      'vocational',
      'tailoring',
      'sewing',
      'stitching',
      'garment',
      'jute',
      'craft',
      'handloom',
      'digital',
      'literacy',
      'computer',
      'bookkeeping',
      'course',
      'courses',
      'training',
      'livelihood',
      'shg',
      'महिला',
      'सिलाई',
      'कौशल',
      'प्रशिक्षण',
      'कोर्स',
      'जूट',
      'रोजगार',
      'মহিলা',
      'নারী',
      'সেলাই',
      'প্রশিক্ষণ',
      'কোর্স',
      'হাতের',
      'পাট',
      'কাজ',
      'স্বনির্ভর',
      'selai',
      'silai',
    ],
  },
  {
    concept: 'concept_emergency_food',
    triggers: [
      'food',
      'ration',
      'rice',
      'dal',
      'groceries',
      'hungry',
      'meal',
      'meals',
      'nutrition',
      'emergency',
      'relief',
      'disaster',
      'flood',
      'cyclone',
      'storm',
      'crisis',
      'shelter',
      'blanket',
      'urgent',
      'राशन',
      'खाना',
      'भोजन',
      'आपातकाल',
      'राहत',
      'बाढ़',
      'খাবার',
      'খাদ্য',
      'রেশন',
      'জরুরি',
      'ত্রাণ',
      'বন্যা',
      'ঝড়',
    ],
  },
  {
    concept: 'concept_fees_free',
    triggers: [
      'free',
      'fee',
      'fees',
      'cost',
      'charge',
      'charges',
      'price',
      'pay',
      'payment',
      'money',
      'rupee',
      'rupees',
      'paid',
      'deposit',
      'tuition',
      'scholarship',
      'grant',
      'मुफ्त',
      'निशुल्क',
      'निःशुल्क',
      'शुल्क',
      'फीस',
      'पैसा',
      'पैसे',
      'रुपये',
      'বিনামূল্যে',
      'ফ্রি',
      'ফি',
      'টাকা',
      'খরচ',
      'পয়সা',
      'পয়সা',
      'বৃত্তি',
    ],
  },
  {
    concept: 'concept_eligibility_age',
    triggers: [
      'eligible',
      'eligibility',
      'qualify',
      'criteria',
      'age',
      'old',
      'years',
      'who',
      'join',
      'allowed',
      'girl',
      'boy',
      'sibling',
      'siblings',
      'senior',
      'elderly',
      'pregnant',
      'income',
      'पात्र',
      'पात्रता',
      'उम्र',
      'आयु',
      'साल',
      'कौन',
      'योग्य',
      'যোগ্য',
      'যোগ্যতা',
      'বয়স',
      'বয়স',
      'বছর',
      'কারা',
      'কে',
    ],
  },
  {
    concept: 'concept_documents_id',
    triggers: [
      'document',
      'documents',
      'paper',
      'papers',
      'id',
      'aadhaar',
      'aadhar',
      'birth',
      'certificate',
      'photo',
      'photos',
      'proof',
      'address',
      'voter',
      'ration-card',
      'prescription',
      'provisional',
      'कागज',
      'कागजात',
      'दस्तावेज',
      'आधार',
      'फोटो',
      'प्रमाणपत्र',
      'নথি',
      'কাগজ',
      'কাগজপত্র',
      'আধার',
      'ছবি',
      'পরিচয়পত্র',
      'পরিচয়পত্র',
      'সার্টিফিকেট',
    ],
  },
  {
    concept: 'concept_registration_join',
    triggers: [
      'register',
      'registration',
      'enroll',
      'enrol',
      'enrolment',
      'enrollment',
      'admission',
      'apply',
      'application',
      'form',
      'sign',
      'appointment',
      'token',
      'book',
      'booking',
      'walk-in',
      'पंजीकरण',
      'दाखिला',
      'आवेदन',
      'भर्ती',
      'अपॉइंटमेंट',
      'নাম',
      'নথিভুক্ত',
      'ভর্তি',
      'আবেদন',
      'রেজিস্ট্রেশন',
      'টোকেন',
    ],
  },
  {
    concept: 'concept_schedule_hours',
    triggers: [
      'time',
      'times',
      'timing',
      'timings',
      'hour',
      'hours',
      'schedule',
      'open',
      'close',
      'closed',
      'when',
      'day',
      'days',
      'date',
      'dates',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
      'weekend',
      'morning',
      'afternoon',
      'evening',
      'shift',
      'batch',
      'duration',
      'months',
      'समय',
      'कब',
      'दिन',
      'शनिवार',
      'रविवार',
      'तारीख',
      'সময়',
      'সময়',
      'কখন',
      'দিন',
      'শনিবার',
      'রবিবার',
      'তারিখ',
      'খোলা',
      'বন্ধ',
    ],
  },
  {
    concept: 'concept_location_address',
    triggers: [
      'where',
      'location',
      'address',
      'venue',
      'place',
      'centre',
      'center',
      'ward',
      'behala',
      'tollygunge',
      'kolkata',
      'metro',
      'reach',
      'map',
      'directions',
      'van',
      'mobile',
      'कहाँ',
      'कहां',
      'पता',
      'जगह',
      'स्थान',
      'केंद्र',
      'কোথায়',
      'কোথায়',
      'ঠিকানা',
      'জায়গা',
      'জায়গা',
      'কেন্দ্র',
      'বেহালা',
      'টালিগঞ্জ',
    ],
  },
  {
    concept: 'concept_contact_phone',
    triggers: [
      'contact',
      'phone',
      'call',
      'number',
      'helpline',
      'coordinator',
      'speak',
      'talk',
      'office',
      'feedback',
      'complaint',
      'complaints',
      'email',
      'संपर्क',
      'फोन',
      'फ़ोन',
      'नंबर',
      'हेल्पलाइन',
      'शिकायत',
      'যোগাযোগ',
      'ফোন',
      'নম্বর',
      'হেল্পলাইন',
      'অভিযোগ',
    ],
  },
  {
    concept: 'concept_announcements_events',
    triggers: [
      'announcement',
      'announcements',
      'update',
      'updates',
      'news',
      'notice',
      'notices',
      'upcoming',
      'latest',
      'recent',
      'new',
      'event',
      'events',
      'camp',
      'camps',
      'deadline',
      'cancel',
      'cancelled',
      'canceled',
      'changed',
      'change',
      'rescheduled',
      'extended',
      'घोषणा',
      'सूचना',
      'आगामी',
      'शिविर',
      'कैंप',
      'नया',
      'नई',
      'ताजा',
      'बदलाव',
      'রদ',
      'ঘোষণা',
      'বিজ্ঞপ্তি',
      'আসন্ন',
      'ক্যাম্প',
      'শিবির',
      'নতুন',
      'সর্বশেষ',
      'অনুষ্ঠান',
      'পরিবর্তন',
    ],
  },
  {
    concept: 'concept_certificate_job',
    triggers: [
      'certificate',
      'certification',
      'diploma',
      'job',
      'placement',
      'employment',
      'work',
      'earn',
      'income',
      'boutique',
      'loan',
      'प्रमाणपत्र',
      'नौकरी',
      'সার্টিফিকেট',
      'চাকরি',
      'কাজ',
    ],
  },
  {
    concept: 'concept_elderly_home',
    triggers: [
      'elderly',
      'senior',
      'old-age',
      'bedridden',
      'home-visit',
      'home',
      'wheelchair',
      'disabled',
      'बुजुर्ग',
      'घर',
      'বয়স্ক',
      'বয়স্ক',
      'প্রবীণ',
      'বাড়ি',
      'বাড়ি',
    ],
  },
  {
    concept: 'concept_childcare_working_parents',
    triggers: [
      'working',
      'parent',
      'parents',
      'play-corner',
      'childcare',
      'creche',
      'baby',
      'toddler',
      'transport',
      'bus',
      'pick',
      'drop',
      'attendance',
      'absent',
      'leave',
      'maternity',
      'pause',
    ],
  },
  {
    concept: 'concept_general_org',
    triggers: [
      'organisation',
      'organization',
      'ngo',
      'foundation',
      'hope',
      'mission',
      'overview',
      'programmes',
      'programs',
      'services',
      'offer',
      'offered',
      'available',
      'help',
      'volunteer',
      'donate',
      'donation',
      'संस्था',
      'कार्यक्रम',
      'सेवाएं',
      'सेवाएँ',
      'সংস্থা',
      'কর্মসূচি',
      'পরিষেবা',
      'প্রকল্প',
    ],
  },
]

const TRIGGER_TO_CONCEPTS = new Map<string, string[]>()
for (const group of MULTILINGUAL_CONCEPTS) {
  for (const trigger of group.triggers) {
    const key = trigger.toLowerCase()
    const existing = TRIGGER_TO_CONCEPTS.get(key)
    if (existing) {
      if (!existing.includes(group.concept)) existing.push(group.concept)
    } else {
      TRIGGER_TO_CONCEPTS.set(key, [group.concept])
    }
  }
}

function lightStem(token: string): string {
  if (token.length <= 4) return token
  if (/[^a-z0-9-]/.test(token)) return token
  if (token.endsWith('ies') && token.length > 5) return `${token.slice(0, -3)}y`
  if (token.endsWith('ing') && token.length > 6) return token.slice(0, -3)
  if (token.endsWith('es') && token.length > 5) return token.slice(0, -2)
  if (token.endsWith('ed') && token.length > 5) return token.slice(0, -2)
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 4) {
    return token.slice(0, -1)
  }
  return token
}

/**
 * Extracts normalized Unicode tokens + cross-lingual domain concepts.
 * Preserves natural concept frequency so BM25F can distinguish a dedicated
 * programme chunk (many domain hits) from a passing mention in another programme.
 */
export function tokenizeWithConcepts(text: string): string[] {
  const rawTokens = text
    .toLowerCase()
    .match(/[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*/gu)

  if (!rawTokens) return []

  const result: string[] = []

  for (const raw of rawTokens) {
    if (raw.length < 2) continue
    if (STOP_WORDS.has(raw)) continue

    const stemmed = lightStem(raw)
    result.push(stemmed)

    // Add direct & stemmed cross-lingual concept matches
    const directConcepts =
      TRIGGER_TO_CONCEPTS.get(raw) ?? TRIGGER_TO_CONCEPTS.get(stemmed)
    if (directConcepts) {
      for (const concept of directConcepts) {
        result.push(concept)
      }
    }

    // Handle hyphenated subparts (e.g., "check-up", "after-school")
    if (raw.includes('-')) {
      for (const part of raw.split('-')) {
        if (part.length < 2 || STOP_WORDS.has(part)) continue
        const stemmedPart = lightStem(part)
        result.push(stemmedPart)
        const partConcepts =
          TRIGGER_TO_CONCEPTS.get(part) ?? TRIGGER_TO_CONCEPTS.get(stemmedPart)
        if (partConcepts) {
          for (const concept of partConcepts) {
            result.push(concept)
          }
        }
      }
    }
  }

  return result
}

/**
 * Detects the language written or explicitly requested by the user.
 * Returns null if the message has no clear language signal.
 */
export function detectMessageLanguage(message: string): LanguageCode | null {
  const lower = message.toLowerCase()

  // Explicit language switch requests take priority
  if (
    /\b(in bengali|in bangla|explain.*bengali|reply.*bengali)\b/.test(lower) ||
    /বাংলায়|বাংলায়|বাংলাতে/.test(message)
  ) {
    return 'bn'
  }
  if (
    /\b(in hindi|explain.*hindi|reply.*hindi)\b/.test(lower) ||
    /हिंदी में|हिन्दी में/.test(message)
  ) {
    return 'hi'
  }
  if (/\b(in english|explain.*english|reply.*english)\b/.test(lower)) {
    return 'en'
  }

  // Script detection
  const devanagariCount = (message.match(/[\u0900-\u097F]/g) ?? []).length
  const bengaliCount = (message.match(/[\u0980-\u09FF]/g) ?? []).length
  const latinCount = (message.match(/[a-zA-Z]/g) ?? []).length

  if (bengaliCount >= 3 && bengaliCount >= devanagariCount) return 'bn'
  if (devanagariCount >= 3 && devanagariCount > bengaliCount) return 'hi'
  if (latinCount >= 3) return 'en'

  return null
}

/**
 * Resolves ordinal references like "the second one", "2nd programme",
 * "दूसरा वाला", or "দ্বিতীয়টি" against the most recent numbered/bulleted
 * assistant message so retrieval fetches the exact referenced programme.
 */
export function resolveOrdinalReference(
  userMessage: string,
  history: ChatHistoryTurn[],
): string | null {
  const lower = userMessage.toLowerCase()
  let ordinalIndex = -1

  if (
    /\b(first|1st|number 1|option 1|#1)\b/.test(lower) ||
    /पहला|पहले|प्रथम|প্রথম/.test(userMessage)
  ) {
    ordinalIndex = 0
  } else if (
    /\b(second|2nd|number 2|option 2|#2)\b/.test(lower) ||
    /दूसरा|दूसरे|দ্বিতীয়|দ্বিতীয়/.test(userMessage)
  ) {
    ordinalIndex = 1
  } else if (
    /\b(third|3rd|number 3|option 3|#3)\b/.test(lower) ||
    /तीसरा|तीसरे|তৃতীয়|তৃতীয়/.test(userMessage)
  ) {
    ordinalIndex = 2
  } else if (
    /\b(fourth|4th|number 4|option 4|#4)\b/.test(lower) ||
    /चौथा|चौथे|চতুর্থ/.test(userMessage)
  ) {
    ordinalIndex = 3
  } else if (
    /\b(fifth|5th|number 5|option 5|#5)\b/.test(lower) ||
    /पाँचवाँ|पांचवां|পঞ্চম/.test(userMessage)
  ) {
    ordinalIndex = 4
  } else if (/\b(last one|the last)\b/.test(lower)) {
    ordinalIndex = 99
  }

  if (ordinalIndex < 0) return null

  const lastAssistant = [...history]
    .reverse()
    .find((turn) => turn.role === 'assistant')
  if (!lastAssistant) return null

  const lines = lastAssistant.content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const numberedItems = lines
    .filter((line) => /^(?:\d+[.)]|[-*•])\s+/.test(line))
    .map((line) => line.replace(/^(?:\d+[.)]|[-*•])\s+/, '').trim())

  if (numberedItems.length === 0) return null

  const targetIdx =
    ordinalIndex === 99 ? numberedItems.length - 1 : ordinalIndex
  const matched = numberedItems[targetIdx]
  return matched ? matched.slice(0, 140) : null
}

function isFollowUpMessage(message: string): boolean {
  const words = message.trim().split(/\s+/)
  if (words.length <= 6) return true
  return /\b(it|its|that|this|them|they|there|the camp|the programme|the program|the course|the clinic|second one|first one|third one|fourth one|tell me more|more details|what about|how about|and also)\b/i.test(
    message,
  ) || /इसके|उसके|उसका|यह|वह|এটা|এটি|ওটা|তার|এর/.test(message)
}

/**
 * Builds a conversation-aware retrieval query that preserves follow-up context
 * and resolves ordinal/anaphoric references before scoring chunks.
 */
export function buildRetrievalQuery(
  userMessage: string,
  history: ChatHistoryTurn[],
): { query: string; resolvedReference: string | null } {
  const resolvedRef = resolveOrdinalReference(userMessage, history)
  if (resolvedRef) {
    return {
      query: `${userMessage} ${resolvedRef} ${resolvedRef}`,
      resolvedReference: resolvedRef,
    }
  }

  if (history.length > 0 && isFollowUpMessage(userMessage)) {
    const recentContext = history
      .slice(-4)
      .map((turn) => turn.content.slice(0, 260))
      .join(' ')
    return {
      query: `${userMessage} ${userMessage} ${recentContext}`,
      resolvedReference: null,
    }
  }

  return { query: userMessage, resolvedReference: null }
}

/**
 * Breaks verified published knowledge entries and active community updates
 * into focused, retrievable semantic chunks.
 */
export function chunkKnowledgeSources(
  publishedEntries: KnowledgeEntry[],
  activeUpdates: PublishedCommunityUpdate[],
): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = []

  for (const entry of publishedEntries) {
    // 1. Programme Overview chunk
    const overviewLines = [
      `Programme: ${entry.title}`,
      `Category: ${entry.category}`,
      `Overview: ${entry.description}`,
    ]
    if (entry.importantDates) {
      overviewLines.push(`Important Dates: ${entry.importantDates}`)
    }
    chunks.push({
      chunkId: `${entry.id}::overview`,
      sourceId: entry.id,
      sourceType: 'knowledge',
      kind: 'overview',
      title: entry.title,
      category: entry.category,
      text: overviewLines.join('\n'),
      priorityBoost: 1.18,
    })

    // 2. Eligibility & Registration Procedures chunk
    if (entry.eligibility || entry.instructions) {
      const regLines = [
        `Programme: ${entry.title} (${entry.category})`,
      ]
      if (entry.eligibility) {
        regLines.push(`Eligibility: ${entry.eligibility}`)
      }
      if (entry.instructions) {
        regLines.push(`Registration, Documents & Procedures: ${entry.instructions}`)
      }
      chunks.push({
        chunkId: `${entry.id}::eligibility`,
        sourceId: entry.id,
        sourceType: 'knowledge',
        kind: 'eligibility_registration',
        title: entry.title,
        category: entry.category,
        text: regLines.join('\n'),
        priorityBoost: 1.14,
      })
    }

    // 3. Location, Operating Hours & Contacts chunk
    if (entry.locationAndHours || entry.contactDetails || entry.importantDates) {
      const locLines = [
        `Programme: ${entry.title} (${entry.category})`,
      ]
      if (entry.locationAndHours) {
        locLines.push(`Location & Operating Hours: ${entry.locationAndHours}`)
      }
      if (entry.importantDates) {
        locLines.push(`Important Dates: ${entry.importantDates}`)
      }
      if (entry.contactDetails) {
        locLines.push(`Contact Details: ${entry.contactDetails}`)
      }
      chunks.push({
        chunkId: `${entry.id}::schedule`,
        sourceId: entry.id,
        sourceType: 'knowledge',
        kind: 'schedule_contact',
        title: entry.title,
        category: entry.category,
        text: locLines.join('\n'),
        priorityBoost: 1.12,
      })
    }

    // 4. Individual FAQ fact chunks (keeps retrieval laser-focused instead of dumping 86 FAQs)
    for (let i = 0; i < entry.faqs.length; i++) {
      const faq = entry.faqs[i]
      chunks.push({
        chunkId: `${entry.id}::faq::${faq.id || i}`,
        sourceId: entry.id,
        sourceType: 'knowledge',
        kind: 'faq',
        title: entry.title,
        category: entry.category,
        text: [
          `Programme: ${entry.title} (${entry.category})`,
          `Topic: ${faq.question}`,
          `Verified Facts: ${faq.answer}`,
        ].join('\n'),
        priorityBoost: 1.0,
      })
    }
  }

  // 5. Active Published Community Updates (chronological; newest gets highest recency boost)
  const sortedUpdates = [...activeUpdates].sort((a, b) => {
    const aTime = Date.parse(a.publishedAt || a.updatedAt || '') || 0
    const bTime = Date.parse(b.publishedAt || b.updatedAt || '') || 0
    return aTime - bTime
  })

  sortedUpdates.forEach((update, idx) => {
    const isLatest = idx === sortedUpdates.length - 1
    const lines = [
      `Official Published Announcement: ${update.title}`,
      `Category: ${update.category}`,
      `Status: Active Published Broadcast${isLatest ? ' (LATEST)' : ''}`,
    ]
    if (update.publishedAt) lines.push(`Published At: ${update.publishedAt}`)
    if (update.effectiveDate) {
      lines.push(`Event / Effective Date: ${update.effectiveDate}`)
    }
    if (update.expiresAt) lines.push(`Valid Until: ${update.expiresAt}`)
    lines.push(`Message (${update.sourceLanguage}): ${update.message}`)

    for (const tr of update.translations) {
      if (tr.text.trim()) {
        lines.push(`Approved ${tr.language.toUpperCase()} Version:\n${tr.text}`)
      }
    }

    chunks.push({
      chunkId: `update::${update.id}`,
      sourceId: update.id,
      sourceType: 'announcement',
      kind: 'announcement',
      title: update.title,
      category: update.category,
      text: lines.join('\n'),
      priorityBoost: isLatest ? 1.35 : 1.22,
      publishedAt: update.publishedAt,
      effectiveDate: update.effectiveDate,
      expiresAt: update.expiresAt,
      isLatestAnnouncement: isLatest,
    })
  })

  return chunks
}

/**
 * Builds a compact directory of all published programmes and active announcements
 * so broad questions ("What programmes do you offer?") always have full coverage.
 */
export function buildDirectorySummary(
  publishedEntries: KnowledgeEntry[],
  activeUpdates: PublishedCommunityUpdate[],
): string {
  const lines: string[] = []

  if (publishedEntries.length > 0) {
    lines.push('Published Permanent Programmes & Information:')
    publishedEntries.forEach((entry, idx) => {
      lines.push(
        `  ${idx + 1}. [ENTRY_ID: ${entry.id}] ${entry.title} (${entry.category})`,
      )
    })
  } else {
    lines.push('Published Permanent Programmes & Information: (none)')
  }

  if (activeUpdates.length > 0) {
    lines.push('')
    lines.push('Active Published Community Announcements:')
    activeUpdates.forEach((update, idx) => {
      const dateNote = update.effectiveDate
        ? ` — Event/Effective: ${update.effectiveDate}`
        : ''
      lines.push(
        `  ${idx + 1}. [UPDATE_ID: ${update.id}] ${update.title} (${update.category}${dateNote})`,
      )
    })
  } else {
    lines.push('')
    lines.push('Active Published Community Announcements: (none)')
  }

  return lines.join('\n')
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length)
  if (len === 0) return 0
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

function isOverviewQuery(query: string): boolean {
  const lower = query.toLowerCase()
  return (
    /\b(what programmes|what programs|all programmes|all programs|what services|how can you help|what do you offer|list.*program|available program|overview|tell me about hope)\b/.test(
      lower,
    ) ||
    /कौन-कौन से कार्यक्रम|क्या सेवाएं|কী কী কর্মসূচি|কি কি কর্মসূচি|সব পরিষেবা/.test(
      query,
    )
  )
}

function isAnnouncementQuery(query: string): boolean {
  const lower = query.toLowerCase()
  return (
    /\b(announcement|update|upcoming|event|camp|latest|recent|news|notice|cancelled|canceled|reschedule|deadline|schedule change|extended hours)\b/.test(
      lower,
    ) ||
    /घोषणा|आगामी|शिविर|कैंप|ताजा|ঘোষণা|আসন্ন|ক্যাম্প|শিবির|সর্বশেষ|অনুষ্ঠান/.test(
      query,
    )
  )
}

/**
 * Multi-field BM25F + cross-lingual concept scoring over chunked knowledge.
 * Title & category terms carry higher field weight than body mentions so
 * programme-specific chunks reliably outrank tangential cross-references.
 */
function scoreChunksWithBm25(
  query: string,
  chunks: KnowledgeChunk[],
): RetrievedChunk[] {
  if (chunks.length === 0) return []

  const queryTokens = tokenizeWithConcepts(query)
  const queryTermWeights = new Map<string, number>()
  for (const t of queryTokens) {
    // Mild query-term emphasis when multiple words reinforce a concept
    queryTermWeights.set(t, Math.min(2.2, (queryTermWeights.get(t) ?? 0) + 0.6))
  }
  const uniqueQueryTerms = Array.from(queryTermWeights.keys())

  const docTokenLists = chunks.map((chunk) => {
    const headerTokens = tokenizeWithConcepts(`${chunk.title} ${chunk.category}`)
    const bodyTokens = tokenizeWithConcepts(chunk.text)
    return { headerTokens, bodyTokens }
  })

  const avgDocLen =
    docTokenLists.reduce(
      (sum, doc) => sum + doc.headerTokens.length * 2 + doc.bodyTokens.length,
      0,
    ) / Math.max(1, docTokenLists.length) || 1

  // Document frequency per term
  const df = new Map<string, number>()
  for (const doc of docTokenLists) {
    const seen = new Set([...doc.headerTokens, ...doc.bodyTokens])
    for (const t of seen) {
      df.set(t, (df.get(t) ?? 0) + 1)
    }
  }

  const N = chunks.length
  const k1 = 1.4
  const b = 0.6
  const boostOverview = isOverviewQuery(query)
  const boostAnnouncements = isAnnouncementQuery(query)

  return chunks.map((chunk, idx) => {
    const { headerTokens, bodyTokens } = docTokenLists[idx]
    const docLen = headerTokens.length * 2 + bodyTokens.length || 1
    const tfMap = new Map<string, number>()

    // Field-weighted term frequencies (Title & Category = 3.0x, Body = 1.0x)
    for (const t of headerTokens) {
      tfMap.set(t, (tfMap.get(t) ?? 0) + 3.0)
    }
    for (const t of bodyTokens) {
      tfMap.set(t, (tfMap.get(t) ?? 0) + 1.0)
    }

    let score = 0
    const matchedTerms: string[] = []

    for (const term of uniqueQueryTerms) {
      const tf = tfMap.get(term) ?? 0
      if (tf === 0) continue
      matchedTerms.push(term)
      const docFreq = df.get(term) ?? 1
      const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5))
      const tfWeight =
        (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (docLen / avgDocLen)))
      const qBoost = queryTermWeights.get(term) ?? 1.0
      const conceptBoost = term.startsWith('concept_') ? 1.4 : 1.0
      score += idf * tfWeight * qBoost * conceptBoost
    }

    // Apply structural and recency boosts
    score *= chunk.priorityBoost

    if (boostOverview && chunk.kind === 'overview') {
      score += 4.5
    }
    if (boostAnnouncements && chunk.sourceType === 'announcement') {
      score += chunk.isLatestAnnouncement ? 6.0 : 4.5
    }

    return {
      ...chunk,
      score,
      matchedTerms,
    }
  })
}

/**
 * Optional Gemini embedding provider with in-memory content-hash caching.
 * Reuses the existing `@google/genai` SDK with zero external vector DB infrastructure.
 */
export class GeminiEmbeddingProvider implements EmbeddingProvider {
  private readonly apiKey: string
  private readonly model: string
  private readonly cache = new Map<string, number[]>()

  constructor(apiKey: string, model = 'gemini-embedding-001') {
    this.apiKey = apiKey
    this.model = model
  }

  async embedTexts(texts: string[]): Promise<number[][]> {
    const missingTexts: string[] = []
    const missingIndices: number[] = []
    const results: Array<number[] | undefined> = new Array(texts.length)

    for (let i = 0; i < texts.length; i++) {
      const cached = this.cache.get(texts[i])
      if (cached) {
        results[i] = cached
      } else {
        missingIndices.push(i)
        missingTexts.push(texts[i])
      }
    }

    if (missingTexts.length > 0) {
      const ai = new GoogleGenAI({ apiKey: this.apiKey })
      const response = await ai.models.embedContent({
        model: this.model,
        contents: missingTexts,
      })

      const vectors = response.embeddings ?? []
      for (let j = 0; j < missingIndices.length; j++) {
        const vec = vectors[j]?.values ?? []
        const targetIdx = missingIndices[j]
        results[targetIdx] = vec
        if (vec.length > 0 && this.cache.size < 500) {
          this.cache.set(missingTexts[j], vec)
        }
      }
    }

    return results.map((v) => v ?? [])
  }
}

/**
 * Core Retrieval Entrypoint — strictly separated from answer generation.
 *
 * Retrieves top-K relevant knowledge chunks + active published announcements
 * using conversation-aware query resolution, multilingual concept expansion,
 * BM25 scoring, multi-source diversity guarantees, and optional dense-embedding
 * reranking via Reciprocal Rank Fusion (RRF).
 */
export async function retrieveRelevantContext(
  options: RetrieveOptions,
): Promise<RagRetrievalResult> {
  const maxKnowledgeChunks = options.maxKnowledgeChunks ?? 12
  const maxAnnouncementChunks = options.maxAnnouncementChunks ?? 6

  const allChunks = chunkKnowledgeSources(
    options.publishedEntries,
    options.activeUpdates,
  )

  const directorySummary = buildDirectorySummary(
    options.publishedEntries,
    options.activeUpdates,
  )

  const detectedUserLanguage = detectMessageLanguage(options.userMessage)
  const { query, resolvedReference } = buildRetrievalQuery(
    options.userMessage,
    options.history,
  )

  const bm25Scored = scoreChunksWithBm25(query, allChunks)
  let finalScored = bm25Scored
  let retrievalStrategy: RagRetrievalResult['retrievalStrategy'] =
    'hybrid-multilingual-bm25'

  // Optional semantic embedding reranker (gracefully falls back to BM25 if unavailable)
  if (options.embeddingProvider && allChunks.length > 0) {
    try {
      const vectors = await options.embeddingProvider.embedTexts([
        query,
        ...allChunks.map((c) => c.text.slice(0, 1200)),
      ])
      const queryVec = vectors[0] ?? []
      if (queryVec.length > 0) {
        const bm25Ranked = [...bm25Scored].sort((a, b) => b.score - a.score)
        const bm25RankMap = new Map(
          bm25Ranked.map((c, idx) => [c.chunkId, idx + 1]),
        )

        const semanticScored = bm25Scored.map((chunk, idx) => ({
          chunk,
          sim: cosineSimilarity(queryVec, vectors[idx + 1] ?? []),
        }))
        const semanticRanked = [...semanticScored].sort((a, b) => b.sim - a.sim)
        const semRankMap = new Map(
          semanticRanked.map((item, idx) => [item.chunk.chunkId, idx + 1]),
        )

        // Reciprocal Rank Fusion (RRF) combines lexical precision + dense semantics
        const k = 40
        finalScored = bm25Scored.map((chunk) => {
          const rBm25 = bm25RankMap.get(chunk.chunkId) ?? allChunks.length
          const rSem = semRankMap.get(chunk.chunkId) ?? allChunks.length
          const rrf = (1 / (k + rBm25) + 1 / (k + rSem)) * 100
          return {
            ...chunk,
            score: chunk.score + rrf * chunk.priorityBoost,
          }
        })
        retrievalStrategy = 'hybrid-embeddings-bm25'
      }
    } catch {
      // Gracefully keep BM25 + multilingual concept scores if embeddings fail
    }
  }

  // Separate permanent knowledge chunks vs active published announcements
  const kbScored = finalScored
    .filter((c) => c.sourceType === 'knowledge')
    .sort((a, b) => b.score - a.score)

  const annScored = finalScored
    .filter((c) => c.sourceType === 'announcement')
    .sort((a, b) => b.score - a.score)

  // Multi-source diversity selection for permanent knowledge:
  // 1. Always include the overview chunk of top-matching programmes so Gemini has full context
  //    rather than isolated FAQ snippets without programme boundaries.
  // 2. Prevent any single programme's FAQs from crowding out a second relevant programme.
  const selectedKb: RetrievedChunk[] = []
  const selectedChunkIds = new Set<string>()
  const perSourceCounts = new Map<string, number>()

  const addChunk = (chunk: RetrievedChunk) => {
    if (selectedChunkIds.has(chunk.chunkId)) return false
    if (selectedKb.length >= maxKnowledgeChunks) return false
    selectedChunkIds.add(chunk.chunkId)
    selectedKb.push(chunk)
    perSourceCounts.set(
      chunk.sourceId,
      (perSourceCounts.get(chunk.sourceId) ?? 0) + 1,
    )
    return true
  }

  // First pass: for overview queries, ensure every published programme's overview is included
  if (isOverviewQuery(query)) {
    for (const chunk of kbScored) {
      if (chunk.kind === 'overview') {
        addChunk(chunk)
      }
    }
  }

  // Second pass: add highest-scoring chunks with per-source diversity cap (max 6 per programme)
  // and pull parent overview chunk for each top matched programme
  const overviewBySource = new Map(
    kbScored
      .filter((c) => c.kind === 'overview')
      .map((c) => [c.sourceId, c]),
  )

  for (const chunk of kbScored) {
    if (selectedKb.length >= maxKnowledgeChunks) break
    if (chunk.score <= 0 && selectedKb.length >= 4) break

    const currentForSource = perSourceCounts.get(chunk.sourceId) ?? 0
    if (currentForSource >= 6) continue

    const parentOverview = overviewBySource.get(chunk.sourceId)
    if (
      parentOverview &&
      !selectedChunkIds.has(parentOverview.chunkId) &&
      selectedKb.length < maxKnowledgeChunks - 1
    ) {
      addChunk(parentOverview)
    }

    addChunk(chunk)
  }

  // Fallback: if nothing matched with score > 0 (e.g., an out-of-scope or greeting message),
  // include compact overview chunks so Gemini can still reference available programmes accurately.
  if (selectedKb.length === 0) {
    for (const chunk of kbScored) {
      if (chunk.kind === 'overview') {
        addChunk(chunk)
      }
      if (selectedKb.length >= Math.min(5, maxKnowledgeChunks)) break
    }
  }

  // Active announcements: include all active published announcements up to maxAnnouncementChunks
  // (prioritized by relevance + recency) so published updates can override default schedules cleanly.
  const selectedAnnouncements = annScored.slice(0, maxAnnouncementChunks)

  return {
    queryUsed: query,
    resolvedReference,
    detectedUserLanguage,
    directorySummary,
    retrievedKnowledgeChunks: selectedKb,
    retrievedAnnouncementChunks: selectedAnnouncements,
    totalIndexedChunks: allChunks.length,
    retrievalStrategy,
  }
}
