import type {PropertySection} from '../PropertySection'
import {SectionType} from '../SectionType'
import {TableFrame} from '../../frame/TableFrame'
import {PdfTextSymbol} from '../../../../pdf/PdfTextSymbol'
import {stringifyRegistrationJson} from '../../../../registration/stringifyRegistrationJson'
import {
    createRightTableRow,
    type RightTableRow,
} from './RightTableRow'

// 権利部の表見出し「順位番号」は、PDF上で文字間に空白が入る。
const RIGHT_TABLE_HEADER_PATTERN =
    /┃[ \u3000]*順[ \u3000]*位[ \u3000]*番[ \u3000]*号.+?┠/s

/*------------------------------------------------------------------------------------
 * RightSection
 *------------------------------------------------------------------------------------*/
export class RightSection implements PropertySection {

    readonly rawSectionText: string
    readonly sectionType: typeof SectionType.KOU_RIGHT | typeof SectionType.OTSU_RIGHT // 権利部甲区 | 権利部乙区

    // 権利部Table（主登記・付記登記ともフラットに保持）
    readonly tableFrame: TableFrame<RightTableRow>

    constructor(
        rawSectionText: string,
        sectionType: typeof SectionType.KOU_RIGHT | typeof SectionType.OTSU_RIGHT,
        tableFrame: TableFrame<RightTableRow>,
    ) {
        this.rawSectionText = rawSectionText
        this.sectionType = sectionType
        this.tableFrame = tableFrame
    }

    /*-----------------------------------------------------------------------------------
     *  権利部SectionからTableFrameを生成する。
     *----------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
        sectionType: typeof SectionType.KOU_RIGHT | typeof SectionType.OTSU_RIGHT,
    ): RightSection {
        return new RightSection(
            rawSectionText,
            sectionType,
            TableFrame.fromRawSectionText(
                rawSectionText,
                createRightTableRow,
                RIGHT_TABLE_HEADER_PATTERN,
                3, // 「権利者その他の事項」の字下げを保持する。
            ),
        )
    }

    /** 権利部の余白・余白抹消の行を除いた配列を返す。 */
    getRowsWithoutMargins(): readonly RightTableRow[] {
        return this.tableFrame.rows.filter(row => {
            const isMargin =
                row.rankNumber.trim() === '' &&
                (row.registrationPurpose === PdfTextSymbol.MARGIN ||
                    row.registrationPurpose === PdfTextSymbol.DELETED_MARGIN)

            return !isMargin
        })
    }

    /*-----------------------------------------------------------------------------------
     *  解析結果を確認用JSONへ変換する。
     *----------------------------------------------------------------------------------*/
    toJson(includeRawText = false): string {
        return stringifyRegistrationJson(this, includeRawText)
    }
}
