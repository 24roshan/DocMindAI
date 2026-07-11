import express from "express";
import { hybridSearch } from "../services/retrieval.js";
import { generateAnswer } from "../services/generation.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim())
      return res.status(400).json({ error: "Question is required" });

    const chunks = await hybridSearch(question, 5);
    if (chunks.length === 0) {
      return res.json({
        answer: "I couldn't find anything relevant in the uploaded documents.",
        sources: [],
        groundedness: { confidence: "low", reason: "No chunks retrieved." },
      });
    }

    const { answer, groundedness } = await generateAnswer(question, chunks);

    res.json({
      answer,
      sources: chunks.map((c, i) => ({
        chunkRef: i,
        content: c.content,
        pageNumber: c.page_number,
        documentId: c.document_id,
      })),
      groundedness,
    });
  } catch (err) {
    console.error("Query error:", err);
    res.status(500).json({ error: "Failed to answer question" });
  }
});

export default router;
