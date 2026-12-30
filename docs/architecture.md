# touki-navi のアーキテクチャ

この文書は現行コードの一覧。設計上の予定、判断理由、再開手順は [引き継ぎ](handoff.md) に置く。作業ツリーに未コミットの解析コードがある場合は、コミットの状態と区別して読む。

## 主な入口

| 層 | 入口 | 現在の役割 |
| --- | --- | --- |
| 画面 | [src/app/page.tsx](../src/app/page.tsx) | PDFを選択・追加し、ファイルごとのUUIDで選択を管理する。左の一覧にはファイル名を表示する。 |
| 画面と解析の接続 | [RegistrationWorkspace.tsx](../src/features/registration-view/RegistrationWorkspace.tsx) | 選択中のPDFを解析し、登記簿またはPDF解析ビューを表示する。甲区・乙区ごとの行モデルや選択行を右パネルへ渡す。 |
| 不動産登記PDFの解析 | [analyzePropertyPdf.ts](../registration-pdf-engine/property/analyzePropertyPdf.ts) | `File` または `Uint8Array` を受け取り、抽出テキスト、正規化テキスト、セクション断片、登記モデル、確認用JSON、不動産の表示を返す。 |
| 管轄検索 | [JurisdictionView.tsx](../src/features/jurisdiction/JurisdictionView.tsx) と [管轄API](../src/app/api/jurisdictions/route.ts) | 保存済みの管轄データを照合し、不動産登記の候補一覧を表示する。 |

## PDFから登記行まで

1. [pdf/](../registration-pdf-engine/pdf/) がPDFの文字列と下線を抽出する。共通整形の `formatCommonPdfText()` では半角空白を全角空白に統一する。抽出文字列では改行マーカーに `↩`、抹消表示の下線に `_` を使う箇所がある。後続の解析では、原文を持ったまま照合用だけ空白・改行を除く。
2. [property/physical/](../registration-pdf-engine/property/physical/) は、PDF表記の整形、Frame、表題部・権利部などの Section を扱う。Frame は罫線やセルの形を扱い、表題部・権利部への振り分けは Section 側で行う。権利部の `RightSection` は表示用の行を保持し、モデルを作るときは `getRowsWithoutMargins()` で余白を外す。`MatterRecord` は登記事項の原文と項目名ごとの値を持つ。
3. [PropertyRegistration.ts](../registration-pdf-engine/property/PropertyRegistration.ts) は、表題部、甲区・乙区、共同担保目録、不動産番号をまとめる。単独建物の種別名は `主たる建物`。主たる建物と区分建物の表題部はそれぞれの構造で読む。
4. [property/description/](../registration-pdf-engine/property/description/) は構造化した表題部から不動産の表示を作る。[formatPropertyListLabel.ts](../registration-pdf-engine/property/description/label/formatPropertyListLabel.ts) には一覧用の短いラベルがある。現行のファイル一覧はファイル名を表示しており、ラベル接続は申請画面の設計に残っている。

### 権利部の行とモデル

- [RightRegistration](../registration-pdf-engine/property/object/right/registration/RightRegistration.ts) は区ごとのフラットな登記行一覧。`id` は区内の0始まりの連番で、`rankLocation` は主登記からの順位の配列。主登記番号を補うのはセクション全体を読めるこの層。順位を確定できない場合や、同じ区内で順位が重複した場合は、区の構築結果が `null` になる。
- [Rank](../registration-pdf-engine/property/object/right/registration/rank/Rank.ts) は順位番号欄１行分の表記を持つ。付記行単体では主登記の番号を知らない。[RankReference](../registration-pdf-engine/property/object/right/registration/purpose/rank/RankReference.ts) は目的欄に書かれた主登記から始まる参照先。付記・同順位記号の正規表現の部品は共有している。
- [RightRegistrationItem](../registration-pdf-engine/property/object/right/registration/RightRegistrationItem.ts) は順位、目的、受付、登記事項を持ち、`Tag` と `RightModelFactory` を呼ぶ。[RightModel](../registration-pdf-engine/property/object/right/model/RightModel.ts) の生成結果は `right`、`holderChange`、または `null`。現行の権利モデル生成は、目的を所有権として読めた主登記の創設・移転が対象で、仮登記を除く。
- [Right](../registration-pdf-engine/property/object/right/model/Right.ts) は名義人配列と原因を持ち、子クラスが指定した必要的・任意的事項を `MatterRecord` から取り出す。原因欄が空なら `Cause` は `null`。現行の `Person` は個人と法人の型を分け、法人型に会社法人等番号がある。`RegisteredHolder` はそこへ登記された持分を加える。
- [BlockIndex](../registration-pdf-engine/property/object/right/block/BlockIndex.ts) は、権利モデルの起点行と関連行を行IDで結びつける。モデルは行にあり、索引からは同じ区の行を引く。所属を確定できない行は [buildBlocks.ts](../registration-pdf-engine/property/object/right/block/buildBlocks.ts) の `unassignedItems` に入る。
- [resolveValidHolders.ts](../registration-pdf-engine/property/object/right/registration/resolveValidHolders.ts) は、権利行の名義人の抹消表示を見て、後続の名変を新しい順に探す。氏名で指定された変更を優先し、次に汎用の住所・氏名項目を見る。権利モデルや所属先がなければ `null`、抹消された値の置き換え先を解決できなければエラー。右パネルの `validValue` は、この名義人解決の結果を表示する。

