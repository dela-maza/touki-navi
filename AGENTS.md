<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 不動産登記記録例の調査

権利部の登記記録例を調べるときは、まず `registration-pdf-engine/sample/record/不動産登記記録例（権利部JSON）/` の記録例ごとの JSON を検索する。登記の目的を探すときは `purposeSearchText` または `purposeText` を使う。引用や書式の確認には、空白・改行・抹消記号が残っている `purposeText` を参照する。

`index.json` には記録例番号、PDFのページ番号、紙面のページ番号、確認候補がある。JSONで該当箇所を確認できない場合や、確認候補の表構造・抹消記号を確かめる必要がある場合は、索引から元のPDFの該当ページを開く。表題部など権利部以外の記録例は、同じフォルダの元のPDFで確認する。結果を伝える際は、確認した資料名と記録例番号を示す。保存済みの資料で確認できない場合や、最新版・改訂の確認を求められた場合は、必要な外部資料を調べる。

該当箇所を案内するときは、PDFの先頭から数えたページ番号と紙面に印刷されたページ番号を確認する。PDFビューアを操作できる場合は、元のPDFを開き、ページ番号を指定して該当箇所を表示する。直接表示できない場合は、ページ指定付きリンクが使えるか確認し、それも使えない場合は該当ページだけを抜き出して提示する。

## 登記簿PDFの文字表記

登記簿などの公文書から抽出した原文では、数字は全角で記載される前提で解析する。原文の正規表現に半角数字を安易に追加しない。数値比較などのために半角へ変換する場合は、原文を保持した上で解析後に行う。

## 実装前に確認する追加コード

ユーザーに提示して合意した実装案にないコードが、実装中に新たに必要になった場合は、そのコードを追加する前に、追加する内容・理由・対象ファイルを具体的に示し、「このようなコードも実装に加えますか」と必ず確認する。新しい state、補助関数、ファイルの追加・移動、データの受け渡し方の変更も対象とする。回答を得るまでは、その追加部分を実装しない。

## 関数とメソッドのドキュメント

関数やメソッドを追加・変更するときは、公開・非公開を問わず、定義の直前に JSDoc（`/** ... */`）を必ず追加または更新する。コンストラクタも対象とする。その関数やメソッドの役割を日本語で説明し、呼び出し側の理解に必要な引数・戻り値・`null` を返す条件なども記載する。
