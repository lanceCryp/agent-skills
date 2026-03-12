---
sidebar_position: 3
---

# Advanced Claude Code Skills Features

Learn advanced techniques for building powerful Claude Code Skills.

## Multi-Tool Conversations

Claude can use multiple skills in a single conversation to complete complex tasks.

### Example: Research Workflow

```typescript
// Skills needed:
1. web_search - Search for information
2. fetch_content - Get webpage content
3. summarize - Summarize findings
4. save_notes - Save to file

// Claude will chain these automatically:
User: "Research AI agents and save a summary"
→ Search → Fetch → Summarize → Save
```

## State Management

Skills can maintain state across multiple invocations.

```typescript
class CounterSkill {
  private count = 0;

  tool = {
    name: "counter",
    description: "Increment and return a counter",
    inputSchema: {
      type: "object",
      properties: {
        reset: { type: "boolean", description: "Reset counter" }
      }
    },
    handler: async ({ reset = false }) => {
      if (reset) this.count = 0;
      return { count: ++this.count };
    }
  };
}
```

## Error Handling Patterns

### Retry Logic

```typescript
const fetchSkill = {
  name: "fetch_url",
  description: "Fetch content from a URL",
  inputSchema: { /* ... */ },
  handler: async ({ url }) => {
    const maxRetries = 3;
    for (let i = 0; i < maxRetries; i++) {
      try {
        const response = await fetch(url);
        return await response.text();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        await sleep(1000 * (i + 1));
      }
    }
  }
};
```

### Graceful Degradation

```typescript
const weatherSkill = {
  name: "get_weather",
  handler: async ({ location }) => {
    try {
      // Try premium API first
      return await premiumWeatherApi(location);
    } catch {
      // Fall back to free API
      return await freeWeatherApi(location);
    }
  }
};
```

## Streaming Responses

For long-running operations, return progress updates:

```typescript
const processSkill = {
  name: "process_data",
  handler: async ({ data }) => {
    const results = [];
    for (const item of data) {
      results.push(await processItem(item));
      // Report progress
      console.log(`Processed ${results.length}/${data.length}`);
    }
    return { results, total: results.length };
  }
};
```

## Tool Composition

Combine multiple skills into a meta-skill:

```typescript
const researchSkill = {
  name: "research_topic",
  description: "Research a topic comprehensively",
  inputSchema: {
    properties: {
      topic: { type: "string" },
      depth: { type: "string", enum: ["basic", "deep"] }
    }
  },
  handler: async ({ topic, depth }) => {
    // Use other skills internally
    const searches = await searchWeb(topic);
    const content = await fetchTopResults(searches);
    const summary = depth === "deep"
      ? await deepAnalyze(content)
      : await quickSummarize(content);
    return summary;
  }
};
```

## Rate Limiting

```typescript
class RateLimitedSkill {
  private lastCall = 0;
  private minInterval = 1000; // ms

  async handler(input: any) {
    const now = Date.now();
    const waitTime = this.minInterval - (now - this.lastCall);
    if (waitTime > 0) {
      await sleep(waitTime);
    }
    this.lastCall = Date.now();
    return this.execute(input);
  }
}
```

## Caching

```typescript
const cache = new Map<string, { data: any; expiry: number }>();

const cachedSkill = {
  name: "get_data",
  handler: async ({ key, ttl = 3600 }) => {
    const cached = cache.get(key);
    if (cached && cached.expiry > Date.now()) {
      return { data: cached.data, fromCache: true };
    }

    const data = await fetchData(key);
    cache.set(key, { data, expiry: Date.now() + ttl * 1000 });
    return { data, fromCache: false };
  }
};
```

## Security Best Practices

### Input Validation

```typescript
import { z } from 'zod';

const secureSkill = {
  name: "secure_operation",
  inputSchema: {
    // Use Zod or similar for validation
  },
  handler: async (input) => {
    // Validate all inputs
    const validated = schema.parse(input);

    // Sanitize strings
    const safeString = validated.text.replace(/[<>]/g, '');

    // Use parameterized queries for DB
    return await db.query('SELECT * FROM users WHERE id = $1', [validated.id]);
  }
};
```

### API Key Management

```typescript
// Never hardcode keys!
const apiSkill = {
  handler: async () => {
    const apiKey = process.env.API_KEY; // ✅ Good
    // const apiKey = 'sk-123...';      // ❌ Bad

    return await callApi(apiKey);
  }
};
```

## Debugging Tips

### Logging

```typescript
const debugSkill = {
  handler: async (input) => {
    console.log('[Skill] Called with:', JSON.stringify(input, null, 2));
    try {
      const result = await execute(input);
      console.log('[Skill] Result:', result);
      return result;
    } catch (error) {
      console.error('[Skill] Error:', error);
      throw error;
    }
  }
};
```

### Testing

```typescript
describe('skill', () => {
  it('should handle valid input', async () => {
    const result = await skill.handler({ valid: 'input' });
    expect(result).toBeDefined();
  });

  it('should reject invalid input', async () => {
    await expect(skill.handler({ invalid: 'input' }))
      .rejects.toThrow();
  });
});
```

## Next Steps

- [API Integration Tutorial](/docs/tutorials/intermediate/api-integration)
- [Multi-Agent Systems](/docs/tutorials/advanced/multi-agent-systems)
