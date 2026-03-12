---
sidebar_position: 1
---

# Hello World: Your First Agent Skill

Create your first Agent Skill in 5 minutes.

## What You'll Build

A simple greeting skill that:
- Takes a name as input
- Returns a personalized greeting
- Works with Claude Code

## Prerequisites

- Node.js installed (v20+)
- Claude Code installed
- Basic TypeScript knowledge

## Step 1: Set Up Project

```bash
# Create project directory
mkdir hello-skill
cd hello-skill

# Initialize project
pnpm init

# Install dependencies
pnpm add @anthropic-ai/sdk
pnpm add -D typescript @types/node
```

## Step 2: Configure TypeScript

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
```

## Step 3: Create the Skill

Create `src/hello-skill.ts`:

```typescript
interface HelloInput {
  name: string;
  language?: string;
}

interface HelloOutput {
  greeting: string;
  timestamp: string;
}

export const helloSkill = {
  name: "hello",
  description: "Greet someone by name with an optional language selection",

  inputSchema: {
    type: "object" as const,
    properties: {
      name: {
        type: "string",
        description: "The name of the person to greet"
      },
      language: {
        type: "string",
        description: "Language code (en or zh)",
        enum: ["en", "zh"]
      }
    },
    required: ["name"]
  },

  handler: async (input: HelloInput): Promise<HelloOutput> => {
    const { name, language = "en" } = input;

    const greetings: Record<string, string> = {
      en: `Hello, ${name}! Welcome to Agent Skills! 🎉`,
      zh: `你好，${name}！欢迎使用 Agent Skills！🎉`
    };

    return {
      greeting: greetings[language] || greetings.en,
      timestamp: new Date().toISOString()
    };
  }
};
```

## Step 4: Create Main File

Create `src/index.ts`:

```typescript
import { helloSkill } from './hello-skill';
import Anthropic from '@anthropic-ai/sdk';

// Initialize Claude
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Define the tool
const tool = {
  name: helloSkill.name,
  description: helloSkill.description,
  input_schema: helloSkill.inputSchema
};

async function main() {
  console.log('Starting hello skill demo...');

  // Create a message with tool use
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    tools: [tool],
    messages: [
      { role: 'user', content: 'Greet Alice in English' }
    ]
  });

  console.log('Response:', response);
}

main().catch(console.error);
```

## Step 5: Add Package Scripts

Update `package.json`:

```json
{
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "ts-node src/index.ts"
  }
}
```

## Step 6: Build and Run

```bash
# Build the project
pnpm build

# Set your API key
export ANTHROPIC_API_KEY=your-api-key

# Run the skill
pnpm start
```

## Step 7: Test with Claude Code

If you have Claude Code installed:

```bash
claude
```

Then say:
- "Greet me by name"
- "Say hello to Bob"
- "用中文和张三打招呼"

## Expected Output

```
Hello, Alice! Welcome to Agent Skills! 🎉
```

Or in Chinese:
```
你好，张三！欢迎使用 Agent Skills！🎉
```

## Troubleshooting

### "Module not found"
Make sure you ran `pnpm install`

### "API Key Error"
Check that `ANTHROPIC_API_KEY` is set correctly

### "Tool not called"
Make sure your prompt clearly requests the action

## What's Next?

- Add more languages
- Include custom styling
- Try [API Integration](/docs/tutorials/intermediate/api-integration)
- Explore [Advanced Features](/docs/platforms/claude-code-skills/advanced-features)

## Full Code

Here's the complete skill file for reference:

```typescript
// src/hello-skill.ts
export const helloSkill = {
  name: "hello",
  description: "Greet someone by name with an optional language selection",
  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description: "The name of the person to greet"
      },
      language: {
        type: "string",
        description: "Language code (en or zh)",
        enum: ["en", "zh"]
      }
    },
    required: ["name"]
  },
  handler: async (input: { name: string; language?: string }) => {
    const { name, language = "en" } = input;
    const greetings: Record<string, string> = {
      en: `Hello, ${name}! Welcome to Agent Skills!`,
      zh: `你好，${name}！欢迎使用 Agent Skills！`
    };
    return {
      greeting: greetings[language] || greetings.en,
      timestamp: new Date().toISOString()
    };
  }
};
```

Congratulations! You've built your first Agent Skill! 🎉
