import { describe, expect, it } from "vitest";
import type { RightTableRow } from "../../../../section/right/RightTableRow";
import { createHolderChangeRegistration } from "./createHolderChange";

const row: RightTableRow = {
  rankNumber: "付記１号",
  registrationPurpose: "３７番登記名義人表示変更",
  receipt: "平成７年１２月１８日↩第４４６２３号",
  rightHolderAndOtherMatters:
    "原因　平成７年１０月１日住所移転↩" +
    "共有者奥田千里の住所　熊本市薬園町８番３６↩　号↩" +
    "順位８９番付記１号の登記を移記",
};

describe("createHolderChangeRegistration", () => {
  it("表示変更の付記行から骨格を作り、事項欄の未抽出部分も保持する", () => {
    expect(createHolderChangeRegistration(row)).toMatchObject({
      rankType: "付記登記",
      purpose: {
        targetRankNumber: "３７",
        action: "登記名義人変更",
      },
      receipt: { date: { dateKey: 19951218 }, number: 44623 },
      matters: {
        items: [
          { label: "原因", value: "平成７年１０月１日住所移転", object: null },
          {
            label: "共有者奥田千里の住所",
            value: "熊本市薬園町８番３６↩　号",
            object: null,
          },
        ],
        remainingText: "順位８９番付記１号の登記を移記",
      },
      targetHolderIds: null,
    });
  });

  it("主登記や抹消の目的は名変オブジェクトにしない", () => {
    expect(
      createHolderChangeRegistration({ ...row, rankNumber: "３７" })
    ).toBeNull();
    expect(
      createHolderChangeRegistration({
        ...row,
        registrationPurpose: "３７番登記名義人表示変更抹消",
      })
    ).toBeNull();
  });
});