## 登記の目的欄の２経路

| 状態 | 入口 | 実際の動作 |
| --- | --- | --- |
| 稼働中 | [Purpose.fromText()](../registration-pdf-engine/property/object/right/registration/purpose/Purpose.ts) | [PurposeReference](../registration-pdf-engine/property/object/right/registration/purpose/PurposeReference.ts) を先頭から最大２回読み、最後に [Action](../registration-pdf-engine/property/object/right/registration/purpose/Action.ts) を作る。通常の登記行とモデル生成はこちらを利用する。 |
| 独立して使える分割・分類 | [chunkPurposeText.ts](../registration-pdf-engine/property/object/right/registration/purpose/chunkPurposeText.ts) | 権利名、動作名、全部・一部、持分、分数、順位、括弧・読点の順に切り出し、順序を保った `string[]` を作る。`classifyPurposeChunks()` が各断片に `kind` を付けて `PurposeChunk[]` にする。 |
| 未接続の試作 | [PurposeChunkResolver.ts](../registration-pdf-engine/property/object/right/registration/purpose/PurposeChunkResolver.ts) | 現在の作業ツリーでは、`resolve()` が分割・分類した後、`splitChunkGroups()` で `PurposeChunk[][]` を内部に作る。結果の `return` や `ChunkElement` の生成はなく、通常経路からも呼ばれていない。実装予定の返り値は [引き継ぎ](handoff.md#目的欄解析の再開地点) を参照。 |

`PurposeReference` は旧 `readShareAtStart()` を利用する。名義人ごとに分数・取得順位を持つ [PurposeShareHolder](../registration-pdf-engine/property/object/right/registration/purpose/share/PurposeShareHolder.ts) と、括弧内の取得順位を読む [RankAcquisition](../registration-pdf-engine/property/object/right/registration/purpose/rank/RankAcquisition.ts) もあるが、前者は通常の目的欄経路に未接続。チャンク分割では `持分` が独立するので、分類器の `includes("登記した持分")` だけでは分割後の取得順位を識別できない。

## 表示と管轄検索

- [PropertyRegistrationView.tsx](../src/features/registration-view/document/property/PropertyRegistrationView.tsx) がタブを管理する。PDF未選択では、管轄法務局タブだけを表示し、入力にフォーカスする。PDF選択時は表題部の所在を検索欄の初期値にし、初回の検索にも使う。手入力の検索はフォーム送信時に確定する。
- [jurisdiction/search.ts](../jurisdiction/search.ts) は所在地に一致する候補をすべて返す。[narrowJurisdiction.ts](../jurisdiction/narrowJurisdiction.ts) は、最長の一致語を持つ庁が１件ならその庁を初期選択する。同じ長さの候補が複数なら選択を委ねる。候補一覧から利用者が変更できる。
- 「申請書作成モード」の Switch は表示とローカル状態まで。申請フォーム、書類生成、予定される登記の反映は未接続。将来の画面仕様は [案件画面の設計](registration-application/workspace-design.md) を参照。

### 実験用の入口

[開発時の名義人抽出API](../src/app/api/test/ownership-holders/route.ts) と [抽出処理](../src/server/registration-ai/extractOwnershipHolders.ts) は、通常のPDF解析とは別経路。`RegistrationProperties` の「AI解析」ボタンは現行コードでは表示のみ。
