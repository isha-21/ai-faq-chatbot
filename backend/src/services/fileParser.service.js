import fs from "fs-extra";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";

export async function parseFile(filePath, mimetype, originalName) {
  if (mimetype === "application/pdf" || originalName.toLowerCase().endsWith(".pdf")) {
    const buffer = await fs.readFile(filePath);
    const data = await pdfParse(buffer);
    // pdf-parse returns text and array of pages sometimes
    return { text: data.text || "", pages: data.numpages || null };
  }

  if (mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      originalName.toLowerCase().endsWith(".docx")) {
    const result = await mammoth.extractRawText({ path: filePath });
    return { text: result.value || "" };
  }

  // plain text
  if (mimetype === "text/plain" || originalName.toLowerCase().endsWith(".txt")) {
    const txt = await fs.readFile(filePath, "utf-8");
    return { text: txt };
  }

  // fallback: try reading as utf8
  const fallback = await fs.readFile(filePath, "utf-8").catch(() => "");
  return { text: fallback };
}
