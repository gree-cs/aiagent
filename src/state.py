import operator
from typing import Annotated, TypedDict, List, Dict, Any, Union
from langchain_core.messages import BaseMessage

class CoreMemory(TypedDict):
    persona: str
    human: str

class AgentState(TypedDict):
    """
    The central state of the agent, following CoALA principles.
    """
    # Standard conversation history
    messages: Annotated[List[BaseMessage], operator.add]

    # MemGPT-style Core Memory (The "Operating System" RAM)
    # This is persisted and edited by the agent.
    core_memory: CoreMemory

    # Working Memory / Scratchpad
    # Used for reasoning traces, plan status, or temporary variables.
    working_memory: Dict[str, Any]

    # Track the last sender for routing purposes
    sender: str
