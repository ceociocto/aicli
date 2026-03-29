import type { Manifest } from "./schema.js";

interface ScoredManifest {
  manifest: Manifest;
  score: number;
}

export function searchManifests(
  manifests: Manifest[],
  query: string,
): Manifest[] {
  if (!query.trim()) return manifests;

  const q = query.toLowerCase().trim();
  const terms = q.split(/\s+/);

  const scored: ScoredManifest[] = manifests.map((m) => {
    let score = 0;

    const nameLower = m.name.toLowerCase();
    const descLower = m.description.toLowerCase();
    const tagsLower = m.tags.map((t) => t.toLowerCase());
    const skillNames = m.skills.map((s) => s.name.toLowerCase());
    const skillDescs = m.skills.map((s) => s.description.toLowerCase());

    for (const term of terms) {
      if (nameLower.includes(term)) score += 3;
      if (nameLower === term) score += 5; // exact name match
      if (descLower.includes(term)) score += 1;
      for (const tag of tagsLower) {
        if (tag.includes(term)) score += 2;
      }
      for (const sn of skillNames) {
        if (sn.includes(term)) score += 2;
      }
      for (const sd of skillDescs) {
        if (sd.includes(term)) score += 1;
      }
    }

    return { manifest: m, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.manifest);
}
