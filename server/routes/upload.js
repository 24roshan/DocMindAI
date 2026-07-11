import express from "express";
import multer from "multer";
import pdfParse from "pdf-parse";
import { supabase } from "../config/supabase.js";
import { chunkText } from "../services/chunking.js";
import { embedChunks } from "../services/embeddings.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const parsed = await pdfParse(req.file.buffer);
    const fullText = parsed.text;
    if (!fullText.trim())
      return res
        .status(422)
        .json({ error: "No extractable text found in PDF" });

    const { data: doc, error: docError } = await supabase
      .from("documents")
      .insert({ filename: req.file.originalname })
      .select()
      .single();
    if (docError) throw docError;

    const chunks = chunkText(fullText, null);
    const embeddings = await embedChunks(chunks);

    const rows = chunks.map((chunk, i) => ({
      document_id: doc.id,
      content: chunk.content,
      chunk_index: chunk.chunkIndex,
      page_number: chunk.pageNumber,
      embedding: embeddings[i],
    }));

    const { error: insertError } = await supabase.from("chunks").insert(rows);
    if (insertError) throw insertError;

    res.json({
      documentId: doc.id,
      filename: doc.filename,
      chunksCreated: rows.length,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Failed to process document" });
  }
});

export default router;
