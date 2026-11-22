import type {PropertySection} from '../PropertySection'
import {SectionType} from '../SectionType'
import {stringifyRegistrationJson} from '../../../registration/stringifyRegistrationJson'
import {FixFrame} from '../frame/FixFrame'
import {TableFrame} from '../frame/TableFrame'
import {
    createJointCollateralTableRow,
    type JointCollateralTableRow,
} from './JointCollateralTableRow'

// 共同担保目録の表見出し「番号」は、PDF上で文字間に空白が入る。
const JOINT_COLLATERAL_TABLE_HEADER_PATTERN =
    /┃[ \u3000]*番[ \u3000]*号[ \u3000]*│.+?┠/s

export class JointCollateralSection
    implements PropertySection {

    readonly rawSectionText: string
    readonly sectionType = SectionType.JOINT_COLLATERAL

    // 記号及び番号
    readonly symbolAndNumber: FixFrame

    // 調製
    readonly adjustment: FixFrame

    // 共同担保目録Table
    readonly tableFrame: TableFrame<JointCollateralTableRow>

    constructor(
        rawSectionText: string,
        symbolAndNumber: FixFrame,
        adjustment: FixFrame,
        tableFrame: TableFrame<JointCollateralTableRow>,
    ) {
        this.rawSectionText = rawSectionText
        this.symbolAndNumber = symbolAndNumber
        this.adjustment = adjustment
        this.tableFrame = tableFrame
    }

    /*-----------------------------------------------------------------------------------
     *  共同担保目録Sectionから各Frameを生成する。
     *----------------------------------------------------------------------------------*/
    static fromRawSectionText(
        rawSectionText: string,
    ): JointCollateralSection {
        return new JointCollateralSection(
            rawSectionText,
            FixFrame.fromRawSectionText(rawSectionText, '記号及び番号'),
            FixFrame.fromRawSectionText(rawSectionText, '調製'),
            TableFrame.fromRawSectionText(
                rawSectionText,
                createJointCollateralTableRow,
                JOINT_COLLATERAL_TABLE_HEADER_PATTERN,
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
