---
sidebar_position: 2
---

# Creating Your First Claude Code Skill

Let's build a practical Claude Code Skill step by step.

## Project Setup

### 1. Create Project Directory

```bash
mkdir claude-hello-skill
cd claude-hello-skill
pnpm init
```

### 2. Install Dependencies

```bash
pnpm add @anthropic-ai/sdk
pnpm add -D typescript @types/node
```

### 3. Configure TypeScript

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
    "esModuleInterop": true
  }
}
```

## Building the Skill

### Step 1: Create the Skill Definition

Create `src/skills/hello.ts`:

```typescript
export const helloSkill = {
  name: "hello",
  description: "Greet a user by name and provide a welcome message",
  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description: "The user's name"
      },
      language: {
        type: "string",
        description: "Language for greeting (en or zh)",
        enum: ["en", "zh"]
      }
    },
    required: ["name"]
  },
  handler: async (input: { name: string; language?: string }) => {
    const { name, language = "en" } = input;

    const greetings: Record<string, string> = {
      en: `Hello, ${name}! Welcome to Claude Code Skills.`,
      zh: `你好，${name}！欢迎使用 Claude Code Skills。`
    };

    return {
      greeting: greetings[language] || greetings.en,
      timestamp: new Date().toISOString()
    };
  }
};
```

### Step 2: Create Main Entry Point

Create `src/index.ts`:

```typescript
import { helloSkill } from './skills/hello';
import Anthropic from '@anthropic-ai/sdk';

// Register skills
const skills = [helloSkill];

// Initialize Claude
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Tool definition for API
const tools = skills.map(skill => ({
  name: skill.name,
  description: skill.description,
  input_schema: skill.inputSchema
}));

async function main() {
  console.log('Claude Code Skill Server started');
  console.log('Available skills:', skills.map(s => s.name).join(', '));
}

main();
```

### Step 3: Add Package Scripts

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

## Testing Your Skill

### Unit Test

Create `tests/hello.test.ts`:

```typescript
import { helloSkill } from '../src/skills/hello';

describe('helloSkill', () => {
  it('should return English greeting', async () => {
    const result = await helloSkill.handler({
      name: 'Alice',
      language: 'en'
    });
    expect(result.greeting).toContain('Hello, Alice');
  });

  it('should return Chinese greeting', async () => {
    const result = await helloSkill.handler({
      name: '张三',
      language: 'zh'
    });
    expect(result.greeting).toContain('你好，张三');
  });
});
```

### Run Tests

```bash
pnpm add -D jest @types/jest ts-jest
npx ts-jest config:init
pnpm test
```

## Running with Claude Code

### 1. Build the Project

```bash
pnpm build
```

### 2. Start Claude Code

```bash
claude
```

### 3. Use Your Skill

In the Claude prompt, you can now say:
- "Greet me by name"
- "Say hello to Alice"
- "用中文和我打招呼"

## Troubleshooting

### Skill Not Being Called

- Check that the skill description is clear
- Ensure the input schema is valid JSON Schema
- Verify the skill is registered

### API Errors

- Check your `ANTHROPIC_API_KEY` environment variable
- Verify network connectivity
- Review error logs

## Next Steps

- Learn about [Advanced Features](/docs/platforms/claude-code-skills/advanced-features)
- Try the [API Integration Tutorial](/docs/tutorials/intermediate/api-integration)
