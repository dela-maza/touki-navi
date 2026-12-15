import { describe, expect, it } from "vitest";
import { SectionType } from "../../../../physical/section/SectionType";
import { ActionType } from "../../constants/ActionType";
import { RightType } from "../../constants/RightType";
import { getPurposeTags } from "./getPurposeTags";

describe("getPurposeTags", () => {
  it("甲区の所有権移転と持分移転を所有権として扱う", () => {
    expect(getPurposeTags("所有権移転", SectionType.KOU_RIGHT)).toEqual([
      { kind: "right", value: RightType.OWNERSHIP },
      { kind: "action", value: ActionType.TRANSFER },
    ]);
    expect(getPurposeTags("安藤幸男持分全部移転", SectionType.KOU_RIGHT)).toEqual([
      { kind: "right", value: RightType.OWNERSHIP },
      { kind: "action", value: ActionType.TRANSFER },
    ]);
  });

  it("甲区の所有権更正を変更と区別して拾う", () => {
    expect(getPurposeTags("１番所有権更正", SectionType.KOU_RIGHT)).toEqual([
      { kind: "right", value: RightType.OWNERSHIP },
      { kind: "action", value: ActionType.CORRECTION },
    ]);
  });

  it("甲区・乙区に共通する名変を拾う", () => {
    expect(getPurposeTags("２９番登記名義人住所変更", SectionType.KOU_RIGHT)).toEqual([
      { kind: "action", value: ActionType.HOLDER_CHANGE },
    ]);
    expect(getPurposeTags("３番登記名義人氏名更正", SectionType.OTSU_RIGHT)).toEqual([
      { kind: "action", value: ActionType.HOLDER_CORRECTION },
    ]);
  });

  it("抹消を優先し、根抵当権を抵当権と取り違えない", () => {
    expect(getPurposeTags("３番登記名義人住所変更抹消", SectionType.KOU_RIGHT)).toEqual([
      { kind: "action", value: ActionType.CANCELLATION },
    ]);
    expect(getPurposeTags("根抵当権設定", SectionType.OTSU_RIGHT)).toEqual([
      { kind: "right", value: RightType.REVOLVING_MORTGAGE },
      { kind: "action", value: ActionType.ESTABLISHMENT },
    ]);
    expect(getPurposeTags("質権更正", SectionType.OTSU_RIGHT)).toEqual([
      { kind: "right", value: RightType.PLEDGE },
      { kind: "action", value: ActionType.CORRECTION },
    ]);
  });
});
