import { describe, expect, test } from "vitest";
import { PropertyRegistration } from "./PropertyRegistration";

describe("PropertyRegistration", () => {
  test.each([
    ["┃表題部（土地の表示）┃", "一般土地"],
    ["┃表題部（建物の表示）┃", "主たる建物"],
    ["┃表題部（主である建物の表示）┃", "主たる建物"],
    [
      "┃表題部（一棟の建物の表示）┃\n┃表題部（専有部分の建物の表示）┃",
      "区分建物",
    ],
    [
      "┃表題部（一棟の建物の表示）┃\n┃表題部（専有部分の建物の表示）┃\n┃表題部（敷地権の目的である土地の表示）┃\n┃表題部（敷地権の表示）┃",
      "敷地権付区分建物",
    ],
  ] as const)("表題部の見出しから%sを判定する", (text, expected) => {
    expect(PropertyRegistration.detectPropertyRegistrationType(text)).toBe(expected);
  });

  test("共同担保目録内の敷地権の表示符号で土地を区分建物と誤判定しない", () => {
    const rawPdfText =
      "┃ 表 題 部 （土地の表示） ┃\n" +
      "┃ 共 同 担 保 目 録 ┃\n" +
      "┃ 敷地権の表示符号１ 福岡市博多区の土地の所有権 ┃";

    expect(PropertyRegistration.detectPropertyRegistrationType(rawPdfText)).toBe("一般土地");
  });

  test("複数の共同担保目録を順番どおり保持する", () => {
    const titleSection = `┃表題部（土地の表示）│調製│平成１８年１２月１１日│不動産番号│０１３１００００９６２３０┃
┠
┃地図番号│Ｌ２３－２│筆界特定│[margin]┃
┠
┃所在│あきる野市雨間字長者久保│[margin]┃
┠
┃①地番│②地目│③地積㎡│原因及びその日付〔登記の日付〕┃
┠
┃３５５番２２│宅地│１４：８５│[margin]┃`;
    const collateralSection = (number: string) => `┃共同担保目録┃
┠
┃記号及び番号│${number}│調製│平成２５年３月１９日┃
┠
┃番号│担保の目的である権利の表示│順位番号│予備┃
┠
┃１│あきる野市雨間３５５番７の土地│７│[margin]┃`;
    const normalizedPdfText = "２０２５／０４／１１２０：０２現在の情報です。\n" + [
      titleSection,
      collateralSection("（あ）第１号"),
      collateralSection("（い）第２号"),
    ]
      .map((section) => `┏┓\n${section}\n┗┛`)
      .join("\n");

    const registration = PropertyRegistration.fromNormalizedPdfText(normalizedPdfText);

    expect(registration.jointCollateralSections.map(
      (section) => section.symbolAndNumber.value,
    )).toEqual(["（あ）第１号", "（い）第２号"]);
    expect(JSON.parse(registration.toJson()).jointCollateralSections).toHaveLength(2);
  });

  test("不動産番号の取得失敗をコンストラクターで扱う", () => {
    const rawPdfText =
      "２０２５／０４／１１ ２０：０２ 現在の情報です。\n" +
      "┏┃表題部│不動産番号│０１３１００００９６２１Ａ┃";

    expect(
      () => new PropertyRegistration(rawPdfText, "一般土地", [], null, null, null, []),
    ).toThrow("不動産番号が数字ではありません。");
  });
});
