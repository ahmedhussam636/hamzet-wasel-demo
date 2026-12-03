import { pick } from '@/lib/api/normalize'

// Built-in phrases shipped with the app (UI copy); saved phrases come from GET /tools/phrases
export const BUILT_IN_PHRASES = [
  'مرحباً، أتواصل معك عبر بطاقات همزة وصل',
  'من فضلك تحدث بوضوح وببطء قليلاً',
  'هل يمكنك كتابة المطلوب هنا؟',
  'شكراً لك على المساعدة',
  'أحتاج التوجه إلى المدخل المهيأ أو المصعد',
]

// The backend accepts up to 300 characters and 50 phrases per user
export const PHRASE_MAX = 300
export const PHRASES_LIMIT = 50

export const toPhrase = (p, i) => ({
  id: String(pick(p, 'phraseId', 'phrase_id', 'id') ?? `p${i}`),
  text: String(pick(p, 'text', 'body', 'phrase') ?? '').trim(),
})

export const phraseButtonClass = active => [
  'flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-start text-[15px] leading-[1.6] transition-colors focus-visible:ring-3 focus-visible:ring-[#174B4E]/25',
  active
    ? 'border-[#174B4E] bg-[#F4F9F9] text-[#172B2C] ring-1 ring-[#174B4E]'
    : 'border-[#172B2C]/14 bg-white text-[#172B2C] hover:border-[#174B4E]/50',
].join(' ')
