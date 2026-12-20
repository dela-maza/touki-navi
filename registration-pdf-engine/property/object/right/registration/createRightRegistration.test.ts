import { describe, expect, it } from "vitest";
import {
  createRightTableRow,
  type RightTableRow,
} from "../../../physical/section/right/RightTableRow";
import { TableFrame } from "../../../physical/frame/TableFrame";
import { SectionType } from "../../../physical/section/SectionType";
import { RightSection } from "../../../physical/section/right/RightSection";
import { createRightRegistration } from "./createRightRegistration";

function row(rankNumber: string): RightTableRow {
  return createRightTableRow([
    rankNumber,
    "所有権移転",
    "平成３年５月１６日↩第９７６１号",
    "原因　平成３年５月１６日売買",
  ]);
}

function section(rows: readonly RightTableRow[]): RightSection {
  return new RightSection("", SectionType.KOU_RIGHT, new TableFrame(rows));
}

describe("createRightRegistration", () => {
  it("指定行が属する主登記を返す", () => {
    const registration = createRightRegistration(
      section([
        row("７（あ）"),
        row("付記２号"),
        row("付記２号の付記３号"),
        row("７（い）"),
        row("付記１号"),
      ]),
    )!;

    expect(registration.findMainRow(0)).toBe(registration.rows[0]);
    expect(registration.findMainRow(1)).toBe(registration.rows[0]);
    expect(registration.findMainRow(2)).toBe(registration.rows[0]);
    expect(registration.findMainRow(4)).toBe(registration.rows[3]);
    expect(registration.findMainRow(5)).toBeNull();
  });

  it("指定行の主登記と配下の付記行を登記簿順に返す", () => {
    const registration = createRightRegistration(
      section([
        row("７（あ）"),
        row("付記２号"),
        row("付記２号の付記３号"),
        row("付記４号"),
        row("７（い）"),
      ]),
    )!;

    expect(registration.getMainRowAndDescendants(0)).toEqual(registration.rows.slice(0, 4));
    expect(registration.getMainRowAndDescendants(2)).toEqual(registration.rows.slice(0, 4));
    expect(registration.getMainRowAndDescendants(4)).toEqual([registration.rows[4]]);
    expect(registration.getMainRowAndDescendants(5)).toEqual([]);
  });

  it("主登記が変わるたびに付記の ID の起点を更新する", () => {
    const registration = createRightRegistration(
      section([
        row("１"),
        row("付記１号"),
        row("付記１号の付記１号"),
        row("付記１号の付記１号の付記４号"),
        row("付記２号"),
        row("２"),
        row("付記１号"),
      ]),
    );

    expect(registration?.rows.map((row) => row.createId())).toEqual([
      "１",
      "１-１",
      "１-１-１",
      "１-１-１-４",
      "１-２",
      "２",
      "２-１",
    ]);
  });

  it("主登記と付記の同順位記号を行 ID に残す", () => {
    const registration = createRightRegistration(
      section([
        row("１（あ）"),
        row("付記１号"),
        row("付記１号（あ）"),
        row("付記１号（あ）の付記２号（い）"),
      ]),
    );

    expect(registration?.rows.map((row) => row.createId())).toEqual([
      "１（あ）",
      "１（あ）-１",
      "１（あ）-１（あ）",
      "１（あ）-１（あ）-２（い）",
    ]);
  });

  it("孤立した付記や解析できない行を黙って落とさない", () => {
    expect(createRightRegistration(section([row("付記１号")]))).toBeNull();
    expect(createRightRegistration(section([row("１"), row("")]))).toBeNull();
  });

  it("順位番号のない余白行を飛ばし、後続の登記行を残す", () => {
    const margin = createRightTableRow([
      "",
      "[margin]",
      "[margin]",
      "移記の注記",
    ]);
    const deletedMargin = createRightTableRow([
      "",
      "[deletedMargin]",
      "[margin]",
      "抹消の注記",
    ]);
    const rightSection = section([row("１"), margin, deletedMargin, row("２")]);
    const registration = createRightRegistration(rightSection);

    expect(registration?.rows.map((row) => row.createId())).toEqual([
      "１",
      "２",
    ]);
    expect(registration?.rows.map((row) => row.id)).toEqual([0, 1]);
    expect(rightSection.tableFrame.rows.slice(1, 3)).toEqual([
      margin,
      deletedMargin,
    ]);
  });

  it("同じ順位の位置が二度現れたら生成を止める", () => {
    expect(
      createRightRegistration(
        section([row("１"), row("付記１号"), row("付記１号")]),
      ),
    ).toBeNull();
  });

  it("付記の位置と配列内の連番を別々に保持する", () => {
    const registration = createRightRegistration(
      section([row("７"), row("付記２号")]),
    );

    expect(registration?.getItemById(0)).toBe(registration?.rows[0]);
    expect(registration?.getItemById(1)?.rankLocation).toEqual(["７", "２"]);
    expect(registration?.getItemById(1)?.createId()).toBe("７-２");
    expect(registration?.getItemById(2)).toBeNull();
  });
});
