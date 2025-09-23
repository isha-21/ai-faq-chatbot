// simple word-based chunker (fast, deterministic)
// chunkWords: words per chunk (~350 -> ~500 tokens)
export function chunkText(text, { chunkWords = 350, overlapWords = 50 } = {}) {
  if (!text) return [];

  // normalize whitespace
  const normalized = text.replace(/\s+/g, " ").trim();
  const words = normalized.split(" ");
  if (words.length <= chunkWords) return [normalized];

  const chunks = [];
  let start = 0;
  while (start < words.length) {
    const end = Math.min(start + chunkWords, words.length);
    const slice = words.slice(start, end).join(" ");
    chunks.push(slice);
    if (end === words.length) break;
    start = Math.max(0, end - overlapWords);
  }
  return chunks;
}
