import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import uploadRouter from "./src/routes/upload.routes.js";
import ingestRoute from "./src/routes/ingest.routes.js";
import queryRoute from "./src/routes/query.routes.js";
import { initPinecone } from "./src/services/pinecone.service.js";



dotenv.config();

console.log("🔑 OPENAI_API_KEY loaded:", process.env.OPENAI_API_KEY?.slice(0, 6) + "...");
console.log("📦 PINECONE_API_KEY loaded:", process.env.PINECONE_API_KEY?.slice(0, 6) + "...");


const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/upload", uploadRouter); 
app.use("/api", ingestRoute);
app.use("/api", queryRoute);

app.get("/", (req, res) => {
  res.send("Hello from backend root 👋");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Backend is running 🚀" });
});

const PORT = process.env.PORT || 4000;
await initPinecone();
app.listen(PORT, () => console.log(`🚀 Server ready at http://localhost:${PORT}`));
