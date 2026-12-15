import {TitleSectionType} from './TitleSectionType'
import {removeSpaces} from '../../../../../shared/text/removeSpaces'

/*------------------------------------------------------------------------------------
 * 表題部の文字列から表題部種別を判定する。
 *------------------------------------------------------------------------------------*/
export function detectTitleSectionType(rawSectionText: string,): TitleSectionType {

    const textWithoutSpaces = removeSpaces(rawSectionText)

    // 「土地の表示」「建物の表示」を含む種別から先に判定する。
    if (textWithoutSpaces.includes('敷地権の目的である土地の表示')) {
        return TitleSectionType.SITE_RIGHT_LAND
    }
    if (textWithoutSpaces.includes('専有部分の建物の表示')) {
        return TitleSectionType.EXCLUSIVE_PART
    }
    if (textWithoutSpaces.includes('一棟の建物の表示')) {
        return TitleSectionType.WHOLE_BUILDING
    }
    if (textWithoutSpaces.includes('敷地権の表示')) {
        return TitleSectionType.SITE_RIGHT
    }
    if (textWithoutSpaces.includes('土地の表示')) {
        return TitleSectionType.LAND
    }
    if (textWithoutSpaces.includes('建物の表示')) {
        return TitleSectionType.BUILDING
    }

    throw new Error('表題部の種別を判定できません。')
}
