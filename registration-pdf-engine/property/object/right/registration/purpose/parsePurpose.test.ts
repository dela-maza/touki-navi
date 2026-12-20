import { describe, expect, it } from 'vitest'
import { SectionType } from '../../../../physical/section/SectionType'
import { Rank } from '../rank/Rank'
import { Action } from './Action'
import { Purpose } from './Purpose'

describe('Purpose.fromText', () => {
  const mainRank = Rank.fromText('１')!
  const appendixRank = Rank.fromText('付記１号')!

  it('登記の目的欄の原文を保持する', () => {
    expect(Purpose.fromText('奥秀史持分全部移転', SectionType.KOU_RIGHT, mainRank)).toEqual({
      originalText: '奥秀史持分全部移転',
      targetRightType: null,
      targetRankText: null,
      rightType: '所有権',
      action: new Action('移転'),
      scope: { target: null, actionScope: '全部' },
    })
  })

  it.each([
    ['甲某持分差押', SectionType.KOU_RIGHT, mainRank],
    ['甲某持分全部移転', SectionType.OTSU_RIGHT, mainRank],
    ['甲某持分全部移転', SectionType.KOU_RIGHT, appendixRank],
  ])('「%s」を %s で所有権と判定しない', (text, sectionType, rank) => {
    expect(Purpose.fromText(text, sectionType, rank).rightType).toBeNull()
  })

  it('甲区の主登記の「所有権一部移転」から権利と移転範囲を読み取る', () => {
    const purpose = Purpose.fromText('所有権一部移転', SectionType.KOU_RIGHT, mainRank)

    expect(purpose.rightType).toBe('所有権')
    expect(purpose.scope).toEqual({ target: null, actionScope: '一部' })
  })

  it.each([
    ['梅本千代子持分一部（順位１８番で\n登記した持分）移転', '１８', '全部'],
    ['安藤キヌコ持分一部（順位１１番で\n登記した持分一部）移転', '１１', '一部'],
  ])('「%s」から取得順位と括弧内の移転範囲を読み取る', (text, targetRank, actionScope) => {
    const purpose = Purpose.fromText(text, SectionType.KOU_RIGHT, mainRank)

    expect(purpose.scope).toMatchObject({
      target: { section: '甲区', rankNumbers: [targetRank] },
      actionScope,
    })
  })

  it('甲区の付記登記でも明示された買戻権を読み取る', () => {
    const purpose = Purpose.fromText('何番付記１号買戻権移転', SectionType.KOU_RIGHT, appendixRank)
    expect(purpose.rightType).toBe('買戻権')
    expect(purpose.scope).toBeNull()
  })

  it.each([
    ['仮差押', '仮差押'],
    ['甲某持分差押', '差押'],
    ['抵当権設定', '設定'],
    ['２９番登記名義人住所変更', '登記名義人変更'],
    ['３番登記名義人氏名更正', '登記名義人更正'],
    ['３番登記名義人住所変更抹消', '抹消'],
    ['登記名義人住所変更、氏名更正', null],
    ['登記名義人住所変更、氏名変更', null],
  ])('「%s」の動作を判定する', (text, action) => {
    const purpose = Purpose.fromText(text, SectionType.KOU_RIGHT, mainRank)
    expect(purpose.action?.type ?? null).toBe(action)
  })
})
