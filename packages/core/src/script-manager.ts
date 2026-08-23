export const INFISICAL_PREFIX = "dotenv -- infisical run --";

export function wrapScript(command: string): string {
  const trimmed = command.trim();
  if (trimmed.startsWith(INFISICAL_PREFIX)) {
    return trimmed;
  }
  return `${INFISICAL_PREFIX} ${trimmed}`;
}

export class ScriptManager {
  private readonly scripts: Record<string, string>;

  constructor(existing: Record<string, string> = {}) {
    this.scripts = { ...existing };
  }

  add(name: string, command: string): void {
    this.scripts[name] = wrapScript(command);
  }

  setRaw(name: string, command: string): void {
    this.scripts[name] = command;
  }

  get(name: string): string | undefined {
    return this.scripts[name];
  }

  toRecord(): Record<string, string> {
    return { ...this.scripts };
  }
}
