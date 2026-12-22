import { PropertyRegistrationType, type PropertyRegistration } from "../PropertyRegistration";
import {
  BuildingTitleSection,
  ExclusivePartTitleSection,
  LandTitleSection,
  SiteRightLandTitleSection,
  SiteRightTitleSection,
  WholeBuildingTitleSection,
} from "../physical/section";
import { descriptionCondominiumTitleSections } from "./condominium/descriptionCondominiumTitleSections";

/** 不動産種別に対応する表題部から表示用文字列を生成する。 */
export function descriptionPropertyRegistration(
  registration: PropertyRegistration,
): string {
  const { propertyRegistrationType, titleSections } = registration;

  if (propertyRegistrationType === "一般土地") {
    const landTitleSection = titleSections.find(
      (section) => section instanceof LandTitleSection,
    );

    if (landTitleSection === undefined) {
      throw new Error("土地の表題部を取得できません。");
    }

    return landTitleSection.description;
  }

  if (propertyRegistrationType === PropertyRegistrationType.BUILDING) {
    const buildingTitleSection = titleSections.find(
      (section) => section instanceof BuildingTitleSection,
    );

    if (buildingTitleSection === undefined) {
      throw new Error("建物の表題部を取得できません。");
    }

    return buildingTitleSection.description;
  }

  if (
    propertyRegistrationType === "区分建物" ||
    propertyRegistrationType === "敷地権付区分建物"
  ) {
    const wholeBuilding = titleSections.find(
      (section) => section instanceof WholeBuildingTitleSection,
    );
    const exclusivePart = titleSections.find(
      (section) => section instanceof ExclusivePartTitleSection,
    );

    if (wholeBuilding === undefined || exclusivePart === undefined) {
      throw new Error("区分建物に必要な表題部を取得できません。");
    }

    const siteRight =
      titleSections.find((section) => section instanceof SiteRightTitleSection) ??
      null;
    const siteRightLand =
      titleSections.find(
        (section) => section instanceof SiteRightLandTitleSection,
      ) ?? null;

    return descriptionCondominiumTitleSections(
      wholeBuilding,
      exclusivePart,
      siteRight,
      siteRightLand,
    );
  }

  throw new Error("不動産種別に対応する表示を生成できません。");
}
