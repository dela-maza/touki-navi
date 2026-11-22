import {describe, expect, it} from 'vitest'
import {createBuildingTableRow} from './BuildingTableRow'

describe('createBuildingTableRow', () => {
    it('種類と構造だけ物理改行を削除する', () => {
        expect(createBuildingTableRow([
            '居↩宅',
            '木造スレート葺↩２階建',
            '１階９６：８８↩２階９２：３３',
            '新築↩増築',
        ])).toEqual({
            buildingType: '居宅',
            structure: '木造スレート葺２階建',
            floorArea: '１階９６：８８\n２階９２：３３',
            causeAndDate: '新築↩増築',
        })
    })
})
