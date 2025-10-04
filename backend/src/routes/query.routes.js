import express from "express";
import { embedText } from "../services/embedding.service.js";
import { queryVector } from "../services/pinecone.service.js";
import { handleChat } from "../services/chat.service.js";

const router = express.Router();

// --- retrieval only ---
router.post("/retrieve", async (req, res) => {
  try {
    const { query, namespace = "", topK = 5 } = req.body;
    if (!query) return res.status(400).json({ error: "query required" });

    const qVec = await embedText(query);
    const matches = await queryVector(qVec, { topK, namespace });

    res.json({ query, results: matches });
  } catch (err) {
    console.error("Retrieve error", err);
    res.status(500).json({ error: err.message || "retrieve failed" });
  }
});

// --- chat endpoint ---
router.post("/chat", async (req, res) => {
  try {
    const { query, namespace = "", topK = 5 } = req.body;
    if (!query) return res.status(400).json({ error: "query required" });

    const response = await handleChat(query, { namespace, topK });
    res.json(response);
  } catch (err) {
    console.error("Chat error", err);
    res.status(500).json({ error: err.message || "chat failed" });
  }
});

export default router;
