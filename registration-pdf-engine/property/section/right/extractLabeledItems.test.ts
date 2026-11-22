import { describe, expect, test } from "vitest";
import { extractLabeledItems } from "./extractLabeledItems";

describe("extractLabeledItems", () => {
  test("項目と字下げされた後続行を取り、移記注記を残す", () => {
    const text =
      "原因　昭和５９年１０月２９日売買↩" +
      "共有者　熊本市新屋敷一丁目３番２０号↩" +
      "　持分８８０００分の２４６５↩" +
      "　田　山　三　良↩" +
      "順位５８番の登記を移記";

    expect(extractLabeledItems(text)).toEqual({
      items: [
        { label: "原因", value: "昭和５９年１０月２９日売買" },
        {
          label: "共有者",
          value:
            "熊本市新屋敷一丁目３番２０号↩" +
            "　持分８８０００分の２４６５↩" +
            "　田　山　三　良",
        },
      ],
      remainingText: "順位５８番の登記を移記",
    });
  });

  test("一致する項目がなければ原文をそのまま返す", () => {
    const text = "順位５８番の登記を移記";
    expect(extractLabeledItems(text)).toEqual({
      items: [],
      remainingText: text,
    });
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

    expect(extractLabeledItems(text)).toEqual({
      items: [
        { label: "原因", value: "平成２４年３月８日売買" },
        {
          label: "共有者",
          value:
            "熊本県八代市古閑中町７０８番地２６↩" +
            "　持分１７６０００分の２４６５↩" +
            "　奥　秀　史↩" +
            "　熊本県八代市古閑中町７０８番地２６↩" +
            "　１７６０００分の２４６５↩" +
            "　奥　珠　紀",
        },
      ],
      remainingText: "",
    });
  });

  test("単独行の共有者と通常項目を原文の順序で返す", () => {
    const text =
      "原因　売買↩" +
      "共有者↩" +
      "　熊本市１番地↩" +
      "　甲　野　太　郎↩" +
      "共同担保　目録１";

    expect(extractLabeledItems(text)).toEqual({
      items: [
        { label: "原因", value: "売買" },
        { label: "共有者", value: "熊本市１番地↩　甲　野　太　郎" },
        { label: "共同担保", value: "目録１" },
      ],
      remainingText: "",
    });
  });

  test("所有者だけの行も取り、字下げのない行は残す", () => {
    const text = "所有者↩　東京都千代田区１番地↩　甲　野　太　郎↩順位２番の登記を移記";

    expect(extractLabeledItems(text)).toEqual({
      items: [{
        label: "所有者",
        value: "東京都千代田区１番地↩　甲　野　太　郎",
      }],
      remainingText: "順位２番の登記を移記",
    });
  });

  test("許可していない項目名だけの行は残す", () => {
    const text = "代位者↩　東京都千代田区１番地";

    expect(extractLabeledItems(text)).toEqual({
      items: [],
      remainingText: text,
    });
  });
});
