---
sidebar_position: 1
---

# Open Source Agent Frameworks Overview

While commercial platforms provide ready-to-use solutions, open source frameworks give you full control and flexibility.

## Available Frameworks

### LangChain

**The most popular agent framework**

LangChain provides composable components for building LLM applications.

**Best for:**
- Custom agent applications
- Complex workflows
- Multiple LLM providers

**Learn more:** [LangChain Guide](/docs/frameworks/langchain/introduction)

---

### LlamaIndex

**Data framework for LLM applications**

LlamaIndex specializes in connecting LLMs to your data sources.

**Best for:**
- RAG (Retrieval Augmented Generation)
- Document Q&A
- Data indexing

**Learn more:** [LlamaIndex Guide](/docs/frameworks/llama-index/introduction)

---

### AutoGen

**Multi-agent conversation framework**

AutoGen enables conversational agents that can work together.

**Best for:**
- Multi-agent systems
- Collaborative tasks
- Human-in-the-loop workflows

**Learn more:** [AutoGen Guide](/docs/frameworks/autogen/introduction)

---

## Framework Comparison

| Feature | LangChain | LlamaIndex | AutoGen |
|---------|-----------|------------|---------|
| Agent System | ✅ | ⚠️ | ✅ |
| Data Connectors | ✅ | ✅ | ⚠️ |
| Multi-Agent | ✅ | ❌ | ✅ |
| RAG Support | ✅ | ✅ | ⚠️ |
| Language | Python/JS | Python/TS | Python |
| Learning Curve | Medium | Low | Medium |

✅ = Full support | ⚠️ = Limited support | ❌ = Not available

## When to Use Open Source

### Choose Open Source When:

1. **Custom Requirements** - You need specific functionality
2. **Data Privacy** - Must keep data in-house
3. **Cost Control** - Want to avoid per-user pricing
4. **Integration Needs** - Connecting to internal systems
5. **Learning/Research** - Understanding how things work

### Choose Commercial Platforms When:

1. **Quick Setup** - Need to get started fast
2. **IDE Integration** - Want editor assistance
3. **Managed Service** - Don't want to maintain infrastructure
4. **Support** - Need official support channels

## Combining Approaches

You can combine commercial and open source:

```
Commercial Platform (Claude Code/Cursor)
         ↓
    Your Agent
         ↓
Open Source Framework (LangChain)
         ↓
    Your Data/Tools
```

## Getting Started

### Recommended Path

1. **Start Simple** - Try commercial platforms first
2. **Identify Needs** - Understand your requirements
3. **Choose Framework** - Pick based on needs
4. **Build Gradually** - Start with simple agents

### Installation

```bash
# LangChain
npm install langchain @langchain/core

# LlamaIndex
npm install llama-index

# AutoGen (Python)
pip install pyautogen
```

## Next Steps

- Dive into [LangChain](/docs/frameworks/langchain/introduction)
- Explore [LlamaIndex](/docs/frameworks/llama-index/introduction)
- Learn about [AutoGen](/docs/frameworks/autogen/introduction)
