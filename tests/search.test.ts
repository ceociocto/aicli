import { describe, it, expect } from "vitest";
import { searchManifests } from "../src/search.js";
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
    install: { npm: "npm install -g test-cli" },
    tags: ["testing"],
    skills: [{ name: "run-tests", description: "Run test suites" }],
    ...overrides,
  });

describe("searchManifests", () => {
  const manifests = [
    makeManifest({ name: "feishu", description: "Messaging CLI", tags: ["messaging"] }),
    makeManifest({ name: "github", description: "Git version control", tags: ["git"] }),
    makeManifest({ name: "firecrawl", description: "Web scraping tool", tags: ["scraping", "web"] }),
  ];

  it("finds by name", () => {
    const results = searchManifests(manifests, "feishu");
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe("feishu");
  });

  it("finds by description", () => {
    const results = searchManifests(manifests, "scraping");
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some((r) => r.name === "firecrawl")).toBe(true);
  });

  it("finds by tag", () => {
    const results = searchManifests(manifests, "git");
    expect(results.some((r) => r.name === "github")).toBe(true);
  });

  it("returns empty for no match", () => {
    const results = searchManifests(manifests, "xyz-nonexistent");
    expect(results).toHaveLength(0);
  });

  it("returns all for empty query", () => {
    const results = searchManifests(manifests, "");
    expect(results).toHaveLength(manifests.length);
  });

  it("returns all for whitespace query", () => {
    const results = searchManifests(manifests, "   ");
    expect(results).toHaveLength(manifests.length);
  });

  it("ranks exact name match highest", () => {
    const results = searchManifests(manifests, "github");
    expect(results[0].name).toBe("github");
  });

  it("handles multi-term queries", () => {
    const results = searchManifests(manifests, "web scraping");
    expect(results.some((r) => r.name === "firecrawl")).toBe(true);
  });

  it("is case-insensitive", () => {
    const results = searchManifests(manifests, "FEISHU");
    expect(results).toHaveLength(1);
  });
});
