from typing import Dict, Any

class CoreMemoryManager:
    """
    Manages the 'Core Memory' block (Persona & Human context).
    In a real implementation, this would handle persistence to disk/DB.
    """
    def __init__(self, initial_persona: str = "", initial_human: str = ""):
        self.persona = initial_persona
        self.human = initial_human

    def get_memory(self) -> Dict[str, str]:
        return {
            "persona": self.persona,
            "human": self.human
        }

    def update_persona(self, new_content: str):
        """Replaces the persona block."""
        self.persona = new_content

    def append_to_human(self, content: str):
        """Appends information to the human block."""
        self.human += f"\n- {content}"

    def update_human(self, new_content: str):
        """Replaces the human block."""
        self.human = new_content
