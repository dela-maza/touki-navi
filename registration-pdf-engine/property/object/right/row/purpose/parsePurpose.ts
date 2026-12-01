import type { Purpose } from "./Purpose";
import { parseHolderChangePurpose } from "../../holder-change/purpose/parseHolderChangePurpose";
import { parseTransferPurpose } from "../../ownership/purpose/transfer/parseTransferPurpose";

/** 目的欄の原文を既知の類型で解析し、未対応でも原文を残す。 */
export function parsePurpose(originalText: string): Purpose {
  return (
    // 移転登記
    parseTransferPurpose(originalText) ??
    // 名義人表示変更登記
    parseHolderChangePurpose(originalText) ?? { originalText, action: null }
  );
}
