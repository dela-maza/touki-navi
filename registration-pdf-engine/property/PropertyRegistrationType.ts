
/*------------------------------------------------------------------------------------
 * 登記簿全体の不動産種別
 *------------------------------------------------------------------------------------*/
export const PropertyRegistrationType = {
    LAND: '一般土地',
    BUILDING: '一般建物',
    CONDOMINIUM: '区分建物',
    CONDOMINIUM_WITH_SITE_RIGHT: '敷地権付区分建物',
} as const

export type PropertyRegistrationType =
    typeof PropertyRegistrationType[keyof typeof PropertyRegistrationType]
