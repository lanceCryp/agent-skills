---
sidebar_position: 3
---

# Setup Guide

Get your development environment ready for building Agent Skills.

## Prerequisites

### Required Software

- **Node.js** (v20 or higher)
- **pnpm** (v8 or higher)
- **Git**

### Optional (Platform Specific)

- **Claude Code** - For building Claude Code Skills
- **Cursor** - For building Cursor Agents
- **GitHub CLI** - For GitHub Copilot Agents

## Installation

### 1. Install Node.js

#### macOS
```bash
# Using Homebrew
brew install node@20

# Or download from nodejs.org
```

#### Windows
```bash
# Download installer from nodejs.org
# Or using winget
winget install OpenJS.NodeJS.LTS
```

#### Linux
```bash
# Using nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
```

### 2. Install pnpm

```bash
npm install -g pnpm
```

### 3. Verify Installation

```bash
node --version  # Should show v20.x.x or higher
pnpm --version  # Should show v8.x.x or higher
```

## Platform Setup

### Claude Code Skills

1. Install Claude Code:
```bash
npm install -g @anthropic-ai/claude-code
```

2. Authenticate:
```bash
claude --login
```

### Cursor Agents

1. Download Cursor from [cursor.com](https://cursor.com)
2. Install the application
3. Sign in with your account

### GitHub Copilot

1. Install GitHub CLI:
```bash
# macOS
brew install gh

# Windows
winget install GitHub.cli
```

2. Authenticate:
```bash
gh auth login
```

## Create Your First Project

```bash
# Create a new directory
mkdir my-agent-skill
cd my-agent-skill

# Initialize a new project
pnpm init

# Install TypeScript
pnpm add -D typescript @types/node

# Create tsconfig.json
cat > tsconfig.json << EOF
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
EOF
```

## Project Structure

A typical Agent Skills project:

```
my-agent-skill/
├── src/
│   ├── index.ts          # Main entry point
│   ├── skills/           # Skill definitions
│   │   └── my-skill.ts
│   └── utils/            # Helper functions
├── tests/                # Test files
├── package.json
└── tsconfig.json
```

## Next Steps

- Learn about [what Agent Skills are](/docs/getting-started/what-are-agent-skills)
- Start building with [Claude Code Skills](/docs/platforms/claude-code-skills/introduction)
- Try the [hello world tutorial](/docs/tutorials/beginner/hello-world-skill)
