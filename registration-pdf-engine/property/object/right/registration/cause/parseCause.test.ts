import { describe, expect, it } from 'vitest'
import { parseCause } from './parseCause'

describe('parseCause', () => {
  it('既知の原因と和暦日付を読み取る', () => {
    expect(parseCause('平成２６年８月２７日住所移転')).toMatchObject({
      originalText: '平成２６年８月２７日住所移転',
      originalDate: '平成２６年８月２７日',
      date: { dateKey: 20140827 },
      originalCause: '住所移転',
      type: '住所移転',
    })
  })

  it('未対応の原因は原文を残して未実装とする', () => {
    expect(parseCause('令和４年９月２９日遺贈')).toMatchObject({
      originalCause: '遺贈',
      type: '未実装',
    })
  })

  it('日付が読めない場合は採用しない', () => {
    expect(parseCause('平成２６年２月３０日売買')).toBeNull()
  })
})
