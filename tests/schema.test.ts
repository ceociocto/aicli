import { describe, it, expect } from "vitest";
import { validateManifest, validateManifestSafe, toSummary } from "../src/schema.js";
import type { Manifest } from "../src/schema.js";

const validManifest = {
  manifest_version: 1,
  name: "test-cli",
  version: "1.0.0",
  description: "A test CLI",
  repository: "https://github.com/test/cli",
  license: "MIT",
  install: { npm: "npm install -g test-cli" },
};

describe("validateManifest", () => {
  it("accepts a valid minimal manifest", () => {
    const m = validateManifest(validManifest);
    expect(m.name).toBe("test-cli");
    expect(m.status).toBe("active");
    expect(m.skills).toEqual([]);
    expect(m.platforms).toEqual(["generic"]);
    expect(m.tags).toEqual([]);
  });

  it("accepts a full manifest with all fields", () => {
    const full = {
      ...validManifest,
      homepage: "https://test.dev",
      status: "active",
      install: {
        npm: "npm i -g test",
        brew: "brew install test",
        pip: "pip install test",
        binary: { url: "https://test.dev/download", command: "test" },
      },
      auth: {
        required: true,
        type: "api-key" as const,
        env_vars: [
          { name: "TEST_KEY", description: "API key", required: true },
        ],
      },
      skills: [
        { name: "deploy", description: "Deploy stuff", examples: ["test deploy"] },
      ],
      platforms: ["claude-code"],
      tags: ["deploy"],
    };
    const m = validateManifest(full);
    expect(m.install.brew).toBe("brew install test");
    expect(m.auth?.type).toBe("api-key");
    expect(m.skills[0].name).toBe("deploy");
  });

  it("rejects missing required fields", () => {
    expect(() => validateManifest({})).toThrow();
  });

  it("rejects invalid name format (uppercase)", () => {
    expect(() =>
      validateManifest({ ...validManifest, name: "BadName" }),
    ).toThrow();
  });

  it("rejects invalid name format (spaces)", () => {
    expect(() =>
      validateManifest({ ...validManifest, name: "bad name" }),
    ).toThrow();
  });

  it("rejects invalid url for repository", () => {
    expect(() =>
      validateManifest({ ...validManifest, repository: "not-a-url" }),
    ).toThrow();
  });

  it("rejects empty description", () => {
    expect(() =>
      validateManifest({ ...validManifest, description: "" }),
    ).toThrow();
  });

  it("rejects invalid status enum", () => {
    expect(() =>
      validateManifest({ ...validManifest, status: "unknown" }),
    ).toThrow();
  });
});

describe("validateManifestSafe", () => {
  it("returns success for valid data", () => {
    const result = validateManifestSafe(validManifest);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.name).toBe("test-cli");
  });

  it("returns error for invalid data", () => {
    const result = validateManifestSafe({});
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toBeTruthy();
  });
});

describe("toSummary", () => {
  it("converts a manifest to summary", () => {
    const m = validateManifest({
      ...validManifest,
      tags: ["a", "b"],
      skills: [{ name: "x", description: "does x" }],
    });
    const s = toSummary(m);
    expect(s.name).toBe("test-cli");
    expect(s.tags).toEqual(["a", "b"]);
    expect(s.skills).toEqual(["x"]);
  });
});

describe("real manifests", () => {
  const files = ["feishu", "firecrawl", "github", "supabase", "vercel"];

  for (const name of files) {
    it(`validates ${name}.json`, async () => {
      const { readFile } = await import("node:fs/promises");
      const { resolve } = await import("node:path");
      const raw = await readFile(resolve(import.meta.dirname, `../data/${name}.json`), "utf-8");
      const data = JSON.parse(raw);
      expect(() => validateManifest(data)).not.toThrow();
    });
  }
});
