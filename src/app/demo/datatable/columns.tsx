"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { DataTableFeatures } from "./data-table-features";
import type { PdfItem } from "./pdf-item";

// PdfItem は「1行のデータの型」です。これを渡すことで、後の accessor("name") が PdfItem に実在する項目か確認できます。
// DataTableFeatures は、この表で有効にした機能の型。この例では行選択機能が含まれます。
const columnHelper = createColumnHelper<DataTableFeatures, PdfItem>();

export const columns = columnHelper.columns([
  // コラムヘッダー

  // 1列目：チェックボックス
  // columnHelper.display({
  //   id: "select",
  //   header: ...,
  //   cell: ...,
  // })

  // チェックボックスは PdfItem の name や status のようなデータ項目ではない。
  // そのため accessor ではなく display で表示用の列を作る。
  columnHelper.display({
    // id: "select" はその列の識別名
    id: "select",

    // header は見出しに置くチェックボックス（全行に関する振る舞いを指定（全行チェック等）
    // 全選択のチェックボックスは、現在どの行が選択されているかによって表示が変わり、クリック時には選択状態も更新する。
    // そのため、`table` を受け取れるコールバックにしている。
    header: ({ table }) => (
      // チェックボックスコンポーネント
      <Checkbox
        // 全行が選択されていればチェックを表示
        checked={table.getIsAllRowsSelected()}
        // 一部の行だけが選択されていれば、中間状態を表示
        indeterminate={
          // 左側は「選択されている行がある」、右側は「全行が選択されているわけではない」。
          // `&&` は両方が成り立つときに true
          table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()
        }
        // 押されたら全行の選択状態を切り替える
        onCheckedChange={(value) => table.toggleAllRowsSelected(!!value)}
        // 読み上げなどで、このチェックボックスの意味を伝える
        aria-label="すべてのPDFを選択"
      />
    ),
    // cell は各行に置くチェックボックス
    cell: ({ row }) => (
      // チェックボックスコンポーネント
      <Checkbox
        // この行は選択中か
        checked={row.getIsSelected()}
        // この行の選択を切り替える
        // ① Checkbox が「チェックされた」と知らせる
        // ② row.toggleSelected(true) を呼ぶ
        // ③ TanStack Table が「pdf-1 を選択した状態」を作る
        // ④ onRowSelectionChange が setRowSelection を呼ぶ
        // ⑤ React の rowSelection が { "pdf-1": true } になる
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        // row.original : その行の元になった PdfItem
        aria-label={`${row.original.name}を選択`}
      />
    ),
  }),

  // 2列目：ファイル名（アイコン表示の例）
  // header は表の一番上に表示する見出し
  columnHelper.accessor("name", {
    header: "ファイル名",
    cell: ({ row }) => (
      // gap-2：アイコンと文字の間隔を空ける
      <span className="inline-flex items-center gap-2">
        {/* <FileText />：`lucide-react` のアイコンを表示する */}
        {/* aria-hidden="true"：隣にファイル名があるので、装飾用アイコンは読み上げ対象から外す */}
        <FileText className="size-4" aria-hidden="true" />
        {row.original.name}
      </span>
    ),
  }),
  // 3列目：解析状態（通常のテキスト表示）
  // accessor("name") は、各 PdfItem の status を使う列
  columnHelper.accessor("status", { header: "解析状態" }),

  // 4列目：各PDFの操作ボタン
  columnHelper.display({
    id: "action",
    header: "操作",
    cell: ({ row }) => (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => window.alert(row.original.name)}
      >
        確認
      </Button>
    ),
  }),
]);
