/** 氏名・名称から法人を判定するときに使う法人種別。 */
export const CorporateTypes = [
  '株式会社', '有限会社', '合同会社', '合名会社', '合資会社',
  '一般社団法人', '一般財団法人', '公益社団法人', '公益財団法人',
  '特定非営利活動法人', '社会福祉法人', '医療法人', '学校法人',
  '宗教法人', '農業協同組合', '信用金庫',
] as const

export type CorporateType = (typeof CorporateTypes)[number]
