---
sidebar_position: 1
---

# Introduction to LangChain

LangChain is a framework for developing applications powered by language models.

## What is LangChain?

LangChain provides building blocks for creating LLM applications:

- **Models** - Abstractions over different LLM providers
- **Prompts** - Tools for managing and optimizing prompts
- **Chains** - Sequences of operations
- **Agents** - Systems that use tools to accomplish tasks
- **Memory** - State management between interactions

## Core Concepts

### Models

LangChain supports multiple model providers:

```typescript
import { ChatOpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";

// OpenAI
const openai = new ChatOpenAI({
  modelName: "gpt-4",
  temperature: 0.7
});

// Anthropic
const anthropic = new ChatAnthropic({
  modelName: "claude-sonnet-4-20250514",
  temperature: 0.7
});
```

### Prompts

Prompt templates for consistent inputs:

```typescript
import { ChatPromptTemplate } from "@langchain/core/prompts";

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful assistant specialized in {topic}"],
  ["human", "{input}"]
]);

const messages = await prompt.invoke({
  topic: "programming",
  input: "What is TypeScript?"
});
```

### Chains

Combine multiple operations:

```typescript
import { createChain } from "langchain/chains";

const chain = createChain({
  llm: model,
  prompt: prompt
});

const result = await chain.invoke({
  topic: "programming",
  input: "Explain async/await"
});
```

### Tools

Functions that agents can use:

```typescript
import { tool } from "@langchain/core/tools";

const searchTool = tool(
  async ({ query }) => {
    const results = await search(query);
    return JSON.stringify(results);
  },
  {
    name: "web_search",
    description: "Search the web for information"
  }
);
```

### Agents

Agents use tools to accomplish tasks:

```typescript
import { createReactAgent } from "langchain/agents";

const agent = await createReactAgent({
  llm: model,
  tools: [searchTool, calculatorTool]
});

const result = await agent.invoke({
  messages: [{ role: "user", content: "What's 2 + 2?" }]
});
```

## Architecture

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    Agent    │ ←→ Memory
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Tools     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  External   │
│  Services   │
└─────────────┘
```

## Use Cases

### Question Answering

```typescript
const qaChain = createStuffDocumentsChain({
  llm: model,
  prompt: qaPrompt
});

const retriever = vectorStore.asRetriever();
const ragChain = createRetrievalChain({
  retriever,
  combiningChain: qaChain
});

const answer = await ragChain.invoke({
  input: "What does this document say?"
});
```

### Data Extraction

```typescript
import { createExtractionChain } from "langchain/chains";

const schema = {
  type: "object",
  properties: {
    name: { type: "string" },
    age: { type: "number" }
  }
};

const chain = createExtractionChain(schema, model);
const result = await chain.invoke("John is 30 years old");
// { name: "John", age: 30 }
```

### Conversation

```typescript
import { ConversationChain } from "langchain/chains";
import { BufferMemory } from "langchain/memory";

const memory = new BufferMemory({
  memoryKey: "chat_history"
});

const conversation = new ConversationChain({
  llm: model,
  memory
});

await conversation.invoke("Hello, my name is Alice");
await conversation.invoke("What's my name?"); // Remembers Alice
```

## Getting Started

### Installation

```bash
npm install langchain @langchain/core
```

### Basic Setup

```typescript
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";

const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const response = await model.invoke([
  new HumanMessage("Hello!")
]);
```

## Next Steps

- Learn about [Building Tools](/docs/frameworks/langchain/building-tools)
- Explore [Agent Types](/docs/tutorials/intermediate/api-integration)
- Check out [Examples](/docs/examples/api-tools)
