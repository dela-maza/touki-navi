import type { PropertyRegistration } from "../../../../../../../registration-pdf-engine";
import { PropertyRegistrationType } from "../../../../../../../registration-pdf-engine/property/PropertyRegistration";
import { BuildingTitleSection } from "../../../../../../../registration-pdf-engine/property/physical/section/title/building/BuildingTitleSection";
import { LandTitleSection } from "../../../../../../../registration-pdf-engine/property/physical/section/title/land/LandTitleSection";
import { OwnerRegistrationTable } from "../owner/OwnerRegistrationTable";
import { BuildingRegistrationTable } from "./BuildingRegistrationTable";
import { CondominiumTitleRegistrationTable } from "./CondominiumTitleRegistrationTable";
import { LandRegistrationTable } from "./LandRegistrationTable";
import styles from "./PropertyTitleView.module.css";

export function PropertyTitleView({
  registration,
}: {
  registration: PropertyRegistration;
}) {
  const { propertyRegistrationType, titleSections, propertyNumber } = registration;
  let titleTable: React.ReactNode;

  if (propertyRegistrationType === PropertyRegistrationType.LAND) {
    const section = titleSections.find(
      (item) => item instanceof LandTitleSection,
    );
    titleTable = section ? (
      <LandRegistrationTable
        propertyNumber={propertyNumber.value}
        titleSection={section}
      />
    ) : (
      <p>土地の表題部を取得できません。</p>
    );
  } else if (propertyRegistrationType === PropertyRegistrationType.BUILDING) {
    const section = titleSections.find(
      (item) => item instanceof BuildingTitleSection,
    );
    titleTable = section ? (
      <BuildingRegistrationTable
        propertyNumber={propertyNumber.value}
        titleSection={section}
      />
    ) : (
      <p>建物の表題部を取得できません。</p>
    );
  } else {
    titleTable = (
      <CondominiumTitleRegistrationTable
        propertyNumber={propertyNumber.value}
        titleSections={titleSections}
      />
    );
  }

  return (
    <div className={styles.sections}>
      {titleTable}
      {registration.ownerSection !== null && (
        <OwnerRegistrationTable ownerSection={registration.ownerSection} />
      )}
    </div>
  );
}
