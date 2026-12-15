import { describe, expect, test } from "vitest";
import { MatterRecord } from "./MatterRecord";

describe("MatterRecord.fromText", () => {
  test("項目と字下げされた後続行を取り、移記注記を残す", () => {
    const text =
      "原因　昭和５９年１０月２９日売買↩" +
      "共有者　熊本市新屋敷一丁目３番２０号↩" +
      "　持分８８０００分の２４６５↩" +
      "　田　山　三　良↩" +
      "順位５８番の登記を移記";

    const matter = MatterRecord.fromText(text);
    expect(Object.entries(matter.records)).toEqual([
      ["原因", "昭和５９年１０月２９日売買"],
      [
        "共有者",
        "熊本市新屋敷一丁目３番２０号↩" +
        "　持分８８０００分の２４６５↩" +
        "　田　山　三　良",
      ],
    ]);
    expect(matter.remainingText).toBe("順位５８番の登記を移記");
  });

  test("一致する項目がなければ原文をそのまま返す", () => {
    const text = "順位５８番の登記を移記";
    const matter = MatterRecord.fromText(text);
    expect(Object.entries(matter.records)).toEqual([]);
    expect(matter.remainingText).toBe(text);
    expect(matter.originalText).toBe(text);
  });

  test("共有者だけの行から複数人の記載をまとめて取る", () => {
    const text =
      "原因　平成２４年３月８日売買↩" +
      "共有者↩" +
      "　熊本県八代市古閑中町７０８番地２６↩" +
      "　持分１７６０００分の２４６５↩" +
      "　奥　秀　史↩" +
      "　熊本県八代市古閑中町７０８番地２６↩" +
      "　１７６０００分の２４６５↩" +
      "　奥　珠　紀";

    const matter = MatterRecord.fromText(text);
    expect(Object.entries(matter.records)).toEqual([
      ["原因", "平成２４年３月８日売買"],
      [
        "共有者",
        "熊本県八代市古閑中町７０８番地２６↩" +
        "　持分１７６０００分の２４６５↩" +
        "　奥　秀　史↩" +
        "　熊本県八代市古閑中町７０８番地２６↩" +
        "　１７６０００分の２４６５↩" +
        "　奥　珠　紀",
      ],
    ]);
    expect(matter.remainingText).toBe("");
  });

  test("単独行の共有者と通常項目を原文の順序で返す", () => {
    const text =
      "原因　売買↩" +
      "共有者↩" +
      "　熊本市１番地↩" +
      "　甲　野　太　郎↩" +
      "共同担保　目録１";

    const matter = MatterRecord.fromText(text);
    expect(Object.entries(matter.records)).toEqual([
      ["原因", "売買"],
      ["共有者", "熊本市１番地↩　甲　野　太　郎"],
      ["共同担保", "目録１"],
    ]);
    expect(matter.remainingText).toBe("");
  });

  test("所有者だけの行も取り、字下げのない行は残す", () => {
    const text = "所有者↩　東京都千代田区１番地↩　甲　野　太　郎↩順位２番の登記を移記";

    const matter = MatterRecord.fromText(text);
    expect(Object.entries(matter.records)).toEqual([["所有者", "東京都千代田区１番地↩　甲　野　太　郎"]]);
    expect(matter.remainingText).toBe("順位２番の登記を移記");
  });

  test.each(["債務者", "連帯債務者", "抵当権者", "_連帯債務者_"])(
    "単独行の「%s」と字下げされた値を読み取る",
    (label) => {
      const value = "東京都千代田区１番地↩　甲　野　太　郎";
      const matter = MatterRecord.fromText(label + "↩　" + value);

      expect(matter.records[label]).toBe(value);
      expect(matter.remainingText).toBe("");
    },
  );

  test("許可していない項目名だけの行は残す", () => {
    const text = "代位者↩　東京都千代田区１番地";

    const matter = MatterRecord.fromText(text);
    expect(Object.entries(matter.records)).toEqual([]);
    expect(matter.remainingText).toBe(text);
  });
});
