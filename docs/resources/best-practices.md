---
sidebar_position: 1
---

# Best Practices

Best practices for building robust and maintainable Agent Skills.

## Skill Design

### 1. Single Responsibility

Each skill should do one thing well:

```typescript
// ❌ Bad: Multiple responsibilities
const badSkill = {
  name: "process_and_notify",
  handler: async (input) => {
    // Process data
    // Send email
    // Update database
    // Generate report
  }
};

// ✅ Good: Single responsibility
const processSkill = {
  name: "process_data",
  handler: async (input) => { /* Just process */ }
};

const notifySkill = {
  name: "send_notification",
  handler: async (input) => { /* Just notify */ }
};
```

### 2. Clear Names and Descriptions

```typescript
// ❌ Bad: Unclear name
const skill1 = {
  name: "do_stuff",
  description: "Does some stuff"
};

// ✅ Good: Clear name and description
const getWeatherSkill = {
  name: "get_current_weather",
  description: "Get current weather conditions for a specified location"
};
```

### 3. Validate Inputs

```typescript
import { z } from 'zod';

const skill = {
  name: "create_user",
  inputSchema: {
    type: "object",
    properties: {
      email: {
        type: "string",
        description: "User email address"
      },
      age: {
        type: "number",
        description: "User age"
      }
    }
  },
  handler: async (input) => {
    // Validate with Zod
    const schema = z.object({
      email: z.string().email(),
      age: z.number().min(18).max(120)
    });

    const validated = schema.parse(input);
    // Process validated input
  }
};
```

## Error Handling

### 1. Graceful Failures

```typescript
const skill = {
  handler: async (input) => {
    try {
      return await doSomething(input);
    } catch (error) {
      // Return meaningful error
      return {
        success: false,
        error: {
          message: error.message,
          code: error.code,
          suggestion: "Try again with valid input"
        }
      };
    }
  }
};
```

### 2. Timeout Protection

```typescript
const skill = {
  handler: async (input) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      return await fetch(input.url, {
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }
  }
};
```

### 3. Rate Limiting

```typescript
class RateLimitedSkill {
  private lastCall = 0;
  private minInterval = 1000;

  async handler(input: any) {
    const now = Date.now();
    const waitTime = this.minInterval - (now - this.lastCall);

    if (waitTime > 0) {
      await new Promise(r => setTimeout(r, waitTime));
    }

    this.lastCall = Date.now();
    return this.execute(input);
  }
}
```

## Security

### 1. Input Sanitization

```typescript
const skill = {
  handler: async ({ command }) => {
    // Block dangerous patterns
    const blocked = ['rm -rf', 'sudo', '>', '|', ';'];

    for (const pattern of blocked) {
      if (command.includes(pattern)) {
        return { error: `Blocked dangerous pattern: ${pattern}` };
      }
    }

    return await execute(command);
  }
};
```

### 2. Secret Management

```typescript
// ❌ Bad: Hardcoded secrets
const skill = {
  handler: async () => {
    const apiKey = "sk-1234567890"; // Never do this!
  }
};

// ✅ Good: Environment variables
const skill = {
  handler: async () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY not configured");
    }
  }
};
```

### 3. Output Filtering

```typescript
const skill = {
  handler: async (input) => {
    const result = await queryDatabase(input);

    // Remove sensitive fields
    const { password, apiKey, ...safe } = result;

    return safe;
  }
};
```

## Testing

### 1. Unit Tests

```typescript
import { describe, it, expect } from 'vitest';

describe('weatherSkill', () => {
  it('should return weather for valid location', async () => {
    const result = await weatherSkill.handler({ location: 'London' });
    expect(result).toHaveProperty('temperature');
    expect(result).toHaveProperty('condition');
  });

  it('should handle invalid location', async () => {
    await expect(
      weatherSkill.handler({ location: '' })
    ).rejects.toThrow();
  });
});
```

### 2. Integration Tests

```typescript
describe('githubSkill integration', () => {
  it('should fetch real repository info', async () => {
    const result = await githubSkill.handler({
      owner: 'facebook',
      repo: 'react',
      action: 'info'
    });

    expect(result.name).toBe('react');
    expect(result.stars).toBeGreaterThan(0);
  }, 10000);
});
```

### 3. Mock External Services

```typescript
import { vi } from 'vitest';

vi.mock('./api', () => ({
  fetchWeather: vi.fn().mockResolvedValue({
    temp: 20,
    condition: 'sunny'
  })
}));
```

## Documentation

### 1. Document Input/Output

```typescript
const skill = {
  name: "process_order",
  description: "Process a customer order",

  // Document expected input
  inputSchema: {
    type: "object",
    properties: {
      orderId: {
        type: "string",
        description: "Unique order identifier"
      },
      action: {
        type: "string",
        enum: ["ship", "cancel", "refund"],
        description: "Action to perform on the order"
      }
    }
  },

  // Document output
  // Returns: { success: boolean, trackingNumber?: string }
};
```

### 2. Add Usage Examples

```typescript
/**
 * Get weather information
 *
 * @example
 * // Get weather in Tokyo
 * await weatherSkill.handler({ location: "Tokyo" })
 *
 * @example
 * // Get weather in Fahrenheit
 * await weatherSkill.handler({
 *   location: "New York",
 *   units: "imperial"
 * })
 */
```

## Performance

### 1. Caching

```typescript
const cache = new Map<string, { data: any; expiry: number }>();

const skill = {
  handler: async ({ key }) => {
    const cached = cache.get(key);
    if (cached && cached.expiry > Date.now()) {
      return { data: cached.data, fromCache: true };
    }

    const data = await fetchData(key);
    cache.set(key, {
      data,
      expiry: Date.now() + 3600000 // 1 hour
    });

    return { data, fromCache: false };
  }
};
```

### 2. Batch Operations

```typescript
const skill = {
  handler: async ({ items }) => {
    // ❌ Bad: Sequential processing
    // for (const item of items) {
    //   await processItem(item);
    // }

    // ✅ Good: Batch processing
    await Promise.all(
      items.map(item => processItem(item))
    );
  }
};
```

### 3. Streaming for Large Data

```typescript
const skill = {
  handler: async ({ query }) => {
    const stream = await database.stream(query);

    let result = '';
    for await (const chunk of stream) {
      result += chunk;
      // Yield progress for long operations
      console.log(`Processed ${result.length} bytes`);
    }

    return result;
  }
};
```

## Monitoring

### 1. Logging

```typescript
const skill = {
  handler: async (input) => {
    console.log('[Skill] Called:', {
      name: this.name,
      input: sanitize(input),
      timestamp: new Date().toISOString()
    });

    const start = Date.now();
    try {
      const result = await execute(input);
      console.log('[Skill] Success:', {
        duration: Date.now() - start
      });
      return result;
    } catch (error) {
      console.error('[Skill] Error:', {
        name: this.name,
        error: error.message,
        duration: Date.now() - start
      });
      throw error;
    }
  }
};
```

### 2. Metrics

```typescript
const metrics = {
  calls: 0,
  errors: 0,
  latency: []
};

const skill = {
  handler: async (input) => {
    metrics.calls++;
    const start = Date.now();

    try {
      return await execute(input);
    } catch (error) {
      metrics.errors++;
      throw error;
    } finally {
      metrics.latency.push(Date.now() - start);
    }
  }
};
```

## Next Steps

- [Troubleshooting Guide](/docs/resources/troubleshooting)
- [Community Resources](/docs/resources/community)
