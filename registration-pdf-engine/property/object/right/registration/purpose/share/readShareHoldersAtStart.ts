import { ShareFraction } from "../../../../../../../shared/share/ShareFraction";
import type { RightSection } from "../../../../../physical/section/right/RightSection";
import { RankReference } from "../RankReference";
import type { Scope } from "../Scope";

const HOLDER_FRACTION_AT_START =
  /^(?<holderName>[^、（）]+?)持分(?<shareFraction>[０-９]+分の[０-９]+)/u;

// (?!、) は否定先読み。直後に「、」がある「持分」では止まらず、読点自体は消費しない。
// "甲某持分、乙某持分（順位２０番で登記した持分）" では、最初の "持分" は直後が "、" なので通過し、
// ２つ目の "持分" は直後が "（" なのでマッチ
const TARGET_SHARE_PATTERN = /^(?<holders>[^（）]+?)持分(?!、)/u;

/** 目的欄で指定された名義人と、明記された分数。 */
// "甲某持分４分の１、乙某持分４分の１"
// { name: "甲某", fraction: ShareFraction.fromText("４分の１") },
// { name: "乙某", fraction: ShareFraction.fromText("４分の１") },
export type ShareHolder = {
  readonly name: string;
  readonly fraction: ShareFraction | null;
};

/** 名義人と、取得順位で指定された持分の範囲。 */
export type PurposeShare = {
  readonly holders: readonly ShareHolder[];
  readonly sectionType: RightSection.type | null;
  readonly rankRefs: readonly RankReference[];
  readonly scope: Scope | null;
};

/** 先頭の持分指定と残りを返す。名義人も取得順位も読めなければ null。 */
export function readShareAtStart(text: string): {
  readonly share: PurposeShare;
  readonly remainingText: string;
} | null {
  const holderMatch = readShareHoldersAtStart(text);
  const afterHolders = holderMatch?.remainingText ?? text;
  const acquisitionMatch =
    RankReference.readShareAcquisitionAtStart(afterHolders);
  if (holderMatch === null && acquisitionMatch === null) return null;

  const acquisition = acquisitionMatch?.acquisition;
  return {
    share: {
      holders: holderMatch?.holders ?? [],
      sectionType: acquisition?.sectionType ?? null,
      rankRefs: acquisition?.rankRefs ?? [],
      scope: acquisition?.scope ?? null,
    },
    remainingText: acquisitionMatch?.remainingText ?? afterHolders,
  };
}

type ShareHolderMatch = {
  readonly holders: readonly ShareHolder[];
  readonly remainingText: string;
};

/** 先頭の持分指定から名義人と分数、残りを返す。名義人の指定を読めなければ null。 */
export function readShareHoldersAtStart(text: string): ShareHolderMatch | null {
  // 分数の手前で持分を切らないよう、分数付きの書式("甲某持分４分の１、乙某持分４分の１")を先に試す。
  const fractionalHolders = readFractionalHolders(text);
  if (fractionalHolders !== null) return fractionalHolders;

  // 分数付きの書式がなければ、分数なしの書式("甲某、乙某持分")を試す。
  const shareMatch = TARGET_SHARE_PATTERN.exec(text);
  if (!shareMatch?.groups) return null;

  // 「甲某、乙某持分」も「甲某持分、乙某持分」も名義人を２人に分ける。
  const holders = shareMatch.groups.holders.split("、").map((name) => ({
    name: name.replace(/持分$/u, ""),
    fraction: null,
  }));

  return { holders, remainingText: text.slice(shareMatch[0].length) };
}

/** 先頭から名義人と分数の組を読み、残りを返す。読点で続く組を読み切れなければ null。 */
// "甲某持分４分の１、乙某持分４分の１"
// { name: "甲某", fraction: ShareFraction.fromText("４分の１") },
// { name: "乙某", fraction: ShareFraction.fromText("４分の１") },
function readFractionalHolders(text: string): ShareHolderMatch | null {
  const holders: ShareHolder[] = [];
  let remainingText = text;

  while (true) {
    // 甲某持分４分の１、乙某持分４分の１一部移転
    const match = HOLDER_FRACTION_AT_START.exec(remainingText);
    if (!match?.groups) return null;

    const { holderName, shareFraction } = match.groups;
    // 分数なしの「甲某持分」を越えて、後続の権利の分数まで拾った場合は戻す。
    if (holderName.includes("持分")) return null;

    const fraction = ShareFraction.fromText(shareFraction);
    if (fraction === null) return null;

    holders.push({ name: holderName, fraction });
    remainingText = remainingText.slice(match[0].length);
    if (!remainingText.startsWith("、")) return { holders, remainingText };

    remainingText = remainingText.slice("、".length);
  }
}
