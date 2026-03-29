import { describe, it, expect } from "vitest";
import {
  formatSearchResults,
  formatInfo,
  formatList,
  formatInstall,
  toJson,
} from "../src/format.js";
import { validateManifest } from "../src/schema.js";
import type { Manifest } from "../src/schema.js";

const makeManifest = (overrides: Partial<Manifest> = {}): Manifest =>
  validateManifest({
    manifest_version: 1,
    name: "test-cli",
    version: "1.0.0",
    description: "A test CLI tool",
    repository: "https://github.com/test/cli",
    license: "MIT",
    install: {
      npm: "npm install -g test-cli",
      brew: "brew install test-cli",
    },
    tags: ["testing"],
    skills: [{ name: "run", description: "Run tests", examples: ["test-cli run"] }],
    ...overrides,
  });

describe("formatSearchResults", () => {
  it("shows no results message", () => {
    const out = formatSearchResults([], "xyz");
    expect(out).toContain("No CLIs found");
  });

  it("formats results with skills and tags", () => {
    const m = makeManifest();
    const out = formatSearchResults([m], "test");
    expect(out).toContain("test-cli");
    expect(out).toContain("testing");
    expect(out).toContain("run");
  });
});

describe("formatInfo", () => {
  it("shows all fields", () => {
    const m = makeManifest();
    const out = formatInfo(m);
    expect(out).toContain("test-cli");
    expect(out).toContain("1.0.0");
    expect(out).toContain("MIT");
    expect(out).toContain("npm install -g test-cli");
    expect(out).toContain("brew install test-cli");
    expect(out).toContain("run");
  });

  it("shows auth info when required", () => {
    const m = makeManifest({
      auth: {
        required: true,
        type: "api-key",
        env_vars: [{ name: "TEST_KEY", description: "API key", required: true }],
      },
    });
    const out = formatInfo(m);
    expect(out).toContain("api-key");
    expect(out).toContain("TEST_KEY");
  });
});

describe("formatList", () => {
  it("shows empty message", () => {
    expect(formatList([])).toContain("No CLIs");
  });

  it("lists manifests", () => {
    const out = formatList([makeManifest()]);
    expect(out).toContain("test-cli");
  });

  it("shows status for non-active", () => {
    const m = makeManifest({ status: "deprecated" });
    const out = formatList([m]);
    expect(out).toContain("[deprecated]");
  });
});

describe("formatInstall", () => {
  it("shows install commands", () => {
    const m = makeManifest();
    const out = formatInstall(m);
    expect(out).toContain("npm install -g test-cli");
    expect(out).toContain("brew install test-cli");
  });

  it("shows binary install", () => {
    const m = makeManifest({
      install: {
        binary: { url: "https://test.dev/dl", command: "test" },
      },
    });
    const out = formatInstall(m);
    expect(out).toContain("Binary:");
    expect(out).toContain("test.dev");
  });

  it("shows auth requirements", () => {
    const m = makeManifest({
      auth: {
        required: true,
        type: "token",
        env_vars: [{ name: "TOKEN", description: "Auth token", required: true }],
      },
    });
    const out = formatInstall(m);
    expect(out).toContain("Requires auth");
    expect(out).toContain("export TOKEN");
  });
});

describe("toJson", () => {
  it("formats JSON with indent 2", () => {
    const out = toJson({ a: 1 });
    expect(out).toBe('{\n  "a": 1\n}');
  });
});
