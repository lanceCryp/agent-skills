---
sidebar_position: 1
---

# Introduction to Claude Code Skills

Claude Code Skills enable you to extend Claude's capabilities with custom tools and integrations.

## What are Claude Code Skills?

Claude Code Skills are custom tools that you define to give Claude new abilities. These can be:

- **API integrations** - Connect to external services
- **File operations** - Read, write, and manipulate files
- **Command execution** - Run shell commands
- **Custom logic** - Implement business-specific functionality

## How Skills Work

```
User Request → Claude → Skill Tool → External Service → Response → Claude → User
```

When Claude receives a request:
1. Claude analyzes the request
2. Determines if a skill tool should be used
3. Calls the appropriate tool with parameters
4. Processes the tool's response
5. Provides a natural language answer

## Skill Structure

A typical Claude Code Skill consists of:

```typescript
{
  name: "skill-name",
  description: "What this skill does",
  inputSchema: {
    type: "object",
    properties: {
      // Input parameters
    }
  },
  handler: async (input) => {
    // Implementation
    return result;
  }
}
```

## Example: Weather Skill

```typescript
{
  name: "get_weather",
  description: "Get current weather for a location",
  inputSchema: {
    type: "object",
    properties: {
      location: { type: "string", description: "City name" }
    },
    required: ["location"]
  },
  handler: async ({ location }) => {
    const response = await fetch(`https://api.weather.com/${location}`);
    return response.json();
  }
}
```

## Creating Your First Skill

### Step 1: Set Up the Environment

```bash
npm install -g @anthropic-ai/claude-code
claude --login
```

### Step 2: Create a Skill File

```typescript
// skills/hello.ts
export const helloSkill = {
  name: "hello",
  description: "Say hello to the user",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", description: "User's name" }
    }
  },
  handler: async ({ name }) => {
    return `Hello, ${name}! Welcome to Agent Skills.`;
  }
};
```

### Step 3: Register and Use

```typescript
// index.ts
import { helloSkill } from './skills/hello';

export const skills = [helloSkill];
```

## Best Practices

1. **Clear Names** - Use descriptive skill names
2. **Detailed Descriptions** - Help Claude understand when to use each skill
3. **Input Validation** - Validate all inputs in your handlers
4. **Error Handling** - Gracefully handle failures
5. **Documentation** - Document what each skill does

## Next Steps

- [Create Your First Skill](/docs/platforms/claude-code-skills/creating-your-first-skill)
- Learn about [Advanced Features](/docs/platforms/claude-code-skills/advanced-features)
