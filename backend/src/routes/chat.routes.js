// routes/chat.js
import express from "express";
import { handleChat } from "../services/chat.service.js";

const router = express.Router();

router.post("/chat", async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    const response = await handleChat(message, { sessionId });
    res.json(response);
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Chat failed" });
  }
});

export default router;

