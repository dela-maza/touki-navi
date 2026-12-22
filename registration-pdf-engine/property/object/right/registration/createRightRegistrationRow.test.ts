import { describe, expect, it } from "vitest";
import { createReceiptRecord } from "../../../physical/section/right/ReceiptRecord";
import {
  createRightTableRow,
  type RightTableRow,
} from "../../../physical/section/right/RightTableRow";
import { SectionType } from "../../../physical/section/SectionType";
import { TableFrame } from "../../../physical/frame/TableFrame";
import { RightSection } from "../../../physical/section/right/RightSection";
import { RightRegistration } from "./RightRegistration";

const mainRow = createRightTableRow([
  "１",
  "所有権移転",
  "平成３年５月１６日↩第９７６１号",
  "原因　平成３年５月１６日売買↩所有者　川崎市宮前区宮前平三丁目９番地１９↩　甲某",
]);

function registration(
  sectionType: RightSection["sectionType"],
  ...rows: RightTableRow[]
) {
  return RightRegistration.fromSection(
    new RightSection("", sectionType, new TableFrame(rows)),
  );
}

describe("RightRegistration.fromSection の行解析", () => {
  it("原文を保持し、四列の解析結果を作る", () => {
    expect(registration(SectionType.KOU_RIGHT, mainRow)?.rows[0]).toMatchObject(
      {
        row: mainRow,
        rank: { value: ["１"], isCanceled: false },
        purpose: {
          originalText: "所有権移転",
          rightType: "所有権",
          action: { type: "移転" },
        },
        model: { kind: "right", value: { kind: "所有権" } },
        receipt: {
          original: "平成３年５月１６日↩第９７６１号",
          date: "平成３年５月１６日",
          number: "９７６１",
        },
        matterRecord: {
          records: {
            原因: "平成３年５月１６日売買",
            所有者: "川崎市宮前区宮前平三丁目９番地１９↩　甲某",
          },
        },
      },
    );
  });

  it("付記登記の順位を読み取る", () => {
    const row = { ...mainRow, rankNumber: "付記２号の付記１号" };
    expect(
      registration(SectionType.KOU_RIGHT, mainRow, row)?.rows[1].rank.value,
    ).toEqual(["２", "１"]);
  });

  it("順位番号欄の下線記号を保持し、抹消済みとして扱う", () => {
    const row = { ...mainRow, rankNumber: "_１_" };
    expect(registration(SectionType.KOU_RIGHT, row)?.rows[0]).toMatchObject({
      rank: {
        originalText: "_１_",
        value: ["１"],
        isCanceled: true,
      },
    });
  });

  it("未対応の目的と解析できない受付欄でも原文を残す", () => {
    const row = {
      ...mainRow,
      registrationPurpose: "抵当権設定",
      receipt: createReceiptRecord(""),
    };
    expect(registration(SectionType.OTSU_RIGHT, row)?.rows[0]).toMatchObject({
      purpose: {
        originalText: "抵当権設定",
        rightType: "抵当権",
        action: { type: "設定" },
      },
      model: null,
      receipt: null,
    });
  });

  it("順位番号を解析できない行は作らない", () => {
    expect(
      registration(SectionType.KOU_RIGHT, { ...mainRow, rankNumber: "" }),
    ).toBeNull();
  });
});
