import { PdfTableDemo } from "./PdfTableDemo";
import { dummyPdfItems } from "./pdf-item";

export default function RowSelectionDemoPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-6 py-12">
      <h1 className="text-2xl font-semibold">自作テーブル（練習用）</h1>
      <PdfTableDemo initialData={dummyPdfItems} />
    </main>
  );
}
