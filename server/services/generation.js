import { ai, GENERATION_MODEL } from "../config/gemini.js";

export async function generateAnswer(question, chunks) {
  const context = chunks
    .map((c, i) => `[chunk:${i}] (page ${c.page_number ?? "?"})\n${c.content}`)
    .join("\n\n---\n\n");

  const prompt = `You are answering a question using ONLY the context below.
Cite the chunk each claim comes from using [chunk:N] notation, matching the labels shown.
If the context does not contain the answer, say so plainly instead of guessing.

Context:
${context}

Question: ${question}

Answer:`;

  const response = await ai.models.generateContent({
    model: GENERATION_MODEL,
    contents: prompt,
  });
  const answer = response.text;

  return { answer, groundedness: checkGroundedness(answer, chunks) };
}

function checkGroundedness(answer, chunks) {
  const citedIndices = [...answer.matchAll(/\[chunk:(\d+)\]/g)].map((m) =>
    Number(m[1]),
  );

  if (citedIndices.length === 0) {
    return {
      confidence: "low",
      reason: "Answer contains no citations back to retrieved context.",
    };
  }

  const invalidCitations = citedIndices.filter(
    (i) => i < 0 || i >= chunks.length,
  );
  if (invalidCitations.length > 0) {
    return {
      confidence: "low",
      reason:
        "Answer cites chunks that were not part of the retrieved context.",
    };
  }

  return {
    confidence: "high",
    reason: `Answer grounded in ${new Set(citedIndices).size} retrieved chunk(s).`,
  };
}
