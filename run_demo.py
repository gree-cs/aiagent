from langchain_core.messages import HumanMessage
from src.graph import build_graph
from src.memory.core import CoreMemoryManager

def main():
    # Initialize Core Memory (Persona)
    # This represents the "System 2" setup
    memory_manager = CoreMemoryManager(
        initial_persona="You are a smart AI assistant capable of writing Python code and managing files.",
        initial_human="User is an engineer needing help with math."
    )

    # Initialize State
    initial_state = {
        "messages": [HumanMessage(content="Calculate 10th fib number and save to fib.txt")],
        "core_memory": memory_manager.get_memory(),
        "working_memory": {},
        "sender": "user"
    }

    print("--- Starting Agent Execution ---")
    app = build_graph()

    # Run the graph
    for event in app.stream(initial_state):
        for key, value in event.items():
            print(f"\n--- Node: {key} ---")
            if "working_memory" in value:
                plan = value["working_memory"].get("current_plan")
                if plan:
                    print(f"Thought: {plan.get('thought')}")
                    print(f"Action: {plan.get('action')}")

            if "messages" in value:
                last_msg = value["messages"][-1]
                if hasattr(last_msg, 'content'):
                     print(f"Output: {last_msg.content[:200]}...") # Truncate long outputs

    print("\n--- Execution Finished ---")

    # Verification
    try:
        with open("fib.txt", "r") as f:
            content = f.read()
            print(f"\n[VERIFICATION] content of fib.txt: {content}")
            if "55" in content:
                print("SUCCESS: Task completed correctly.")
            else:
                print("FAILURE: Content incorrect.")
    except FileNotFoundError:
        print("FAILURE: fib.txt not found.")

if __name__ == "__main__":
    main()
