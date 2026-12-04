import OpenAI from 'openai';
import { env } from '../../config/env.js';
import { KnowledgeDocument } from '../../models/KnowledgeDocument.js';

let openaiClient = null;
function getOpenAI() {
  if (!env.openaiApiKey) return null;
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: env.openaiApiKey });
  }
  return openaiClient;
}

export function chunkText(text, chunkSize = 700, overlap = 100) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(clean.length, start + chunkSize);
    chunks.push(clean.slice(start, end));
    if (end === clean.length) break;
    start = end - overlap;
  }
  return chunks;
}

export function cosineSimilarity(vecA = [], vecB = []) {
  if (!vecA.length || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function generateEmbedding(text) {
  const client = getOpenAI();
  if (!client) return [];
  const response = await client.embeddings.create({
    model: env.openaiEmbeddingModel,
    input: text.slice(0, 8000),
  });
  return response.data[0]?.embedding || [];
}

export async function ingestKnowledgeDocument({ category, title, content, metadata }) {
  const chunks = chunkText(content);
  const created = [];
  for (let i = 0; i < chunks.length; i += 1) {
    const embedding = await generateEmbedding(chunks[i]);
    const doc = await KnowledgeDocument.create({
      category,
      title,
      content: chunks[i],
      chunkIndex: i,
      metadata,
      embedding,
    });
    created.push(doc);
  }
  return created;
}

/**
 * Retrieve relevant knowledge chunks using vector similarity when embeddings exist,
 * or keyword/text relevance fallback.
 */
export async function retrieveKnowledge(query, { category = null, limit = 4 } = {}) {
  const filter = category ? { category } : {};
  const docs = await KnowledgeDocument.find(filter).limit(150).lean();
  if (!docs.length) return [];

  const queryEmbedding = await generateEmbedding(query);
  const queryTerms = query
    .toLowerCase()
    .split(/\W+/)
    .filter((t) => t.length > 2);

  const scored = docs.map((doc) => {
    let score = 0;
    if (queryEmbedding.length && doc.embedding?.length === queryEmbedding.length) {
      score = cosineSimilarity(queryEmbedding, doc.embedding);
    } else {
      const haystack = `${doc.title} ${doc.content}`.toLowerCase();
      const hits = queryTerms.filter((t) => haystack.includes(t)).length;
      score = queryTerms.length ? hits / queryTerms.length : 0;
    }
    return { ...doc, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((d) => ({
      id: d._id,
      category: d.category,
      title: d.title,
      content: d.content,
      score: Number(d.score.toFixed(3)),
      sourceName: d.metadata?.sourceName,
      sourceUrl: d.metadata?.sourceUrl,
    }));
}
