import type { Manifest } from "./schema.js";

export function formatSearchResults(
  manifests: Manifest[],
  query: string,
): string {
  if (manifests.length === 0) {
    return `No CLIs found matching "${query}".`;
  }

  const lines: string[] = [
    `Found ${manifests.length} CLI${manifests.length > 1 ? "s" : ""} matching "${query}":\n`,
  ];

  for (const m of manifests) {
    lines.push(`  ${m.name} — ${m.description}`);
    if (m.skills.length > 0) {
      lines.push(`    skills: ${m.skills.map((s) => s.name).join(", ")}`);
    }
    if (m.tags.length > 0) {
      lines.push(`    tags: ${m.tags.join(", ")}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function formatInfo(m: Manifest): string {
  const lines: string[] = [
    `name:     ${m.name}`,
    `version:  ${m.version}`,
    `desc:     ${m.description}`,
    `repo:     ${m.repository}`,
    `license:  ${m.license}`,
    `status:   ${m.status}`,
  ];

  if (m.homepage) {
    lines.push(`homepage: ${m.homepage}`);
  }

  lines.push(`platforms: ${m.platforms.join(", ")}`);
  lines.push(`tags:     ${m.tags.join(", ")}`);

  // Install
  lines.push("\ninstall:");
  if (m.install.npm) lines.push(`  npm:   ${m.install.npm}`);
  if (m.install.brew) lines.push(`  brew:  ${m.install.brew}`);
  if (m.install.pip) lines.push(`  pip:   ${m.install.pip}`);
  if (m.install.binary) {
    lines.push(`  binary: ${m.install.binary.command}`);
    lines.push(`    url:  ${m.install.binary.url}`);
  }

  // Auth
  if (m.auth && m.auth.required) {
    lines.push(`\nauth: ${m.auth.type}`);
    if (m.auth.env_vars) {
      for (const ev of m.auth.env_vars) {
        lines.push(`  ${ev.required ? "*" : " "} ${ev.name} — ${ev.description}`);
      }
    }
  }

  // Skills
  if (m.skills.length > 0) {
    lines.push("\nskills:");
    for (const s of m.skills) {
      lines.push(`  ${s.name} — ${s.description}`);
      if (s.examples) {
        for (const ex of s.examples) {
          lines.push(`    $ ${ex}`);
        }
      }
    }
  }

  return lines.join("\n");
}

export function formatList(manifests: Manifest[]): string {
  if (manifests.length === 0) {
    return "No CLIs in the registry.";
  }

  const lines: string[] = [`${manifests.length} CLIs available:\n`];
  for (const m of manifests) {
    const status = m.status !== "active" ? ` [${m.status}]` : "";
    lines.push(`  ${m.name}${status} — ${m.description}`);
  }
  return lines.join("\n");
}

export function formatInstall(m: Manifest): string {
  const lines: string[] = [`Install ${m.name}:`];

  if (m.install.npm) lines.push(`  ${m.install.npm}`);
  if (m.install.brew) lines.push(`  ${m.install.brew}`);
  if (m.install.pip) lines.push(`  ${m.install.pip}`);
  if (m.install.binary) {
    lines.push(`  # Binary: ${m.install.binary.url}`);
    lines.push(`  # Command: ${m.install.binary.command}`);
  }

  if (m.auth && m.auth.required) {
    lines.push(`\nRequires auth (${m.auth.type}):`);
    if (m.auth.env_vars) {
      for (const ev of m.auth.env_vars.filter((e) => e.required)) {
        lines.push(`  export ${ev.name}=<value>`);
      }
    }
  }

  return lines.join("\n");
}

export function toJson(data: unknown): string {
  return JSON.stringify(data, null, 2);
}
