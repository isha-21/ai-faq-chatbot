import { embedText } from "./embedding.service.js";
import { queryVector } from "./pinecone.service.js";
import { buildPrompt } from "./prompt.service.js";
import OpenAI from "openai";

// Optional: only import if you have chat history setup
import { getConversation, appendMessage } from "./chatHistory.service.js";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function handleChat(userMessage, { sessionId = null, namespace = "", topK = 5 } = {}) {
  // 1️⃣ Embed the query
  const queryEmbedding = await embedText(userMessage);

  // 2️⃣ Query Pinecone for similar chunks
  const matches = await queryVector(queryEmbedding, { topK, namespace });
  if (!matches || matches.length === 0) {
    if (sessionId) await appendMessage(sessionId, { role: "user", content: userMessage });
    return { answer: "No relevant context found.", sources: [] };
  }

  // 2a️⃣ Filter to only 1 chunk per file (keep the highest scored one)
  const fileMap = {};
  for (const m of matches) {
    const filename = m.metadata?.filename || "unknown";
    if (!fileMap[filename] || (m.score ?? 0) > (fileMap[filename].score ?? 0)) {
      fileMap[filename] = m;
    }
  }
  const uniqueMatches = Object.values(fileMap);

  // 3️⃣ Build rich context (adds filename + page info)
  const context = uniqueMatches
    .map(m => {
      const meta = m.metadata || {};
      const file = meta.filename || "unknown";
      const page = meta.page != null ? meta.page : "N/A";
      return `Source: ${file} (page ${page})\n${meta.text || ""}`;
    })
    .join("\n---\n");

  // 4️⃣ Build messages (keep your existing prompt style)
  const messages = buildPrompt(context, userMessage);

  // 5️⃣ If you have previous conversation (optional)
  if (sessionId) {
    const convo = await getConversation(sessionId);
    if (convo?.messages?.length) {
      messages.splice(1, 0, ...convo.messages.slice(-4)); // add last 4 exchanges
    }
  }

  // 6️⃣ Generate answer from OpenAI
  const completion = await client.chat.completions.create({
    model: process.env.GENERATION_MODEL || "gpt-4o-mini",
    messages,
    max_tokens: Number(process.env.MAX_TOKENS || 600),
  });

  const answer = completion.choices[0].message.content;

  // 7️⃣ Store conversation if sessionId present (optional)
  if (sessionId) {
    await appendMessage(sessionId, { role: "user", content: userMessage });
    await appendMessage(sessionId, { role: "assistant", content: answer });
  }

  // 8️⃣ Return answer + compact source info
  const sources = uniqueMatches.map(m => ({
    filename: m.metadata?.filename || null,
    page: m.metadata?.page ?? null,
    snippet: (m.metadata?.text || "").slice(0, 300),
    score: m.score ?? null,
  }));

  return { answer, sources };
}


