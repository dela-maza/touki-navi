import { removeSpaces } from '../../../shared/text/removeSpaces'

/** 所有権登記の「権利者その他の事項」欄から読み取った名義人。 */
export type ExtractedOwnershipHolder = {
  readonly name: string
  readonly address: string
}

export type OwnershipHolderExtraction = {
  readonly holders: readonly ExtractedOwnershipHolder[]
  /** 読み取れない箇所や、住所と氏名の対応が曖昧な箇所。 */
  readonly uncertainties: readonly string[]
}

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    holders: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: '登記名義人の氏名または名称' },
          address: { type: 'string', description: 'その名義人の住所または所在地' },
        },
        required: ['name', 'address'],
        additionalProperties: false,
      },
    },
    uncertainties: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['holders', 'uncertainties'],
  additionalProperties: false,
} as const

/** PDF解析で改行の代わりに付けた ↩ を、LLMに渡す前に実際の改行へ戻す。 */
export function restorePdfLineBreaks(text: string): string {
  return text.replaceAll('↩', '\n')
}

/** Geminiの応答データから、モデルが生成したJSON文字列だけを取り出す。 */
function pickResponseText(interaction: unknown): string {
  if (typeof interaction !== 'object' || interaction === null || !('steps' in interaction)) {
    throw new Error('Geminiの応答形式を読み取れません。')
  }

  const steps = interaction.steps
  if (!Array.isArray(steps)) {
    throw new Error('Geminiの応答にstepsがありません。')
  }

  for (const step of steps) {
    if (step?.type !== 'model_output' || !Array.isArray(step.content)) continue
    for (const item of step.content) {
      if (item?.type === 'text' && typeof item.text === 'string') return item.text
    }
  }

  throw new Error('Geminiの応答にJSON文字列がありません。')
}

/** JSONの形を確認し、予期しない応答を登記名義人として採用しない。 */
function parseOwnershipHolders(text: string): OwnershipHolderExtraction {
  const value: unknown = JSON.parse(text)
  if (typeof value !== 'object' || value === null || !('holders' in value) || !('uncertainties' in value)) {
    throw new Error('Geminiの抽出結果の形式が正しくありません。')
  }

  const { holders, uncertainties } = value
  if (
    !Array.isArray(holders) ||
    !holders.every((holder) =>
      typeof holder?.name === 'string' && typeof holder?.address === 'string'
    ) ||
    !Array.isArray(uncertainties) ||
    !uncertainties.every((item) => typeof item === 'string')
  ) {
    throw new Error('Geminiの抽出結果の形式が正しくありません。')
  }

  return { holders, uncertainties }
}

/** PDFの文字間空白を除き、抽出した氏名・住所が原文にあることを確認する。 */
function verifyOwnershipHolders(
  extraction: OwnershipHolderExtraction,
  sourceText: string,
): OwnershipHolderExtraction {
  const comparableSource = removeSpaces(sourceText).replace(/[\r\n_]/g, '')
  const holders: ExtractedOwnershipHolder[] = []
  const uncertainties = [...extraction.uncertainties]

  for (const holder of extraction.holders) {
    const name = removeSpaces(holder.name).replace(/[\r\n]/g, '')
    const address = removeSpaces(holder.address).replace(/[\r\n]/g, '')

    if (!name || !address || !comparableSource.includes(name) || !comparableSource.includes(address)) {
      uncertainties.push(`原文と一致しない名義人候補: ${name || '氏名不明'}`)
      continue
    }

    holders.push({ name, address })
  }

  return { holders, uncertainties }
}

/** 所有権の登記事項欄だけをGeminiに送り、氏名・住所を共有者ごとに抽出する。 */
export async function extractOwnershipHolders(
  rightHolderAndOtherMatters: string,
): Promise<OwnershipHolderExtraction> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEYが設定されていません。')

  const input = restorePdfLineBreaks(rightHolderAndOtherMatters)
  const httpResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      model: 'gemini-3.5-flash-lite',
      store: false,
      system_instruction: [
        'あなたは不動産登記の「権利者その他の事項」欄から所有権の登記名義人を抽出します。',
        '所有者・共有者の氏名または名称と、その人の住所または所在地だけを列挙してください。',
        '共有者が複数なら全員を別々の配列要素にしてください。',
        '住所の途中で改行されても、住所の文字列としてつなげてください。',
        '氏名・住所の文字間にあるPDF由来の空白は除いてください。',
        '全角数字・漢字・丁目・番地など、空白と改行以外の文字は原文の表記を保ってください。全角数字を半角に変換しないでください。',
        '下線を表す _ は値から除いてください。原因や移記の注記は含めないでください。',
        '推測で氏名や住所を補わず、判別できない箇所はuncertaintiesに記してください。',
      ].join('\n'),
      input,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_SCHEMA,
      },
    }),
    signal: AbortSignal.timeout(30000),
  })

  if (!httpResponse.ok) {
    throw new Error(`Gemini APIがHTTP ${httpResponse.status}を返しました。`)
  }

  const interaction: unknown = await httpResponse.json()
  const extraction = parseOwnershipHolders(pickResponseText(interaction))
  return verifyOwnershipHolders(extraction, input)
}

