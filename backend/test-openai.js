import "dotenv/config";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const run = async () => {
  const resp = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: "Hello world"
  });
  console.log("✅ OpenAI working:", resp.data[0].embedding.length, "dimensions");
};

run().catch(err => console.error("❌ OpenAI error:", err));
