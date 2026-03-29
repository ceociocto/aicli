import type { Command } from "commander";
import { getManifests } from "../fetch.js";
import { formatList } from "../format.js";
import { toJson } from "../format.js";

export function listCommand(program: Command): void {
  program
    .command("list")
    .description("List all available agent CLIs")
    .option("--json", "output as JSON")
    .action(async (options: { json?: boolean }) => {
      const manifests = await getManifests();

      if (options.json) {
        console.log(
          toJson(
            manifests.map((m) => ({
              name: m.name,
              description: m.description,
              version: m.version,
              platforms: m.platforms,
            })),
          ),
        );
      } else {
        console.log(formatList(manifests));
      }
    });
}
