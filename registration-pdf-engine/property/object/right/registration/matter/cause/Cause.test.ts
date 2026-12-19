import { describe, expect, it } from 'vitest'
import { Cause } from './Cause'

describe('Cause.fromText', () => {
  it('既知の原因と和暦日付を読み取る', () => {
    expect(Cause.fromText('平成２６年８月２７日住所移転')).toMatchObject({
      originalText: '平成２６年８月２７日住所移転',
      originalDate: '平成２６年８月２７日',
      date: { dateKey: 20140827 },
      originalCause: '住所移転',
      type: '住所移転',
    })
  })

  it('未対応の原因は原文を残して未実装とする', () => {
    expect(Cause.fromText('令和４年９月２９日遺贈')).toMatchObject({
      originalCause: '遺贈',
      type: '未実装',
    })
  })

  it('原因欄が未記載または空欄なら null を返す', () => {
    expect(Cause.fromText(undefined)).toBeNull()
    expect(Cause.fromText(null)).toBeNull()
    expect(Cause.fromText('　↩')).toBeNull()
  })

  it('日付の記載がなくても原因を保持する', () => {
    expect(Cause.fromText('錯誤')).toMatchObject({
      originalDate: null,
      date: null,
      originalCause: '錯誤',
    })
  })

  it('不正な日付でも日付の表記と原因を保持する', () => {
    expect(Cause.fromText('平成２６年２月３０日売買')).toMatchObject({
      originalDate: '平成２６年２月３０日',
      date: null,
      originalCause: '売買',
      type: '売買',
    })
  })

  it('先頭の日付を読み取り、後続の日付は原因の文字列に残す', () => {
    const text = '令和６年４月１日金銭消費貸借↩　令和６年４月２日設定'

    expect(Cause.fromText(text)).toMatchObject({
      originalText: text,
      originalDate: '令和６年４月１日',
      date: { dateKey: 20240401 },
      originalCause: '金銭消費貸借令和６年４月２日設定',
    })
  })
})
