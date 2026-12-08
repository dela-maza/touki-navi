"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import { narrowJurisdiction } from "../../../jurisdiction/narrowJurisdiction";
import type { JurisdictionMatch } from "../../../jurisdiction/types";
import { JurisdictionResultsTable } from "./JurisdictionResultsTable";

type SearchState =
  | { status: "idle" }
  | {
      status: "ready";
      address: string;
      matches: JurisdictionMatch[];
      selectedIndex: number | null; // matches の何番目を選んでいるか。null は未選択。
    }
  | { status: "error"; address: string; message: string };

/** 表題部の所在を検索し、管轄法務局の候補を表示する。 */
export function JurisdictionView({
  initialAddress,
  autoFocus,
}: {
  initialAddress: string;
  autoFocus: boolean;
}) {
  const [search, setSearch] = useState({ address: initialAddress.trim() });
  const [state, setState] = useState<SearchState>({ status: "idle" });
  const address = search.address;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = new FormData(event.currentTarget).get("address");
    const submittedAddress = typeof value === "string" ? value.trim() : "";
    if (!submittedAddress) return;

    setState({ status: "idle" });
    setSearch({ address: submittedAddress });
  }

  useEffect(() => {
    const address = search.address;
    if (!address) return;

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
          // 最も長い一致が一庁だけなら、その行を初期選択にする。
          const near = narrowJurisdiction(matches);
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

    // 住所が変わるか画面が破棄されたら、進行中の通信を中止する。
    return () => controller.abort();
  }, [search]);

  function renderResults() {
    if (!address) return null;
    if (state.status === "ready" && state.address === address) {
      return (
        <JurisdictionResultsTable
          matches={state.matches}
          selectedIndex={state.selectedIndex}
          onSelectIndex={(index) => {
            // 表の行・ラジオで選ばれた位置を、検索結果と一緒に保持する。
            setState((current) =>
              current.status === "ready"
                ? { ...current, selectedIndex: index }
                : current,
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

  return (
    <>
      <form className="mt-4" onSubmit={handleSubmit}>
        <ButtonGroup className="w-full" aria-label="管轄法務局の検索">
          <Input
            className="border-border focus-visible:border-border focus-visible:ring-2 focus-visible:ring-ring/25"
            name="address"
            aria-label="不動産の所在"
            placeholder="不動産の所在を入力"
            defaultValue={initialAddress}
            autoFocus={autoFocus}
            required
          />
          <Button type="submit" variant="outline">検索</Button>
        </ButtonGroup>
      </form>

      {address && (
        <div className="mt-6 space-y-2">
          <p>検索した所在：{address}</p>
          {renderResults()}
        </div>
      )}
    </>
  );
}
