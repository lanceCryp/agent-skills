---
sidebar_position: 4
---

# Other Agent Platforms

Explore additional platforms and tools for building Agent Skills.

## Anthropic Agent SDK

The official Anthropic SDK for building custom agent integrations.

### Features
- Direct Claude API access
- Custom tool definitions
- Multi-turn conversations
- Streaming responses

### Getting Started

```bash
npm install @anthropic-ai/sdk
```

```typescript
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

const tools = [{
  name: "get_weather",
  description: "Get weather for a location",
  input_schema: {
    type: "object",
    properties: {
      location: { type: "string" }
    }
  }
}];

const response = await anthropic.messages.create({
  model: "claude-sonnet-4-20250514",
  max_tokens: 1024,
  tools,
  messages: [{ role: "user", content: "What's the weather?" }]
});
```

---

## LangChain Agents

Build agents using the LangChain framework.

### Features
- Composable agent components
- Multiple LLM providers
- Built-in tools and chains
- Memory management

### Getting Started

```bash
npm install langchain @langchain/core
```

```typescript
import { AgentExecutor, createOpenAIFunctionsAgent } from "langchain/agents";
import { ChatOpenAI } from "@langchain/openai";

const model = new ChatOpenAI({ temperature: 0 });
const tools = [/* your tools */];
const agent = await createOpenAIFunctionsAgent({ llm: model, tools });
const executor = new AgentExecutor({ agent, tools });
```

---

## LlamaIndex Agents

Connect agents to your data sources.

### Features
- Data indexing and retrieval
- RAG (Retrieval Augmented Generation)
- Multiple data connectors
- Query engines

### Getting Started

```bash
npm install llama-index
```

```typescript
import { OpenAI } from "llamaindex";
import { VectorStoreIndex, Document } from "llamaindex";

const index = await VectorStoreIndex.fromDocuments(documents);
const queryEngine = index.asQueryEngine();
const response = await queryEngine.query("Your question");
```

---

## AutoGen

Microsoft's framework for multi-agent conversations.

### Features
- Multiple collaborating agents
- Custom agent behaviors
- Code execution
- Human-in-the-loop

### Getting Started

```bash
pip install pyautogen
```

```python
from autogen import AssistantAgent, UserProxyAgent

assistant = AssistantAgent("assistant")
user_proxy = UserProxyAgent("user_proxy")

user_proxy.initiate_chat(
    assistant,
    message="Help me solve this task"
)
```

---

## Platform Comparison

| Platform | Best For | Language | Cost |
|----------|----------|----------|------|
| Claude Code | General automation | TypeScript | Paid |
| Cursor | IDE integration | TypeScript | Freemium |
| GitHub Copilot | GitHub workflows | TypeScript | Paid |
| LangChain | Custom agents | Python/JS | Free |
| LlamaIndex | Data-connected apps | Python/TS | Free |
| AutoGen | Multi-agent systems | Python | Free |

## Choosing the Right Platform

Consider these factors:

1. **Integration Needs** - Where does the agent need to work?
2. **Language Preference** - Python vs TypeScript
3. **Budget** - Free vs paid options
4. **Complexity** - Simple skills vs multi-agent systems
5. **Data Requirements** - Does it need to access your data?

## Next Steps

- Learn about [LangChain](/docs/frameworks/langchain/introduction)
- Explore [LlamaIndex](/docs/frameworks/llama-index/introduction)
- Try [AutoGen](/docs/frameworks/autogen/introduction)
