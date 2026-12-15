import {describe, expect, it} from 'vitest'
import {FixFrame} from '../../physical/frame/FixFrame'
import {RowFrame} from '../../physical/frame/RowFrame'
import {TableFrame} from '../../physical/frame/TableFrame'
import {ExclusivePartTitleSection} from '../../physical/section/title/exclusivePart/ExclusivePartTitleSection'
import {SiteRightTitleSection} from '../../physical/section/title/siteRight/SiteRightTitleSection'
import {SiteRightLandTitleSection} from '../../physical/section/title/siteRightLand/SiteRightLandTitleSection'
import {WholeBuildingTitleSection} from '../../physical/section/title/wholeBuilding/WholeBuildingTitleSection'
import {descriptionCondominiumTitleSections} from './descriptionCondominiumTitleSections'

describe('descriptionCondominiumTitleSections', () => {
    it('専有部分に建物の名称がなければ表示文に含めない', () => {
        const part = createExclusivePart()
        const description = descriptionCondominiumTitleSections(
            createWholeBuilding(),
            new ExclusivePartTitleSection(
                part.rawSectionText,
                part.houseNumber,
                null,
                part.tableFrame,
            ),
            null,
            null,
        )

        expect(description.split('専有部分の建物の表示')[1])
            .not.toContain('建物の名称')
        expect(description).toContain('家屋番号')
    })

    it('一棟の建物に名称がなければ、その行を表示文に含めない', () => {
        const wholeBuilding = createWholeBuilding()
        const description = descriptionCondominiumTitleSections(
            new WholeBuildingTitleSection(
                wholeBuilding.rawSectionText,
                wholeBuilding.exclusivePartHouseNumber,
                wholeBuilding.adjustment,
                wholeBuilding.locationMapNumber,
                wholeBuilding.location,
                null,
                new TableFrame([{
                    structure: '鉄筋コンクリート造４階建',
                    floorArea: '１階 １４５：１９\n２階 １３０：５４',
                    causeAndDate: '平成１０年６月１５日移記',
                }]),
            ),
            createExclusivePart(),
            null,
            null,
        )

        const wholeBuildingDescription = description.split('専有部分の建物の表示')[0]
        expect(wholeBuildingDescription).not.toContain('建物の名称')
        expect(wholeBuildingDescription).toContain('構　　　造　　　鉄筋コンクリート造４階建')
        expect(wholeBuildingDescription).toContain('床　面　積　　　１階１４５．１９㎡')
        expect(wholeBuildingDescription).toContain('２階１３０．５４㎡')
        expect(description).toContain('建物の名称　　　４０６号')
    })

    it('敷地権付区分建物の現在値を表示用文字列へ変換する', () => {
        const description = descriptionCondominiumTitleSections(
            createWholeBuilding(),
            createExclusivePart(),
            createSiteRight(),
            createSiteRightLand(),
        )

        expect(description).toBe([
            '一棟の建物の表示',
            '　所　　　在　　　福岡市博多区冷泉町　３００番地',
            '　建物の名称　　　エステート・モア・祇園',
            '専有部分の建物の表示',
            '　家屋番号　　　　冷泉町　３００番の４０６',
            '　建物の名称　　　４０６号',
            '　種　　　類　　　居宅',
            '　構　　　造　　　鉄骨鉄筋コンクリート造１階建',
            '　床　面　積　　　４階部分１９．００㎡',
            '敷地権の表示',
            '　土地の符号　　　１',
            '　敷地権の種類　　所有権',
            '　敷地権の割合　　１０００００分の１１７９',
            '敷地権の目的である土地の表示',
            '　土地の符号　　　１',
            '　所在及び地番　　福岡市博多区冷泉町　３００番',
            '　地　　　目　　　宅地',
            '　地　　　積　　　５２７．７７㎡',
        ].join('\n'))
    })

    it('敷地権に関する二つのSectionはnullを許容する', () => {
        const description = descriptionCondominiumTitleSections(
            createWholeBuilding(),
            createExclusivePart(),
            null,
            null,
        )

        expect(description).not.toContain('敷地権の表示')
        expect(description).not.toContain(
            '敷地権の目的である土地の表示',
        )
    })
})

function createRowFrame(label: string, value: string): RowFrame {
    return new RowFrame(label, [{
        registrationMatter: value,
        causeAndDate: '',
    }])
}

function createWholeBuilding(): WholeBuildingTitleSection {
    return new WholeBuildingTitleSection(
        '',
        new FixFrame('専有部分の家屋番号', ''),
        new FixFrame('調製', ''),
        new FixFrame('所在図番号', ''),
        createRowFrame('所在', '福岡市博多区冷泉町　３００番地'),
        createRowFrame('建物の名称', 'エステート・モア・祇園'),
        new TableFrame([]),
    )
}

function createExclusivePart(): ExclusivePartTitleSection {
    return new ExclusivePartTitleSection(
        '',
        createRowFrame('家屋番号', '冷泉町　３００番の４０６'),
        createRowFrame('建物の名称', '４０６号'),
        new TableFrame([{
            buildingType: '居宅',
            structure: '鉄骨鉄筋コンクリート造１階建',
            floorArea: '４階部分 １９：００',
            causeAndDate: '平成元年新築',
        }]),
    )
}

function createSiteRight(): SiteRightTitleSection {
    return new SiteRightTitleSection('', new TableFrame([{
        landSymbol: '１',
        siteRightType: '所有権',
        siteRightRatio: '１０００００分の１１７９',
        causeAndDate: '',
    }]))
}

function createSiteRightLand(): SiteRightLandTitleSection {
    return new SiteRightLandTitleSection('', new TableFrame([{
        landSymbol: '１',
        locationAndParcelNumber: '福岡市博多区冷泉町　３００番',
        landCategory: '宅地',
        area: '５２７．７７',
        registrationDate: '',
    }]))
}
