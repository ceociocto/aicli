import type { Command } from "commander";

const TEMPLATE = `{
  "manifest_version": 1,
  "name": "your-cli-name",
  "version": "1.0.0",
  "description": "One-line description of your CLI",
  "repository": "https://github.com/you/your-cli",
  "homepage": "https://github.com/you/your-cli",
  "license": "MIT",
  "status": "active",
  "install": {
    "npm": "npm install -g your-cli"
  },
  "auth": {
    "required": false,
    "type": "none"
  },
  "skills": [
    {
      "name": "skill-name",
      "description": "What this skill does",
      "examples": ["your-cli command --flag value"]
    }
  ],
  "platforms": ["generic"],
  "tags": ["tag1", "tag2"]
}`;

const REPO_URL = "https://github.com/nicepkg/agentcli";

export function submitCommand(program: Command): void {
  program
    .command("submit")
    .description("Show template manifest and instructions for submitting a new CLI")
    .action(() => {
      console.log("To submit a new agent CLI to the registry:\n");
      console.log("1. Copy the template below");
      console.log("2. Fill in your CLI details");
      console.log("3. Create a PR adding data/<name>.json to the repo:\n");
      console.log(`  ${REPO_URL}/pulls/new\n`);
      console.log("Template manifest:\n");
      console.log(TEMPLATE);
    });
}
