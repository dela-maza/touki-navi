import { describe, expect, it } from "vitest";
import { createRightTableRow } from "../../../physical/section/right/RightTableRow";
import { createHolderChange } from "./createHolderChange";

const row = createRightTableRow([
  "付記１号",
  "３７番登記名義人表示変更",
  "平成７年１２月１８日↩第４４６２３号",
  "原因　平成７年１０月１日住所移転↩" +
    "共有者奥田千里の住所　熊本市薬園町８番３６↩　号↩" +
    "順位８９番付記１号の登記を移記",
]);

describe("createHolderChange", () => {
  it("受付番号のない職権の住所変更も読み取る", () => {
    const exOfficio = createRightTableRow([
      "付記１号",
      "６番登記名義人住所変更",
      "[margin]",
      "原因　令和８年６月９日異動情報取得↩本店　福岡市西区大字羽根戸８７５番８↩令和８年６月１２日付記",
    ]);
    expect(createHolderChange(exOfficio)).toMatchObject({
      item: "本店",
      address: "福岡市西区大字羽根戸８７５番８",
    });
  });

  it("住所だけの項目では折り返しを氏名と誤認しない", () => {
    expect(createHolderChange(row)).toEqual({
      cause: "平成７年１０月１日住所移転",
      item: "共有者奥田千里の住所",
      address: "熊本市薬園町８番３６号",
      name: null,
      remains: {},
    });
  });

  it("氏名住所から新住所と新氏名を分ける", () => {
    const bothChanged = createRightTableRow([
      "付記１号",
      "２９番登記名義人氏名住所変更",
      "令和７年１０月１２日↩第１２３号",
      "原因　令和７年１０月１２日氏名変更、住所移↩　転↩" +
        "氏名住所　熊本県荒尾市原万田１番地１↩　田　中　英　美",
    ]);

    expect(createHolderChange(bothChanged)).toEqual({
      cause: "令和７年１０月１２日氏名変更、住所移↩　転",
      item: "氏名住所",
      address: "熊本県荒尾市原万田１番地１",
      name: "田中英美",
      remains: {},
    });

    const withExtraItem = {
      ...bothChanged,
      matterRecord: {
        ...bothChanged.matterRecord,
        records: {
          ...bothChanged.matterRecord.records,
          代位者: "熊本市中央区大江四丁目１０番１号",
        },
      },
    };
    expect(createHolderChange(withExtraItem)?.remains).toEqual({
      代位者: "熊本市中央区大江四丁目１０番１号",
    });
  });

  it("主登記や抹消の目的は名変オブジェクトにしない", () => {
    expect(createHolderChange({ ...row, rankNumber: "３７" })).toBeNull();
    expect(
      createHolderChange({
        ...row,
        registrationPurpose: "３７番登記名義人表示変更抹消",
      }),
    ).toBeNull();
  });
});
