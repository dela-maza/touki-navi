"use client";

import { useState } from "react";

export function useRowSelection() {
  // どの行がチェックされているかIDとboolernで状態管理する。
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});

  // チェックボックストグル関数
  function toggleRow(id: string) {
    setRowSelection((current) => ({
      ...current,
      // [id] は、変数 id の値をプロパティ名にする書き方です。「計算されたプロパティ名」
      // [id]: true } → { "pdf-1": true }
      //  id: !current[id]　とすると意味は　 id: false となる
      [id]: !current[id],
    }));
  }

  // チェックボックスセレクト関数
  function selectRow(id: string) {
    setRowSelection((current) => ({
      ...current,
      [id]: true,
    }));
  }

  return { rowSelection, toggleRow, selectRow };
}
