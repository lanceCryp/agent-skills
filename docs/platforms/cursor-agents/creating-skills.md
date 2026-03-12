---
sidebar_position: 2
---

# Creating Custom Cursor Agent Commands

Learn to create custom commands and behaviors for Cursor Agents.

## Understanding Cursor Commands

Cursor Commands are predefined prompts that trigger specific agent behaviors.

### Command Structure

```typescript
{
  name: "command-name",
  description: "What this command does",
  prompt: "Detailed instructions for the agent",
  context: ["files", "patterns", "to", "include"]
}
```

## Creating Your First Command

### Step 1: Create Commands Directory

```bash
mkdir -p .cursor/commands
```

### Step 2: Define a Command

Create `.cursor/commands/explain.ts`:

```typescript
export const explainCommand = {
  name: "explain",
  description: "Explain how the selected code works",
  prompt: `
    Analyze the selected code and provide:
    1. A high-level summary of what it does
    2. Key functions and their purposes
    3. Data flow and transformations
    4. Any notable patterns or techniques used

    Format the explanation clearly with headings and code snippets.
  `,
  context: {
    include: ['selected'],
    maxFiles: 5
  }
};
```

### Step 3: Register the Command

Create `.cursor/commands/index.ts`:

```typescript
import { explainCommand } from './explain';
import { testCommand } from './test';

export const commands = [explainCommand, testCommand];
```

## Built-in Command Types

### Code Generation

```typescript
export const generateComponent = {
  name: "generate-component",
  description: "Generate a React component",
  prompt: `
    Create a React component with:
    - TypeScript types
    - Props interface
    - Basic styling
    - Export statement

    Follow the project's existing patterns.
  `
};
```

### Code Review

```typescript
export const reviewCode = {
  name: "review",
  description: "Review code quality",
  prompt: `
    Review for:
    ✓ Code clarity and readability
    ✓ Potential bugs
    ✓ Performance considerations
    ✓ Security issues
    ✓ Test coverage gaps

    Provide specific, actionable feedback.
  `
};
```

### Documentation

```typescript
export const addDocs = {
  name: "add-docs",
  description: "Add documentation to code",
  prompt: `
    Add comprehensive documentation:
    - JSDoc comments for functions
    - Inline comments for complex logic
    - Type annotations
    - Usage examples

    Match existing documentation style.
  `
};
```

## Advanced Command Patterns

### Multi-File Operations

```typescript
export const refactor = {
  name: "refactor-module",
  description: "Refactor across multiple files",
  prompt: `
    Refactor the selected code to:
    1. Extract reusable utilities
    2. Update all importers
    3. Maintain backward compatibility
    4. Update tests

    Files to consider:
    - All files importing the selected module
    - Related utility files
  `,
  context: {
    include: ['**/*.ts', '**/*.tsx'],
    exclude: ['node_modules', 'dist']
  }
};
```

### Contextual Commands

```typescript
export const fixBug = {
  name: "fix-bug",
  description: "Fix a bug based on error details",
  prompt: `
    Given the error message and stack trace:
    1. Identify the root cause
    2. Propose a fix
    3. Implement the solution
    4. Add a test case

    Error: {{error_message}}
    Stack: {{stack_trace}}
  `
};
```

## Using Agent Modes

### Chat Mode

For questions and explanations:

```
@agent Explain how the authentication flow works in this project.
```

### Edit Mode

For code modifications:

```
@edit Change this function to use async/await instead of promises.
```

### Generate Mode

For new code:

```
@generate Create a custom hook for handling form state.
```

## Testing Commands

### Manual Testing

1. Open a file in Cursor
2. Select relevant code
3. Run your command
4. Review the output

### Automated Testing

```typescript
// .cursor/tests/commands.test.ts
import { explainCommand } from '../commands/explain';

describe('explainCommand', () => {
  it('should generate clear explanations', async () => {
    const result = await runCommand(explainCommand, sampleCode);
    expect(result).toContain('Summary');
    expect(result).toContain('Key Functions');
  });
});
```

## Best Practices

1. **Clear Prompts** - Be specific about what you want
2. **Context Limits** - Include only necessary files
3. **Output Format** - Specify desired format
4. **Examples** - Provide examples when helpful
5. **Constraints** - Set clear boundaries

## Debugging Commands

### Common Issues

**Command Not Found**
- Check the command is registered
- Verify the name matches

**Unexpected Output**
- Refine the prompt
- Add more specific instructions
- Provide examples

**Too Much Context**
- Reduce file patterns
- Use exclude rules
- Set maxFiles limit

## Next Steps

- Explore [GitHub Copilot Agents](/docs/platforms/github-copilot/introduction)
- Try [Advanced Tutorials](/docs/tutorials/intermediate/api-integration)
