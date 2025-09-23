// routes/ingest.js
import express from "express";
import fs from "fs-extra";
import path from "path";
import { embedTexts } from "../services/embedding.service.js";
import { upsertVectors } from "../services/pinecone.service.js";

const router = express.Router();

/**
 * POST /api/ingest
 * Body: { docId: string, namespace?: string }
 */
router.post("/ingest", async (req, res) => {
  try {
    const { docId, namespace = "" } = req.body;
    if (!docId) return res.status(400).json({ error: "docId required" });

    const filePath = path.join("data", "documents", `${docId}.json`);
    if (!(await fs.pathExists(filePath))) return res.status(404).json({ error: "document not found" });

    const doc = await fs.readJson(filePath);
    const chunks = doc.chunks || [];
    if (!chunks.length) return res.status(400).json({ error: "no chunks to ingest" });

    // Prepare texts for embedding (choose a short prefix if you want)
    const texts = chunks.map(c => (c.text.length > 2000 ? c.text.slice(0, 2000) : c.text)); // limit per-item size
    const embeddings = await embedTexts(texts, { batchSize: 50 });

    // map to Pinecone vectors
    const vectors = chunks.map((chunk, i) => ({
      id: chunk.chunkId,
      values: embeddings[i],
      metadata: {
        docId: chunk.docId,
        filename: chunk.filename,
        chunkIndex: chunk.chunkIndex,
        startChar: chunk.startChar ?? null,
        endChar: chunk.endChar ?? null,
        textSnippet: chunk.text.slice(0, 300) // small helpful preview
      }
    }));

    await upsertVectors(vectors, { namespace });

    res.json({ status: "ok", docId, ingestedChunks: vectors.length });
  } catch (err) {
    console.error("Ingest error", err);
    res.status(500).json({ error: err.message || "ingest failed" });
  }
});

export default router;
