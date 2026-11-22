import type { PropertyPdfAnalysis } from "../../../../../registration-pdf-engine";
import type { SelectedRightRow } from "../../SelectedRightRow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PropertyDescriptionView } from "./PropertyDescriptionView";
import { PropertyTitleView } from "./sections/title/PropertyTitleView";
import { RightRegistrationTable } from "./sections/right/RightRegistrationTable";
import "./PropertyRegistrationTable.css";
import styles from "./PropertyRegistrationView.module.css";

export function PropertyRegistrationView({
  analysis,
  selectedRow,
  setSelectedRow,
}: {
  analysis: PropertyPdfAnalysis;
  selectedRow: SelectedRightRow | null;
  setSelectedRow: (selectedRow: SelectedRightRow) => void;
}) {
  const { registration, description } = analysis;

  return (
    <Tabs defaultValue="title" className={styles.document}>
      <TabsList variant="line" aria-label="登記内容の表示切替">
        <TabsTrigger value="title">表題部</TabsTrigger>
        <TabsTrigger value="kou">権利部甲</TabsTrigger>
        <TabsTrigger value="otsu">権利部乙</TabsTrigger>
        <TabsTrigger value="description">不動産の表示</TabsTrigger>
      </TabsList>

      <TabsContent value="title" className={styles.content}>
        <PropertyTitleView registration={registration} />
      </TabsContent>
      <TabsContent value="kou" className={styles.content}>
        {registration.kouSection === null ? (
          <p>甲区の登記はありません。</p>
        ) : (
          <RightRegistrationTable
            rightSection={registration.kouSection}
            selectedRow={selectedRow}
            setSelectedRow={setSelectedRow}
          />
        )}
      </TabsContent>
      <TabsContent value="otsu" className={styles.content}>
        {registration.otsuSection === null ? (
          <p>乙区の登記はありません。</p>
        ) : (
          <RightRegistrationTable
            rightSection={registration.otsuSection}
            selectedRow={selectedRow}
            setSelectedRow={setSelectedRow}
          />
        )}
      </TabsContent>
      <TabsContent value="description" className={styles.content}>
        <PropertyDescriptionView description={description} />
      </TabsContent>
    </Tabs>
  );
}
