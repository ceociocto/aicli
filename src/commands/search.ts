import type { Command } from "commander";
import { getManifests } from "../fetch.js";
import { searchManifests } from "../search.js";
import { formatSearchResults, toJson } from "../format.js";

export function searchCommand(program: Command): void {
  program
    .command("search <query>")
    .description("Search agent CLIs by name, description, tags, or skills")
    .option("--json", "output as JSON")
    .action(async (query: string, options: { json?: boolean }) => {
      const manifests = await getManifests();
      const results = searchManifests(manifests, query);

      if (results.length === 0) {
        if (options.json) {
          console.log(toJson([]));
        } else {
          console.log(`No CLIs found matching "${query}".`);
        }
        return;
      }

      if (options.json) {
        console.log(toJson(results.map((m) => ({ name: m.name, description: m.description, version: m.version, skills: m.skills.map((s) => s.name) }))));
      } else {
        console.log(formatSearchResults(results, query));
      }
    });
}
