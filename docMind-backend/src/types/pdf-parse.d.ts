declare module "pdf-parse/lib/pdf-parse.js" {
  const pdfParse: (
    dataBuffer: Buffer,
    options?: Record<string, unknown>
  ) => Promise<{ numpages: number; text: string }>;

  export default pdfParse;
}