import { describe, expect, it } from "vitest";
import { SectionType } from "../../../section/SectionType";
import { ActionType } from "../../../object/right/constants/ActionType";
import { RightType } from "../../../object/right/constants/RightType";
import { Purpose } from "./Purpose";

describe("Purpose.getTags", () => {
  it("甲区の所有権移転と持分移転を所有権として扱う", () => {
    expect(Purpose.fromText("所有権移転").getTags(SectionType.KOU_RIGHT)).toEqual([
      { kind: "right", value: RightType.OWNERSHIP },
      { kind: "action", value: ActionType.TRANSFER },
    ]);
    expect(Purpose.fromText("安藤幸男持分全部移転").getTags(SectionType.KOU_RIGHT)).toEqual([
      { kind: "right", value: RightType.OWNERSHIP },
      { kind: "action", value: ActionType.TRANSFER },
    ]);
  });

  it("甲区の所有権更正を変更と区別して拾う", () => {
    expect(Purpose.fromText("１番所有権更正").getTags(SectionType.KOU_RIGHT)).toEqual([
      { kind: "right", value: RightType.OWNERSHIP },
      { kind: "action", value: ActionType.CORRECTION },
    ]);
  });

  it("甲区・乙区に共通する名変を拾う", () => {
    expect(Purpose.fromText("２９番登記名義人住所変更").getTags(SectionType.KOU_RIGHT)).toEqual([
      { kind: "action", value: ActionType.HOLDER_CHANGE },
    ]);
    expect(Purpose.fromText("３番登記名義人氏名更正").getTags(SectionType.OTSU_RIGHT)).toEqual([
      { kind: "action", value: ActionType.HOLDER_CORRECTION },
    ]);
  });

  it("抹消を優先し、根抵当権を抵当権と取り違えない", () => {
    expect(Purpose.fromText("３番登記名義人住所変更抹消").getTags(SectionType.KOU_RIGHT)).toEqual([
      { kind: "action", value: ActionType.CANCELLATION },
    ]);
    expect(Purpose.fromText("根抵当権設定").getTags(SectionType.OTSU_RIGHT)).toEqual([
      { kind: "right", value: RightType.REVOLVING_MORTGAGE },
      { kind: "action", value: ActionType.ESTABLISHMENT },
    ]);
    expect(Purpose.fromText("質権更正").getTags(SectionType.OTSU_RIGHT)).toEqual([
      { kind: "right", value: RightType.PLEDGE },
      { kind: "action", value: ActionType.CORRECTION },
    ]);
  });
});
