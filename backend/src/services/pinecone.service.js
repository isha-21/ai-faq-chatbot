// services/pinecone.service.js
import { Pinecone } from "@pinecone-database/pinecone";

let indexClient = null;

export async function initPinecone() {
  const client = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  indexClient = client.index(process.env.PINECONE_INDEX);
  console.log("✅ Pinecone initialized:", process.env.PINECONE_INDEX);
}

/**
 * Upsert vectors into Pinecone.
 * vectors = [{ id, values, metadata }, ...]
 */
export async function upsertVectors(vectors, { namespace = "" } = {}) {
  if (!indexClient) throw new Error("Pinecone not initialized");
  await indexClient.upsert(vectors, namespace);
}

/**
 * Query Pinecone by vector
 */


export async function queryVector(vector, { topK = 5, namespace = "", includeMetadata = true } = {}) {
  if (!indexClient) throw new Error("Pinecone not initialized");

  const filter = namespace ? { namespace: namespace } : undefined;

  const resp = await indexClient.query({
    vector,
    topK,
    includeMetadata,
    filter, // <-- replaced namespace with filter as was not supported in latest pinecode versions.
  });

  return resp.matches || [];
}


/**
 * Delete vectors by ids
 */
export async function deleteVectorsByIds(ids, { namespace = "" } = {}) {
  if (!indexClient) throw new Error("Pinecone not initialized");
  await indexClient.deleteMany(ids, namespace);
}
