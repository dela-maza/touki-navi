import { HolderChange } from "../holder-change/HolderChange";
import type { Right } from "./Right";

/** 登記行一件から生成した権利または名変のモデル。 */
export type RightModel =
  | { readonly kind: "right"; readonly value: Right }
  | { readonly kind: "holderChange"; readonly value: HolderChange };
