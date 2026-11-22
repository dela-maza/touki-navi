import type {PropertySection} from '../PropertySection'
import type {TitleSectionType} from './TitleSectionType'

/*------------------------------------------------------------------------------------
 * 表題部セクション(TitleSection) と不動産セクション(PropertySection)の共通項目
 *------------------------------------------------------------------------------------*/
export type TitleSection = PropertySection & {

    // 表題部種別（土地の表示・建物の表示・一棟の建物の表示・・・）
    readonly titleSectionType: TitleSectionType

    // 解析結果を確認用JSONへ変換する
    toJson(includeRawText?: boolean): string
}
