---
sidebar_position: 1
---

# Agent Skill Platforms Overview

There are several platforms where you can build and deploy Agent Skills. This guide gives you an overview of the major platforms.

## Major Platforms

### Claude Code Skills

**Best for:** General purpose development and automation

Claude Code Skills allow you to extend Claude's capabilities with custom tools and functions.

**Features:**
- Custom tool definitions
- API integrations
- File system access
- Command execution

**Learn more:** [Claude Code Skills Guide](/docs/platforms/claude-code-skills/introduction)

---

### Cursor Agents

**Best for:** IDE-integrated AI assistance

Cursor Agents provide AI capabilities directly within your development environment.

**Features:**
- Code-aware agents
- Project context understanding
- In-editor actions
- Custom commands

**Learn more:** [Cursor Agents Guide](/docs/platforms/cursor-agents/introduction)

---

### GitHub Copilot Agents

**Best for:** GitHub workflow integration

GitHub Copilot Agents integrate AI into your GitHub workflow.

**Features:**
- PR review automation
- Issue management
- Code suggestions
- Workflow automation

**Learn more:** [GitHub Copilot Guide](/docs/platforms/github-copilot/introduction)

---

## Platform Comparison

| Feature | Claude Code | Cursor | GitHub Copilot |
|---------|-------------|--------|----------------|
| Custom Skills | ✅ | ✅ | ✅ |
| API Integration | ✅ | ✅ | ⚠️ |
| File Access | ✅ | ✅ | ⚠️ |
| Code Execution | ✅ | ✅ | ❌ |
| IDE Integration | ⚠️ | ✅ | ✅ |
| Standalone CLI | ✅ | ❌ | ⚠️ |

✅ = Full support | ⚠️ = Limited support | ❌ = Not available

## Open Source Frameworks

In addition to commercial platforms, there are open-source frameworks:

- **LangChain** - Build LLM applications with composable components
- **LlamaIndex** - Connect LLMs to your data
- **AutoGen** - Build multi-agent conversational systems

**Learn more:** [Frameworks Overview](/docs/frameworks/overview)

## Choosing a Platform

Consider these factors:

1. **Use Case** - What are you trying to build?
2. **Integration** - Where do you need the AI to work?
3. **Skills Required** - What capabilities do you need?
4. **Deployment** - Where will it run?

## Next Steps

- Dive into [Claude Code Skills](/docs/platforms/claude-code-skills/introduction)
- Explore [Cursor Agents](/docs/platforms/cursor-agents/introduction)
- Learn about [GitHub Copilot](/docs/platforms/github-copilot/introduction)
