import { toHalfWidth } from '@technote-space/imi-moji-converter'

/** 全角数字だけを半角数字に変換する。数字以外の文字は変更しない。 */
export function toHalfWidthDigits(text: string): string {
  return text.replace(/[０-９]+/g, toHalfWidth)
}
