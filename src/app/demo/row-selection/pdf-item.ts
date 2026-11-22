export const PDF_STATUSES = ["未解析", "解析中", "完了", "エラー"] as const;

export type PdfStatus = (typeof PDF_STATUSES)[number];

export type PdfItem = {
  id: string;
  name: string;
  status: PdfStatus;
};

export const dummyPdfItems: PdfItem[] = [
  { id: "pdf-1", name: "土地_登記事項証明書.pdf", status: "完了" },
  { id: "pdf-2", name: "建物_登記事項証明書.pdf", status: "未解析" },
  { id: "pdf-3", name: "共同担保目録.pdf", status: "解析中" },
  { id: "pdf-4", name: "区分建物_登記事項証明書.pdf", status: "エラー" },
];
