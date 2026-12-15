
/*------------------------------------------------------------------------------------
 * 表題部種別
 *------------------------------------------------------------------------------------*/
export const TitleSectionType = {
    LAND: '土地の表示',
    BUILDING: '建物の表示',
    WHOLE_BUILDING: '一棟の建物の表示',
    SITE_RIGHT: '敷地権の表示',
    SITE_RIGHT_LAND: '敷地権の目的である土地の表示',
    EXCLUSIVE_PART: '専有部分の建物の表示',
} as const

export type TitleSectionType =
    typeof TitleSectionType[keyof typeof TitleSectionType]
