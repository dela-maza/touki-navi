/** 成功時の値、または失敗時の理由を返す共通の結果型。 */
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };
