# touki-navi

不動産登記PDFを読み取り、登記簿の表示と管轄法務局の検索を行う Next.js アプリです。登記申請書と添付書類の作成は設計段階です。

```sh
npm ci
npm run dev
```

開発サーバーを起動したら、ブラウザで `http://localhost:3000` を開きます。

- [アーキテクチャ](docs/architecture.md) — 画面と解析の入口、現行の処理経路
- [引き継ぎ](docs/handoff.md) — 合意事項、未接続の試作、再開手順
- [登記申請の案件画面の設計](docs/registration-application/workspace-design.md) — 申請と添付書類の予定
