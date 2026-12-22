import type { MatterRecord } from "../../../physical/section/right/MatterRecord";
import type { RightType } from "../constants/RightType";
import type { RegisteredHolder } from "../registered-person/RegisteredHolder";
import { createRegisteredHolder } from "../registered-person/createRegisteredHolder";
import { Cause } from "../registration/matter/cause/Cause";

/** 登記された権利の種類ごとの情報を表す基底クラス。 */
export abstract class Right {
  abstract readonly kind: RightType;
  abstract readonly requiredMatterKeys: readonly string[]; // 必要的登記事項
  abstract readonly optionalMatterKeys: readonly string[]; // 任意的登記事項
  readonly requiredRecord: Readonly<Record<string, string | undefined>>;
  readonly optionalRecord: Readonly<Record<string, string | undefined>>;
  readonly registeredHolders: readonly RegisteredHolder[]; // 名義人配列
  readonly cause: Cause | null;

  /** 名義人と原因を保持し、指定された登記事項を読み取る。原因の記載がなければ cause は null。 */
  protected constructor(
    registeredHolders: readonly RegisteredHolder[],
    causeText: string | undefined,
    requiredMatterKeys: readonly string[],
    optionalMatterKeys: readonly string[],
    matter?: MatterRecord,
  ) {
    // 登録名義人の配列をコピーして保持する。外部からの変更を防ぐ。
    this.registeredHolders = [...registeredHolders];
    // 原因欄の先頭から和暦日付を読み取り、原因欄が未記載か空欄なら null を返す。
    this.cause = Cause.fromText(causeText);
    this.requiredRecord = Right.readMatterItems(matter, requiredMatterKeys);
    this.optionalRecord = Right.readMatterItems(matter, optionalMatterKeys);
  }

  /** 指定された項目名を順に探して名義人を読み取る。読み取れなければ null。 */
  protected static readHolders(
    matter: MatterRecord,
    holderKeys: readonly string[],
  ): RegisteredHolder[] | null {
    for (const key of holderKeys) {
      // ["所有者", "共有者"] などの項目名を順に探す。最初に見つかった項目の値を使う。
      const holderText = matter.records[key];
      if (holderText !== undefined) {
        return createRegisteredHolder(holderText);
      }
    }

    return null;
  }

  /** 指定された項目のうち、登記事項欄にある値だけを返す。 */
  private static readMatterItems(
    matter: MatterRecord | undefined,
    keys: readonly string[],
  ): Readonly<Record<string, string | undefined>> {
    if (matter === undefined) return {};

    const entries: [string, string][] = [];
    for (const key of keys) {
      const value = matter.records[key];
      if (value !== undefined) entries.push([key, value]);
    }

    return Object.fromEntries(entries);
  }
}
