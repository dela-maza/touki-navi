import { removeSpaces } from "../../../../../shared/text/removeSpaces";
import type { Person } from "./Person";
import {
  splitAddressThenName,
  type NameAndAddress,
} from "./splitNameAndAddress";

/** 氏名・名称から法人を判定するときに使う法人種別。 */
export const CorporateTypes = [
  "株式会社",
  "有限会社",
  "合同会社",
  "合名会社",
  "合資会社",
  "一般社団法人",
  "一般財団法人",
  "公益社団法人",
  "公益財団法人",
  "特定非営利活動法人",
  "社会福祉法人",
  "医療法人",
  "学校法人",
  "宗教法人",
  "農業協同組合",
  "信用金庫",
] as const;

export type CorporateType = (typeof CorporateTypes)[number];

/** 字下げ・文字間空白・物理改行を取り除く。下線は変更の追跡に使うため残す。 */
function normalizePersonText(text: string): string {
  return removeSpaces(text).replace(/[↩\r\n]/g, "");
}

/** 住所と氏名の原文、または両方を含む一つの文字列から個人・法人を作る。 */
export function createPerson(input: string | NameAndAddress): Person | null {
  const parts = typeof input === "string" ? splitAddressThenName(input) : input;
  if (parts === null) return null;

  const name = normalizePersonText(parts.nameRaw);
  const address = normalizePersonText(parts.addressRaw);
  if (!name || !address) return null;

  const id = crypto.randomUUID();
  const kind = CorporateTypes.some((type) => name.includes(type))
    ? "corporate"
    : "individual";
  return kind === "corporate"
    ? { id, kind, name, address, companyCorporateNumber: null }
    : { id, kind, name, address };
}
