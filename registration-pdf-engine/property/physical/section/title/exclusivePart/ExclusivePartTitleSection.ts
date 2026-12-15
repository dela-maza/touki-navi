import {RowFrame} from '../../../frame/RowFrame'
import {TableFrame} from '../../../frame/TableFrame'
import {SectionType} from '../../SectionType'
import type {TitleSection} from '../TitleSection'
import {TitleSectionType} from '../TitleSectionType'
import {stringifyRegistrationJson} from '../../../../../registration/stringifyRegistrationJson'
import {removeSpaces} from '../../../../../../shared/text/removeSpaces'
import {
    createBuildingTableRow,
    type BuildingTableRow,
} from '../building/BuildingTableRow'

/*------------------------------------------------------------------------------------
 * 表題部（専有部分の建物の表示）
 *------------------------------------------------------------------------------------*/
export class ExclusivePartTitleSection
    implements TitleSection {

    // Section文字列
    readonly rawSectionText: string

    // 表題部
    readonly sectionType = SectionType.TITLE

    // 専有部分の建物の表示
    readonly titleSectionType = TitleSectionType.EXCLUSIVE_PART

    // 家屋番号
    readonly houseNumber: RowFrame

    // 建物の名称
    readonly buildingName: RowFrame | null

    // 専有部分の建物Table
    readonly tableFrame: TableFrame<BuildingTableRow>

    /*-----------------------------------------------------------------------------------
     *  コンストラクター
     *----------------------------------------------------------------------------------*/
    constructor(
        rawSectionText: string,
        houseNumber: RowFrame,
        buildingName: RowFrame | null,
        tableFrame: TableFrame<BuildingTableRow>,
    ) {
        this.rawSectionText = rawSectionText
        this.houseNumber = houseNumber
        this.buildingName = buildingName
        this.tableFrame = tableFrame
    }

    /*-----------------------------------------------------------------------------------
     *  専有部分の建物Tableの各列から現在値を取得する。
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
     *  専有部分の建物の表示にある各Frameを生成する。
     *----------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
    ): ExclusivePartTitleSection {
        return new ExclusivePartTitleSection(
            rawSectionText,
            RowFrame.fromRawSectionText(rawSectionText, '家屋番号'),
            removeSpaces(rawSectionText).includes('┃建物の名称│')
                ? RowFrame.fromRawSectionText(rawSectionText, '建物の名称')
                : null,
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
