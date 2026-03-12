---
sidebar_position: 3
---

# Building Multi-Agent Systems

Learn to create collaborative multi-agent systems with AutoGen.

## What You'll Build

A multi-agent system where:
- A researcher gathers information
- A writer creates content
- A reviewer critiques and improves
- All work together through conversation

## Prerequisites

- Python installed (3.8+)
- Complete previous tutorials
- OpenAI API key

## Step 1: Set Up Project

```bash
mkdir multi-agent-system
cd multi-agent-system
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install pyautogen
```

## Step 2: Configure API Keys

Create `.env`:

```
OPENAI_API_KEY=your-api-key-here
```

## Step 3: Define Agent Roles

Create `agents.py`:

```python
import os
from autogen import AssistantAgent, UserProxyAgent, config_list_from_json

# Load LLM config
config_list = config_list_from_json(
    env_or_file="OAI_CONFIG_LIST",
    file_location=".",
    filter_dict={
        "model": ["gpt-4"]
    }
)

llm_config = {"config_list": config_list}

def create_researcher():
    """Create a research agent"""
    return AssistantAgent(
        name="researcher",
        system_message="""You are a research specialist.
Your responsibilities:
1. Gather relevant information on topics
2. Verify facts from multiple sources
3. Organize findings logically
4. Cite sources when available""",
        llm_config=llm_config
    )

def create_writer():
    """Create a writing agent"""
    return AssistantAgent(
        name="writer",
        system_message="""You are a professional writer.
Your responsibilities:
1. Create clear, engaging content
2. Structure information logically
3. Use appropriate tone for audience
4. Ensure readability and flow""",
        llm_config=llm_config
    )

def create_reviewer():
    """Create a review agent"""
    return AssistantAgent(
        name="reviewer",
        system_message="""You are a critical reviewer.
Your responsibilities:
1. Identify factual errors
2. Point out logical inconsistencies
3. Suggest improvements
4. Ensure quality standards""",
        llm_config=llm_config
    )

def create_user_proxy():
    """Create a user proxy agent"""
    return UserProxyAgent(
        name="user_proxy",
        human_input_mode="TERMINATE",
        max_consecutive_auto_reply=10,
        code_execution_config=False
    )
```

## Step 4: Create Group Chat

Create `main.py`:

```python
from autogen import GroupChat, GroupChatManager
from agents import create_researcher, create_writer, create_reviewer, create_user_proxy

def create_content_team():
    """Create a multi-agent content creation team"""

    # Create agents
    researcher = create_researcher()
    writer = create_writer()
    reviewer = create_reviewer()
    user_proxy = create_user_proxy()

    # Create group chat
    groupchat = GroupChat(
        agents=[researcher, writer, reviewer],
        messages=[],
        max_round=12,
        send_introductions=True
    )

    # Create manager
    manager = GroupChatManager(
        groupchat=groupchat,
        llm_config=researcher.llm_config
    )

    return user_proxy, manager

def main():
    user_proxy, manager = create_content_team()

    # Start the conversation
    user_proxy.initiate_chat(
        manager,
        message="""
        Create a comprehensive article about "The Future of AI Agents".

        Process:
        1. Researcher: Gather current information about AI agents
        2. Writer: Create a well-structured article
        3. Reviewer: Review and suggest improvements
        4. Iterate until the article is polished

        The final article should be:
        - 1000-1500 words
        - Well-researched and accurate
        - Engaging and readable
        """,
        max_turns=15
    )

if __name__ == "__main__":
    main()
```

## Step 5: Run the System

```bash
python main.py
```

## Expected Flow

```
user_proxy -> researcher: Research AI agents
researcher -> writer: Share findings
writer -> reviewer: Draft article
reviewer -> writer: Suggest improvements
writer -> reviewer: Revised draft
reviewer -> user_proxy: Final approval
```

## Advanced: Custom Agent Communication

### Define Communication Rules

```python
from autogen import GroupChat

class StructuredGroupChat(GroupChat):
    """A group chat with defined communication patterns"""

    def select_speaker(self, last_speaker, agents, messages):
        """Custom speaker selection logic"""

        # Count messages per agent
        msg_counts = {}
        for msg in messages:
            sender = msg.get('sender', '')
            msg_counts[sender] = msg_counts.get(sender, 0) + 1

        # Prioritize underrepresented agents
        min_count = min(msg_counts.values()) if msg_counts else 0
        candidates = [a for a in agents
                     if msg_counts.get(a.name, 0) == min_count]

        return candidates[0] if candidates else agents[0]
```

### Add Custom Tools

```python
import json
from autogen import register_function

def search_web(query: str) -> str:
    """Search the web for information"""
    # In production, use actual search API
    return json.dumps({
        "query": query,
        "results": ["Result 1", "Result 2"]
    })

def fact_check(statement: str) -> str:
    """Verify a statement"""
    # In production, use fact-checking API
    return json.dumps({
        "statement": statement,
        "verified": True,
        "confidence": 0.95
    })

# Register tools
register_function(
    search_web,
    caller=researcher,
    executor=user_proxy,
    description="Search the web for information"
)

register_function(
    fact_check,
    caller=reviewer,
    executor=user_proxy,
    description="Verify factual claims"
)
```

## Use Case: Code Development Team

```python
from autogen import AssistantAgent, UserProxyAgent, GroupChat, GroupChatManager

def create_dev_team():
    """Create a software development team"""

    architect = AssistantAgent(
        name="architect",
        system_message="""You are a software architect.
Design system architecture and provide implementation guidance.""",
        llm_config=llm_config
    )

    developer = AssistantAgent(
        name="developer",
        system_message="""You are a senior developer.
Write clean, efficient, well-documented code.""",
        llm_config=llm_config,
        code_execution_config={"work_dir": "coding"}
    )

    tester = AssistantAgent(
        name="tester",
        system_message="""You are a QA engineer.
Write tests and identify bugs.""",
        llm_config=llm_config
    )

    user_proxy = UserProxyAgent(
        name="user_proxy",
        human_input_mode="TERMINATE",
        max_consecutive_auto_reply=10
    )

    groupchat = GroupChat(
        agents=[architect, developer, tester],
        messages=[],
        max_round=15
    )

    manager = GroupChatManager(
        groupchat=groupchat,
        llm_config=llm_config
    )

    return user_proxy, manager

# Usage
user_proxy, manager = create_dev_team()
user_proxy.initiate_chat(
    manager,
    message="Build a REST API for a todo application"
)
```

## Best Practices

1. **Clear Roles** - Define specific responsibilities
2. **Max Rounds** - Set conversation limits
3. **Human Oversight** - Use human_input_mode appropriately
4. **Work Directories** - Isolate code execution
5. **Error Handling** - Handle agent failures gracefully

## Troubleshooting

### Agents Stuck in Loop
- Reduce max_round
- Add clearer termination conditions
- Use human_input_mode="TERMINATE"

### Poor Quality Output
- Improve system messages
- Add more specific instructions
- Increase model capability

## Next Steps

- [Best Practices](/docs/resources/best-practices)
- [Examples](/docs/examples/integrations)
