import { describe, expect, it } from "vitest";
import { SectionType } from "../../../../physical/section/SectionType";
import { createRightTableRow } from "../../../../physical/section/right/RightTableRow";
import { TableFrame } from "../../../../physical/frame/TableFrame";
import { RightSection } from "../../../../physical/section/right/RightSection";
import { RightRegistration } from "../RightRegistration";

function createRow(
  rank: string,
  purpose: string,
  sectionType: RightSection["sectionType"],
) {
  const rawRow = createRightTableRow([rank, purpose, "", ""]);
  const rows = rank.startsWith("付記")
    ? [createRightTableRow(["１", "", "", ""]), rawRow]
    : [rawRow];
  const section = new RightSection("", sectionType, new TableFrame(rows));
  return RightRegistration.fromSection(section)!.rows.at(-1)!;
}

describe("RightRegistrationRow.createRight", () => {
  it("甲区の所有権保存を権利モデルの生成対象にする", () => {
    const sectionType = SectionType.KOU_RIGHT;
    expect(createRow("１", "所有権保存", sectionType).isRightCreation()).toBe(
      true,
    );
    expect(createRow("２", "所有権移転", sectionType).isRightCreation()).toBe(
      false,
    );
    expect(createRow("３", "差押", sectionType).isRightCreation()).toBe(false);
    expect(
      createRow("４", "３番差押登記抹消", sectionType).isRightCreation(),
    ).toBe(false);
    expect(
      createRow(
        "付記１号",
        "２番登記名義人住所変更",
        sectionType,
      ).isRightCreation(),
    ).toBe(false);
  });

  it("乙区の保存・設定・質入を権利モデルの生成対象にする", () => {
    const sectionType = SectionType.OTSU_RIGHT;
    expect(createRow("１", "地上権設定", sectionType).isRightCreation()).toBe(
      true,
    );
    expect(
      createRow(
        "付記１号",
        "１番地上権抵当権設定",
        sectionType,
      ).isRightCreation(),
    ).toBe(true);
    expect(
      createRow("付記２号", "抵当権移転", sectionType).isRightCreation(),
    ).toBe(false);
    expect(
      createRow("２", "不動産売買先取特権保存", sectionType).isRightCreation(),
    ).toBe(true);
    expect(
      createRow("付記３号", "１番抵当権質入", sectionType).isRightCreation(),
    ).toBe(true);
  });
});
