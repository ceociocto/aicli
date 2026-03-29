import type { Command } from "commander";
import { exec } from "node:child_process";
import { getManifests } from "../fetch.js";
import { formatInstall } from "../format.js";
import { toJson } from "../format.js";

export function installCommand(program: Command): void {
  program
    .command("install <name>")
    .description("Show or execute install command for a CLI")
    .option("--execute", "actually run the install command")
    .option("--json", "output as JSON")
    .action(
      async (name: string, options: { execute?: boolean; json?: boolean }) => {
        const manifests = await getManifests();
        const manifest = manifests.find((m) => m.name === name);

        if (!manifest) {
          console.error(
            `CLI "${name}" not found. Run "agentcli list" to see available CLIs.`,
          );
          process.exit(1);
        }

        if (options.json) {
          console.log(toJson({ name: manifest.name, install: manifest.install }));
          return;
        }

        // Find the best install method
        const install = manifest.install;
        const command =
          install.npm || install.brew || install.pip;

        if (!command) {
          if (install.binary) {
            console.log(
              `No package manager install available. Download binary from:\n  ${install.binary.url}`,
            );
          } else {
            console.error("No install method available for this CLI.");
          }
          return;
        }

        if (options.execute) {
          console.log(`Installing ${manifest.name}...`);
          console.log(`  ${command}`);
          const child = exec(command, (error, stdout, stderr) => {
            if (error) {
              console.error(`Install failed: ${error.message}`);
              process.exit(1);
            }
            if (stdout) console.log(stdout);
            if (stderr) console.error(stderr);
          });
          child.on("close", (code) => {
            if (code === 0) {
              console.log(`Installed ${manifest.name} successfully.`);
            } else {
              console.error(`Install exited with code ${code}`);
              process.exit(code ?? 1);
            }
          });
        } else {
          console.log(formatInstall(manifest));
          console.log("\nRun with --execute to actually install.");
        }
      },
    );
}
