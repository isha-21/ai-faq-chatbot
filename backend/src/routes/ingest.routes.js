// // routes/ingest.js
// routes/ingest.routes.js
import express from "express";
import { ingestDocument } from "../controllers/ingest.controller.js";

const router = express.Router();

// POST /api/ingest
router.post("/ingest", ingestDocument);

export default router;
