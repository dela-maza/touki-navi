# 登記PDF解析エンジン

退避先 `Desktop/temp/touki-navi/registration-property-engine` から、不動産登記PDFの解析処理を移したものです。退避先は変更していません。

```text
registration-pdf-engine/
├─ common/text/     PDFテキストの共通正規化
├─ pdf/             PDFの文字記号・下線抽出、共通整形
├─ property/        不動産登記の解析、表題部・甲乙区、description
└─ registration/    登記に共通する基礎モデルとJSON整形
```

入口は `property/analyzePropertyPdf.ts` です。`File` または `Uint8Array` を渡すと、解析モデル、確認用JSON文字列、不動産表示の文字列を返します。

```ts
import {analyzePropertyPdf} from './registration-pdf-engine'

const {registration, json, description} = await analyzePropertyPdf(file)
```

Reactの表コンポーネント、CSS、HTML文字列化は含みません。今後の積み木UIはこの解析結果を利用します。元のテストは解析コードと一緒に保存しています。
