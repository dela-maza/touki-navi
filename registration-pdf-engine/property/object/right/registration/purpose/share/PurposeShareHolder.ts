// import type { ShareFraction } from "../../../../../../../shared/share/ShareFraction";
// import type { RankAcquisition } from "../rank/RankAcquisition";
// import { readAcquisitionAtStart } from "./readAcquisitionAtStart";
// import { readFractionAtStart } from "./readFractionAtStart";
// import { removeShareQualifierAtStart } from "./removeShareQualifierAtStart";

// const HOLDER_NAME_PATTERN = /^(?<holderNames>[^（）]+?)持分/u;

// // 「１番地上権（乙某持分）抵当権設定」の持分チャンクから、外側の括弧を除いた「乙某持分」を取り出す。
// const WRAPPED_SHARE_PATTERN = /^（(?<shareText>[^（）]+?持分)）/u;

// type Holder = {
//   readonly holderName: string; // 名義人の氏名・名称
//   readonly fraction: ShareFraction | null; // 名義人の持分（甲持分２分の１，乙持分４分の１など）
//   readonly acquisition: RankAcquisition | null; // 名義人の持分を取得した区と順位（甲区◯番で登記した持分）
// };

// type HolderMatch = {
//   readonly holders: readonly Holder[];
//   readonly remainingText: string;
// };

// /** 目的欄の持分指定を、名義人ごとの分数・取得順位として保持する。 */
// export class PurposeShareHolder {
//   /** 読み取った箇所の原文と、名義人ごとの持分指定を記載順に保持する。 */
//   private constructor(
//     readonly originalText: string,
//     readonly holders: readonly Holder[],
//   ) {}

//   /** 括弧付きも含む持分指定を順に読み、持分と残りを返す。１組目が読めなければ null。 */
//   static readAtStart(text: string): {
//     readonly share: PurposeShareHolder;
//     readonly remainingText: string;
//   } | null {
//     if (!text.includes("持分")) return null;

//     const first: HolderMatch | null =
//       PurposeShareHolder.readHolderGroupAtStart(text);
//     if (first === null) return null;

//     const holders = [...first.holders];
//     let remainingText = first.remainingText;

//     // 括弧内の読点は取得順位の読み取りで消費済み。次の持分を読めたときだけ外側の読点を消費する。
//     while (remainingText.startsWith("、")) {
//       const next = PurposeShareHolder.readHolderGroupAtStart(
//         remainingText.slice("、".length),
//       );
//       if (next === null) break;

//       holders.push(...next.holders);
//       remainingText = next.remainingText;
//     }

//     const originalText = text.slice(0, text.length - remainingText.length);
//     const share = new PurposeShareHolder(originalText, holders);
//     return { share, remainingText };
//   }

//   /** 先頭から１組の持分指定を読む。名義人が読めないか、括弧内を読み切れなければ null。 */
//   private static readHolderGroupAtStart(text: string): HolderMatch | null {
//     const wrappedMatch = WRAPPED_SHARE_PATTERN.exec(text);
//     // 「（順位２番で登記した持分）」だけの場合、括弧の中身は取得順位であり、名義人名には入れない。
//     if (wrappedMatch && readAcquisitionAtStart(text) !== null) return null;

//     // 「（乙某持分）」と「乙某持分」は、どちらも「乙某持分」を同じパターンで読む。
//     const holderText = wrappedMatch?.groups?.shareText ?? text;
//     const holderMatch = HOLDER_NAME_PATTERN.exec(holderText);
//     if (!holderMatch?.groups) return null;

//     const holderNames = PurposeShareHolder.splitHolderNames(
//       holderMatch.groups.holderNames,
//     );
//     const afterHolder = holderText.slice(holderMatch[0].length);
//     const patternText = removeShareQualifierAtStart(afterHolder);

//     // 「乙某持分２分の１（順位２番で登記した持分）」では、分数を読んだ残りに取得順位が続く。
//     const fractionMatch = readFractionAtStart(patternText);
//     const afterFraction = fractionMatch?.remainingText ?? patternText;
//     const acquisitionMatch = readAcquisitionAtStart(afterFraction);

//     const fraction = fractionMatch?.fraction ?? null;
//     const acquisition = acquisitionMatch?.acquisition ?? null;
//     const holders = holderNames.map((holderName) => ({
//       holderName,
//       fraction,
//       acquisition,
//     }));

//     const remainingText = acquisitionMatch?.remainingText ?? afterFraction;
//     if (wrappedMatch === null) return { holders, remainingText };
//     if (remainingText !== "") return null;

//     // 閉じ括弧までを消費する。「（乙某持分）抵当権設定」なら残りは「抵当権設定」。
//     return { holders, remainingText: text.slice(wrappedMatch[0].length) };
//   }

//   /** 「甲、乙及び丙」のように並んだ名義人名を記載順に分ける。 */
//   private static splitHolderNames(text: string): string[] {
//     return text.split(/、|及び/u);
//   }
// }
