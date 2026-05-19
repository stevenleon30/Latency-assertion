// src/retriever.ts
import { documents } from './knowledge-base';

export function retrieve(query: string, topK = 3) {
  const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2);

  const scored = documents.map(doc => {
    const text = doc.text.toLowerCase();
    const score = queryWords.reduce((sum, word) =>
      sum + (text.includes(word) ? 1 : 0), 0
    );
    return { ...doc, score };
  });

  return scored
    .filter(d => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}