import json
from langchain_core.messages import ToolMessage
from src.state import AgentState
from src.tools.basic import execute_python_code, write_file

def tool_node(state: AgentState):
    """
    Executes the tool requested by the agent.
    """
    plan = state['working_memory'].get('current_plan', {})
    action = plan.get('action')
    action_input = plan.get('action_input')

    result = "No action performed."

    if action == "execute_python_code":
        # action_input is the code string
        result = execute_python_code(action_input)
    elif action == "write_file":
        # action_input is a dict
        if isinstance(action_input, str):
             # Handle case where LLM might send json string inside json
            try:
                action_input = json.loads(action_input)
            except:
                pass

        if isinstance(action_input, dict):
            result = write_file(action_input['filepath'], action_input['content'])
        else:
            result = "Error: Invalid input for write_file"

    # Create a ToolMessage to feed back to the LLM
    tool_msg = ToolMessage(content=str(result), tool_call_id=action) # ID needed for some models, mock here

    return {
        "messages": [tool_msg]
    }
