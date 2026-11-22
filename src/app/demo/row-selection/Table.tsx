"use client";

import { useState } from "react";
import { useRowSelection } from "@/hooks/useRowSelection/useRowSelection";


// コラム "id"| "name" | "status" と　その表示名の配列となる。
export type TableColumn<T> = {
  key: keyof T; // "id"| "name" | "status"
  header: string;
};

// TablePropsは、オブジェクト{ id: string }の部分型
type TableProps<T extends { id: string }> = {
  data: readonly T[];
  columns: readonly TableColumn<T>[];
};

export function Table<T extends { id: string }>({
  data,
  columns,
}: TableProps<T>) {
  // チェックボックスのカスタムフック
  const { rowSelection, toggleRow, selectRow } = useRowSelection();
  // テキストボックスの文字列を状態管理
  const [inputId, setInputId] = useState("");
  const selectedInputId = inputId.trim();
  // data中にselectedInputIdがあるか
  const inputIdExists = data.some((row) => row.id === selectedInputId);
  // 選択されている行数があるか
  const selectedCount = Object.values(rowSelection).filter(Boolean).length;
  // Object.keys(rowSelection) を使うと、`["pdf-1", "pdf-2"]`
  // filter で、値が true のキーだけを残す。
  const selectedIds = Object.keys(rowSelection).filter(
    (id) => rowSelection[id],
  );

  return (
    <div className="space-y-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (inputIdExists) selectRow(selectedInputId);
        }}
      >
        <label className="grid gap-1 text-sm">
          選択する行ID
          <input
            className="rounded-md border px-3 py-2"
            value={inputId}
            onChange={(event) => setInputId(event.target.value)}
            placeholder="例: pdf-2"
          />
        </label>
        <button
          type="submit"
          className="rounded-md border px-3 py-2 text-sm disabled:opacity-50"
          disabled={!inputIdExists}
        >
          選択
        </button>
      </form>
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr>
            {/* 選択のヘッダーだけは固定 */}
            <th className="border-b p-3">選択</th>
            {/* それ以外のヘッダーはマップ */}
            {columns.map((column) => (
              <th key={String(column.key)} className="border-b p-3 font-semibold">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            
            <tr key={row.id} className="hover:bg-muted/50">
              <td className="border-b p-3">
                <input
                  type="checkbox"
                  checked={Boolean(rowSelection[row.id])}
                  onChange={() => toggleRow(row.id)}
                  aria-label={`${row.id}を選択`}
                />
              </td>
  
              {columns.map((column) => (
                <td key={String(column.key)} className="border-b p-3">
                  {String(row[column.key])}
                </td>
              ))}

            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-muted-foreground">
        {selectedCount} / {data.length} 件選択中 {JSON.stringify(selectedIds)}
      </p>
    </div>
  );
}
