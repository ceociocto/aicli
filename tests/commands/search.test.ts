import { describe, it, expect, vi, beforeEach } from "vitest";
import { Command } from "commander";
import { searchCommand } from "../../src/commands/search.js";

// Mock getManifests to return local data
vi.mock("../../src/fetch.js", () => ({
  getManifests: vi.fn(async () => {
    const { readFile } = await import("node:fs/promises");
    const { resolve } = await import("node:path");
    const { validateManifestSafe } = await import("../../src/schema.js");

    const dataDir = resolve(import.meta.dirname, "../../data");
    const { readdir } = await import("node:fs/promises");
    const files = await readdir(dataDir);
    const jsonFiles = files.filter((f: string) => f.endsWith(".json"));

    const manifests = [];
    for (const file of jsonFiles) {
      const raw = await readFile(resolve(dataDir, file), "utf-8");
      const data = JSON.parse(raw);
      const result = validateManifestSafe(data);
      if (result.success) manifests.push(result.data);
    }
    return manifests;
  }),
}));

describe("search command", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("finds feishu by name", async () => {
    const program = new Command();
    program.exitOverride(); // prevent process.exit
    searchCommand(program);

    let output = "";
    const origLog = console.log;
    console.log = (msg: string) => { output += msg; };

    await program.parseAsync(["node", "test", "search", "feishu"]);
    console.log = origLog;

    expect(output).toContain("feishu");
  });

  it("outputs JSON with --json flag", async () => {
    const program = new Command();
    program.exitOverride();
    searchCommand(program);

    let output = "";
    const origLog = console.log;
    console.log = (msg: string) => { output += msg; };

    await program.parseAsync(["node", "test", "search", "github", "--json"]);
    console.log = origLog;

    const parsed = JSON.parse(output);
    expect(parsed.length).toBeGreaterThan(0);
    expect(parsed[0].name).toBe("github");
  });

  it("shows no results for non-matching query", async () => {
    const program = new Command();
    program.exitOverride();
    searchCommand(program);

    let output = "";
    const origLog = console.log;
    console.log = (msg: string) => { output += msg; };

    await program.parseAsync(["node", "test", "search", "xyz-nonexistent"]);
    console.log = origLog;

    expect(output).toContain("No CLIs found");
  });
});
