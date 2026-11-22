"use client";

import { useState } from "react";
import type { RowSelectionState } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { PdfDataTable } from "./data-table";
import { dummyPdfItems, type PdfItem } from "./pdf-item";

export default function DataTableDemoPage() {
  // データを変更できるように状態管理する
  const [pdfItems, setPdfItems] = useState<PdfItem[]>(dummyPdfItems);
  // 「どの行を選択しているか」の状態を管理する
  // 例えば1番目と3番目のPDFを選ぶ
  // { pdf-1: true, pdf-3: true }
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  // 親ページで、現在のPDF一覧のうち選択されている件数
  // pdf.id が "pdf-1" なら、`rowSelection["pdf-1"]` を調べる。
  // 0件のときは削除ボタンを無効にする。　 disabled={selectedCount === 0}
  const selectedCount = pdfItems.filter((pdf) => rowSelection[pdf.id]).length;

  // 追加ボタン関数
  function addDummyPdf() {
    const newPdf: PdfItem = {
      id: crypto.randomUUID(),
      name: `追加したPDF_${pdfItems.length + 1}.pdf`,
      status: "未解析",
    };

    setPdfItems((currentItems) => [...currentItems, newPdf]);
  }

  // 削除ボタン関数
  function deleteSelectedPdfs() {
    setPdfItems((currentItems) =>
      currentItems.filter((pdf) => !rowSelection[pdf.id]),
    );
    // 選択行をクリアする
    setRowSelection({});
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-6 py-12">
      <div>
        <h1 className="text-2xl font-semibold">PDF一覧（練習用）</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          ダミーデータです。チェックボックスで複数行を選択できます。
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={addDummyPdf}>
          ダミーPDFを追加
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={deleteSelectedPdfs}
          disabled={selectedCount === 0}
        >
          選択したPDFを削除
        </Button>
      </div>
      <PdfDataTable
        data={pdfItems}
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
      />
    </main>
  );
}
