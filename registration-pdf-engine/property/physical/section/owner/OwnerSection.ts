import type {PropertySection} from '../PropertySection'
import {SectionType} from '../SectionType'
import {stringifyRegistrationJson} from '../../../../registration/stringifyRegistrationJson'
import {FixFrame} from '../../frame/FixFrame'

/*------------------------------------------------------------------------------------
 * 所有者Section
 *------------------------------------------------------------------------------------*/
export class OwnerSection
    implements PropertySection {

    // Section文字列
    readonly rawSectionText: string

    // 所有者Section
    readonly sectionType :SectionType= "所有者"

    // 所有者
    readonly owner: FixFrame

    /*-----------------------------------------------------------------------------------
     *  コンストラクター
     *----------------------------------------------------------------------------------*/
    constructor(
        rawSectionText: string,
        owner: FixFrame,
    ) {
        this.rawSectionText = rawSectionText
        this.owner = owner
    }

    /*-----------------------------------------------------------------------------------
     *  所有者SectionからFixFrameを生成する。
     *----------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
    ): OwnerSection {
        return new OwnerSection(
            rawSectionText,
            FixFrame.fromMultilineRawSectionText(
                rawSectionText,
                '所有者',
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
