import json
from langchain_core.messages import HumanMessage, AIMessage
from src.state import AgentState
from src.utils import MockChatModel

# Define the sequences of responses for the Fibonacci scenario
# We simulate the thought process and the JSON output for tool calling
RESPONSE_SEQUENCE = [
    # 1. Plan: I need to calculate Fibonacci. I will use Python code.
    json.dumps({
        "thought": "The user wants the 10th Fibonacci number. I should write a Python script to calculate this and save it to a file.",
        "action": "execute_python_code",
        "action_input": "def fib(n):\n    if n <= 1: return n\n    return fib(n-1) + fib(n-2)\n\nprint(fib(10))"
    }),
    # 2. Reflect: The code ran and printed 55. Now I need to save it.
    json.dumps({
        "thought": "The code execution returned 55. Now I need to save this result to 'fib.txt' as requested.",
        "action": "write_file",
        "action_input": {"filepath": "fib.txt", "content": "55"}
    }),
    # 3. Final: Done.
    json.dumps({
        "thought": "I have saved the result. The task is complete.",
        "action": "Final Answer",
        "action_input": "I have calculated the 10th Fibonacci number (55) and saved it to fib.txt."
    })
]

mock_model = MockChatModel(responses=RESPONSE_SEQUENCE)

def agent_node(state: AgentState):
    """
    The 'Brain' of the agent.
    In a real app, this would construct a prompt with Core Memory + History + Tools,
    then call a real LLM.
    """
    messages = state['messages']

    # In a real scenario, we'd do: response = model.invoke(messages)
    # Here we just pop the next response from our mock sequence
    # Note: FakeListLLM cycles if it runs out, but we expect 3 steps.
    response_msg = mock_model.invoke(messages)

    # We parse the JSON content to understand intent (simulating function calling or structured output)
    try:
        content = json.loads(response_msg.content)
        # Store the structured thought in working memory for debugging
        # state['working_memory']['last_thought'] = content['thought']
    except json.JSONDecodeError:
        # Fallback for simple text
        content = {"action": "Final Answer", "action_input": response_msg.content}

    return {
        "messages": [response_msg],
        "working_memory": {"current_plan": content} # Update working memory
    }
