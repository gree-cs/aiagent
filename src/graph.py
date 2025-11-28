from langgraph.graph import StateGraph, END
from src.state import AgentState
from src.nodes.agent import agent_node
from src.nodes.tools import tool_node

def should_continue(state: AgentState):
    """
    Decides if we should go to Tools or End.
    """
    plan = state['working_memory'].get('current_plan', {})
    if plan.get('action') == "Final Answer":
        return "end"
    return "continue"

def build_graph():
    workflow = StateGraph(AgentState)

    workflow.add_node("agent", agent_node)
    workflow.add_node("tools", tool_node)

    workflow.set_entry_point("agent")

    workflow.add_conditional_edges(
        "agent",
        should_continue,
        {
            "continue": "tools",
            "end": END
        }
    )

    workflow.add_edge("tools", "agent")

    return workflow.compile()
