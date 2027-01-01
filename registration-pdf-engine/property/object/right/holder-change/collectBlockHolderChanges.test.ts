import { describe, expect, it } from "vitest";
import type { RightModel } from "../model/RightModel";
import { collectBlockHolderChanges } from "../registration/resolveValidHolders";
import { HolderChange } from "./HolderChange";

describe("collectBlockHolderChanges", () => {
  it("名変だけを新しい順に返す", () => {
    const oldChange = new HolderChange("住所", "熊本市１番地", null, null, {});
    const newChange = new HolderChange("住所", "熊本市３番地", null, null, {});
    const models: readonly (RightModel | null)[] = [
      null,
      { kind: "holderChange", value: oldChange },
      null,
      { kind: "holderChange", value: newChange },
    ];

    expect(collectBlockHolderChanges(models).map((change) => change.address)).toEqual([
      "熊本市３番地",
      "熊本市１番地",
    ]);
  });
});
