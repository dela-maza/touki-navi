import { describe, expect, test } from "vitest";
import { splitPersonTexts } from "./splitPersonTexts";

describe("splitPersonTexts", () => {
  test("所有者が2行なら原文の字下げを残して分ける", () => {
    expect(splitPersonTexts({
      label: "所有者",
      value: "長野県茅野市玉川９９４５番地↩　伊　東　梅　子",
    })).toEqual({
      persons: [{
        addressRaw: "長野県茅野市玉川９９４５番地",
        shareRaw: null,
        nameRaw: "　伊　東　梅　子",
      }],
      unresolvedText: [],
    });
  });

  test.each(["債権者", "債務者"])("%s の住所と名称も分ける", (label) => {
    expect(splitPersonTexts({
      label,
      value: "東京都千代田区大手町一丁目９番３号↩　国　民　金　融　公　庫",
    })).toEqual({
      persons: [{
        addressRaw: "東京都千代田区大手町一丁目９番３号",
        shareRaw: null,
        nameRaw: "　国　民　金　融　公　庫",
      }],
      unresolvedText: [],
    });
  });

  test("住所が複数行でも改行を結合せず残す", () => {
    expect(splitPersonTexts({
      label: "所有者",
      value: "川崎市宮前区馬絹五丁目２０番３２号ウ↩　ィル宮崎台１１４↩　伊　東　裕　子",
    })).toEqual({
      persons: [{
        addressRaw: "川崎市宮前区馬絹五丁目２０番３２号ウ↩　ィル宮崎台１１４",
        shareRaw: null,
        nameRaw: "　伊　東　裕　子",
      }],
      unresolvedText: [],
    });
  });

  test("3行以上で氏名行を確定できなければ原文を残す", () => {
    const value = "住所前半↩　住所後半↩　氏名";
    expect(splitPersonTexts({ label: "所有者", value })).toEqual({
      persons: [],
      unresolvedText: [value],
    });
  });

  test("3行で2行目が全角数字から始まるなら住所の続きとして分ける", () => {
    const value = "熊本県球磨郡五木村甲３５７２番地の↩　２↩　田山淳士";
    expect(splitPersonTexts({ label: "所有者", value })).toEqual({
      persons: [{
        addressRaw: "熊本県球磨郡五木村甲３５７２番地の↩　２",
        shareRaw: null,
        nameRaw: "　田山淳士",
      }],
      unresolvedText: [],
    });
  });

  test("3行で2行目が2文字なら住所の続きとして分ける", () => {
    const value = "熊本市１番↩　地２↩　田山淳士";
    expect(splitPersonTexts({ label: "所有者", value })).toEqual({
      persons: [{
        addressRaw: "熊本市１番↩　地２",
        shareRaw: null,
        nameRaw: "　田山淳士",
      }],
      unresolvedText: [],
    });
  });

  test("2行目が3文字の氏名候補なら短さだけでは分けない", () => {
    const value = "熊本市１番地↩　田　中↩　続き";
    expect(splitPersonTexts({ label: "所有者", value })).toEqual({
      persons: [],
      unresolvedText: [value],
    });
  });

  test("共有者2人を持分の前後で分け、物理文字列を保持する", () => {
    const value =
      "　熊本県八代市古閑中町７０８番地２６↩" +
      "　持分１７６０００分の２４６５↩" +
      "　奥　秀　史↩" +
      "　熊本県八代市古閑中町７０８番地２６↩" +
      "　１７６０００分の２４６５↩" +
      "　奥　珠　紀";

    expect(splitPersonTexts({ label: "共有者", value })).toEqual({
      persons: [
        {
          addressRaw: "　熊本県八代市古閑中町７０８番地２６",
          shareRaw: "　持分１７６０００分の２４６５",
          nameRaw: "　奥　秀　史",
        },
        {
          addressRaw: "　熊本県八代市古閑中町７０８番地２６",
          shareRaw: "　１７６０００分の２４６５",
          nameRaw: "　奥　珠　紀",
        },
      ],
      unresolvedText: [],
    });
  });

  test("3人なら7要素を順に分ける", () => {
    const value =
      "熊本市１番地↩　持分３分の１↩　甲　野　一　郎↩" +
      "熊本市２番地↩　３分の１↩　甲　野　二　郎↩" +
      "熊本市３番地↩　３分の１↩　甲　野　三　郎";

    expect(splitPersonTexts({ label: "共有者", value })).toEqual({
      persons: [
        { addressRaw: "熊本市１番地", shareRaw: "　持分３分の１", nameRaw: "　甲　野　一　郎" },
        { addressRaw: "熊本市２番地", shareRaw: "　３分の１", nameRaw: "　甲　野　二　郎" },
        { addressRaw: "熊本市３番地", shareRaw: "　３分の１", nameRaw: "　甲　野　三　郎" },
      ],
      unresolvedText: [],
    });
  });

  test("氏名と持分が折り返されても原文のまま分割する", () => {
    const value =
      "熊本県八代市古閑中町７０８番地２６↩" +
      "　持分１７６０００分の２４６５↩" +
      "　奥秀史奥秀史奥秀史奥秀史奥秀史合↩" +
      "　同会社↩" +
      "　熊本県八代市古閑中町７０８番地２６↩" +
      "　１７６０００７６０００７６０００分↩" +
      "　の２４６５↩" +
      "　奥　珠　紀";

    expect(splitPersonTexts({ label: "共有者", value })).toEqual({
      persons: [
        {
          addressRaw: "熊本県八代市古閑中町７０８番地２６",
          shareRaw: "　持分１７６０００分の２４６５",
          nameRaw: "　奥秀史奥秀史奥秀史奥秀史奥秀史合↩　同会社",
        },
        {
          addressRaw: "　熊本県八代市古閑中町７０８番地２６",
          shareRaw: "　１７６０００７６０００７６０００分↩　の２４６５",
          nameRaw: "　奥　珠　紀",
        },
      ],
      unresolvedText: [],
    });
  });

  test("持分の分子・分母が途中で折り返されても残す", () => {
    const value = "住所↩　持分１７６↩　０００分の２４↩　６５↩　甲　野　太　郎";
    expect(splitPersonTexts({ label: "共有者", value })).toEqual({
      persons: [{
        addressRaw: "住所",
        shareRaw: "　持分１７６↩　０００分の２４↩　６５",
        nameRaw: "　甲　野　太　郎",
      }],
      unresolvedText: [],
    });
  });

  test("持分の『分の』の直後で改行しても残す", () => {
    const value = "住所↩　持分１７６０００分の↩　２４６５↩　甲　野　太　郎";
    expect(splitPersonTexts({ label: "共有者", value })).toEqual({
      persons: [{
        addressRaw: "住所",
        shareRaw: "　持分１７６０００分の↩　２４６５",
        nameRaw: "　甲　野　太　郎",
      }],
      unresolvedText: [],
    });
  });

  test("持分のない共有者は原文を残す", () => {
    const value = "住所↩　甲　野　太　郎";
    expect(splitPersonTexts({ label: "共有者", value })).toEqual({
      persons: [],
      unresolvedText: [value],
    });
  });
});
