import { TextView } from "@/components/TextView";
import styles from "./SectionBlockView.module.css";

export function SectionBlockView({
  sectionBlocks,
}: {
  sectionBlocks: readonly string[];
}) {
  return (
    <div className={styles.blocks}>
      {sectionBlocks.map((sectionText, index) => (
        <TextView
          key={index}
          title={`Section ${index + 1}`}
          text={sectionText}
          defaultOpen={index === 0}
        />
      ))}
    </div>
  );
}
