import type { Language } from '../i18n/translations'

const DAYS: Record<Language, Record<string, string>> = {
  ja: { Mo: '月', Tu: '火', We: '水', Th: '木', Fr: '金', Sa: '土', Su: '日', PH: '祝' },
  en: { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun', PH: 'Holidays' },
}

const DAY = '(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)'
const DAY_LIST = `${DAY}(?:-${DAY})?(?:,\\s?${DAY}(?:-${DAY})?)*`
const TIME = '\\d{1,2}:\\d{2}-\\d{1,2}:\\d{2}\\+?'
const RULE = new RegExp(`^(${DAY_LIST})?\\s*(${TIME}(?:,\\s?${TIME})*|off|closed)$`)

/**
 * Makes OpenStreetMap's machine syntax ("Mo-Sa 07:00-22:00; Su,PH 07:30-21:30") readable,
 * one rule per line.
 *
 * Only a small, unambiguous subset is understood. For anything else this returns null and
 * the caller shows the original text: raw hours are better than wrongly translated ones.
 */
export function formatOpeningHours(raw: string, lang: Language): string | null {
  const text = raw.trim()
  if (text === '24/7') return lang === 'ja' ? '24時間営業・年中無休' : 'Open 24 hours, every day'

  const lines: string[] = []
  for (const part of text.split(';').map((rule) => rule.trim()).filter(Boolean)) {
    const match = RULE.exec(part)
    if (!match) return null

    const [, days, hours = ''] = match
    // Hours alone ("11:00-21:00") are already readable, and "closed" with no day attached
    // would be a claim about the whole business.
    if (!days) return null

    const closed = hours === 'off' || hours === 'closed'
    const dayText = days
      .replace(/\s/g, '')
      .replace(new RegExp(DAY, 'g'), (day) => DAYS[lang][day] ?? day)
      .replace(/-/g, lang === 'ja' ? '〜' : '–')
      .replace(/,/g, lang === 'ja' ? '・' : ', ')
    const hourText = closed
      ? lang === 'ja' ? '休み' : 'Closed'
      : hours.replace(/,\s?/g, ', ').replace(/-/g, '–')
    lines.push(`${dayText}  ${hourText}`)
  }
  return lines.length > 0 ? lines.join('\n') : null
}
