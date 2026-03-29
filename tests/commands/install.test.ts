import { describe, it, expect, vi, beforeEach } from "vitest";
import { Command } from "commander";
import { installCommand } from "../../src/commands/install.js";
import type { Manifest } from "../../src/schema.js";
import { validateManifest } from "../../src/schema.js";

const mockManifest: Manifest = validateManifest({
  manifest_version: 1,
  name: "test-cli",
  version: "1.0.0",
  description: "A test CLI",
  repository: "https://github.com/test/cli",
  license: "MIT",
  install: { npm: "npm install -g test-cli", brew: "brew install test-cli" },
});

vi.mock("../../src/fetch.js", () => ({
  getManifests: vi.fn(async () => [mockManifest]),
}));

describe("install command", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows install command for known CLI", async () => {
    const program = new Command();
    program.exitOverride();
    installCommand(program);

    let output = "";
    const origLog = console.log;
    console.log = (...args: unknown[]) => { output += args.join(" "); };

    await program.parseAsync(["node", "test", "install", "test-cli"]);
    console.log = origLog;

    expect(output).toContain("npm install -g test-cli");
  });

  it("shows error for unknown CLI", async () => {
    const program = new Command();
    program.exitOverride();
    installCommand(program);

    let errorOutput = "";
    const origErr = console.error;
    console.error = (...args: unknown[]) => { errorOutput += args.join(" "); };

    try {
      await program.parseAsync(["node", "test", "install", "nonexistent"]);
    } catch {
      // process.exit throws due to exitOverride
    }
    console.error = origErr;

    expect(errorOutput).toContain("not found");
  });

  it("outputs JSON with --json flag", async () => {
    const program = new Command();
    program.exitOverride();
    installCommand(program);

    let output = "";
    const origLog = console.log;
    console.log = (...args: unknown[]) => { output += args.join(" "); };

    await program.parseAsync(["node", "test", "install", "test-cli", "--json"]);
    console.log = origLog;

    const parsed = JSON.parse(output);
    expect(parsed.name).toBe("test-cli");
    expect(parsed.install.npm).toBe("npm install -g test-cli");
  });
});
