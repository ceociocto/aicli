import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import { validateManifestSafe, type Manifest } from "./schema.js";

const DEFAULT_REGISTRY_URL =
  "https://raw.githubusercontent.com/nicepkg/agentcli/main/data";

const CACHE_DIR = join(homedir(), ".agentcli", "cache");
const CACHE_FILE = join(CACHE_DIR, "registry.json");
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface CacheEntry {
  timestamp: number;
  data: unknown[];
}

export function getRegistryUrl(): string {
  return process.env.AGENTCLI_REGISTRY_URL || DEFAULT_REGISTRY_URL;
}

async function ensureCacheDir(): Promise<void> {
  await mkdir(CACHE_DIR, { recursive: true });
}

export async function readCache(): Promise<Manifest[] | null> {
  try {
    const raw = await readFile(CACHE_FILE, "utf-8");
    const entry: CacheEntry = JSON.parse(raw);
    const age = Date.now() - entry.timestamp;
    const manifests = validateEntries(entry.data);
    if (manifests.length === 0) return null;
    if (age > CACHE_TTL_MS) {
      console.error(`Cache is stale (${Math.round(age / 60000)}min old). Refreshing...`);
      return null;
    }
    return manifests;
  } catch {
    return null;
  }
}

export async function readCacheStale(): Promise<Manifest[] | null> {
  try {
    const raw = await readFile(CACHE_FILE, "utf-8");
    const entry: CacheEntry = JSON.parse(raw);
    const age = Date.now() - entry.timestamp;
    const manifests = validateEntries(entry.data);
    if (manifests.length === 0) return null;
    if (age > CACHE_TTL_MS) {
      console.error(
        `Warning: using stale cache (${Math.round(age / 60000)}min old). Network unavailable.`,
      );
    }
    return manifests;
  } catch {
    return null;
  }
}

export async function writeCache(data: Manifest[]): Promise<void> {
  await ensureCacheDir();
  const entry: CacheEntry = { timestamp: Date.now(), data };
  await writeFile(CACHE_FILE, JSON.stringify(entry));
}

function validateEntries(data: unknown[]): Manifest[] {
  const valid: Manifest[] = [];
  for (const entry of data) {
    const result = validateManifestSafe(entry);
    if (result.success) {
      valid.push(result.data);
    } else {
      console.error(`Skipping invalid manifest: ${result.error}`);
    }
  }
  return valid;
}

export async function fetchRemoteManifest(
  name: string,
): Promise<Manifest | null> {
  const url = `${getRegistryUrl()}/${name}.json`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const result = validateManifestSafe(data);
    if (!result.success) {
      console.error(`Invalid manifest for ${name}: ${result.error}`);
      return null;
    }
    return result.data;
  } catch {
    return null;
  }
}

export async function fetchRegistry(): Promise<Manifest[]> {
  // Try fresh cache first
  const cached = await readCache();
  if (cached) return cached;

  // Fetch from remote
  const baseUrl = getRegistryUrl();
  const indexUrl = `${baseUrl}/index.json`;

  try {
    const res = await fetch(indexUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error("Expected array");

    const manifests = validateEntries(data);
    if (manifests.length > 0) {
      await writeCache(manifests);
    }
    return manifests;
  } catch (err) {
    // Network error: try stale cache
    const stale = await readCacheStale();
    if (stale) return stale;
    console.error(`Failed to fetch registry: ${err}`);
    return [];
  }
}

export async function fetchLocalData(): Promise<Manifest[]> {
  // For development: load from local data/ directory
  const { readdir } = await import("node:fs/promises");
  const { resolve } = await import("node:path");
  const dataDir = resolve(import.meta.dirname, "..", "data");

  try {
    const files = await readdir(dataDir);
    const jsonFiles = files.filter((f) => f.endsWith(".json"));
    const manifests: Manifest[] = [];

    for (const file of jsonFiles) {
      const raw = await readFile(join(dataDir, file), "utf-8");
      const data = JSON.parse(raw);
      const result = validateManifestSafe(data);
      if (result.success) {
        manifests.push(result.data);
      } else {
        console.error(`Invalid manifest ${file}: ${result.error}`);
      }
    }
    return manifests;
  } catch {
    return [];
  }
}

export async function getManifests(): Promise<Manifest[]> {
  // In dev mode (no remote set), use local data
  if (!process.env.AGENTCLI_REGISTRY_URL) {
    const local = await fetchLocalData();
    if (local.length > 0) return local;
  }
  return fetchRegistry();
}
