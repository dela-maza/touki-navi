/** セクション種類 */
export const SectionType = {
    TITLE: '表題部',
    OWNER: '所有者',
    KOU_RIGHT: '権利部甲区',
    OTSU_RIGHT: '権利部乙区',
    JOINT_COLLATERAL: '共同担保目録',
} as const

export type SectionType = typeof SectionType[keyof typeof SectionType]
