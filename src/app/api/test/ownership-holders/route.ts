import { extractOwnershipHolders } from '@/server/registration-ai/extractOwnershipHolders'

/** 開発中の抽出テスト。登記事項欄の文字列を受け取り、名義人候補を返す。 */
export async function POST(request: Request): Promise<Response> {
  if (process.env.NODE_ENV !== 'development') {
    return Response.json({ error: '開発環境でのみ利用できます。' }, { status: 404 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'JSONを読み取れません。' }, { status: 400 })
  }

  if (
    typeof body !== 'object' || body === null ||
    !('rightHolderAndOtherMatters' in body) ||
    typeof body.rightHolderAndOtherMatters !== 'string' ||
    body.rightHolderAndOtherMatters.trim().length === 0 ||
    body.rightHolderAndOtherMatters.length > 10000
  ) {
    return Response.json({ error: '登記事項欄の文字列を指定してください。' }, { status: 400 })
  }

  try {
    const result = await extractOwnershipHolders(body.rightHolderAndOtherMatters)
    return Response.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : '抽出に失敗しました。'
    return Response.json({ error: message }, { status: 502 })
  }
}
