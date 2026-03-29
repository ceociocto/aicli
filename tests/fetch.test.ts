import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  readCache,
  writeCache,
  fetchRegistry,
  fetchRemoteManifest,
  fetchLocalData,
  getManifests,
} from "../src/fetch.js";
import type { Manifest } from "../src/schema.js";
import { validateManifest } from "../src/schema.js";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";

const makeManifest = (name = "test-cli"): Manifest =>
  validateManifest({
    manifest_version: 1,
    name,
    version: "1.0.0",
    description: "A test CLI",
    repository: "https://github.com/test/cli",
    license: "MIT",
    install: { npm: "npm install -g test-cli" },
  });

const CACHE_DIR = join(homedir(), ".agentcli", "cache");
const TEST_CACHE_FILE = join(CACHE_DIR, "registry.json");

describe("cache layer", () => {
  beforeEach(async () => {
    try { await rm(TEST_CACHE_FILE); } catch {}
  });

  afterEach(async () => {
    try { await rm(TEST_CACHE_FILE); } catch {}
  });

  it("returns null when no cache exists", async () => {
    const result = await readCache();
    expect(result).toBeNull();
  });

  it("writes and reads cache", async () => {
    const manifests = [makeManifest("cached-cli")];
    await writeCache(manifests);
    const result = await readCache();
    expect(result).not.toBeNull();
    expect(result![0].name).toBe("cached-cli");
  });

  it("returns null for stale cache", async () => {
    const manifests = [makeManifest("stale-cli")];
    // Write a stale entry
    await mkdir(CACHE_DIR, { recursive: true });
    const staleEntry = { timestamp: Date.now() - 2 * 60 * 60 * 1000, data: manifests };
    await writeFile(TEST_CACHE_FILE, JSON.stringify(staleEntry));
    const result = await readCache();
    expect(result).toBeNull();
  });
});

describe("fetchLocalData", () => {
  it("loads manifests from data/ directory", async () => {
    const manifests = await fetchLocalData();
    expect(manifests.length).toBeGreaterThanOrEqual(3);
    const names = manifests.map((m) => m.name);
    expect(names).toContain("feishu");
    expect(names).toContain("github");
  });
});

describe("fetchRemoteManifest", () => {
  it("returns null for 404", async () => {
    const result = await fetchRemoteManifest("nonexistent-xyz-999");
    expect(result).toBeNull();
  });
});

describe("fetchRegistry", () => {
  it("falls back to local data when remote fails", async () => {
    // Set a bad registry URL to force failure
    process.env.AGENTCLI_REGISTRY_URL = "https://invalid.example.com/data";
    const result = await fetchRegistry();
    // Should return empty or local fallback, not throw
    expect(Array.isArray(result)).toBe(true);
    delete process.env.AGENTCLI_REGISTRY_URL;
  });
});

describe("getManifests", () => {
  it("returns local data when no env var set", async () => {
    delete process.env.AGENTCLI_REGISTRY_URL;
    const result = await getManifests();
    expect(result.length).toBeGreaterThanOrEqual(3);
  });
});
