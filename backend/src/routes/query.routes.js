// routes/query.js
import express from "express";
import { embedText } from "../services/embedding.service.js";
import { queryVector } from "../services/pinecone.service.js";

const router = express.Router();

/**
 * POST /api/retrieve
 * Body: { query: string, namespace?: string, topK?: number }
 */
router.post("/retrieve", async (req, res) => {
  try {
    const { query, namespace = "", topK = 5 } = req.body;
    if (!query) return res.status(400).json({ error: "query required" });

    const qVec = await embedText(query);
    const matches = await queryVector(qVec, { topK, namespace });

    // Format response for frontend
    const results = matches.map(m => ({
      id: m.id,
      score: m.score,
      metadata: m.metadata
    }));

    res.json({ query, results });
  } catch (err) {
    console.error("Retrieve error", err);
    res.status(500).json({ error: err.message || "retrieve failed" });
  }
});

export default router;
