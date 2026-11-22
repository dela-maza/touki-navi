"use client";

import type { Dispatch, SetStateAction } from "react";
import { useTable, type RowSelectionState } from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { columns } from "./columns";
import { features } from "./data-table-features";
import type { PdfItem } from "./pdf-item";

type PdfDataTableProps = {
  data: PdfItem[];
  rowSelection: RowSelectionState;
  setRowSelection: Dispatch<SetStateAction<RowSelectionState>>;
};

export function PdfDataTable({
  data,
  rowSelection,
  setRowSelection,
}: PdfDataTableProps) {


  // const table = useTable({
  //   features: features,
  //   data: data,
  //   columns: columns,
  //   getRowId: (pdf) => {
  //     return pdf.id;
  //   },
  //   state: {
  //     rowSelection: rowSelection,
  //   },
  //   onRowSelectionChange: setRowSelection,
  // });

  const table = useTable({
    features,
    data,
    columns,
    getRowId: (pdf) => pdf.id, // 選択状態のキーを決める。　{ "pdf-1": true, "pdf-3": true }
    state: { rowSelection }, // state の中に各種の状態を後に増やしたりする場合にラップしておく
    onRowSelectionChange: setRowSelection,
  });

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {/* getHeaderGroups() は見出しのグループを取得します。 */}
            {/* 今の表では見出しは1段だが、TanStack Table は見出しを多段にできるため、まずグループの配列を回す。 */}
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {/* そのグループに含まれる各列の見出しを回す。 */}
                {/* 今回なら「全選択のチェックボックス」「ファイル名」「解析状態」。 */}
                {/* idは自動生成される */}
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {/* isPlaceholder が true なら、その見出し位置は空欄にします。 */}
                    {/* 多段の見出しを組む際に使われる枠で、今回の単純な表では通常 false */}
                    {header.isPlaceholder ? null : (
                      // table.FlexRender は、columns.tsx で指定した header を表示。
                      // header の定義が文字列なら文字を、関数ならその関数が返すチェックボックスを表示
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {/* getRowModel().rows は、TanStack Table が現在の表に表示する行の配列 */}
            {table.getRowModel().rows.map((row) => (
              <TableRow
                // React が各行を識別するためのキーです。この表では getRowId: (pdf) => pdf.id
                key={row.id}
                data-state={row.getIsSelected() ? "selected" : undefined}
              >
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-sm text-muted-foreground">
        {table.getSelectedRowModel().rows.length} / {data.length} 件選択中
      </p>
    </div>
  );
}
