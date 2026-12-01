import type { SelectedRightRow } from "../SelectedRightRow";
import { SparkleIcon } from "@/components/icons/SparkleIcon";
import { Button } from "@/components/ui/button";
import styles from "./RegistrationProperties.module.css";

export function RegistrationProperties({
  selectedRow,
}: {
  selectedRow: SelectedRightRow | null;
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
        <pre className={styles.json}>{JSON.stringify({
          row: selectedRow.row,
          validHolders: selectedRow.validHolders,
        }, null, 2)}</pre>
      )}
    </div>
  );
}
