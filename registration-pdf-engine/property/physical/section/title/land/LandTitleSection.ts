import { FixFrame } from "../../../frame/FixFrame";
import { RowFrame } from "../../../frame/RowFrame";
import { TableFrame } from "../../../frame/TableFrame";
import { SectionType } from "../../SectionType";
import type { TitleSection } from "../TitleSection";
import { TitleSectionType } from "../TitleSectionType";
import { stringifyRegistrationJson } from "../../../../../registration/stringifyRegistrationJson";
import { createLandTableRow, type LandTableRow } from "./LandTableRow";
import { descriptionLandTitleSection } from "../../../../description/land/descriptionLandTitleSection";

/*------------------------------------------------------------------------------------
 * 表題部（土地の表示）
 *------------------------------------------------------------------------------------*/
export class LandTitleSection implements TitleSection {
  // Section生文字列
  readonly rawSectionText: string;

  // 表題部
  readonly sectionType: SectionType = "表題部";
  // 土地の表示
  readonly titleSectionType: TitleSectionType = "土地の表示";

  // 調製
  readonly adjustment: FixFrame;

  // 地図番号
  readonly mapNumber: FixFrame;

  // 筆界特定
  readonly boundaryIdentification: FixFrame;

  // 所在
  readonly location: RowFrame;

  // 土地Table
  readonly tableFrame: TableFrame<LandTableRow>;

  /*-----------------------------------------------------------------------------------
   *  コンストラクター
   *----------------------------------------------------------------------------------*/
  constructor(
    rawSectionText: string,
    adjustment: FixFrame,
    mapNumber: FixFrame   ,
    boundaryIdentification: FixFrame,
    location: RowFrame,
    tableFrame: TableFrame<LandTableRow>,
  ) {
    this.rawSectionText = rawSectionText;
    this.adjustment = adjustment;
    this.mapNumber = mapNumber;
    this.boundaryIdentification = boundaryIdentification;
    this.location = location;
    this.tableFrame = tableFrame;
  }

  /*-----------------------------------------------------------------------------------
   *  土地Tableの各列から現在値を取得する。
   *----------------------------------------------------------------------------------*/
  get current(): LandTableRow {
    return {
      parcelNumber: this.tableFrame.pickCurrentValue((row) => row.parcelNumber),
      landCategory: this.tableFrame.pickCurrentValue((row) => row.landCategory),
      area: this.tableFrame.pickCurrentValue((row) => row.area),
      causeAndDate: this.tableFrame.pickCurrentValue((row) => row.causeAndDate),
    };
  }

  /*-----------------------------------------------------------------------------------
   *  土地表題部の現在値を表示用文字列にする。
   *----------------------------------------------------------------------------------*/
  get description(): string {
    return descriptionLandTitleSection(this.location.current, this.current);
  }

  /*-----------------------------------------------------------------------------------
   *  土地表題部の各Frameを生成する。
   *----------------------------------------------------------------------------------*/
  static fromRawSectionText(rawSectionText: string): LandTitleSection {
    return new LandTitleSection(
      rawSectionText,
      FixFrame.fromRawSectionText(rawSectionText, "調製"),
      FixFrame.fromRawSectionText(rawSectionText, "地図番号"),
      FixFrame.fromRawSectionText(rawSectionText, "筆界特定"),
      RowFrame.fromRawSectionText(rawSectionText, "所在"),
      TableFrame.fromRawSectionText(rawSectionText, createLandTableRow),
    );
  }

  /*-----------------------------------------------------------------------------------
   *  解析結果を確認用JSONへ変換する。
   *----------------------------------------------------------------------------------*/
  toJson(includeRawText = false): string {
    return stringifyRegistrationJson(this, includeRawText);
  }
}
