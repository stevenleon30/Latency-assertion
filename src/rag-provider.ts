import 'dotenv/config';
import Anthropic from '@anthropic-ai/sdk';
import { retrieve } from './retriever.js';

const anthropic = new Anthropic();

class RagProvider {
  id() {
    return 'cafe-rag';
  }

  async callApi(prompt: string) {
    const startRetrieval = Date.now();
    const docs = retrieve(prompt, 3);
    const retrievalMs = Date.now() - startRetrieval;

    const context = docs.length > 0
      ? docs.map(d => `[${d.id}] ${d.text}`).join('\n')
      : 'No relevant context found.';

    const startGen = Date.now();
    const res = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1300,
      messages: [{
        role: 'user',
        content: `Answer the customer's question using ONLY the context below. If the answer isn't in the context, say "I don't have that information."\n\nContext:\n${context}\n\nQuestion: ${prompt}`,
      }],
    });
    const generationMs = Date.now() - startGen;

    const text = res.content[0].type === 'text' ? res.content[0].text : '';

    return {
      output: text,
      metadata: {
        retrievalMs,
        generationMs,
        totalMs: retrievalMs + generationMs,
        retrievedDocs: docs.map(d => d.id),
      },
    };
  }
}

export default RagProvider;