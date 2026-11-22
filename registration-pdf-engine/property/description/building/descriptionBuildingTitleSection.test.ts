import {describe, expect, it} from 'vitest'
import {descriptionBuildingTitleSection} from './descriptionBuildingTitleSection'

describe('descriptionBuildingTitleSection', () => {
    it('建物の現在値をラベル欄の幅を揃えて表示する', () => {
        expect(descriptionBuildingTitleSection(
            'あきる野市雨間字長者久保３５５番地１６',
            '３５５番１６',
            {
                buildingType: '居宅',
                structure: '木造瓦・亜鉛メッキ鋼板葺２階建',
                floorArea: '１階 ３４：９６\n２階 ２４：８４',
                causeAndDate: '',
            },
        )).toBe([
            '所　　在　　あきる野市雨間字長者久保３５５番地１６',
            '家屋番号　　３５５番１６',
            '種　　類　　居宅',
            '構　　造　　木造瓦・亜鉛メッキ鋼板葺２階建',
            '床面積　　　１階　３４．９６㎡',
            '　　　　　　２階　２４．８４㎡',
        ].join('\n'))
    })
})
