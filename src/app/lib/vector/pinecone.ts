import "server-only";
import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";

const pineconeApiKey = process.env.NEXT_PUBLIC_PINECONE_API_KEY;
const pineconeIndexName = process.env.NEXT_PUBLIC_PINECONE_INDEX;
const openaiApiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

if (!pineconeApiKey)
  throw new Error("NEXT_PUBLIC_PINECONE_API_KEY is required");
if (!pineconeIndexName)
  throw new Error("NEXT_PUBLIC_PINECONE_INDEX is required");
if (!openaiApiKey) throw new Error("NEXT_PUBLIC_OPENAI_API_KEY is required");

const pinecone = new Pinecone({ apiKey: pineconeApiKey });
const index = pinecone.index(pineconeIndexName);
const openai = new OpenAI({ apiKey: openaiApiKey });

export async function embed(text: string) {
  const { data } = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
    dimensions: 1024
  });
  return data[0].embedding;
}

export async function queryIndex(query: string, topK = 5) {
  const vector = await embed(query);
  return index.query({ vector, topK, includeMetadata: true });
}

export { index };
