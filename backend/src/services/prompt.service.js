// services/prompt.service.js
export function buildPrompt(context, question) {
  return [
    {
      role: "system",
      content: `You are a helpful assistant. Use ONLY the context below to answer. 
If unsure, say "I don’t know — please contact support". Always cite source.`,
    },
    {
      role: "user",
      content: `CONTEXT:\n${context}\n\nQUESTION: ${question}`,
    },
  ];
}
