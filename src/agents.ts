import Anthropic from "@anthropic-ai/sdk"
import { SYSTEM_PROMPT } from "./system-prompt"
import { retrieve } from "./retriever"

const client = new Anthropic()

export async function runCafeAgent(userQuery: string): Promise<string> {
  // Step 1: retrieve relevant context from your data files
  const context = await retrieve(userQuery)

  // Step 2: send to Claude with system prompt + retrieved context
  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Context:\n${context}\n\nQuestion: ${userQuery}`
      }
    ]
  })

  return response.content[0].type === "text" ? response.content[0].text : ""
}