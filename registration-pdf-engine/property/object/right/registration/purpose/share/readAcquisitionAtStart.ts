import { RankAcquisition } from "../rank/RankAcquisition";

/** 先頭の取得順位指定を RankAcquisition に渡し、取得順位と残りを返す。読めなければ null。 */
export function readAcquisitionAtStart(text: string): {
  readonly acquisition: RankAcquisition;
  readonly remainingText: string;
} | null {
  return RankAcquisition.readAtStart(text);
}
