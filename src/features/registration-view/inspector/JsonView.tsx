import type { PropertyRegistration } from "../../../../registration-pdf-engine";
import { TextView } from "@/components/TextView";
import styles from "./JsonView.module.css";

export function JsonView({
  registration,
}: {
  registration: PropertyRegistration;
}) {
  const {
    titleSections,
    ownerSection,
    kouSection,
    otsuSection,
    jointCollateralSections,
  } = registration;

  return (
    <div className={styles.sections}>
      {titleSections.map((section, index) => (
        <TextView
          key={index}
          title={`表題部 ${index + 1}：${section.titleSectionType}`}
          text={section.toJson()}
          defaultOpen={index === 0}
        />
      ))}
      {ownerSection !== null && (
        <TextView
          title="所有者"
          text={ownerSection.toJson()}
          defaultOpen={false}
        />
      )}
      {kouSection !== null && (
        <TextView
          title="権利部甲区"
          text={kouSection.toJson()}
          defaultOpen={false}
        />
      )}
      {otsuSection !== null && (
        <TextView
          title="権利部乙区"
          text={otsuSection.toJson()}
          defaultOpen={false}
        />
      )}
      {jointCollateralSections.map((section, index) => (
        <TextView
          key={index}
          title={`共同担保目録 ${section.symbolAndNumber.value}`}
          text={section.toJson()}
          defaultOpen={false}
        />
      ))}
    </div>
  );
}
