---
sidebar_position: 1
---

# Introduction to AutoGen

AutoGen is a framework for building multi-agent conversational systems.

## What is AutoGen?

AutoGen enables multiple AI agents to collaborate on complex tasks through conversation.

**Key features:**
- Multi-agent conversations
- Custom agent behaviors
- Code execution capabilities
- Human-in-the-loop support

## Core Concepts

### Agents

The basic building blocks:

```python
from autogen import AssistantAgent, UserProxyAgent

# Assistant agent - performs tasks
assistant = AssistantAgent(
    name="assistant",
    llm_config={"config_list": [{"model": "gpt-4"}]}
)

# User proxy agent - executes code
user_proxy = UserProxyAgent(
    name="user_proxy",
    code_execution_config={
        "work_dir": "coding",
        "use_docker": False
    }
)
```

### Conversations

Agents communicate through messages:

```python
# Start a conversation
user_proxy.initiate_chat(
    assistant,
    message="Help me write a Python script to analyze data"
)
```

## Architecture

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ User Proxy  │ ←→ Code Executor
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Assistant  │ ←→ LLM
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Other      │
│  Agents     │
└─────────────┘
```

## Getting Started

### Installation

```bash
pip install pyautogen
```

### Basic Setup

```python
from autogen import AssistantAgent, UserProxyAgent

config_list = [
    {
        "model": "gpt-4",
        "api_key": "your-api-key"
    }
]

assistant = AssistantAgent(
    name="assistant",
    llm_config={"config_list": config_list}
)

user_proxy = UserProxyAgent(
    name="user_proxy",
    code_execution_config={
        "work_dir": "coding",
        "use_docker": False
    },
    human_input_mode="TERMINATE"
)

user_proxy.initiate_chat(
    assistant,
    message="Write a function to calculate fibonacci numbers"
)
```

## Agent Types

### AssistantAgent

Standard assistant that performs tasks:

```python
assistant = AssistantAgent(
    name="assistant",
    llm_config={
        "config_list": config_list,
        "temperature": 0.7
    },
    system_message="You are a helpful coding assistant."
)
```

### UserProxyAgent

Executes code and represents user:

```python
user_proxy = UserProxyAgent(
    name="user_proxy",
    code_execution_config={
        "work_dir": "coding",
        "use_docker": True
    },
    human_input_mode="ALWAYS"  # ALWAYS, TERMINATE, or NEVER
)
```

### ConversableAgent

Base class for custom agents:

```python
from autogen import ConversableAgent

custom_agent = ConversableAgent(
    name="custom_agent",
    llm_config={"config_list": config_list},
    system_message="You are a custom agent."
)
```

## Multi-Agent Conversations

### Group Chat

Multiple agents in a conversation:

```python
from autogen import GroupChat, GroupChatManager

# Define agents
coder = AssistantAgent(name="coder", llm_config=llm_config)
reviewer = AssistantAgent(name="reviewer", llm_config=llm_config)
tester = AssistantAgent(name="tester", llm_config=llm_config)

# Create group chat
groupchat = GroupChat(
    agents=[coder, reviewer, tester],
    messages=[],
    max_round=10
)

manager = GroupChatManager(
    groupchat=groupchat,
    llm_config=llm_config
)

# Start conversation
user_proxy.initiate_chat(
    manager,
    message="Build a web scraper"
)
```

### Sequential Chat

Chain multiple conversations:

```python
from autogen import initiate_chats

chats = [
    {
        "sender": user_proxy,
        "recipient": coder,
        "message": "Write the code",
        "max_turns": 3
    },
    {
        "sender": user_proxy,
        "recipient": reviewer,
        "message": "Review the code",
        "max_turns": 2
    },
    {
        "sender": user_proxy,
        "recipient": tester,
        "message": "Test the code",
        "max_turns": 2
    }
]

results = initiate_chats(chats)
```

## Use Cases

### Code Generation

```python
coder = AssistantAgent(
    name="coder",
    system_message="""You are a senior developer.
Write clean, well-documented code."""
)

user_proxy.initiate_chat(
    coder,
    message="Create a REST API with Flask"
)
```

### Code Review

```python
reviewer = AssistantAgent(
    name="reviewer",
    system_message="""You are a code reviewer.
Review for:
1. Code quality
2. Security issues
3. Performance
4. Best practices"""
)

user_proxy.initiate_chat(
    reviewer,
    message="Review this code: [code here]"
)
```

### Data Analysis

```python
analyst = AssistantAgent(
    name="analyst",
    system_message="You are a data analyst."
)

user_proxy = UserProxyAgent(
    name="user_proxy",
    code_execution_config={"work_dir": "data"}
)

user_proxy.initiate_chat(
    analyst,
    message="Analyze this dataset and create visualizations"
)
```

## Best Practices

1. **Clear Roles** - Define specific responsibilities for each agent
2. **Max Turns** - Set limits to prevent infinite loops
3. **Human Oversight** - Use human_input_mode for critical tasks
4. **Work Directory** - Isolate code execution
5. **Error Handling** - Handle execution errors gracefully

## Next Steps

- [Building Skills with AutoGen](/docs/frameworks/autogen/building-skills)
- [Multi-Agent Tutorial](/docs/tutorials/advanced/multi-agent-systems)
