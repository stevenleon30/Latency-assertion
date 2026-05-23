// src/retriever.ts
import { documents } from './knowledge-base';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'are', 'you', 'your', 'what', 'how', 'when', 'where', 'who',
  'why', 'does', 'do', 'did', 'can', 'could', 'would', 'should', 'have', 'has', 'had', 'from', 'into',
]);

function normalizeToken(token: string): string {
  const cleaned = token.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (cleaned.endsWith('s') && cleaned.length > 4) {
    return cleaned.slice(0, -1);
  }
  return cleaned;
}

function tokenize(text: string): string[] {
  return (text.match(/[a-z0-9']+/gi) || [])
    .map(normalizeToken)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));
}

export function retrieve(query: string, topK = 3) {
  const queryWords = Array.from(new Set(tokenize(query)));

  const scored = documents.map(doc => {
    const docWords = new Set(tokenize(doc.text));
    const score = queryWords.reduce((sum, word) => sum + (docWords.has(word) ? 1 : 0), 0);
    return { ...doc, score };
  });

  return scored
    .filter(d => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}