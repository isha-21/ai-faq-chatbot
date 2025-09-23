import express from "express";
import multer from "multer";
import { handleUpload } from "../controllers/upload.controller.js";

const router = express.Router();

// store uploads temporarily in data/uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "data/uploads/"),
  filename: (req, file, cb) => {
    const safe = `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
    cb(null, safe);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Unsupported file type"), false);
  }
});

router.post("/", upload.array("files", 5), handleUpload);

export default router;