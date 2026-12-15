import {SectionType} from './SectionType'
import {removeSpaces} from '../../../../shared/text/removeSpaces'

/*------------------------------------------------------------------------------------
 * 不動産登記のセクション文字列からセクション種別を判定する。
 *------------------------------------------------------------------------------------*/
export function detectPropertySectionType(
    rawSectionText: string,
): SectionType {
    const textWithoutSpaces = removeSpaces(rawSectionText)

    if (textWithoutSpaces.includes('表題部')) {
        return SectionType.TITLE
    }
    if (textWithoutSpaces.includes('┃所有者│')) {
        return SectionType.OWNER
    }
    if (textWithoutSpaces.includes('権利部（甲区）')) {
        return SectionType.KOU_RIGHT
    }
    if (textWithoutSpaces.includes('権利部（乙区）')) {
        return SectionType.OTSU_RIGHT
    }
    if (textWithoutSpaces.includes('共同担保目録')) {
        return SectionType.JOINT_COLLATERAL
    }

    throw new Error('不動産登記のSection種別を判定できません。')
}
