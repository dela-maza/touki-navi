import {TableFrame} from '../../../frame/TableFrame'
import {SectionType} from '../../SectionType'
import type {TitleSection} from '../TitleSection'
import {TitleSectionType} from '../TitleSectionType'
import {stringifyRegistrationJson} from '../../../../../registration/stringifyRegistrationJson'
import {
    createSiteRightTableRow,
    type SiteRightTableRow,
} from './SiteRightTableRow'

/*------------------------------------------------------------------------------------
 * 表題部（敷地権の表示）
 *------------------------------------------------------------------------------------*/
export class SiteRightTitleSection
    implements TitleSection {

    // Section文字列
    readonly rawSectionText: string

    // 表題部
    readonly sectionType = SectionType.TITLE

    // 敷地権の表示
    readonly titleSectionType = TitleSectionType.SITE_RIGHT

    // 敷地権Table
    readonly tableFrame: TableFrame<SiteRightTableRow>

    /*-----------------------------------------------------------------------------------
     *  コンストラクター
     *----------------------------------------------------------------------------------*/
    constructor(
        rawSectionText: string,
        tableFrame: TableFrame<SiteRightTableRow>,
    ) {
        this.rawSectionText = rawSectionText
        this.tableFrame = tableFrame
    }

    /*-----------------------------------------------------------------------------------
     *  下線がない敷地権Tableの行を現在値として取得する。
     *----------------------------------------------------------------------------------*/
    get current(): readonly SiteRightTableRow[] {
        return this.tableFrame.pickCurrentRows(
            row => [
                row.landSymbol,
                row.siteRightType,
                row.siteRightRatio,
                row.causeAndDate,
            ],
        )
    }

    /*-----------------------------------------------------------------------------------
     *  敷地権の表示にあるTableFrameを生成する。
     *----------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
    ): SiteRightTitleSection {
        return new SiteRightTitleSection(
            rawSectionText,
            TableFrame.fromRawSectionText(
                rawSectionText,
                createSiteRightTableRow,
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
