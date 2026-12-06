"use client";

import { useEffect, useState } from "react";
import { narrowJurisdiction } from "../../../jurisdiction/narrowJurisdiction";
import type { JurisdictionMatch } from "../../../jurisdiction/types";
import { JurisdictionResultsTable } from "./JurisdictionResultsTable";

type SearchState =
  | { status: "idle" }
  // selectedIndex は matches の何番目を選んでいるか。null は未選択。
  | {
      status: "ready";
      address: string;
      matches: JurisdictionMatch[];
      selectedIndex: number | null;
    }
  | { status: "error"; address: string; message: string };

/** 表題部の所在を検索し、管轄法務局の候補を表示する。 */
export function JurisdictionView({
  address,
  active,
}: {
  address: string;
  active: boolean;
}) {
  const [state, setState] = useState<SearchState>({ status: "idle" });

  useEffect(() => {
    // 現状は、管轄タブが開かれ、所在がある場合だけ検索する。
    if (!active || !address) return;

    // 別の住所に切り替わったとき、古い住所の通信と結果の反映を止める。
    const controller = new AbortController();
    // 住所を URL の ?address=... に安全に埋め込む。
    const params = new URLSearchParams({ address });

    // signal を渡すことで、下の片付け処理からこの通信を中止できる。
    fetch(`/api/jurisdictions?${params}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("管轄法務局の検索に失敗しました。");
        return (await response.json()) as JurisdictionMatch[];
      })
      .then((matches) => {
        // 中止済みの検索結果で、現在の画面を書き換えない。
        if (!controller.signal.aborted) {
          // 市区町村名で一庁に絞れたとき、その行を初期選択にする。
          const near = narrowJurisdiction(address, matches);
          const nearIndex = near === null ? null : matches.indexOf(near);
          setState((previous) => ({
            status: "ready",
            address,
            matches,
            // 同じ住所の再検索では、ユーザーが選び直した行を維持する。
            selectedIndex:
              previous.status === "ready" && previous.address === address
                ? previous.selectedIndex
                : nearIndex,
          }));
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          address,
          message:
            error instanceof Error
              ? error.message
              : "管轄法務局の検索に失敗しました。",
        });
      });

    // タブを離れるか住所が変わったら、進行中の通信を中止する。
    return () => controller.abort();
  }, [active, address]);

  if (!address) return <p>表題部の所在を取得できません。</p>;
  if (state.status === "ready" && state.address === address) {
    return (
      <JurisdictionResultsTable
        matches={state.matches}
        selectedIndex={state.selectedIndex}
        onSelectIndex={(index) => {
          // 表の行・ラジオで選ばれた位置を、検索結果と一緒に保持する。
          setState((current) =>
            current.status === "ready" && current.address === address
              ? { ...current, selectedIndex: index }
              : current
          );
        }}
      />
    );
  }
  if (state.status === "error" && state.address === address) {
    return <p>{state.message}</p>;
  }
  return <p>管轄法務局を検索中...</p>;
}
