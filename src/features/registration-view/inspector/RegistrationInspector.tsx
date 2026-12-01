import type { PropertyPdfAnalysis } from "../../../../registration-pdf-engine";
import { TextView } from "@/components/TextView";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { JsonView } from "./JsonView";
import { SectionBlockView } from "./SectionBlockView";
import styles from "./RegistrationInspector.module.css";

export function RegistrationInspector({
  analysis,
}: {
  analysis: PropertyPdfAnalysis;
}) {
  return (
    <Tabs defaultValue="rawPDF" className={styles.inspector}>
      {/* 元の線型に戻す場合: variant="line" */}
      <TabsList variant="segmented" aria-label="解析内容の表示切替">
        <TabsTrigger value="rawPDF">rawPDF</TabsTrigger>
        <TabsTrigger value="normalizedPDF">normalizedPDF</TabsTrigger>
        <TabsTrigger value="sectionBlock">SectionBlock</TabsTrigger>
        <TabsTrigger value="json">JSON</TabsTrigger>
      </TabsList>
      <TabsContent value="rawPDF" className={styles.content}>
        <TextView title="PDFから抽出した文字列" text={analysis.rawPdfText} />
      </TabsContent>
      <TabsContent value="normalizedPDF" className={styles.content}>
        <TextView title="正規化後の文字列" text={analysis.normalizedPdfText} />
      </TabsContent>
      <TabsContent value="sectionBlock" className={styles.content}>
        <SectionBlockView sectionBlocks={analysis.sectionBlocks} />
      </TabsContent>
      <TabsContent value="json" className={styles.content}>
        <JsonView registration={analysis.registration} />
      </TabsContent>
    </Tabs>
  );
}
