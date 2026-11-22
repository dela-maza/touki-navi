const RAW_TEXT_PROPERTY_NAMES = new Set(["rawPdfText", "rawSectionText"]);

/**
 * 登記オブジェクトを表示用JSONへ変換する。
 * 通常は解析結果を読みやすくするため、生のPDF文字列を再帰的に除外する。
 */
export function stringifyRegistrationJson(
  value: unknown,
  includeRawText = false,
): string {
  return JSON.stringify(
    value,
    (propertyName, propertyValue) => {
      if (!includeRawText && RAW_TEXT_PROPERTY_NAMES.has(propertyName)) {
        return undefined;
      }

      return propertyValue;
    },
    2,
  );
}
