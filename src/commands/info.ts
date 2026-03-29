import type { Command } from "commander";
import { getManifests } from "../fetch.js";
import { formatInfo } from "../format.js";
import { toJson } from "../format.js";

export function infoCommand(program: Command): void {
  program
    .command("info <name>")
    .description("Show full details for a specific CLI")
    .option("--json", "output as JSON")
    .action(async (name: string, options: { json?: boolean }) => {
      const manifests = await getManifests();
      const manifest = manifests.find((m) => m.name === name);

      if (!manifest) {
        console.error(`CLI "${name}" not found. Run "agentcli list" to see available CLIs.`);
        process.exit(1);
      }

      if (options.json) {
        console.log(toJson(manifest));
      } else {
        console.log(formatInfo(manifest));
      }
    });
}
