import { mergeColumn } from "./mergeColumn";
import { PdfTextSymbol } from "../../../pdf/PdfTextSymbol";

/*------------------------------------------------------------------------------------
 * TableFrame
 *------------------------------------------------------------------------------------*/
export class TableFrame<TRow = unknown> {
  /*------------------------------------------------------------------------------------
   *  コンストラクター
   *------------------------------------------------------------------------------------*/
  constructor(readonly rows: readonly TRow[]) {}

  /*------------------------------------------------------------------------------------
   * 指定された特定列を後ろから調べ、最新の有効値を返す。
   *------------------------------------------------------------------------------------*/
  pickCurrentValue(pickCell: (row: TRow) => string): string {
    // TableFrame自分自身の this.rows を降順イレテートする
    for (let rowIndex = this.rows.length - 1; rowIndex >= 0; rowIndex--) {
      // 土地の場合： pickedCell = this.rows[rowIndex].parcelNumber
      const pickedCell: string = pickCell(this.rows[rowIndex]);
      // pickedCellから余白等の有効値に不要な文字列を取り除く
      const currentValue: string = TableFrame.normalizeCurrentValue(pickedCell);
      // 降順でイテレートしていき、cellが空白でない場合は、currentと確定して返す
      if (currentValue !== "") {
        return currentValue;
      }
    }

    throw new Error("TableFrameの現在値を取得できません。");
  }

  /*------------------------------------------------------------------------------------
   * 各セルに下線がない行を、現在有効な行として返す。
   * 敷地権のように有効な値が列に複数ある場合はこちらの関数を利用する。
   *------------------------------------------------------------------------------------*/
  pickCurrentRows(
    pickCells: (row: TRow) => readonly string[]
  ): readonly TRow[] {
    const currentRows: TRow[] = [];

    // TableFrame自分自身の this.rows を先頭からイテレートする。
    for (const row of this.rows) {
      // 行に含まれる各セルの文字列を取得する。
      const cells = pickCells(row);
      // 1セルでも下線があれば、その行は旧情報として除外する。
      const hasUnderline = cells.some((cell) => cell.includes("_"));

      if (!hasUnderline) {
        currentRows.push(row);
      }
    }

    return currentRows;
  }

  /*------------------------------------------------------------------------------------
   * 現在値の判定に使用しない余白記号を除去する。
   *------------------------------------------------------------------------------------*/
  private static normalizeCurrentValue(value: string): string {
    const normalizedValue = value
      .replaceAll(PdfTextSymbol.MARGIN, "")
      .replaceAll(PdfTextSymbol.DELETED_MARGIN, "")
      .trim();

    // 面積の継続行などで使われる記号だけのセルは空値とする。
    if (normalizedValue === "：") {
      return "";
    }

    return normalizedValue;
  }

  /*------------------------------------------------------------------------------------
   * rawSectionTextから、Table部分を抽出し、物理行を論理行へまとめてTableFrameを生成する。
   *------------------------------------------------------------------------------------*/
  static fromRawSectionText<TRow>(
    rawSectionText: string,
    createRow: (cells: readonly string[]) => TRow,
    headerPattern: RegExp = /┃①.+?┠/s, // 初期値は「┃①」 この法則は、権利部の順位番号では使えない
    preserveLeadingSpaceColumnIndex?: number
  ): TableFrame<TRow> {
    // Tableのヘッダーより後ろにある行部分（TableFrame文字列本体）を取得する
    const tableFrameText = TableFrame.pickTableFrameText(
      rawSectionText,
      headerPattern
    );

    // tableFrameTextから、マージ済みTableFrameのcells（配列の配列）を生成する。
    const mergedRows = TableFrame.splitRawRows(tableFrameText)
      .map((rawRow) =>
        TableFrame.parseRawRow(rawRow, preserveLeadingSpaceColumnIndex)
      )
      .map(TableFrame.mergeRawRowLines);

    // 最初の物理行からTable全体の列数を取得する。
    const columnCount = mergedRows[0]?.length;

    if (!columnCount) {
      throw new Error("TableFrameの列数を取得できません。");
    }

    // すべての論理行が同じ列数であることを確認する。
    mergedRows.forEach((row) => {
      if (row.length !== columnCount) {
        throw new Error(
          `TableFrameの列数が一致しません。` +
            `期待値: ${columnCount}, 実際値: ${row.length}`
        );
      }
    });

    // mergedRows（配列の配列）の外郭をイテレートし、TRow[]を生成する
    const rows = mergedRows.map(createRow);

    return new TableFrame(rows);
  }

