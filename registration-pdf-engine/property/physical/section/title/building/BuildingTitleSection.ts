import {FixFrame} from '../../../frame/FixFrame'
import {RowFrame} from '../../../frame/RowFrame'
import {TableFrame} from '../../../frame/TableFrame'
import {SectionType} from '../../SectionType'
import type {TitleSection} from '../TitleSection'
import {TitleSectionType} from '../TitleSectionType'
import {stringifyRegistrationJson} from '../../../../../registration/stringifyRegistrationJson'
import {
    createBuildingTableRow,
    type BuildingTableRow,
} from './BuildingTableRow'
import {
    descriptionBuildingTitleSection,
} from '../../../../description/building/descriptionBuildingTitleSection'

/*------------------------------------------------------------------------------------
 * 表題部（建物の表示）
 *------------------------------------------------------------------------------------*/
export class BuildingTitleSection
    implements TitleSection {

    // Section文字列
    readonly rawSectionText: string

    // 表題部
    readonly sectionType = SectionType.TITLE

    // 建物の表示
    readonly titleSectionType = TitleSectionType.BUILDING

    // 調製
    readonly adjustment: FixFrame

    // 所在図番号
    readonly locationMapNumber: FixFrame

    // 所在
    readonly location: RowFrame

    // 家屋番号
    readonly houseNumber: RowFrame

    // 建物Table
    readonly tableFrame: TableFrame<BuildingTableRow>

    /*-----------------------------------------------------------------------------------
     *  コンストラクター
     *----------------------------------------------------------------------------------*/
    constructor(
        // Section文字列
        rawSectionText: string,
        adjustment: FixFrame,
        locationMapNumber: FixFrame,
        location: RowFrame,
        houseNumber: RowFrame,
        tableFrame: TableFrame<BuildingTableRow>,
    ) {
        this.rawSectionText = rawSectionText
        this.adjustment = adjustment
        this.locationMapNumber = locationMapNumber
        this.location = location
        this.houseNumber = houseNumber
        this.tableFrame = tableFrame
    }

    /*-----------------------------------------------------------------------------------
     *  建物Tableの各列から現在値を取得する。
     *----------------------------------------------------------------------------------*/
    get current(): BuildingTableRow {
        return {
            buildingType: this.tableFrame.pickCurrentValue(
                row => row.buildingType,
            ),
            structure: this.tableFrame.pickCurrentValue(
                row => row.structure,
            ),
            floorArea: this.tableFrame.pickCurrentValue(
                row => row.floorArea,
            ),
            causeAndDate: this.tableFrame.pickCurrentValue(
                row => row.causeAndDate,
            ),
        }
    }

    /*-----------------------------------------------------------------------------------
     *  建物表題部の現在値を表示用文字列にする。
     *----------------------------------------------------------------------------------*/
    get description(): string {
        return descriptionBuildingTitleSection(
            this.location.current,
            this.houseNumber.current,
            this.current,
        )
    }

    /*-----------------------------------------------------------------------------------
     *  建物表題部の各Frameを生成する。
     *----------------------------------------------------------------------------------*/
    static fromRawSectionText(rawSectionText: string): BuildingTitleSection {
        return new BuildingTitleSection(
            rawSectionText,
            FixFrame.fromRawSectionText(rawSectionText, '調製'),
            FixFrame.fromRawSectionText(rawSectionText, '所在図番号'),
            RowFrame.fromRawSectionText(rawSectionText, '所在'),
            RowFrame.fromRawSectionText(rawSectionText, '家屋番号'),
            TableFrame.fromRawSectionText(
                rawSectionText,
                createBuildingTableRow,
            ),
        )
    }

    /*-----------------------------------------------------------------------------------
     *  解析結果を確認用JSONへ変換する。
     *----------------------------------------------------------------------------------*/
    toJson(includeRawText = false): string {
        return stringifyRegistrationJson(this, includeRawText)
    }
}
