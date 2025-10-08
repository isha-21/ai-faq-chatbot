import { parseFile } from "../services/fileParser.service.js";
import { chunkText } from "../services/chunker.service.js";
import fs from "fs-extra";
import { v4 as uuidv4 } from "uuid";

export async function handleUpload(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const results = [];

    for (const file of req.files) {
      const docId = uuidv4();
      const parsed = await parseFile(file.path, file.mimetype, file.originalname);

      //  reject empty text
    if (!parsed.text || parsed.text.trim().length === 0) {
        return res.status(400).json({ error: `No text could be extracted from ${file.originalname}` });
    }

      // parsed: { text, pages } (pages optional for PDF)
      const chunks = chunkText(parsed.text, {
        chunkWords: 350, // ~300-400 words per chunk
        overlapWords: 50
      });

    // attach metadata to chunks (with char offsets)
    let offset = 0;
    const chunkMeta = chunks.map((c, idx) => {
    const startChar = offset;
    const endChar = offset + c.length;
    offset = endChar;
    return {
        chunkId: `${docId}--${idx}`,
        docId,
        filename: file.originalname,
        chunkIndex: idx,
        text: c,
        startChar,
        endChar,
        createdAt: new Date().toISOString()
      };
    });


      // persist document and chunk data
      const outPath = `data/documents/${docId}.json`;
      await fs.writeJson(outPath, {
        docId,
        filename: file.originalname,
        originalPath: file.path,
        parsedPages: parsed.pages || null,
        textLength: parsed.text.length,
        chunks: chunkMeta
      }, { spaces: 2 });

      // remove uploaded temp file
      await fs.remove(file.path);

      results.push({ docId, filename: file.originalname, chunkCount: chunkMeta.length, path: outPath });
    }

    res.json({ success: true, docs: results });
  } catch (err) {
    console.error(`Upload Error for file ${file.originalname}:`, err);

    res.status(500).json({ error: err.message || "Internal error" });
  }
}
