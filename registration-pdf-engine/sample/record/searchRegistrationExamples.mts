import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const EXAMPLES_DIRECTORY = new URL("./不動産登記記録例（権利部JSON）/", import.meta.url);
const SECTION_TYPES = ["権利部甲区", "権利部乙区"] as const;
const ROW_TYPES = ["purposeText", "matterText", "rankText", "receiptText"] as const;

type SectionType = (typeof SECTION_TYPES)[number];
type RowType = (typeof ROW_TYPES)[number];
type ExampleRow = Record<RowType, string> & { pages: number[] };

type RegistrationExample = {
  exampleNumber: number;
  title: string;
  pages: { pdf: number; printed: number | null }[];
  sections: { sectionType: SectionType | null; rows: ExampleRow[] }[];
};

type SearchOptions = {
  sectionType?: SectionType;
  rowType?: RowType;
  query?: string | RegExp;
};

type SearchResult = {
  exampleNumber: number;
  title: string;
  sectionType: SectionType | null;
  rankText: string;
  rowType: RowType;
  originalText: string;
  searchText: string;
  pages: { pdf: number; printed: number | null }[];
  sourceJson: string;
};

/** 照合用に、空白・改行・PDF抽出時の抹消記号を除く。 */
function normalizeSearchText(text: string): string {
  return text.replace(/[\s↩_]/gu, "");
}

/** 保存済みの権利部JSONを検索し、空欄を除いた該当行を記録例順に返す。query を省略すると指定欄を一覧する。 */
export function searchRegistrationExamples({
  sectionType,
  rowType = "purposeText",
  query = "",
}: SearchOptions = {}): SearchResult[] {
  const phrase = typeof query === "string" ? normalizeSearchText(query) : "";
  const pattern = query instanceof RegExp ? new RegExp(query) : null;
  const files = readdirSync(EXAMPLES_DIRECTORY)
    .filter((file) => /^[0-9]+\.json$/u.test(file))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const results: SearchResult[] = [];

  for (const file of files) {
    const source = new URL(file, EXAMPLES_DIRECTORY);
    const example = JSON.parse(readFileSync(source, "utf8")) as RegistrationExample;

    for (const section of example.sections) {
      if (sectionType !== undefined && section.sectionType !== sectionType) continue;

      for (const row of section.rows) {
        const originalText = row[rowType];
        const searchText = normalizeSearchText(originalText);
        if (searchText === "") continue;

        if (pattern !== null) {
          pattern.lastIndex = 0;
          if (!pattern.test(searchText)) continue;
        } else if (!searchText.includes(phrase)) {
          continue;
        }

        results.push({
          exampleNumber: example.exampleNumber,
          title: example.title,
          sectionType: section.sectionType,
          rankText: row.rankText,
          rowType,
          originalText,
          searchText,
          pages: row.pages.map((pdf) => ({
            pdf,
            printed: example.pages.find((page) => page.pdf === pdf)?.printed ?? null,
          })),
          sourceJson: fileURLToPath(source),
        });
      }
    }
  }

  return results;
}

/** 端末から検索条件を受け取り、検索結果の配列をJSONとして出力する。 */
function runCli(): void {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      section: { type: "string" },
      row: { type: "string" },
      regex: { type: "boolean" },
      help: { type: "boolean" },
    },
  });

  if (values.help) {
    console.log("node registration-pdf-engine/sample/record/searchRegistrationExamples.mts [--section 権利部甲区|権利部乙区] [--row purposeText|matterText|rankText|receiptText] [--regex] [検索語]");
    return;
  }
  if (positionals.length > 1) throw new Error("検索語は１つ指定してください。");

  const sectionType = SECTION_TYPES.find((type) => type === values.section);
  if (values.section !== undefined && sectionType === undefined) {
    throw new Error("区分は「権利部甲区」または「権利部乙区」を指定してください。");
  }
  const rowType = ROW_TYPES.find((type) => type === values.row);
  if (values.row !== undefined && rowType === undefined) {
    throw new Error(`検索欄は ${ROW_TYPES.join("、")} のいずれかを指定してください。`);
  }

  const text = positionals[0];
  const query = values.regex && text !== undefined ? new RegExp(text, "u") : text;
  const results = searchRegistrationExamples({ sectionType, rowType, query });
  console.log(JSON.stringify(results, null, 2));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    runCli();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
