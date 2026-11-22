import { describe, expect, test } from "vitest";
import { pickPropertyNumber } from "./pickPropertyNumber";

const rawPdfText = (number: string) => `┃表題部│不動産番号│${number}┃`;

describe("pickPropertyNumber", () => {
  test("省略時は全角数字で返し、falseなら半角数字で返す", () => {
    const text = rawPdfText("０１３１００００９６２１２");

    expect(pickPropertyNumber(text)).toEqual({
      ok: true,
      value: "０１３１００００９６２１２",
    });
    expect(pickPropertyNumber(text, false)).toEqual({
      ok: true,
      value: "0131000096212",
    });
  });

  test("不動産番号が見つからない場合は失敗理由を返す", () => {
    expect(pickPropertyNumber("表題部なし")).toEqual({
      ok: false,
      error: {
        code: "NOT_FOUND",
        message: "不動産番号を取得できません。",
      },
    });
  });

  test("13文字でない場合は失敗理由を返す", () => {
    expect(pickPropertyNumber(rawPdfText("０１３１００００９６２１"))).toEqual({
      ok: false,
      error: {
        code: "INVALID_LENGTH",
        message: "不動産番号は13文字である必要があります。",
      },
    });
  });

  test("13文字でも数字以外を含む場合は失敗理由を返す", () => {
    expect(pickPropertyNumber(rawPdfText("０１３１００００９６２１Ａ"))).toEqual({
      ok: false,
      error: {
        code: "NOT_NUMERIC",
        message: "不動産番号が数字ではありません。",
      },
    });
  });
});
