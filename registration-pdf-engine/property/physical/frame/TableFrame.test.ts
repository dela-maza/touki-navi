import {describe, expect, it} from 'vitest'
import type {LandTableRow} from '../section/title/land/LandTableRow'
import {TableFrame} from './TableFrame'

const rawSectionText = `┏┓
┃ 表 題 部 （土地の表示） │調製│平成１８年１２月１１日│不動産番号│０１３１００００９６２３０┃
┠
┃① 地 番 │ ②地 目 │ ③ 地 積 ㎡ │ 原因及びその日付〔登記の日付〕 ┃
┠
┃３５５番２２ │宅地 │ １４：８５│３５５番６から分筆 ┃
┃ │ │ ： │〔昭和４７年６月１６日〕 ┃
┠
┃ │ │ ： │平成１７年法務省令第１８号附則第３条第２項┃
┃ │ │ ： │の規定により移記 ┃
┃ │ │ ： │平成１８年１２月１１日 ┃
┗┛`

function createLandTableRow(
    cells: readonly string[],
): LandTableRow {
    return {
        parcelNumber: cells[0],
        landCategory: cells[1],
        area: cells[2],
        causeAndDate: cells[3],
    }
}

describe('TableFrame', () => {
    it('土地表題部を4列の論理行へ変換する', () => {
        const tableFrame = TableFrame.fromRawSectionText(
            rawSectionText,
            createLandTableRow,
        )

        expect(tableFrame.rows).toEqual([
            {
                parcelNumber: '３５５番２２',
                landCategory: '宅地',
                area: '１４：８５',
                causeAndDate:
                    '３５５番６から分筆↩〔昭和４７年６月１６日〕',
            },
            {
                parcelNumber: '',
                landCategory: '',
                area: ' ：',
                causeAndDate:
                    '平成１７年法務省令第１８号附則第３条第２項↩' +
                    'の規定により移記↩' +
                    '平成１８年１２月１１日',
            },
        ])
    })

    it('Table部分を取得できなければエラーにする', () => {
        expect(() => TableFrame.fromRawSectionText(
            '表題部（土地の表示）',
            createLandTableRow,
        )).toThrow('TableFrameの文字列を取得できません。')
    })

    it('物理行から5列のTableを認識する', () => {
        const fiveColumnSectionText = `┃① A│B│C│D│E┃
┠
┃1│2│3│4│5┃
┗`

        const tableFrame = TableFrame.fromRawSectionText(
            fiveColumnSectionText,
            cells => cells,
        )

        expect(tableFrame.rows).toEqual([
            ['1', '2', '3', '4', '5'],
        ])
    })

    it('字下げされた罫線でTableの論理行を分割する', () => {
        /* eslint-disable no-irregular-whitespace */
        const indentedSectionText = `┃①地番│地目│地積│原因┃
　　　┠
　　　┃１│宅地│１０：００│新築┃
　　　┠
　　　┃２│宅地│２０：００│増築┃
　　　┗`
        /* eslint-enable no-irregular-whitespace */

        const tableFrame = TableFrame.fromRawSectionText(
            indentedSectionText,
            cells => cells,
        )

        expect(tableFrame.rows).toEqual([
            ['１', '宅地', '１０：００', '新築'],
            ['２', '宅地', '２０：００', '増築'],
        ])
    })

    it('Table内の論理行で列数が違えばエラーにする', () => {
        const inconsistentSectionText = `┃① A│B│C│D┃
┠
┃1│2│3│4┃
┠
┃1│2│3│4│5┃
┗`

        expect(() => TableFrame.fromRawSectionText(
            inconsistentSectionText,
            cells => cells,
        )).toThrow('期待値: 4, 実際値: 5')
    })

    it('指定した列を後ろから調べて最新の有効値を返す', () => {
        const tableFrame = new TableFrame([
            {value: '  宅地  '},
            {value: '[margin]'},
            {value: '[deletedMargin]'},
            {value: '：'},
            {value: '   '},
        ])

        expect(tableFrame.pickCurrentValue(row => row.value))
            .toBe('宅地')
    })

    it('小数点を含む面積は有効値として返す', () => {
        const tableFrame = new TableFrame([
            {area: '[margin]'},
            {area: '１４．８５'},
        ])

        expect(tableFrame.pickCurrentValue(row => row.area))
            .toBe('１４．８５')
    })

    it('指定した列に有効値がなければエラーにする', () => {
        const tableFrame = new TableFrame([
            {value: '[margin]'},
            {value: '[deletedMargin]'},
        ])

        expect(() => tableFrame.pickCurrentValue(row => row.value))
            .toThrow('TableFrameの現在値を取得できません。')
    })

    it('下線がない行だけを現在有効な行として返す', () => {
        const tableFrame = new TableFrame([
            {
                landSymbol: '_１_',
                location: '_福岡市博多区千代四丁目１３９番_',
                area: '_９９１．０５_',
            },
            {
                landSymbol: '１',
                location: '福岡市博多区千代四丁目１３９番',
                area: '６２２．４４',
            },
            {
                landSymbol: '_２_',
                location: '_福岡市博多区千代四丁目１３９番２_',
                area: '_２７３．６９_',
            },
        ])

        const currentRows = tableFrame.pickCurrentRows(row => [
            row.landSymbol,
            row.location,
            row.area,
        ])

        expect(currentRows).toEqual([
            {
                landSymbol: '１',
                location: '福岡市博多区千代四丁目１３９番',
                area: '６２２．４４',
            },
        ])
    })

    it('1セルでも下線がある行は除外する', () => {
        const tableFrame = new TableFrame([
            {
                landSymbol: '１',
                location: '福岡市博多区千代四丁目１３９番',
                area: '_９９１．０５_',
            },
        ])

        expect(tableFrame.pickCurrentRows(row => [
            row.landSymbol,
            row.location,
            row.area,
        ])).toEqual([])
    })
})
