import type {
  JointCollateralSection,
  OwnerSection,
  RightSection,
  TitleSection,
} from "./physical/section";
import {
  createTitleSection,
  detectPropertySectionType,
  FixFrame,
  JointCollateralSection as JointCollateralSectionClass,
  OwnerSection as OwnerSectionClass,
  RightSection as RightSectionClass,
  SectionType,
} from "./physical/section";
import { Registration } from "../registration/Registration";
import { removeSpaces } from "../../shared/text/removeSpaces";
import { stringifyRegistrationJson } from "../registration/stringifyRegistrationJson";
import { NormalizedPdfParser } from "../pdf/parser/NormalizedPdfParser";
import { pickPropertyNumber } from "./pickPropertyNumber";

/** 登記簿全体の不動産種別。 */
export const PropertyRegistrationType = {
  LAND: "一般土地",
  BUILDING: "主たる建物",
  CONDOMINIUM: "区分建物",
  CONDOMINIUM_WITH_SITE_RIGHT: "敷地権付区分建物",
} as const;

export type PropertyRegistrationType =
  (typeof PropertyRegistrationType)[keyof typeof PropertyRegistrationType];

/*------------------------------------------------------------------------------------
 * 不動産登記謄本
 *------------------------------------------------------------------------------------*/
export class PropertyRegistration extends Registration {
  // 不動産番号
  readonly propertyNumber: FixFrame;

  // 不動産種別（一般土地・主たる建物・区分建物・敷地権付区分建物）
  readonly propertyRegistrationType: PropertyRegistrationType;

  // 表題部（土地の表示・建物の表示・敷地権の表示...）
  readonly titleSections: readonly TitleSection[];

  // 所有者
  readonly ownerSection: OwnerSection | null;

  // 権利部甲区
  readonly kouSection: RightSection | null;

  // 権利部乙区
  readonly otsuSection: RightSection | null;

  // 共同担保目録（1つの登記簿に複数含まれる）
  readonly jointCollateralSections: readonly JointCollateralSection[];

  /*-----------------------------------------------------------------------------------
   *  コンストラクター
   *----------------------------------------------------------------------------------*/
  constructor(
    rawPdfText: string,
    propertyRegistrationType: PropertyRegistrationType,
    titleSections: readonly TitleSection[],
    ownerSection: OwnerSection | null,
    kouSection: RightSection | null,
    otsuSection: RightSection | null,
    jointCollateralSections: readonly JointCollateralSection[],
  ) {
    super(rawPdfText);
    const propertyNumberResult = pickPropertyNumber(this.rawPdfText);
    if (!propertyNumberResult.ok) {
      throw new Error(propertyNumberResult.error.message);
    }
    this.propertyNumber = new FixFrame(
      "不動産番号",
      propertyNumberResult.value,
    );
    this.propertyRegistrationType = propertyRegistrationType;
    this.titleSections = titleSections;
    this.ownerSection = ownerSection;
    this.kouSection = kouSection;
    this.otsuSection = otsuSection;
    this.jointCollateralSections = jointCollateralSections;
  }

  /*-----------------------------------------------------------------------------------
   *  正規化済みPDFから不動産登記と各Sectionを生成する。
   *----------------------------------------------------------------------------------*/
  static fromNormalizedPdfText(
    normalizedPdfText: string,
  ): PropertyRegistration {
    // 登記簿の不動産種別(LAND, BUILDING...)
    const propertyRegistrationType =
      PropertyRegistration.detectPropertyRegistrationType(normalizedPdfText);

    if (propertyRegistrationType === null) {
      throw new Error("不動産登記の種別を判定できません。");
    }

    const { rawSectionTexts } = NormalizedPdfParser.parse(normalizedPdfText);

    // 表題部
    const titleSections: TitleSection[] = [];
    // 所有者部
    let ownerSection: OwnerSection | null = null;
    // 権利部甲区
    let kouSection: RightSection | null = null;
    // 権利部乙区
    let otsuSection: RightSection | null = null;
    // 共同担保目録
    const jointCollateralSections: JointCollateralSection[] = [];

    for (const rawSectionText of rawSectionTexts) {
      const sectionType = detectPropertySectionType(rawSectionText);

      switch (sectionType) {
        case "表題部":
          titleSections.push(createTitleSection(rawSectionText));
          break;

        case "所有者":
          ownerSection = OwnerSectionClass.fromRawSectionText(rawSectionText);
          break;

        case "権利部甲区":
          kouSection = RightSectionClass.fromRawSectionText(
            rawSectionText,
            SectionType.KOU_RIGHT,
          );
          break;

        case "権利部乙区":
          otsuSection = RightSectionClass.fromRawSectionText(
            rawSectionText,
            SectionType.OTSU_RIGHT,
          );
          break;

        case "共同担保目録":
          jointCollateralSections.push(
            JointCollateralSectionClass.fromRawSectionText(rawSectionText),
          );
          break;
      }
    }

    return new PropertyRegistration(
      normalizedPdfText,
      propertyRegistrationType,
      titleSections,
      ownerSection,
      kouSection,
      otsuSection,
      jointCollateralSections,
    );
  }

  /*-----------------------------------------------------------------------------------
   *  登記簿の不動産種別(LAND , BUILDING...)を返す
   *----------------------------------------------------------------------------------*/
  static detectPropertyRegistrationType(
    rawPdfText: string,
  ): PropertyRegistrationType | null {
    const normalizedText = removeSpaces(rawPdfText);
    const hasTitleSection = (title: string) =>
      normalizedText.includes(`┃表題部（${title}）`);

    // 敷地権の表示がある場合、関連する三つの表示が必要。
    if (hasTitleSection("敷地権の表示")) {
      if (
        hasTitleSection("一棟の建物の表示") &&
        hasTitleSection("専有部分の建物の表示") &&
        hasTitleSection("敷地権の目的である土地の表示")
      ) {
        return "敷地権付区分建物";
      }
      return null;
    }

    // 区分建物には両方の表示が必要。片方だけなら他の種別にはしない。
    const hasWholeBuilding = hasTitleSection("一棟の建物の表示");
    const hasExclusivePart = hasTitleSection("専有部分の建物の表示");
    if (hasExclusivePart || hasWholeBuilding) {
      return hasExclusivePart && hasWholeBuilding ? "区分建物" : null;
    }

    if (hasTitleSection("土地の表示")) {
      return "一般土地";
    }

    if (
      hasTitleSection("建物の表示") ||
      hasTitleSection("主である建物の表示")
    ) {
      return PropertyRegistrationType.BUILDING;
    }

    return null;
  }

  /*-----------------------------------------------------------------------------------
   *  解析結果を確認用JSONへ変換する。
   *----------------------------------------------------------------------------------*/
  toJson(includeRawText = false): string {
    return stringifyRegistrationJson(this, includeRawText);
  }
}
