import type {SectionType} from './SectionType'

/*------------------------------------------------------------------------------------
 * 不動産セクション
 *------------------------------------------------------------------------------------*/
export type PropertySection = {

    // Section生文字列
    readonly rawSectionText: string

    // セクション種類（表題部・権利部甲区・権利部乙区・共同担保目録）
    readonly sectionType: SectionType

}
