import { searchJurisdictions } from "../../../../jurisdiction/search";

/** 所在文字列から、該当する管轄法務局の候補を返す。 */
export async function GET(request: Request): Promise<Response> {
  // 例: /api/jurisdictions?address=日南市瀬貝町１−１
  // request.url を URL として読み、? より後ろの address の値を取り出す。
  // address がない場合は get() が null になるため、?. で trim() を呼ばない。
  const address = new URL(request.url).searchParams.get("address")?.trim();

  if (!address) {
    return Response.json({ error: "所在を指定してください。" }, { status: 400 });
  }

  try {
    const matches = await searchJurisdictions(address);
    return Response.json(matches);
  } catch {
    return Response.json(
      { error: "管轄法務局の検索に失敗しました。" },
      { status: 500 },
    );
  }
}
