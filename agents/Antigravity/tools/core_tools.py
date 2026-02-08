import os
import subprocess
import glob
from typing import List, Optional

def read_file(path: str) -> str:
    """Reads the content of a file."""
    try:
        with open(path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        return f"Error reading file: {e}"

def write_to_file(path: str, content: str) -> str:
    """Writes content to a file."""
    try:
        dirname = os.path.dirname(path)
        if dirname:
            os.makedirs(dirname, exist_ok=True)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        return "File written successfully."
    except Exception as e:
        return f"Error writing file: {e}"

def run_command(command: str) -> str:
    """Runs a shell command."""
    try:
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            timeout=60
        )
        return f"stdout:\n{result.stdout}\nstderr:\n{result.stderr}"
    except Exception as e:
        return f"Error running command: {e}"

def list_dir(path: str) -> List[str]:
    """Lists the contents of a directory."""
    try:
        return os.listdir(path)
    except Exception as e:
        return [f"Error listing directory: {e}"]

def search(query: str, path: str) -> List[str]:
    """Searches for a string in files in a directory (recursive)."""
    results = []
    try:
        # Basic recursive search using glob
        files = glob.glob(os.path.join(path, "**", "*"), recursive=True)
        for filepath in files:
            if os.path.isfile(filepath):
                try:
                    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                        if query in f.read():
                            results.append(filepath)
                except:
                    continue # Skip unreadable files
        return results
    except Exception as e:
        return [f"Error searching: {e}"]
