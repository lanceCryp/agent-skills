---
sidebar_position: 1
---

# Simple Skills Examples

A collection of simple Agent Skills you can build and customize.

## File Reader Skill

Read files from the filesystem.

```typescript
import { readFile } from 'fs/promises';

export const fileReaderSkill = {
  name: "read_file",
  description: "Read the contents of a file",

  inputSchema: {
    type: "object" as const,
    properties: {
      path: {
        type: "string",
        description: "Path to the file to read"
      },
      encoding: {
        type: "string",
        description: "File encoding",
        enum: ["utf-8", "ascii", "latin1"]
      }
    },
    required: ["path"]
  },

  handler: async ({ path, encoding = "utf-8" }) => {
    try {
      const content = await readFile(path, encoding as BufferEncoding);
      return { path, content };
    } catch (error: any) {
      return {
        error: `Failed to read file: ${error.message}`
      };
    }
  }
};
```

**Usage:**
- "Read the package.json file"
- "Show me the contents of src/index.ts"

---

## Command Runner Skill

Execute shell commands safely.

```typescript
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export const commandRunnerSkill = {
  name: "run_command",
  description: "Execute a shell command",

  inputSchema: {
    type: "object" as const,
    properties: {
      command: {
        type: "string",
        description: "The shell command to execute"
      },
      timeout: {
        type: "number",
        description: "Timeout in milliseconds",
        default: 30000
      }
    },
    required: ["command"]
  },

  handler: async ({ command, timeout = 30000 }) => {
    // Security: block dangerous commands
    const blocked = ['rm -rf', 'sudo', 'chmod 777', '> /etc'];
    for (const pattern of blocked) {
      if (command.includes(pattern)) {
        return { error: `Blocked dangerous command pattern: ${pattern}` };
      }
    }

    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout,
        maxBuffer: 10 * 1024 * 1024 // 10MB
      });

      return {
        stdout: stdout.trim(),
        stderr: stderr.trim() || null
      };
    } catch (error: any) {
      return {
        error: error.message,
        stdout: error.stdout?.trim(),
        stderr: error.stderr?.trim()
      };
    }
  }
};
```

**Usage:**
- "List files in the current directory"
- "Run npm install"
- "Check git status"

---

## Calculator Skill

Perform mathematical calculations.

```typescript
export const calculatorSkill = {
  name: "calculate",
  description: "Perform mathematical calculations",

  inputSchema: {
    type: "object" as const,
    properties: {
      expression: {
        type: "string",
        description: "Mathematical expression to evaluate"
      }
    },
    required: ["expression"]
  },

  handler: async ({ expression }) => {
    // Validate: only allow numbers and basic operators
    if (!/^[\d+\-*/().\s]+$/.test(expression)) {
      return { error: "Invalid expression. Only numbers and +-*/() allowed." };
    }

    try {
      // Safe evaluation using Function constructor
      const result = Function(`"use strict"; return (${expression})`)();
      return { result };
    } catch (error: any) {
      return { error: `Calculation error: ${error.message}` };
    }
  }
};
```

**Usage:**
- "Calculate 2 + 2 * 3"
- "What is 15% of 200?"
- "Solve (100 - 25) / 3"

---

## URL Shortener Skill

Shorten long URLs.

```typescript
export const urlShortenerSkill = {
  name: "shorten_url",
  description: "Shorten a long URL",

  inputSchema: {
    type: "object" as const,
    properties: {
      url: {
        type: "string",
        description: "The URL to shorten"
      }
    },
    required: ["url"]
  },

  handler: async ({ url }) => {
    // Validate URL
    try {
      new URL(url);
    } catch {
      return { error: "Invalid URL format" };
    }

    // In production, use a URL shortening service
    const shortCode = Math.random().toString(36).substring(7);
    const shortUrl = `https://short.link/${shortCode}`;

    return {
      original: url,
      shortened: shortUrl
    };
  }
};
```

**Usage:**
- "Shorten this URL: https://example.com/very/long/path..."

---

## JSON Formatter Skill

Format and validate JSON.

```typescript
export const jsonFormatterSkill = {
  name: "format_json",
  description: "Format and validate JSON content",

  inputSchema: {
    type: "object" as const,
    properties: {
      json: {
        type: "string",
        description: "JSON content to format"
      },
      indent: {
        type: "number",
        description: "Number of spaces for indentation",
        default: 2
      }
    },
    required: ["json"]
  },

  handler: async ({ json, indent = 2 }) => {
    try {
      const parsed = JSON.parse(json);
      const formatted = JSON.stringify(parsed, null, indent);
      return {
        valid: true,
        formatted
      };
    } catch (error: any) {
      return {
        valid: false,
        error: `Invalid JSON: ${error.message}`
      };
    }
  }
};
```

**Usage:**
- "Format this JSON: {...}"
- "Validate and prettify this JSON"

---

## Combining Skills

You can combine multiple skills in one agent:

```typescript
import { fileReaderSkill } from './file-reader';
import { calculatorSkill } from './calculator';
import { jsonFormatterSkill } from './json-formatter';

export const skills = [
  fileReaderSkill,
  calculatorSkill,
  jsonFormatterSkill
];
```

## Next Steps

- [API Tools Examples](/docs/examples/api-tools)
- [Integrations Examples](/docs/examples/integrations)
