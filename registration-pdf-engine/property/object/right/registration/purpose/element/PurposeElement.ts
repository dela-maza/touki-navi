import type { ShareFraction } from "../../../../../../../shared/share/ShareFraction";
import type { RightActionType } from "../../../constants/ActionType";
import type { RightType } from "../../../constants/RightType";
import type { ChunkElement } from "../chunk/ChunkElement";
import type { PurposeChunk } from "../chunk/chunkPurposeText";
import type { RankAcquisition } from "../parentheses/RankAcquisition";
import type { PurposeShare } from "../PurposeShare";
import type { RankReference } from "../rank/RankReference";
import type { PurposeScope } from "../scope";
import { collectRightChain } from "./createPurposeElements";

/** 行為を含まない権利の情報を保持する。目的の対象にも使用する。 */
export class BaseElement {
  /**
   * 元のチャンクと、権利に属する値を保持する。
   * @param chunks この権利に属する記載順のチャンク。
   * @param rankRef 順位の指定。なければ null。
   * @param rightType 権利の種類。完成した要素では必須。
   * @param scope 全部・一部の指定。なければ null。
   * @param fraction 分数の指定。なければ null。
   * @param acquisition 括弧内の取得順位。なければ null。
   * @param share 持分の指定。なければ null。
   */
  constructor(
    readonly chunks: readonly PurposeChunk[],
    readonly rankRef: RankReference | null,
    readonly rightType: RightType,
    readonly scope: PurposeScope | null,
    readonly fraction: ShareFraction | null,
    readonly acquisition: RankAcquisition | null,
    readonly share: PurposeShare | null,
  ) {}
}

/** 今回の目的の主となる権利と行為、および対象となる権利を保持する。 */
export class PurposeElement extends BaseElement {
  /**
   * 主となる権利に行為と対象を加える。
   * @param base 主となる権利の共通情報。
   * @param actionType この目的で行う行為。
   * @param targets 行為の対象となる権利。対象がなければ空配列。
   */
  constructor(
    base: BaseElement,
    readonly actionType: RightActionType,
    readonly targets: readonly BaseElement[] = [],
  ) {
    super(
      base.chunks,
      base.rankRef,
      base.rightType,
      base.scope,
      base.fraction,
      base.acquisition,
      base.share,
    );
  }
}

/**
 * 権利と行為のある要素を ActionRight とし、読点を挟まない権利の連鎖では
 * 末尾より前の要素を TargetRight として付与する。
 * @param chunkElements 記載順のチャンク要素。
 * @returns 戻り値はない。
 */
export function assignRightKinds(chunkElements: readonly ChunkElement[]): void {
  for (let index = 0; index < chunkElements.length; index++) {
    const element = chunkElements[index];

    if (element.rightType !== null && element.actionType !== null) {
      element.assignRightKind("ActionRight");
      continue;
    }

    const chain = collectRightChain(chunkElements, index);
    if (chain === null) continue;

    for (const target of chain.slice(0, -1)) {
      target.assignRightKind("TargetRight");
    }
    chain[chain.length - 1].assignRightKind("ActionRight");
    index += chain.length - 1;
  }
}

