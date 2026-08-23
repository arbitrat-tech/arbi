const NPM_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

export function sanitizeProjectName(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("Project name is required.");
  }
  if (trimmed.includes("..") || trimmed.includes("\0")) {
    throw new Error("Project name contains invalid path segments.");
  }
  const base = trimmed.split(/[/\\]/).pop() ?? trimmed;
  if (!NPM_NAME.test(base) && !/^[A-Za-z0-9._-]+$/.test(base)) {
    throw new Error(
      "Project name must be a valid directory name (letters, numbers, dots, underscores, hyphens).",
    );
  }
  return trimmed;
}

export function toPackageName(projectName: string): string {
  const base = projectName.split(/[/\\]/).pop() ?? projectName;
  return base
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
