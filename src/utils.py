from typing import Any, List, Optional
from langchain_core.messages import AIMessage, BaseMessage
from langchain_core.language_models import FakeListLLM

class MockChatModel(FakeListLLM):
    """
    A Mock Chat Model that returns a sequence of responses.
    Useful for testing agent flows without burning tokens.
    """
    def __init__(self, responses: List[str]):
        super().__init__(responses=responses)

    def invoke(self, input: Any, config: Optional[Any] = None, **kwargs: Any) -> BaseMessage:
        # FakeListLLM returns strings, but we want AIMessages for the graph
        response_text = super().invoke(input, config, **kwargs)
        return AIMessage(content=response_text)
