import { ActionType } from '../constants/ActionType'
import { SectionType } from '../../../physical/section/SectionType'
import type { MatterRecord } from '../../../physical/section/right/MatterRecord'
import type { RightSection } from '../../../physical/section/right/RightSection'
import type { RightTableRow } from '../../../physical/section/right/RightTableRow'
import { createRowID } from './id/createRowID'
import { Purpose } from './purpose/Purpose'
import { getPurposeTags, type PurposeTag } from './purpose/getPurposeTags'
import { Rank } from './rank/Rank'
import type { Receipt } from './receipt/Receipt'
import { parseReceipt } from './receipt/parseReceipt'

/** 権利部の一行。原文と、各列から読み取った情報を対応させる。 */
export class RightRegistrationRow {
  readonly purpose: Purpose
  /** 登記の目的から読み取った権利の種類と動作。 */
  readonly tags: readonly PurposeTag[]
  /** 順位番号欄の原文に下線記号があるか。 */
  readonly isCanceled: boolean
  readonly receipt: Receipt | null
  readonly matter: MatterRecord

  /** 一行の原文を保持し、順位と甲区・乙区の別を使って各列の情報を読み取る。 */
  private constructor(
    readonly row: RightTableRow,
    readonly rank: Rank,
    sectionType: RightSection['sectionType'],
  ) {
    this.purpose = Purpose.fromText(row.registrationPurpose, sectionType, rank)
    this.tags = getPurposeTags(this.purpose.originalText, sectionType)
    this.isCanceled = rank.originalText.includes('_')
    this.receipt = parseReceipt(row.receipt)
    this.matter = row.matter
  }

  /** 甲区は主登記、乙区は設定を起点にする。 */
  isBase(sectionType: RightSection['sectionType']): boolean {
    if (sectionType === SectionType.KOU_RIGHT) {
      return this.rank.isMain
    }

    const text = this.purpose.originalText.replace(/[\s↩]/g, '')
    return text.endsWith(ActionType.ESTABLISHMENT)
  }

  static fromTableRow(
    row: RightTableRow,
    sectionType: RightSection['sectionType'],
  ): RightRegistrationRow | null {
    const rank = Rank.fromText(row.rankNumber)
    if (rank === null) return null

    return new RightRegistrationRow(row, rank, sectionType)
  }
}

/** 権利部の登記行を、登記簿に現れた順に保持する。 */
export class RightRegistration {
  private constructor(
    readonly sectionType: RightSection['sectionType'],
    readonly rows: readonly RightRegistrationRow[],
    private readonly rowIds: ReadonlyMap<RightRegistrationRow, string>,
  ) {}

  /** 甲区または乙区の全行を解析してから、階層型の行 ID を付ける。 */
  static fromSection(section: RightSection): RightRegistration | null {
    const rows: RightRegistrationRow[] = []

    for (const sourceRow of section.tableFrame.rows) {
      // 移記の注記など、順位番号のない余白行は登記行オブジェクトにしない。
      if (
        sourceRow.rankNumber.trim() === '' &&
        (sourceRow.registrationPurpose === '[margin]' ||
          sourceRow.registrationPurpose === '[deletedMargin]')
      ) {
        continue
      }

      const row = RightRegistrationRow.fromTableRow(sourceRow, section.sectionType)
      if (row === null) return null
      rows.push(row)
    }

    const rowIds = new Map<RightRegistrationRow, string>()
    const usedIds = new Set<string>()
    for (const [index, row] of rows.entries()) {
      const mainIndex = findMainRegistrationIndex(rows, index)
      const mainId = rowIds.get(rows[mainIndex]) ?? null
      const id = createRowID(row.rank, mainId)
      if (id === null || usedIds.has(id)) return null

      usedIds.add(id)
      rowIds.set(row, id)
    }

    return new RightRegistration(section.sectionType, rows, rowIds)
  }

  /** 指定した行の主登記を返す。主登記を指定した場合はその行を返す。 */
  findMainRegistration(rowIndex: number): RightRegistrationRow | null {
    return this.rows[findMainRegistrationIndex(this.rows, rowIndex)] ?? null
  }

  getRowId(row: RightRegistrationRow): string | null {
    return this.rowIds.get(row) ?? null
  }
}

function findMainRegistrationIndex(
  rows: readonly RightRegistrationRow[],
  rowIndex: number,
): number {
  if (rows[rowIndex] === undefined) return -1

  for (let index = rowIndex; index >= 0; index--) {
    if (rows[index].rank.isMain) return index
  }

  return -1
}

/** 一つの甲区または乙区から ID に一致する登記行を探す。 */
export function findRowById(
  registration: RightRegistration,
  id: string,
): RightRegistrationRow | null {
  return registration.rows.find((row) => registration.getRowId(row) === id) ?? null
}
