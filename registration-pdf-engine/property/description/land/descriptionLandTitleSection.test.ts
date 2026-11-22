import {describe, expect, test} from 'vitest'
import {descriptionLandTitleSection} from './descriptionLandTitleSection'

describe('descriptionLandTitleSection', () => {
    test('土地表題部の現在値を表示用文字列へ変換する', () => {
        expect(descriptionLandTitleSection(
            'あきる野市雨間字長者久保',
            {
                parcelNumber: '３５５番４',
                landCategory: '公衆用道路',
                area: '１２２',
                causeAndDate: '地目変更',
            },
        )).toBe(
            '所在　　　あきる野市雨間字長者久保\n' +
            '地番　　　３５５番４\n' +
            '地目　　　公衆用道路\n' +
            '地積　　　１２２㎡',
        )
    })
})
