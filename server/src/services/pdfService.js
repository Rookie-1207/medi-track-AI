const { PDFParse } = require("pdf-parse");
const tesseract = require("tesseract.js");

const cleanText = (text = "") =>
  text
    .replace(/\u0000/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const extractTextFromPdf = async (buffer) => {
  const parser = new PDFParse({ data: buffer });
  const parsed = await parser.getText();
  await parser.destroy();
  const text = cleanText(parsed.text);

  if (text.length > 80) {
    return text;
  }

  try {
    const result = await tesseract.recognize(buffer, "eng");
    const ocrText = cleanText(result.data.text);
    if (ocrText.length > text.length) return ocrText;
  } catch (error) {
    console.warn("OCR fallback failed:", error.message);
  }

  return text;
};

module.exports = { extractTextFromPdf };
