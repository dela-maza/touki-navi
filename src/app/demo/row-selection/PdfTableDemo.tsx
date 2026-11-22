"use client";

import { useRef, useState } from "react";
import { Table, type TableColumn } from "./Table";
import { PDF_STATUSES, type PdfItem } from "./pdf-item";

const columns: TableColumn<PdfItem>[] = [
  { key: "name", header: "ファイル名" },
  { key: "status", header: "解析状態" },
];

type PdfTableDemoProps = {
  initialData: PdfItem[];
};

export function PdfTableDemo({ initialData }: PdfTableDemoProps) {
  const [rows, setRows] = useState<PdfItem[]>(initialData);
  const nameRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLSelectElement>(null);

  function addRow() {
    const name = nameRef.current?.value.trim() ?? "";
    const rawStatus = statusRef.current?.value;
    const status = PDF_STATUSES.find((item) => item === rawStatus);

    if (!name || !status) {
      nameRef.current?.focus();
      return;
    }

    setRows((current) => [
      ...current,
      { id: crypto.randomUUID(), name, status },
    ]);

    if (nameRef.current) nameRef.current.value = "";
    if (statusRef.current) statusRef.current.value = "未解析";
    nameRef.current?.focus();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-sm">
          PDF名
          <input
            ref={nameRef}
            className="rounded-md border px-3 py-2"
            placeholder="例: 新しい登記.pdf"
          />
        </label>
        <label className="grid gap-1 text-sm">
          解析状態
          <select
            ref={statusRef}
            className="rounded-md border px-3 py-2"
            defaultValue="未解析"
          >
            {PDF_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="rounded-md border px-3 py-2 text-sm" onClick={addRow}>
          追加
        </button>
        <button
          type="button"
          className="rounded-md border px-3 py-2 text-sm"
          onClick={() => nameRef.current?.focus()}
        >
          名前欄にフォーカス
        </button>
      </div>
      <Table data={rows} columns={columns} />
    </div>
  );
}
