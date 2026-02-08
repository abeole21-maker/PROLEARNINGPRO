import os
import yaml
import sys
# Ensure the project root is in sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from agents.Antigravity.tools import core_tools

def load_config(config_path: str) -> dict:
    with open(config_path, 'r') as f:
        return yaml.safe_load(f)

def load_system_prompt(prompt_path: str) -> str:
    with open(prompt_path, 'r') as f:
        return f.read()

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    config_path = os.path.join(base_dir, 'config', 'config.yaml')
    prompt_path = os.path.join(base_dir, 'config', 'system_prompt.md')

    try:
        config = load_config(config_path)
        system_prompt = load_system_prompt(prompt_path)
        
        print("-" * 20)
        print(f"Initializing Agent: {config.get('agent_name', 'Unknown')}")
        print(f"Model: {config.get('model', 'Unknown')}")
        print("-" * 20)
        print("System Prompt Loaded.")
        print("-" * 20)
        print("Ready to receive user input (Mock Mode).")
        
    except FileNotFoundError as e:
        print(f"Error loading configuration: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
