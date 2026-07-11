export function chunkText(text, pageNumber, targetSize = 1000, overlap = 150) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const chunks = [];
  let buffer = "";

  for (const para of paragraphs) {
    if (para.length > targetSize * 1.5) {
      if (buffer) {
        chunks.push(buffer);
        buffer = "";
      }
      chunks.push(...splitLongParagraph(para, targetSize, overlap));
      continue;
    }

    if ((buffer + "\n\n" + para).length > targetSize && buffer) {
      chunks.push(buffer);
      buffer = buffer.slice(-overlap) + "\n\n" + para;
    } else {
      buffer = buffer ? buffer + "\n\n" + para : para;
    }
  }

  if (buffer) chunks.push(buffer);

  return chunks.map((content, i) => ({
    content: content.trim(),
    chunkIndex: i,
    pageNumber,
  }));
}

function splitLongParagraph(paragraph, targetSize, overlap) {
  const sentences = paragraph.match(/[^.!?]+[.!?]+/g) || [paragraph];
  const parts = [];
  let buffer = "";

  for (const sentence of sentences) {
    if ((buffer + sentence).length > targetSize && buffer) {
      parts.push(buffer);
      buffer = buffer.slice(-overlap) + sentence;
    } else {
      buffer += sentence;
    }
  }
  if (buffer) parts.push(buffer);
  return parts;
}
