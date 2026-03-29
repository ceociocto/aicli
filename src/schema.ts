import { z } from "zod";

const EnvVar = z.object({
  name: z.string(),
  description: z.string(),
  required: z.boolean(),
});

const AuthInfo = z.object({
  required: z.boolean(),
  type: z.enum(["oauth", "api-key", "token", "none"]),
  env_vars: z.array(EnvVar).optional(),
});

const Skill = z.object({
  name: z.string(),
  description: z.string(),
  examples: z.array(z.string()).optional(),
});

const BinaryInstall = z.object({
  url: z.string().url(),
  command: z.string(),
});

const InstallInfo = z.object({
  npm: z.string().optional(),
  brew: z.string().optional(),
  pip: z.string().optional(),
  binary: BinaryInstall.optional(),
});

export const ManifestSchema = z.object({
  manifest_version: z.number().int().positive(),
  name: z
    .string()
    .regex(/^[a-z][a-z0-9-]*$/, "name must be kebab-case (lowercase, hyphens)"),
  version: z.string(),
  description: z.string().min(1),
  repository: z.string().url(),
  homepage: z.string().url().optional(),
  license: z.string(),
  status: z.enum(["active", "deprecated", "removed"]).default("active"),
  install: InstallInfo,
  auth: AuthInfo.optional(),
  skills: z.array(Skill).default([]),
  platforms: z
    .array(z.string())
    .default(["generic"]),
  tags: z.array(z.string()).default([]),
});

export type Manifest = z.infer<typeof ManifestSchema>;
export type InstallInfoType = z.infer<typeof InstallInfo>;
export type AuthInfoType = z.infer<typeof AuthInfo>;
export type SkillType = z.infer<typeof Skill>;

export interface ManifestSummary {
  name: string;
  description: string;
  version: string;
  platforms: string[];
  tags: string[];
  skills: string[];
}

export function validateManifest(data: unknown): Manifest {
  return ManifestSchema.parse(data);
}

export function validateManifestSafe(
  data: unknown,
): { success: true; data: Manifest } | { success: false; error: string } {
  const result = ManifestSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const issues = result.error.issues
    .map((i) => `${i.path.join(".")}: ${i.message}`)
    .join("; ");
  return { success: false, error: issues };
}

export function toSummary(m: Manifest): ManifestSummary {
  return {
    name: m.name,
    description: m.description,
    version: m.version,
    platforms: m.platforms,
    tags: m.tags,
    skills: m.skills.map((s) => s.name),
  };
}
