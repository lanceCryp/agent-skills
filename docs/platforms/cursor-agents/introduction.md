---
sidebar_position: 1
---

# Introduction to Cursor Agents

Cursor Agents bring AI assistance directly into your IDE, providing code-aware help and automation.

## What are Cursor Agents?

Cursor Agents are AI-powered helpers that understand your codebase and can:

- **Read and analyze code** - Understand your project structure
- **Generate code** - Write new features based on descriptions
- **Refactor** - Improve existing code
- **Debug** - Help find and fix issues
- **Answer questions** - Provide context-aware explanations

## Key Features

### Code Context Awareness

Cursor Agents can see your entire project, not just the current file:

```
Project Structure
├── src/
│   ├── components/
│   ├── utils/
│   └── types/
├── tests/
└── package.json

Agent knows: Types, imports, dependencies, and patterns
```

### Custom Commands

Define custom agent behaviors:

```typescript
// .cursor/commands/review.ts
export const reviewCommand = {
  description: "Review code for best practices",
  prompt: `
    Review the selected code for:
    1. Code quality and readability
    2. Potential bugs
    3. Performance issues
    4. Security concerns
    5. Testing coverage
  `
};
```

### Agent Modes

Cursor supports different agent behaviors:

| Mode | Purpose |
|------|---------|
| Chat | Answer questions about code |
| Edit | Modify existing code |
| Generate | Create new code |
| Debug | Help fix issues |

## How Cursor Agents Work

```
User Action → Cursor → AI Model → Code Analysis → Response/Action
                                      ↓
                              Project Context
                              (files, types, etc.)
```

## Example Workflows

### Code Review

1. Select code
2. Ask: "Review this for potential issues"
3. Agent analyzes and provides feedback

### Feature Implementation

1. Describe the feature
2. Agent examines existing patterns
3. Generates matching code

### Debugging

1. Share error message
2. Agent traces through code
3. Suggests fixes

## Getting Started

### Installation

1. Download from [cursor.com](https://cursor.com)
2. Install and open
3. Sign in with your account

### Configuration

Create `.cursor/config.json`:

```json
{
  "agent": {
    "model": "claude-sonnet",
    "temperature": 0.7,
    "contextLength": 8000
  },
  "commands": {
    "custom": []
  }
}
```

### Custom Agent Instructions

Create `.cursor/rules/project-rules.md`:

```markdown
# Project Rules

## Code Style
- Use TypeScript
- Follow ESLint rules
- Write tests for new features

## Architecture
- Components in src/components
- Utils in src/utils
- Types in src/types
```

## Best Practices

1. **Be Specific** - Clear prompts get better results
2. **Provide Context** - Reference relevant files
3. **Review Output** - Always review generated code
4. **Iterate** - Refine prompts based on results

## Next Steps

- [Creating Cursor Skills](/docs/platforms/cursor-agents/creating-skills)
- Explore [Tutorials](/docs/tutorials/beginner/hello-world-skill)
