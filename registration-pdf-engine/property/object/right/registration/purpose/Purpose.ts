import { removeSpacesAndLineBreaks } from "../../../../../../shared/text/removeSpaces";
import { ActionType, findActionAtEnd } from "../../constants/ActionType";
import { RightType, findRightAtEnd } from "../../constants/RightType";
import { SectionType } from "../../../../physical/section/SectionType";
import type { RightSection } from "../../../../physical/section/right/RightSection";
import type { Rank } from "../rank/Rank";
import { Action } from "./Action";
import { Scope } from "./Scope";

/** 登記の目的欄の原文を保持する。 */
export class Purpose {
  /** 原文と読み取り結果を保持する。動作や移転範囲を判定できなければ、それぞれ null。 */
  private constructor(
    readonly originalText: string,
    readonly rightType: RightType | null = null,
    readonly action: Action | null = null,
    readonly scope: Scope | null = null,
    readonly targetRightType: RightType | null = null,
    readonly targetRankText: string | null = null,
  ) {}

  /** 原文を保持し、目的欄から動作、権利の種類、対象の権利と順位、移転範囲を読み取る。 */
  static fromText(
    originalText: string,
    sectionType: RightSection["sectionType"],
    rank: Rank,
  ): Purpose {
    const text = removeSpacesAndLineBreaks(originalText);
    // 何番地上権抵当権設定　→ 抵当権
    const actionType = Purpose.getActionType(text);
    const action = actionType === null ? null : new Action(actionType);
    // 何番地上権抵当権設定　→　{ 抵当権, 地上権, 何番 }
    const { rightType, targetRightType, targetRankText } = Purpose.parseRights(
      text,
      actionType,
      sectionType,
      rank,
    );
    const scope = Scope.fromText(text, actionType, rightType);

    return new Purpose(
      originalText,
      rightType,
      action,
      scope,
      targetRightType,
      targetRankText,
    );
  }

  /** 末尾の動作語を読み、名義人の変更・更正は専用の動作として返す。抹消は末尾を優先し、その他の動作が複数ある場合は null。 */
  private static getActionType(text: string): ActionType | null {
    // 所有権移転　→　所有移転
    const action = findActionAtEnd(text);
    if (action === null || action === ActionType.CANCELLATION) return action;

    const textBeforeAction = text.slice(0, -action.length);
    const hasAnotherAction = Object.values(ActionType).some((candidate) =>
      textBeforeAction.includes(candidate),
    );

    if (hasAnotherAction) return null;

    if (textBeforeAction.includes("登記名義人")) {
      if (action === ActionType.CHANGE) return ActionType.HOLDER_CHANGE;
      if (action === ActionType.CORRECTION) return ActionType.HOLDER_CORRECTION;
    }

    return action;
  }

  /** purpose(目的欄)から、この行の権利と対象の権利・順位を読み取る。 */
  private static parseRights(
    text: string,
    actionType: ActionType | null,
    sectionType: RightSection["sectionType"],
    rank: Rank,
  ): {
    rightType: RightType | null;
    targetRightType: RightType | null;
    targetRankText: string | null;
  } {
    if (actionType === null) {
      return { rightType: null, targetRightType: null, targetRankText: null };
    }

    const { rightType, explicitRightType } = Purpose.getRightType(
      text,
      actionType,
      sectionType,
      rank,
    );

    const { targetRightType, targetRankText } = Purpose.getTarget(
      text,
      actionType,
      explicitRightType,
    );

    return { rightType, targetRightType, targetRankText };
  }

  /**
   * 動作の直前に明示された権利名と、明示がなければ推定した権利名を返す。
   * 原文に権利名がなければ explicitRightType は null、推定もできなければ rightType も null。
   */
  private static getRightType(
    text: string,
    actionType: ActionType,
    sectionType: RightSection["sectionType"],
    rank: Rank,
  ): {
    rightType: RightType | null;
    explicitRightType: RightType | null;
  } {
    const textBeforeAction = text.slice(0, -actionType.length);
    const explicitRightType = findRightAtEnd(textBeforeAction);
    // 所有権の場合は、明示されていなくても甲区の主登記で移転なら所有権と判断する。
    const rightType =
      explicitRightType ??
      Purpose.inferRightType(actionType, sectionType, rank);

    return { rightType, explicitRightType };
  }

  /** 甲区の主登記で動作が移転なら、省略された権利名を所有権と判断する。 */
  private static inferRightType(
    action: ActionType | null,
    sectionType: RightSection["sectionType"],
    rank: Rank,
  ): RightType | null {
    if (
      sectionType === SectionType.KOU_RIGHT &&
      rank.isMain &&
      action === ActionType.TRANSFER
    ) {
      return RightType.OWNERSHIP;
    }

    return null;
  }

  /**
   * アクションと登記される権利名を外し、対象の権利名と順位を返す。
   * 「１番地上権抵当権設定」なら地上権と１番を返す。
   * 「１番付記２号地上権抵当権設定」なら地上権と１番付記２号を返す。
   * 「抵当権設定」のように特定できない項目は null。
   */
  private static getTarget(
    text: string,
    actionType: ActionType,
    explicitRightType: RightType | null,
  ): {
    targetRightType: RightType | null;
    targetRankText: string | null;
  } {
    if (explicitRightType === null) {
      return { targetRightType: null, targetRankText: null };
    }
    const suffixLength = actionType.length + explicitRightType.length;
    const targetText = text.slice(0, -suffixLength);
    const targetRightType = findRightAtEnd(targetText);
    if (targetRightType === null) {
      return { targetRightType: null, targetRankText: null };
    }

    // 目的物の順位指定は、権利名の手前にある。権利名の手前が順位指定の書式に合わなければ null。
    // １番地上権 → １番
    const rankText = targetText.slice(0, -targetRightType.length);
    const targetRankText = /^[０-９]+番(?:付記[０-９]+号)*$/.test(rankText)
      ? rankText
      : null;

    return { targetRightType, targetRankText };
  }
}
