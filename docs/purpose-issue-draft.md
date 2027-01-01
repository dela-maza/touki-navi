# 登記の目的欄: チャンク解析の未解決課題を整理する

## 現状

旧方式の `Purpose`・`PurposeReference`・`Action` は外し、登記行の目的欄解析は一時停止中。原文は `RightRegistrationItem.row.registrationPurpose` に残り、`model` は `null`。チャンク方式は登記行へ未接続。

処理の入口: `chunkPurposeText → classifyPurposeChunks → buildPurposeChunkGroups → ChunkElement.fromChunks`

## 未解決の作業

- [ ] `ChunkElement.fromChunks` の未実装 `replacePurposeParentheses` 呼び出しを整理し、１グループを `for` と `switch (chunk.kind)` で走査する。現在のチャンクを見て担当にグループ全体と現在の添字を渡す。
- [ ] `shareSymbol` を起点に `PurposeShare` を呼ぶ。名義人・`を除く`・`共有者全員` を持分側で判断し、`PurposeShare.chunks` は実際に担当したチャンクだけを保持する。現在は先頭から読み、グループ全体を保持している。
- [ ] `（` を起点に `PurposeParentheses` へグループ全体と添字を渡す。括弧１組だけを保持・分類し、呼び出し側が閉じ括弧の次へ進めるようにする。`RankAcquisition` の解析には括弧内のチャンクを用いる。
- [ ] `buildPurposeChunkGroups` の「目的欄全体で括弧１組」前提と、前グループ末尾の `，乙` を移す処理の適用範囲を記録例で確認する。
- [ ] 要素間の補完と対象関係を解決する。`１番、２番抵当権抹消` の省略、および `１番地上権（乙某持分）抵当権設定` の target/action の関係を扱う。`ChunkElement.kind` は現在 `null` のまま。
- [ ] 解析結果が揃ったら `RightRegistrationItem` とモデル生成へ再接続する。

## 進め方

まず `ChunkElement` の走査だけを実装し、持分・括弧の解析方法はそれぞれ小さな変更として確認する。登記記録例は保存済み JSON を先に調べ、具体例ごとに入力チャンクと期待結果を確かめる。

参照: `docs/architecture.md`、`docs/handoff.md`。関連する後段の課題: #12（順位ごとの名義人・持分の集約）。
