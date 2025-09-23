// services/embedding.service.js
import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Embed an array of texts in batches. Returns an array of embedding vectors
 * in same order as inputs.
 */
export async function embedTexts(texts, { model = "text-embedding-3-small", batchSize = 50 } = {}) {
  const allEmbeddings = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const resp = await client.embeddings.create({ model, input: batch });
    // resp.data is an array in same order
    for (const item of resp.data) {
      allEmbeddings.push(item.embedding);
    }
  }
  return allEmbeddings;
}

/** convenience single text */
export async function embedText(text, opts) {
  const v = await embedTexts([text], opts);
  return v[0];
}
