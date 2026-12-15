import {TableFrame} from '../../../frame/TableFrame'
import {SectionType} from '../../SectionType'
import type {TitleSection} from '../TitleSection'
import {TitleSectionType} from '../TitleSectionType'
import {stringifyRegistrationJson} from '../../../../../registration/stringifyRegistrationJson'
import {
    createSiteRightLandTableRow,
    type SiteRightLandTableRow,
} from './SiteRightLandTableRow'

/*------------------------------------------------------------------------------------
 * 表題部（敷地権の目的である土地の表示）
 *------------------------------------------------------------------------------------*/
export class SiteRightLandTitleSection
    implements TitleSection {

    // Section文字列
    readonly rawSectionText: string

    // 表題部
    readonly sectionType = SectionType.TITLE

    // 敷地権の目的である土地の表示
    readonly titleSectionType = TitleSectionType.SITE_RIGHT_LAND

    // 敷地権目的土地Table
    readonly tableFrame: TableFrame<SiteRightLandTableRow>

    /*-----------------------------------------------------------------------------------
     *  コンストラクター
     *----------------------------------------------------------------------------------*/
    constructor(
        rawSectionText: string,
        tableFrame: TableFrame<SiteRightLandTableRow>,
    ) {
        this.rawSectionText = rawSectionText
        this.tableFrame = tableFrame
    }

    /*-----------------------------------------------------------------------------------
     *  下線がない敷地権目的土地Tableの行を現在値として取得する。
     *----------------------------------------------------------------------------------*/
    get current(): readonly SiteRightLandTableRow[] {
        return this.tableFrame.pickCurrentRows(
            row => [
                row.landSymbol,
                row.locationAndParcelNumber,
                row.landCategory,
                row.area,
                row.registrationDate,
            ],
        )
    }

    /*-----------------------------------------------------------------------------------
     *  敷地権の目的である土地の表示にあるTableFrameを生成する。
     *----------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
    ): SiteRightLandTitleSection {
        return new SiteRightLandTitleSection(
            rawSectionText,
            TableFrame.fromRawSectionText(
                rawSectionText,
                createSiteRightLandTableRow,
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
