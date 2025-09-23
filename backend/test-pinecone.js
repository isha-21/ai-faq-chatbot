// import fetch from "node-fetch";
// import "dotenv/config";

// const url = `https://controller.${process.env.PINECONE_ENV}.pinecone.io/databases`;
// const headers = { "Api-Key": process.env.PINECONE_API_KEY };

// const run = async () => {
//   const resp = await fetch(url, { headers });
//   const data = await resp.json();
//   console.log("✅ Pinecone working, indexes:", data);
// };

// run().catch(err => console.error("❌ Pinecone error:", err));

import fetch from "node-fetch";
import "dotenv/config";

const apiKey = process.env.PINECONE_API_KEY;
const env = process.env.PINECONE_ENV;

if (!apiKey || !env) {
  console.error("❌ Missing Pinecone environment variables in .env");
  process.exit(1);
}

const url = `https://controller.${env}.pinecone.io/databases`;
const headers = { "Api-Key": apiKey };

const run = async () => {
  try {
    console.log("🌍 Using PINECONE_ENV:", env);
    console.log("🔑 API Key loaded:", apiKey ? "yes" : "no");

    const resp = await fetch(url, { headers });
    const data = await resp.json();

    console.log("✅ Pinecone working, indexes:", data);

    if (data.length > 0) {
      console.log(`👉 Suggested .env entry: PINECONE_INDEX=${data[0]}`);
    } else {
      console.warn("⚠️ No indexes found. Create one in Pinecone console first.");
    }
  } catch (err) {
    console.error("❌ Pinecone error:", err);
  }
};

run();
