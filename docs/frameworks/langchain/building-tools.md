---
sidebar_position: 2
---

# Building Tools with LangChain

Learn to create custom tools for LangChain agents.

## What are LangChain Tools?

Tools are functions that agents can use to interact with external systems.

### Tool Structure

```typescript
import { tool } from "@langchain/core/tools";

const myTool = tool(
  // Handler function
  async (input) => {
    // Process input
    const result = await doSomething(input);
    return result;
  },
  {
    name: "my_tool",
    description: "Description of what the tool does",
  }
);
```

## Built-in Tools

LangChain provides many pre-built tools:

### Calculator

```typescript
import { Calculator } from "@langchain/community/tools/calculator";

const calculator = new Calculator();
const result = await calculator.invoke("2 + 2 * 3");
// Returns: 8
```

### SerpAPI Search

```typescript
import { SerpAPI } from "@langchain/community/tools/serpapi";

const search = new SerpAPI(process.env.SERPAPI_KEY);
const results = await search.invoke("LangChain tools");
```

### Wolfram Alpha

```typescript
import { WolframAlphaTool } from "@langchain/community/tools/wolframalpha";

const wolfram = new WolframAlphaTool(process.env.WOLFRAM_APP_ID);
const result = await wolfram.invoke("integrate x^2");
```

## Creating Custom Tools

### Simple Tool

```typescript
import { tool } from "@langchain/core/tools";
import { z } from "zod";

const weatherTool = tool(
  async ({ location }) => {
    const response = await fetch(
      `https://api.weather.com/${location}`
    );
    const data = await response.json();
    return `Weather in ${location}: ${data.condition}`;
  },
  {
    name: "get_weather",
    description: "Get current weather for a location",
    schema: z.object({
      location: z.string().describe("City name")
    })
  }
);
```

### Tool with Error Handling

```typescript
const safeApiTool = tool(
  async ({ url }) => {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(5000)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      return `Error: ${error.message}`;
    }
  },
  {
    name: "fetch_url",
    description: "Fetch content from a URL",
    schema: z.object({
      url: z.string().url()
    })
  }
);
```

### Tool with Configuration

```typescript
class DatabaseTool {
  private connectionString: string;

  constructor(connectionString: string) {
    this.connectionString = connectionString;
  }

  private async query(sql: string) {
    // Database connection logic
    return results;
  }

  createTool() {
    return tool(
      async ({ sql }) => {
        // Validate SQL (prevent DROP, DELETE, etc.)
        if (/^(DROP|DELETE|TRUNCATE)/i.test(sql)) {
          return "Error: Destructive operations not allowed";
        }
        return await this.query(sql);
      },
      {
        name: "database_query",
        description: "Query the database (SELECT only)",
        schema: z.object({
          sql: z.string().describe("SQL SELECT query")
        })
      }
    );
  }
}
```

## Structured Tools

Use Zod for detailed schema validation:

```typescript
import { z } from "zod";

const structuredTool = tool(
  async ({ productId, quantity, customerEmail }) => {
    // Process order
    return { orderId: "12345", status: "confirmed" };
  },
  {
    name: "create_order",
    description: "Create a new order",
    schema: z.object({
      productId: z.string().describe("Product ID to order"),
      quantity: z.number().min(1).describe("Quantity"),
      customerEmail: z.string().email().describe("Customer email")
    }),
    responseSchema: z.object({
      orderId: z.string(),
      status: z.string()
    })
  }
);
```

## Dynamic Tools

Create tools based on runtime conditions:

```typescript
function createApiTool(apiConfig: {
  name: string;
  baseUrl: string;
  method: string;
  schema: z.ZodType
}) {
  return tool(
    async (input) => {
      const response = await fetch(
        `${apiConfig.baseUrl}`,
        {
          method: apiConfig.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input)
        }
      );
      return await response.json();
    },
    {
      name: apiConfig.name,
      description: `Call ${apiConfig.name} API`,
      schema: apiConfig.schema
    }
  );
}
```

## Using Tools with Agents

### ReAct Agent

```typescript
import { createReactAgent } from "langchain/agents";
import { pull } from "langchain/hub";

const prompt = await pull("hwchase17/react");

const agent = await createReactAgent({
  llm: model,
  tools: [weatherTool, searchTool, calculator],
  prompt
});

const result = await agent.invoke({
  messages: [{
    role: "user",
    content: "What's the weather in Tokyo multiplied by 2?"
  }]
});
```

### Structured Chat Agent

```typescript
import { createStructuredChatAgent } from "langchain/agents";

const agent = await createStructuredChatAgent({
  llm: model,
  tools,
  prompt
});

const executor = new AgentExecutor({
  agent,
  tools,
  verbose: true,
  maxIterations: 10
});

const result = await executor.invoke({
  input: "Help me with this task..."
});
```

## Tool Composition

Combine multiple tools:

```typescript
const researchTool = tool(
  async ({ topic }) => {
    // Use multiple tools internally
    const searchResults = await searchTool.invoke(topic);
    const summaries = await summarizeTool.invoke(searchResults);
    const formatted = await formatTool.invoke(summaries);
    return formatted;
  },
  {
    name: "research_topic",
    description: "Research a topic comprehensively",
    schema: z.object({
      topic: z.string().describe("Topic to research")
    })
  }
);
```

## Best Practices

1. **Clear Descriptions** - Help the agent understand when to use each tool
2. **Input Validation** - Validate all inputs with schemas
3. **Error Handling** - Return meaningful error messages
4. **Timeout Protection** - Set timeouts for external calls
5. **Rate Limiting** - Implement rate limiting for APIs

## Debugging Tools

### Logging

```typescript
const debugTool = tool(
  async (input) => {
    console.log("[Tool] Called with:", input);
    const start = Date.now();

    try {
      const result = await execute(input);
      console.log("[Tool] Result:", result);
      console.log("[Tool] Duration:", Date.now() - start, "ms");
      return result;
    } catch (error) {
      console.error("[Tool] Error:", error);
      throw error;
    }
  },
  { /* ... */ }
);
```

### Testing

```typescript
import { describe, it, expect } from "vitest";

describe("weatherTool", () => {
  it("should return weather for valid location", async () => {
    const result = await weatherTool.invoke({ location: "Tokyo" });
    expect(result).toContain("Weather");
  });

  it("should handle invalid location", async () => {
    await expect(
      weatherTool.invoke({ location: "" })
    ).rejects.toThrow();
  });
});
```

## Next Steps

- [API Integration Tutorial](/docs/tutorials/intermediate/api-integration)
- [LlamaIndex Introduction](/docs/frameworks/llama-index/introduction)
