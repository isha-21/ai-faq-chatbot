import { embedText } from "./embedding.service.js";
import { queryVector } from "./pinecone.service.js";  
import { buildPrompt } from "./prompt.service.js";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function handleChat(userMessage, { namespace = "", topK = 5 } = {}) {
  // 1. Embed query
  const queryEmbedding = await embedText(userMessage);

  // 2. Retrieve from Pinecone
  const matches = await queryVector(queryEmbedding, { topK, namespace });
  if (!matches.length) {
    return { answer: "No relevant context found.", sources: [] };
  }

  // 3. Build context + prompt
  const context = matches.map(m => m.metadata?.text || "").join("\n---\n");
  const prompt = buildPrompt(context, userMessage);

  // 4. Call LLM
  const completion = await client.chat.completions.create({
    model: process.env.GENERATION_MODEL || "gpt-4o-mini",
    messages: prompt,
    max_tokens: Number(process.env.MAX_TOKENS || 600),
  });

  const answer = completion.choices[0].message.content;

  // 5. Format sources consistently
  const sources = matches.map(m => ({
    filename: m.metadata?.filename,
    page: m.metadata?.page,
    snippet: (m.metadata?.text || "").slice(0, 300),
    score: m.score,
  }));

  return { answer, sources };
}
