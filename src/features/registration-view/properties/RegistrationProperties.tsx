import { extractLabeledItems } from "../../../../registration-pdf-engine/property/section/right/extractLabeledItems";
import { splitPersonTexts } from "../../../../registration-pdf-engine/property/section/right/splitPersonTexts";
import { SectionType } from "../../../../registration-pdf-engine/property/section/SectionType";
import type { SelectedRightRow } from "../SelectedRightRow";
import { SparkleIcon } from "@/components/icons/SparkleIcon";
import { Button } from "@/components/ui/button";
import styles from "./RegistrationProperties.module.css";

export function RegistrationProperties({
  selectedRow,
}: {
  selectedRow: SelectedRightRow | null;
}) {
  const personResults =
    selectedRow?.sectionType === SectionType.KOU_RIGHT
      ? extractLabeledItems(selectedRow.row.rightHolderAndOtherMatters)
          .items.filter((item) => item.label === "所有者" || item.label === "共有者")
          .map((item) => ({ label: item.label, ...splitPersonTexts(item) }))
      : null;

  return (
    <div>
      <div className={styles.toolbar}>
        <Button type="button" variant="outline" size="sm">
          <SparkleIcon data-icon="inline-start" aria-hidden="true" />
          AI解析
        </Button>
      </div>
      {selectedRow === null ? (
        <p className={styles.placeholder}>登記行を選択してください。</p>
      ) : (
        <>
          <pre className={styles.json}>{JSON.stringify(selectedRow, null, 2)}</pre>
          {personResults !== null && (
            <div className={styles.personResults}>
              <p className={styles.resultTitle}>所有者・共有者の分割結果</p>
              <pre className={styles.json}>{JSON.stringify(personResults, null, 2)}</pre>
            </div>
          )}
        </>
      )}
    </div>
  );
}
