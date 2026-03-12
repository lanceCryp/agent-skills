---
sidebar_position: 1
---

# Introduction to LlamaIndex

LlamaIndex is a data framework for connecting LLMs to your data sources.

## What is LlamaIndex?

LlamaIndex specializes in **RAG (Retrieval Augmented Generation)** - helping LLMs access and reason over your data.

**Key capabilities:**
- Connect to data sources (APIs, databases, documents)
- Index data for efficient retrieval
- Query data with natural language
- Build RAG-powered applications

## Core Concepts

### Documents

The basic unit of data:

```typescript
import { Document } from "llamaindex";

const document = new Document({
  text: "Your document content here...",
  metadata: {
    source: "example.txt",
    category: "documentation"
  }
});
```

### Nodes

Documents are split into nodes for better retrieval:

```typescript
import { SentenceSplitter } from "llamaindex";

const splitter = new SentenceSplitter({
  chunkSize: 512,
  chunkOverlap: 50
});

const nodes = splitter.getNodesFromNodes([document]);
```

### Indexes

Organize nodes for retrieval:

```typescript
import { VectorStoreIndex } from "llamaindex";

const index = await VectorStoreIndex.fromDocuments([document]);
```

### Query Engines

Interface for querying your data:

```typescript
const queryEngine = index.asQueryEngine();

const response = await queryEngine.query({
  query: "What does this document say about TypeScript?"
});
```

## Architecture

```
┌─────────────┐
│   Data      │
│  Sources    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Ingestion  │
│   Pipeline  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Index     │
│  (Vector)   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Query     │
│   Engine    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Response   │
└─────────────┘
```

## Getting Started

### Installation

```bash
npm install llamaindex
```

### Basic Example

```typescript
import { SimpleDirectoryReader, VectorStoreIndex } from "llamaindex";

// Load documents
const documents = await new SimpleDirectoryReader("data/").loadData();

// Create index
const index = await VectorStoreIndex.fromDocuments(documents);

// Query
const queryEngine = index.asQueryEngine();
const response = await queryEngine.query({
  query: "What is the main topic?"
});

console.log(response.toString());
```

## Data Connectors

LlamaIndex supports many data sources:

### Files

```typescript
import { SimpleDirectoryReader } from "llamaindex";

const reader = new SimpleDirectoryReader("data/");
const documents = await reader.loadData();
```

### APIs

```typescript
import { APIReader } from "llamaindex";

const reader = new APIReader();
const documents = await reader.load({
  url: "https://api.example.com/data"
});
```

### Databases

```typescript
import { DatabaseReader } from "llamaindex";

const reader = new DatabaseReader({
  uri: "postgresql://user:pass@localhost/db"
});

const documents = await reader.load({
  query: "SELECT * FROM articles"
});
```

## Query Types

### Basic Query

```typescript
const response = await queryEngine.query({
  query: "Explain the main concept"
});
```

### Streaming Query

```typescript
const stream = await queryEngine.query({
  query: "Long explanation needed",
  stream: true
});

for await (const chunk of stream) {
  process.stdout.write(chunk);
}
```

### Query with Filters

```typescript
const response = await queryEngine.query({
  query: "Find information about React",
  filters: {
    source: "documentation",
    date: { $gte: "2024-01-01" }
  }
});
```

## RAG Pipeline

A complete RAG application:

```typescript
import {
  VectorStoreIndex,
  StorageContext,
  storageContextFromDefaults
} from "llamaindex";

// 1. Load data
const documents = await loadDocuments();

// 2. Create storage
const storageContext = await storageContextFromDefaults({
  persistDir: "./storage"
});

// 3. Build index
const index = await VectorStoreIndex.fromDocuments(documents, {
  storageContext
});

// 4. Create query engine
const queryEngine = index.asQueryEngine();

// 5. Query
const answer = await queryEngine.query({
  query: "Your question here"
});
```

## Next Steps

- [Building Tools with LlamaIndex](/docs/frameworks/llama-index/building-tools)
- [RAG Best Practices](/docs/resources/best-practices)
