import subprocess
import sys
import tempfile
import os
from typing import Dict

def execute_python_code(code: str) -> str:
    """
    Executes Python code in a local subprocess.
    WARNING: INSECURE. FOR DEMONSTRATION ONLY.
    In production, this MUST use E2B or a Docker container.
    """
    # Wrap code to capture stdout/stderr more reliably if needed,
    # but for now, simple execution is fine.

    # We create a temporary file to run
    with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as f:
        f.write(code)
        temp_name = f.name

    try:
        result = subprocess.run(
            [sys.executable, temp_name],
            capture_output=True,
            text=True,
            timeout=10 # Short timeout for safety
        )
        output = result.stdout
        if result.stderr:
            output += f"\nSTDERR:\n{result.stderr}"
        return output
    except subprocess.TimeoutExpired:
        return "Execution timed out."
    except Exception as e:
        return f"Execution error: {e}"
    finally:
        if os.path.exists(temp_name):
            os.remove(temp_name)

def read_file(filepath: str) -> str:
    try:
        with open(filepath, 'r') as f:
            return f.read()
    except Exception as e:
        return f"Error reading file: {e}"

def write_file(filepath: str, content: str) -> str:
    try:
        with open(filepath, 'w') as f:
            f.write(content)
        return f"Successfully wrote to {filepath}"
    except Exception as e:
        return f"Error writing file: {e}"
