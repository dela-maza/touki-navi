import {describe, expect, it} from 'vitest'
import {FixFrame} from './FixFrame'

const rawSectionText = `┃ 表 題 部 （土地の表示） │調 製│平成１８年１２月１１日│不動産番号│０１３１００００９６２３０┃
┃地 図 番 号│Ｌ２３－２ │筆 界 特 定│ ┃`

describe('FixFrame', () => {
    it.each([
        ['調製', '平成１８年１２月１１日'],
        ['地図番号', 'Ｌ２３－２'],
        ['筆界特定', ''],
    ])('%sを取得する', (label, value) => {
        expect(FixFrame.fromRawSectionText(rawSectionText, label))
            .toEqual(new FixFrame(label, value))
    })
})
