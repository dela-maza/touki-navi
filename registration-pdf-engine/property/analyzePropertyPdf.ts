import { renderPdfTextWithUnderlines } from "../pdf/renderPdfTextWithUnderlines";
import { formatPdfText } from "./physical/pdf/formatPdfText";
import { PropertyRegistration } from "./PropertyRegistration";
import { descriptionPropertyRegistration } from "./description";
import { NormalizedPdfParser } from "../pdf/parser/NormalizedPdfParser";

export type PropertyPdfAnalysis = {
  rawPdfText: string;
  normalizedPdfText: string;
  sectionBlocks: readonly string[];
  registration: PropertyRegistration;
  json: string;
  description: string;
};

/** 不動産登記PDFを解析する。Reactなどの画面には依存しない。 */
export async function analyzePropertyPdf(
  input: File | Uint8Array,
): Promise<PropertyPdfAnalysis> {
  // input は File | Uint8Array、つまりPDFファイルか、すでに読み込まれたバイト列のどちらか
  // どちらで渡されても bytes を Uint8Array にそろえる
  const bytes =
    input instanceof Uint8Array
      ? input
      : new Uint8Array(await input.arrayBuffer());
  const extractedText: string = await renderPdfTextWithUnderlines(bytes);
  const normalizedText: string = formatPdfText(extractedText);
  const registration: PropertyRegistration =
    PropertyRegistration.fromNormalizedPdfText(normalizedText);

  return {
    rawPdfText: extractedText,
    normalizedPdfText: normalizedText,
    sectionBlocks: NormalizedPdfParser.parse(normalizedText).rawSectionTexts,
    registration,
    json: registration.toJson(),
    description: descriptionPropertyRegistration(registration),
  };
}
