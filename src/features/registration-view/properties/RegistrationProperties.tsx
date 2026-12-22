import type { RegisteredHolder } from "../../../../registration-pdf-engine/property/object/right/registered-person/RegisteredHolder";
import type { SelectedRightRow } from "../SelectedRightRow";
import { SparkleIcon } from "@/components/icons/SparkleIcon";
import { Button } from "@/components/ui/button";
import styles from "./RegistrationProperties.module.css";

export function RegistrationProperties({
  selectedRow,
  validValue,
}: {
  selectedRow: SelectedRightRow | null;
  validValue?:
    | { holders: readonly RegisteredHolder[] | null }
    | { error: string };
}) {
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
        <pre className={styles.json}>
          {JSON.stringify(
            {
              section: selectedRow.sectionType,
              itemId: selectedRow.row.id,
              model: selectedRow.row.model,
              validValue,
            },
            null,
            2,
          )}
        </pre>
      )}
    </div>
  );
}
