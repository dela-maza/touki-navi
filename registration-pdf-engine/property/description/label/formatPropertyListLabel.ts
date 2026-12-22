import { PropertyRegistrationType, type PropertyRegistration } from "../../PropertyRegistration";
import {
  BuildingTitleSection,
  ExclusivePartTitleSection,
  LandTitleSection,
  WholeBuildingTitleSection,
} from "../../physical/section";

/** 不動産一覧に表示するラベル。申請書・添付書類の物件表示には使用しない。 */
export function formatPropertyListLabel(
  registration: PropertyRegistration,
): string {
  const { propertyRegistrationType, titleSections } = registration;

  switch (propertyRegistrationType) {
    case "一般土地": {
      const land = titleSections.find(
        (section) => section instanceof LandTitleSection,
      );
      if (!land) throw new Error("土地の表題部を取得できません。");

      return oneLine(
        `${land.location.current} ${land.current.parcelNumber}の土地`,
      );
    }

    case PropertyRegistrationType.BUILDING: {
      const building = titleSections.find(
        (section) => section instanceof BuildingTitleSection,
      );
      if (!building) throw new Error("建物の表題部を取得できません。");

      return oneLine(
        `${building.location.current} 家屋番号${building.houseNumber.current}の建物`,
      );
    }

    case "区分建物":
    case "敷地権付区分建物": {
      const wholeBuilding = titleSections.find(
        (section) => section instanceof WholeBuildingTitleSection,
      );
      const exclusivePart = titleSections.find(
        (section) => section instanceof ExclusivePartTitleSection,
      );
      if (!wholeBuilding || !exclusivePart) {
        throw new Error("区分建物に必要な表題部を取得できません。");
      }

      return oneLine(
        `${wholeBuilding.location.current} 家屋番号${exclusivePart.houseNumber.current}の区分建物`,
      );
    }

    default:
      throw new Error("不動産種別に対応する一覧ラベルを生成できません。");
  }
}

function oneLine(text: string): string {
  return text.replace(/[ \t　]*[\r\n]+[ \t　]*/g, " ").trim();
}
