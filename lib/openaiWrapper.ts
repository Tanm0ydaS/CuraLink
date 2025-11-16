import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
async function retry(fn: Function, args: any[], attempts = 3, baseDelay = 500) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn(...args);
    } catch (err) {
      lastErr = err;
      const status = err?.status || err?.statusCode;
      if (status === 429 || (status && status >= 500)) {
        await new Promise((r) => setTimeout(r, baseDelay * Math.pow(2, i)));
        continue;
      }
      await new Promise((r) => setTimeout(r, baseDelay));
    }
  }
  throw lastErr;
}
export async function embeddingsWithRetry(inputs: string[]) {
  return retry(
    (texts: string[]) =>
      client.embeddings.create({
        model: process.env.EMBEDDING_MODEL || "text-embedding-3-small",
        input: texts,
      }),
    [inputs]
  );
}
export async function chatCompletionWithRetry(params: any) {
  return retry((p: any) => client.chat.completions.create(p), [params]);
}
export default client;
