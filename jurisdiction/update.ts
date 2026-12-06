import { mkdir, rename, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Jurisdiction, OfficeLink } from "./types";

const indexUrl = "https://houmukyoku.moj.go.jp/homu/static/kankatsu_index.html";
const defaultOutputPath = join(
  dirname(fileURLToPath(import.meta.url)), //import.meta.url は、現在実行しているモジュール自身の URL
  "jurisdictions.json"
);

/** 全国一覧から各法務局の「登記管轄一覧」ページへのリンクを取り出す。 */
export async function getOfficeLinks(): Promise<OfficeLink[]> {
  const response = await fetch(indexUrl);
  if (!response.ok) {
    throw new Error(`全国の管轄一覧を取得できませんでした: ${response.status}`);
  }

  // html は全国一覧ページ全体の HTML 文字列。
  // この段階では宮崎県など、どの地域を調べるかはまだ決めていない。
  const html = await response.text();

  // 例えば次のリンクに一致する。
  // <a href="/miyazaki/table/shikyokutou/all.html">宮崎地方法務局(宮崎県)</a>
  // match[1] = "/miyazaki/table/shikyokutou/all.html"（リンク先）
  // match[2] = "宮崎地方法務局(宮崎県)"（画面に表示する名前）
  const officeLinkRegex =
    /<a\b[^>]*href=["']([^"']*\/table\/shikyokutou\/all\.html)["'][^>]*>([^<]+)<\/a>/g;

  return [...html.matchAll(officeLinkRegex)].map((match) => ({
    // 相対パスを絶対 URL に変換する。
    // 宮崎の例: https://houmukyoku.moj.go.jp/miyazaki/table/shikyokutou/all.html
    url: new URL(match[1], indexUrl).href,
    label: match[2].trim(),
  }));
}

/** 各法務局の登記管轄表を、見出し行を含む <tr> 単位で取り出す。 */
export async function getJurisdictionRows(
  officeUrl: string
): Promise<string[]> {
  const response = await fetch(officeUrl);
  if (!response.ok) {
    throw new Error(
      `登記管轄表を取得できませんでした: ${officeUrl} (${response.status})`
    );
  }

  const html = await response.text();

  // class 属性には頼らず、3列の見出しで目的の表を選ぶ。
  const tableHtml = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)]
    .map((match) => match[1])
    .find(
      (table) =>
        table.includes("庁名") &&
        table.includes("不動産登記管轄区域") &&
        table.includes("商業・法人登記管轄区域")
    );

  if (!tableHtml) {
    throw new Error(`登記管轄表が見つかりませんでした: ${officeUrl}`);
  }

  // 各要素は <tr> と </tr> の内側。先頭には通常 <th> の見出し行が入る。
  // ここではまだ <td> ごとの分解はしない。
  return [...tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(
    (match) => match[1]
  );
}

/** 管轄区域のセル文字列を、区切りごとの文字列配列にする。 */
export function splitJurisdictions(value: string): string[] {
  return value
    .replace(/<br\s*\/?>/gi, ",")
    .replace(/<[^>]+>/g, "")
    .replace(/[、，（）()　\r\n]/g, ",")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** 1局の表の行を、庁ごとの管轄データへ変換する。 */
export function parseJurisdictionRows(
  officeLink: OfficeLink,
  rowHtmlList: string[]
): Jurisdiction[] {
  const bureau = officeLink.label.replace(/[（(][^（）()]*[）)]$/, "").trim();

  return rowHtmlList.flatMap((rowHtml) => {
    const cells = [...rowHtml.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(
      (match) => match[1]
    );
    if (cells.length === 0) return []; // <td> のない行（<th> の見出し行など）を除外
    if (cells.length !== 3) {
      throw new Error(`3列でない管轄行が見つかりました: ${officeLink.url}`);
    }

    // 日南支局<br />（にちなんしきょく）<br /><a href="/miyazaki/table/shikyokutou/all/nichinan.html" class="info">案内図</a>

    const branch = cells[0]
      .split(/<br\s*\/?>/i)[0]
      .replace(/<[^>]+>/g, "")
      .trim();
    const guidePath = cells[0].match(/<a\b[^>]*href=["']([^"']+)["']/i)?.[1];
    const propertyRaw = cells[1];
    const corporateRaw = cells[2];

    return [
      {
        // guidePath
        // "/miyazaki/table/shikyokutou/all/nichinan.html"
        // officeLink.url
        // "https://houmukyoku.moj.go.jp/miyazaki/table/shikyokutou/all.html"
        // new URL(guidePath, officeLink.url).href
        // "https://houmukyoku.moj.go.jp/miyazaki/table/shikyokutou/all/nichinan.html"
        office: branch.startsWith(bureau) ? branch : `${bureau} ${branch}`,
        officeGuideMapLink: guidePath
          ? new URL(guidePath, officeLink.url).href
          : "",
        propertyRaw,
        propertyJurisdictions: splitJurisdictions(propertyRaw),
        corporateRaw,
        corporateJurisdictions: splitJurisdictions(corporateRaw),
      },
    ];
  });
}

/** 全国一覧から各局の表を順に読み、すべての庁の管轄データを返す。 */
export async function getJurisdictions(): Promise<Jurisdiction[]> {
  const officeLinks: OfficeLink[] = await getOfficeLinks();
  if (officeLinks.length === 0) {
    throw new Error("全国一覧に法務局の管轄リンクが見つかりませんでした");
  }
  const jurisdictions: Jurisdiction[] = [];

  for (const officeLink of officeLinks) {
    const rows = await getJurisdictionRows(officeLink.url);
    jurisdictions.push(...parseJurisdictionRows(officeLink, rows));
  }

  return jurisdictions;
}

/** 全国分の取得が完了した後、指定ファイルへ JSON として保存する。 */
export async function saveJurisdictions(
  outputPath: string = defaultOutputPath
): Promise<number> {
  const jurisdictions = await getJurisdictions();
  if (jurisdictions.length === 0) {
    throw new Error("保存する管轄データがありません");
  }

  // 実行場所が touki-navi なら
  // "/Users/onitsuka/Desktop/touki-navi/jurisdiction/jurisdictions.json"
  const destination = resolve(outputPath); // 実行場所を基準に絶対パスへ変換
  await mkdir(dirname(destination), { recursive: true });
  // 既存ファイルを上書きする場合、途中で失敗すると空ファイルになってしまうので、まず一時ファイルに書き込む。
  const temporary = join(
    dirname(destination),
    `.${basename(destination)}.${randomUUID()}.tmp`
  );

  try {
    await writeFile(
      temporary,
      `${JSON.stringify(jurisdictions, null, 2)}\n`,
      "utf8"
    );
    await rename(temporary, destination);
  } finally {
    await unlink(temporary).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  }

  return jurisdictions.length;
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const outputPath = process.argv[2] ?? defaultOutputPath;
  saveJurisdictions(outputPath)
    .then((count) =>
      console.log(`${count}件を ${resolve(outputPath)} に保存しました`)
    )
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    });
}
