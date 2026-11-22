import { describe, expect, test } from "vitest";
import { splitAddressThenName, splitNameThenAddress } from "./splitNameAndAddress";

describe("splitAddressThenName", () => {
  test("住所が二行に分かれても原文のまま氏名と分ける", () => {
    expect(splitAddressThenName("川崎市宮前区馬絹五丁目２０番３２号ウ↩　ィル宮崎台１１４↩　伊　東　裕　子"))
      .toEqual({
        addressRaw: "川崎市宮前区馬絹五丁目２０番３２号ウ↩　ィル宮崎台１１４",
        nameRaw: "　伊　東　裕　子",
      });
  });
});

describe("splitNameThenAddress", () => {
  test("2行なら氏名と次の住所に分ける", () => {
    expect(splitNameThenAddress("　奥　秀　史↩　熊本県八代市古閑中町７０８番地２６"))
      .toEqual({
        nameRaw: "　奥　秀　史",
        addressRaw: "　熊本県八代市古閑中町７０８番地２６",
      });
  });

  test("折り返した名称は短い最終行までを保持する", () => {
    expect(splitNameThenAddress(
      "　奥秀史奥秀史奥秀史奥秀史奥秀史合↩　同会社↩　熊本県八代市古閑中町７０８番地２６",
    )).toEqual({
      nameRaw: "　奥秀史奥秀史奥秀史奥秀史奥秀史合↩　同会社",
      addressRaw: "　熊本県八代市古閑中町７０８番地２６",
    });
  });

  test("3行で2行目が短ければ、自治体名が読めなくても名称の続きにする", () => {
    expect(splitNameThenAddress("　長い法人名称↩　会社↩　旧地名１番地"))
      .toEqual({
        nameRaw: "　長い法人名称↩　会社",
        addressRaw: "　旧地名１番地",
      });
  });

  test("2行目が数字で始まる場合は、短さだけで名称の続きにしない", () => {
    expect(splitNameThenAddress("　長い法人名称↩　２↩　旧地名１番地"))
      .toBeNull();
  });
});
