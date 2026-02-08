import os
import sys
import yaml

# Ensure we can import from tools
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from tools import core_tools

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

    print("Initializing ProLearnPro Agent...")

    try:
        if not os.path.exists(config_path):
             print(f"Config file not found: {config_path}")
             return
        if not os.path.exists(prompt_path):
             print(f"System prompt file not found: {prompt_path}")
             return

        config = load_config(config_path)
        system_prompt = load_system_prompt(prompt_path)
        
        print("-" * 20)
        print(f"Agent Name: {config.get('agent_name', 'ProLearnPro')}")
        print(f"Model: {config.get('model', 'Unknown')}")
        print("-" * 20)
        print("System Prompt Loaded.")
        print("-" * 20)
        print("Agent is ready.")
        
    except Exception as e:
        print(f"An error occurred during initialization: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