  /*------------------------------------------------------------------------------------
   * Tableのヘッダーより後ろにある行部分（TableFrame文字列本体）を取得する
   *------------------------------------------------------------------------------------*/
  private static pickTableFrameText(
    rawSectionText: string,
    headerPattern: RegExp
  ): string {
    // ┃① 地 番 │ ②地 目 │ ③ 地 積 ㎡ │ 原因及びその日付〔登記の日付〕 ┃
    // ┠
    // ┃３５５番２２ │宅地 │ １４：８５│３５５番６から分筆 ┃
    // ┃ │ │ ： │〔昭和４７年６月１６日〕 ┃
    // ┠
    // ┃ │ │ ： │平成１７年法務省令第１８号附則第３条第２項┃
    // ┃ │ │ ： │の規定により移記 ┃
    // ┃ │ │ ： │平成１８年１２月１１日 ┃
    // ┗┛

    const headerMatch = rawSectionText.match(headerPattern);

    // ┃３５５番２２ │宅地 │ １４：８５│３５５番６から分筆 ┃
    // ┃ │ │ ： │〔昭和４７年６月１６日〕 ┃
    // ┠
    // ┃ │ │ ： │平成１７年法務省令第１８号附則第３条第２項┃
    // ┃ │ │ ： │の規定により移記 ┃
    // ┃ │ │ ： │平成１８年１２月１１日 ┃

    if (!headerMatch || headerMatch.index === undefined) {
      throw new Error("TableFrameの文字列を取得できません。");
    }

    // Table見出しの直後から、Section末尾までを取得する。
    const tableStart = headerMatch.index + headerMatch[0].length;
    const textAfterHeader = rawSectionText.slice(tableStart);
    const tableMatch = textAfterHeader.match(/^(.+?)(?:┗|$)/s);

    if (!tableMatch) {
      throw new Error("TableFrameの行文字列を取得できません。");
    }

    return tableMatch[1].trim();
  }

  /*------------------------------------------------------------------------------------
   * ┠で区切られた論理行へ分割する。
   *------------------------------------------------------------------------------------*/
  private static splitRawRows(rawTableText: string): readonly string[] {
    // ┃３５５番２２ │宅地 │ １４：８５│３５５番６から分筆 ┃
    // ┃ │ │ ： │〔昭和４７年６月１６日〕 ┃
    // ┠
    // ┃ │ │ ： │平成１７年法務省令第１８号附則第３条第２項┃
    // ┃ │ │ ： │の規定により移記 ┃
    // ┃ │ │ ： │平成１８年１２月１１日 ┃

    const rawRows: string[] = [];
    let currentRowLines: string[] = [];

    for (const rawLine of rawTableText.split(/\r?\n/)) {
      const line = rawLine.trim();

      // 空行はPDF上のレイアウト情報なので使用しない。
      if (line === "") {
        continue;
      }

      // ┠だけの行、または付記登記前の部分罫線を、
      // Table内の論理行の境界として扱う。
      const isPartialRowBoundary =
        line.includes("├") && line.replace(/[┃│├ \u3000]/g, "") === "";

      if (line === "┠" || isPartialRowBoundary) {
        if (currentRowLines.length > 0) {
          rawRows.push(currentRowLines.join("\n"));
          currentRowLines = [];
        }
        continue;
      }

      currentRowLines.push(line);
    }

    // Section末尾までに集めた最後の論理行を追加する。
    if (currentRowLines.length > 0) {
      rawRows.push(currentRowLines.join("\n"));
    }

    return rawRows;

    // ┃３５５番２２ │宅地 │ １４：８５│３５５番６から分筆 ┃
    // ┃ │ │ ： │〔昭和４７年６月１６日〕 ┃
    // ,
    // ┃ │ │ ： │平成１７年法務省令第１８号附則第３条第２項┃
    // ┃ │ │ ： │の規定により移記 ┃
    // ┃ │ │ ： │平成１８年１２月１１日 ┃
  }

