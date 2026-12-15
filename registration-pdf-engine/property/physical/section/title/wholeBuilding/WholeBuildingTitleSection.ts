import {FixFrame} from '../../../frame/FixFrame'
import {RowFrame} from '../../../frame/RowFrame'
import {TableFrame} from '../../../frame/TableFrame'
import {SectionType} from '../../SectionType'
import type {TitleSection} from '../TitleSection'
import {TitleSectionType} from '../TitleSectionType'
import {stringifyRegistrationJson} from '../../../../../registration/stringifyRegistrationJson'
import {removeSpaces} from '../../../../../../shared/text/removeSpaces'
import {
    createWholeBuildingTableRow,
    type WholeBuildingTableRow,
} from './WholeBuildingTableRow'

/*------------------------------------------------------------------------------------
 * 表題部（一棟の建物の表示）
 *------------------------------------------------------------------------------------*/
export class WholeBuildingTitleSection
    implements TitleSection {

    // Section文字列
    readonly rawSectionText: string

    // 表題部
    readonly sectionType = SectionType.TITLE

    // 一棟の建物の表示
    readonly titleSectionType = TitleSectionType.WHOLE_BUILDING

    // 専有部分の家屋番号
    readonly exclusivePartHouseNumber: FixFrame

    // 調製
    readonly adjustment: FixFrame

    // 所在図番号
    readonly locationMapNumber: FixFrame

    // 所在
    readonly location: RowFrame

    // 一棟の建物に名称の記載がない場合はnull
    readonly buildingName: RowFrame | null

    // 一棟の建物Table
    readonly tableFrame: TableFrame<WholeBuildingTableRow>

    /*-----------------------------------------------------------------------------------
     *  コンストラクター
     *----------------------------------------------------------------------------------*/
    constructor(
        rawSectionText: string,
        exclusivePartHouseNumber: FixFrame,
        adjustment: FixFrame,
        locationMapNumber: FixFrame,
        location: RowFrame,
        buildingName: RowFrame | null,
        tableFrame: TableFrame<WholeBuildingTableRow>,
    ) {
        this.rawSectionText = rawSectionText
        this.exclusivePartHouseNumber = exclusivePartHouseNumber
        this.adjustment = adjustment
        this.locationMapNumber = locationMapNumber
        this.location = location
        this.buildingName = buildingName
        this.tableFrame = tableFrame
    }

    /*-----------------------------------------------------------------------------------
     *  一棟の建物Tableの各列から現在値を取得する。
     *----------------------------------------------------------------------------------*/
    get current(): WholeBuildingTableRow {
        return {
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
     *  一棟の建物の表示にある各Frameを生成する。
     *----------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
    ): WholeBuildingTitleSection {
        return new WholeBuildingTitleSection(
            rawSectionText,
            FixFrame.fromMultilineRawSectionText(
                rawSectionText,
                '専有部分の家屋番号',
            ),
            FixFrame.fromRawSectionText(rawSectionText, '調製'),
            FixFrame.fromRawSectionText(rawSectionText, '所在図番号'),
            RowFrame.fromRawSectionText(rawSectionText, '所在'),
            // 見出し自体がない場合だけnull。見出しがあるのに解析できない場合はエラーを残す。
            removeSpaces(rawSectionText).includes('┃建物の名称│')
                ? RowFrame.fromRawSectionText(rawSectionText, '建物の名称')
                : null,
            TableFrame.fromRawSectionText(
                rawSectionText,
                createWholeBuildingTableRow,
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
