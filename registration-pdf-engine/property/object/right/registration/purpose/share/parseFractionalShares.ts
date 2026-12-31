// import type { ShareFraction } from "../../../../../../../shared/share/ShareFraction";
// import type { RightSection } from "../../../../../physical/section/right/RightSection";
// import { SectionType } from "../../../../../physical/section/SectionType";

// /** 区分ごとに分数付きの持分指定を読む。乙区と解析準備中の甲区は null を返す。 */
// export function parseFractionalShares(
//   text: string,
//   sectionType: RightSection.type,
// ): {
//   shares: readonly { holderName: string; shareFraction: ShareFraction }[];
//   remainingText: string;
// } | null {
//   switch (sectionType) {
//     case SectionType.KOU_RIGHT:
//       // ここに甲区の名義人と分数を読む処理を入れる。
//       void text;
//       return null;
//     case SectionType.OTSU_RIGHT:
//       return null;
//   }
// }
