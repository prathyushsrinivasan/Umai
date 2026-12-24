import { describe, expect, it } from 'vitest'

import { formatOpeningHours } from './openingHours'

describe('formatOpeningHours', () => {
  it('spells out days and puts each rule on its own line', () => {
    const raw = 'Mo-Sa 07:00-22:00; Su,PH 07:30-21:30'
    expect(formatOpeningHours(raw, 'ja')).toBe('月〜土  07:00–22:00\n日・祝  07:30–21:30')
    expect(formatOpeningHours(raw, 'en')).toBe('Mon–Sat  07:00–22:00\nSun, Holidays  07:30–21:30')
  })

  it('handles split hours, closed days and 24/7', () => {
    expect(formatOpeningHours('Tu-Su 11:30-14:30,17:00-22:00; Mo off', 'en')).toBe(
      'Tue–Sun  11:30–14:30, 17:00–22:00\nMon  Closed',
    )
    expect(formatOpeningHours('24/7', 'ja')).toBe('24時間営業・年中無休')
  })

  it('leaves plain hours as they are', () => {
    expect(formatOpeningHours('11:00-21:00', 'ja')).toBeNull()
  })

  it('refuses anything it does not fully understand', () => {
    expect(formatOpeningHours('11:00-21:00（水曜定休）', 'ja')).toBeNull()
    expect(formatOpeningHours('Mo-Fr 09:00-17:00; Jan 01 off', 'en')).toBeNull()
    expect(formatOpeningHours('Mo[1] 09:00-17:00', 'en')).toBeNull()
    expect(formatOpeningHours('', 'ja')).toBeNull()
  })
})
