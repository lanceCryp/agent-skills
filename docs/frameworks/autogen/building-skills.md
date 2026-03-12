---
sidebar_position: 2
---

# Building Multi-Agent Skills with AutoGen

Learn to create collaborative multi-agent systems with AutoGen.

## Custom Agent Skills

In AutoGen, "skills" are the capabilities you give to agents through:
- System messages
- Tool functions
- Code execution

## Adding Tool Functions

### Register Custom Functions

```python
from autogen import ConversableAgent
import json

def stock_price(symbol: str) -> str:
    """Get stock price for a symbol"""
    # In production, call actual API
    prices = {"AAPL": 150.0, "GOOGL": 2800.0, "MSFT": 300.0}
    return json.dumps({
        "symbol": symbol,
        "price": prices.get(symbol, "N/A")
    })

def calculate_pe_ratio(price: float, earnings: float) -> float:
    """Calculate P/E ratio"""
    return price / earnings

# Create agent
assistant = ConversableAgent(
    name="assistant",
    llm_config={"config_list": config_list}
)

# Register functions
assistant.register_function(
    function_map={
        "stock_price": stock_price,
        "calculate_pe_ratio": calculate_pe_ratio
    }
)
```

### Function Configuration

```python
llm_config = {
    "config_list": config_list,
    "functions": [
        {
            "name": "stock_price",
            "description": "Get current stock price",
            "parameters": {
                "type": "object",
                "properties": {
                    "symbol": {
                        "type": "string",
                        "description": "Stock ticker symbol"
                    }
                },
                "required": ["symbol"]
            }
        }
    ]
}
```

## Building Specialized Agents

### Research Agent

```python
researcher = AssistantAgent(
    name="researcher",
    system_message="""You are a research assistant.
Your skills:
1. Search for information
2. Summarize findings
3. Cite sources""",
    llm_config=llm_config,
    human_input_mode="NEVER"
)
```

### Coding Agent

```python
coder = AssistantAgent(
    name="coder",
    system_message="""You are an expert programmer.
Your skills:
1. Write clean, efficient code
2. Follow best practices
3. Include tests and documentation""",
    llm_config=llm_config,
    code_execution_config={"work_dir": "coding"}
)
```

### Review Agent

```python
reviewer = AssistantAgent(
    name="reviewer",
    system_message="""You are a code reviewer.
Your skills:
1. Identify bugs and issues
2. Suggest improvements
3. Check security considerations""",
    llm_config=llm_config,
    human_input_mode="NEVER"
)
```

## Creating Agent Teams

### Define Skills for Each Agent

```python
# Data Analyst
analyst = AssistantAgent(
    name="analyst",
    system_message="""I analyze data and create insights.
Skills:
- pandas for data manipulation
- matplotlib for visualization
- statistical analysis""",
    llm_config=llm_config
)

# Report Writer
writer = AssistantAgent(
    name="writer",
    system_message="""I write clear, professional reports.
Skills:
- Summarize findings
- Create structured documents
- Format for readability""",
    llm_config=llm_config
)

# Critic
critic = AssistantAgent(
    name="critic",
    system_message="""I review and critique work.
Skills:
- Identify errors
- Suggest improvements
- Ensure quality standards""",
    llm_config=llm_config
)
```

### Orchestrate with Group Chat

```python
from autogen import GroupChat, GroupChatManager

groupchat = GroupChat(
    agents=[analyst, writer, critic],
    messages=[],
    max_round=10,
    send_introductions=True
)

manager = GroupChatManager(
    groupchat=groupchat,
    llm_config=llm_config
)

# Start the team conversation
user_proxy.initiate_chat(
    manager,
    message="Analyze this sales data and create a report"
)
```

## Human-in-the-Loop

### Get Human Input

```python
user_proxy = UserProxyAgent(
    name="user_proxy",
    human_input_mode="ALWAYS",  # Ask human every turn
    code_execution_config=False
)
```

### Terminate on Human Review

```python
user_proxy = UserProxyAgent(
    name="user_proxy",
    human_input_mode="TERMINATE",  # Ask when done
    code_execution_config={"work_dir": "coding"}
)
```

### Custom Reply Function

```python
def custom_reply(recipient, messages, sender, config):
    """Custom human input handler"""
    print("\n--- Agent Response ---")
    print(messages[-1]["content"])
    print("\n--- Your Response ---")
    response = input("Enter your reply (or 'exit' to end): ")
    return True, response

user_proxy.register_reply(
    [ConversableAgent, None],
    reply_func=custom_reply,
    position=0
)
```

## Advanced Patterns

### Chained Agent Workflow

```python
def run_workflow(task: str):
    # Step 1: Plan
    planner = AssistantAgent(name="planner", llm_config=llm_config)
    plan = user_proxy.initiate_chat(
        planner,
        message=f"Plan how to: {task}",
        max_turns=2
    )

    # Step 2: Execute
    executor = UserProxyAgent(
        name="executor",
        code_execution_config={"work_dir": "workflow"}
    )
    result = executor.initiate_chat(
        planner,
        message=f"Execute this plan: {plan.chat_history}",
        max_turns=5
    )

    # Step 3: Review
    reviewer = AssistantAgent(name="reviewer", llm_config=llm_config)
    final = user_proxy.initiate_chat(
        reviewer,
        message=f"Review this work: {result.chat_history}",
        max_turns=2
    )

    return final
```

### Dynamic Agent Creation

```python
def create_agent_for_task(task: str):
    """Create a specialized agent based on task"""
    task_lower = task.lower()

    if "code" in task_lower or "program" in task_lower:
        return AssistantAgent(
            name="coding_specialist",
            system_message="Expert programmer",
            llm_config=llm_config
        )
    elif "write" in task_lower or "document" in task_lower:
        return AssistantAgent(
            name="writing_specialist",
            system_message="Expert writer",
            llm_config=llm_config
        )
    else:
        return AssistantAgent(
            name="general_assistant",
            system_message="Helpful general assistant",
            llm_config=llm_config
        )

# Usage
agent = create_agent_for_task("Write a Python script")
```

## Best Practices

1. **Clear System Messages** - Define roles and skills explicitly
2. **Appropriate Human Input** - Use human_input_mode wisely
3. **Max Turns** - Prevent infinite conversations
4. **Work Isolation** - Separate work directories for agents
5. **Error Handling** - Handle execution failures gracefully

## Next Steps

- [Hello World Tutorial](/docs/tutorials/beginner/hello-world-skill)
- [Multi-Agent Systems Tutorial](/docs/tutorials/advanced/multi-agent-systems)
