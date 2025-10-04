// services/embedding.service.js
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

let client;

function getClient() {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("❌ Missing OPENAI_API_KEY in environment variables");
    }
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

/**
 * Embed an array of texts in batches. Returns an array of embedding vectors
 * in the same order as inputs.
 */
export async function embedTexts(
  texts,
  { model = "text-embedding-3-small", batchSize = 50 } = {}
) {
  const allEmbeddings = [];
  const client = getClient();

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const resp = await client.embeddings.create({ model, input: batch });

    for (const item of resp.data) {
      allEmbeddings.push(item.embedding);
    }
  }
  return allEmbeddings;
}

/** Convenience: single text */
export async function embedText(text, opts) {
  const v = await embedTexts([text], opts);
  return v[0];
}