  /*------------------------------------------------------------------------------------
   * 論理行内の各物理行をセルへ分割する。
   *------------------------------------------------------------------------------------*/
  private static parseRawRow(
    rawRow: string,
    preserveLeadingSpaceColumnIndex?: number
  ): readonly (readonly string[])[] {
    // ┃３５５番２２ │宅地 │ １４：８５│３５５番６から分筆 ┃
    // ┃ │ │ ： │〔昭和４７年６月１６日〕 ┃

    return (
      rawRow
        .split(/\r?\n/)
        // ┃３５５番２２ │宅地 │ １４：８５│３５５番６から分筆 ┃
        // ,
        // ┃ │ │ ： │〔昭和４７年６月１６日〕 ┃
        .map((rawLine) =>
          TableFrame.parseRawLine(
            rawLine.trim(),
            preserveLeadingSpaceColumnIndex
          )
        )
    );
    // [
    //  ['３５５番２２' , '宅地' , '１４：８５' , '３５５番６から分筆']
    //  ,
    //  ['' , '' , '：, '〔昭和４７年６月１６日〕']
    // ]
  }

  /** 1本の物理行からセルと列数を取得する。 */
  private static parseRawLine(
    rawLine: string,
    preserveLeadingSpaceColumnIndex?: number
  ): readonly string[] {
    // ┃３５５番２２ │宅地 │ １４：８５│３５５番６から分筆 ┃
    const match = rawLine.match(/^┃(.*)┃$/);
    // ['３５５番２２' , '宅地' , '１４：８５' , '３５５番６から分筆']
    if (!match) {
      throw new Error(`TableFrameの行を解析できません: ${rawLine}`);
    }

    // 指定列だけ行頭の字下げを残し、ほかの列は従来どおり余白を除く。
    return match[1]
      .split("│")
      .map((cell, columnIndex) =>
        columnIndex === preserveLeadingSpaceColumnIndex
          ? cell.trimEnd()
          : cell.trim()
      );
  }

  /*------------------------------------------------------------------------------------
   * 複数の物理行を1本の論理行へまとめる。
   *------------------------------------------------------------------------------------*/
  private static mergeRawRowLines(
    rawRowLines: readonly (readonly string[])[]
  ): readonly string[] {
    // 最初の物理行から、この論理行の列数を取得する。
    const columnCount = rawRowLines[0]?.length;

    if (!columnCount) {
      throw new Error("TableFrameの列数を取得できません。");
    }

    // 同じ論理行に属する物理行は、すべて同じ列数でなければならない。
    rawRowLines.forEach((line) => {
      if (line.length !== columnCount) {
        throw new Error(
          `TableFrameの列数が一致しません。` +
            `期待値: ${columnCount}, 実際値: ${line.length}`
        );
      }
    });

    const mergedCells: string[] = [];

    // 左の列から順番に一列づつ、複数の物理行を1つのセルへまとめる。
    for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
      // 今回取得する列を取得
      const cells = rawRowLines.map((line) => line[columnIndex]);
      // 物理行の境界をLINE_BREAKとして残して結合する。
      const mergedCell = mergeColumn(cells);

      mergedCells.push(mergedCell);
    }

    return mergedCells;
  }
}
