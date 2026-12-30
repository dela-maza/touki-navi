<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# touki-navi で作業する

- 現行コードの入口と責務は [アーキテクチャ](docs/architecture.md)、再開地点・判断理由・未決事項は [引き継ぎ](docs/handoff.md) を読む。
- 実装前に、小さなコード差分を示してユーザーの確認を得る。合意した範囲だけ反映する。新たな処理、型、接続、エラー修正が必要なら、理由・対象ファイル・差分を示して確認する。途中の接続やエラーはその時点で報告してよい。
- 関数・メソッドを追加または変更するときは、公開範囲を問わず日本語の JSDoc を付ける。コンストラクタも対象。役割と、読む人に必要な引数・戻り値・`null` の条件を記す。
- 登記記録例を調べるときは、保存済み資料から始める。[検索と原文確認の手順](docs/handoff.md#登記記録例の調べ方) に従う。
