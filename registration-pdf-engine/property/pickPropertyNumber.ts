import { toHalfWidth } from "@technote-space/imi-moji-converter";
import type { Result } from "../../shared/Result";
import { removeSpaces } from "../../shared/text/removeSpaces";

export type PropertyNumberError = {
  readonly code: "NOT_FOUND" | "INVALID_LENGTH" | "NOT_NUMERIC";
  readonly message: string;
};

/** 登記PDFから不動産番号を取得する。省略時は全角数字で返す。 */
export function pickPropertyNumber(
  rawPdfText: string,
  fullWidth = true,
): Result<string, PropertyNumberError> {
  const textWithoutSpaces = removeSpaces(rawPdfText);
  const propertyNumber = textWithoutSpaces.match(/│不動産番号│(.+?)┃/)?.[1]?.trim();

  if (propertyNumber === undefined) {
    return {
      ok: false,
      error: {
        code: "NOT_FOUND",
        message: "不動産番号を取得できません。",
      },
    };
  }

  if (propertyNumber.length !== 13) {
    return {
      ok: false,
      error: {
        code: "INVALID_LENGTH",
        message: "不動産番号は13文字である必要があります。",
      },
    };
  }

  if (!/^[０-９]{13}$/.test(propertyNumber)) {
    return {
      ok: false,
      error: {
        code: "NOT_NUMERIC",
        message: "不動産番号が数字ではありません。",
      },
    };
  }

  return {
    ok: true,
    value: fullWidth ? propertyNumber : toHalfWidth(propertyNumber),
  };
}
