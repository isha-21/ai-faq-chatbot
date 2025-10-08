// services/chatHistory.service.js
import Conversation from "../models/Conversation.js";

/**
 * getConversation(sessionId) -> { messages: [{role, content}, ...] }
 * appendMessage(sessionId, message) -> void
 */

export async function getConversation(sessionId) {
  if (!sessionId) return { messages: [] };
  const convo = await Conversation.findOne({ sessionId });
  return convo ? convo : { messages: [] };
}

export async function appendMessage(sessionId, message) {
  if (!sessionId) return;
  await Conversation.findOneAndUpdate(
    { sessionId },
    { $push: { messages: message } },
    { upsert: true, new: true }
  );
}
