# 登記PDF解析エンジン

不動産登記PDFの解析をReactから独立して扱うモジュールです。[analyzePropertyPdf.ts](property/analyzePropertyPdf.ts) に `File` または `Uint8Array` を渡します。

```ts
import { analyzePropertyPdf } from "./registration-pdf-engine";

const { registration, json, description } = await analyzePropertyPdf(file);
```

解析の層構成、権利部モデル、画面との接続は [アーキテクチャ](../docs/architecture.md) に集約しています。記録例JSONの検索手順は [引き継ぎ](../docs/handoff.md#登記記録例の調べ方) を参照してください。
