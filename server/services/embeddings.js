import { ai, EMBEDDING_MODEL } from "../config/gemini.js";

export async function embedText(text) {
  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: [text],
    config: { taskType: "RETRIEVAL_DOCUMENT", outputDimensionality: 768 },
  });
  return response.embeddings[0].values;
}

export async function embedChunks(chunks, concurrency = 5) {
  const results = new Array(chunks.length);
  let cursor = 0;

  async function worker() {
    while (cursor < chunks.length) {
      const i = cursor++;
      results[i] = await embedText(chunks[i].content);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}
