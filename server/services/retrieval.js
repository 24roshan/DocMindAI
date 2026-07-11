import { supabase } from "../config/supabase.js";
import { embedText } from "./embeddings.js";

export async function hybridSearch(query, matchCount = 5) {
  const queryEmbedding = await embedText(query);

  const [vectorResults, keywordResults] = await Promise.all([
    supabase.rpc("match_chunks", {
      query_embedding: queryEmbedding,
      match_count: matchCount * 2,
    }),
    supabase.rpc("keyword_search_chunks", {
      search_query: query,
      match_count: matchCount * 2,
    }),
  ]);

  if (vectorResults.error) throw vectorResults.error;
  if (keywordResults.error) throw keywordResults.error;

  return reciprocalRankFusion(
    vectorResults.data || [],
    keywordResults.data || [],
    matchCount,
  );
}

function reciprocalRankFusion(vectorResults, keywordResults, topN, k = 60) {
  const scores = new Map();
  const chunkData = new Map();

  vectorResults.forEach((chunk, rank) => {
    chunkData.set(chunk.id, chunk);
    scores.set(chunk.id, (scores.get(chunk.id) || 0) + 1 / (k + rank + 1));
  });

  keywordResults.forEach((chunk, rank) => {
    chunkData.set(chunk.id, chunk);
    scores.set(chunk.id, (scores.get(chunk.id) || 0) + 1 / (k + rank + 1));
  });

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([id, score]) => ({ ...chunkData.get(id), fusedScore: score }));
}
