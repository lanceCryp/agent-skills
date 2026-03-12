---
sidebar_position: 2
---

# Building Tools with LlamaIndex

Learn to create custom tools and query engines with LlamaIndex.

## Understanding LlamaIndex Tools

Tools in LlamaIndex are query interfaces that can be used by agents.

### Basic Tool Structure

```typescript
import { QueryEngineTool } from "llamaindex";

const tool = new QueryEngineTool({
  queryEngine: queryEngine,
  metadata: {
    name: "documentation_query",
    description: "Query the documentation"
  }
});
```

## Creating Custom Query Engines

### From Documents

```typescript
import { VectorStoreIndex, Document } from "llamaindex";

const documents = [
  new Document({ text: "Content 1" }),
  new Document({ text: "Content 2" })
];

const index = await VectorStoreIndex.fromDocuments(documents);
const queryEngine = index.asQueryEngine();
```

### From Vector Store

```typescript
import { VectorStoreIndex, SimpleVectorStore } from "llamaindex";

const vectorStore = new SimpleVectorStore();
const index = await VectorStoreIndex.fromVectorStore(vectorStore);
const queryEngine = index.asQueryEngine();
```

## Sub Question Query Engine

Break complex questions into sub-questions:

```typescript
import { SubQuestionQueryEngine } from "llamaindex";

const queryEngine = SubQuestionQueryEngine.fromDefaults({
  queryEngineTools: [tool1, tool2, tool3]
});

const response = await queryEngine.query({
  query: "Compare the features of product A and B"
});
// Automatically breaks into sub-questions:
// - What are features of product A?
// - What are features of product B?
// - Compare them
```

## Router Query Engine

Route queries to appropriate engines:

```typescript
import { RouterQueryEngine, SelectQueryRouter } from "llamaindex";

const queryEngine = new RouterQueryEngine({
  queryEngineTools: [
    new QueryEngineTool({
      queryEngine: docsQueryEngine,
      metadata: {
        name: "docs_engine",
        description: "Query documentation"
      }
    }),
    new QueryEngineTool({
      queryEngine: apiQueryEngine,
      metadata: {
        name: "api_engine",
        description: "Query API reference"
      }
    })
  ],
  queryRouter: new SelectQueryRouter()
});
```

## Creating Custom Tools

### Simple Tool

```typescript
import { FunctionTool } from "llamaindex";

const calculatorTool = FunctionTool.from(
  ({ operation, a, b }) => {
    switch (operation) {
      case "add": return a + b;
      case "subtract": return a - b;
      case "multiply": return a * b;
      case "divide": return a / b;
      default: throw new Error("Unknown operation");
    }
  },
  {
    name: "calculator",
    description: "Perform basic calculations",
    parameters: {
      type: "object",
      properties: {
        operation: {
          type: "string",
          enum: ["add", "subtract", "multiply", "divide"]
        },
        a: { type: "number" },
        b: { type: "number" }
      }
    }
  }
);
```

### API Tool

```typescript
const weatherTool = FunctionTool.from(
  async ({ location }) => {
    const response = await fetch(
      `https://api.weather.com/${location}`
    );
    const data = await response.json();
    return `Weather in ${location}: ${data.condition}, ${data.temp}°C`;
  },
  {
    name: "get_weather",
    description: "Get current weather for a location",
    parameters: {
      type: "object",
      properties: {
        location: { type: "string" }
      },
      required: ["location"]
    }
  }
);
```

### Database Tool

```typescript
import { DatabaseReader } from "llamaindex";

class DatabaseTool {
  private reader: DatabaseReader;

  constructor(uri: string) {
    this.reader = new DatabaseReader({ uri });
  }

  createTool() {
    return FunctionTool.from(
      async ({ query, limit = 10 }) => {
        // Security: only allow SELECT
        if (!/^\s*SELECT/i.test(query)) {
          return "Error: Only SELECT queries allowed";
        }

        // Add limit
        const safeQuery = `${query} LIMIT ${limit}`;
        const documents = await this.reader.load({ query: safeQuery });

        return documents.map(d => d.text).join("\n");
      },
      {
        name: "database_query",
        description: "Query the database (read-only)",
        parameters: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "SQL SELECT query"
            },
            limit: {
              type: "number",
              description: "Maximum rows to return"
            }
          }
        }
      }
    );
  }
}
```

## Using Tools with Agents

### Agent Worker

```typescript
import { OpenAIAgent } from "llamaindex";

const agent = new OpenAIAgent({
  tools: [tool1, tool2, tool3],
  systemPrompt: "You are a helpful assistant"
});

const response = await agent.chat({
  message: "What's the weather in Tokyo?"
});
```

### With Query Engine

```typescript
import { RetrieverQueryEngine } from "llamaindex";

const retriever = index.asRetriever();
const queryEngine = new RetrieverQueryEngine(retriever);

const tool = new QueryEngineTool({
  queryEngine,
  metadata: {
    name: "knowledge_base",
    description: "Query the knowledge base"
  }
});

const agent = new OpenAIAgent({
  tools: [tool]
});
```

## Advanced Patterns

### Chained Tools

```typescript
const researchTool = FunctionTool.from(
  async ({ topic }) => {
    // Chain multiple tools
    const searchResult = await searchTool.call(topic);
    const summary = await summarizeTool.call(searchResult);
    const formatted = await formatTool.call(summary);
    return formatted;
  },
  {
    name: "research_topic",
    description: "Research a topic comprehensively"
  }
);
```

### Context-Aware Tools

```typescript
class ContextualTool {
  private context: Map<string, any> = new Map();

  setContext(key: string, value: any) {
    this.context.set(key, value);
  }

  createTool() {
    return FunctionTool.from(
      async ({ key }) => {
        const value = this.context.get(key);
        if (!value) {
          return `No context found for: ${key}`;
        }
        return JSON.stringify(value);
      },
      {
        name: "get_context",
        description: "Get contextual information"
      }
    );
  }
}
```

## Best Practices

1. **Clear Descriptions** - Help agents understand tool purpose
2. **Input Validation** - Validate all inputs
3. **Error Messages** - Return helpful error messages
4. **Rate Limiting** - Implement for external APIs
5. **Caching** - Cache frequent queries

## Next Steps

- [AutoGen Introduction](/docs/frameworks/autogen/introduction)
- [Tutorial: API Integration](/docs/tutorials/intermediate/api-integration)
