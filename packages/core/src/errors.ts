export class GeneratorError extends Error {
  readonly operation: string;
  readonly projectPath?: string;
  readonly command?: string;
  readonly stdout?: string;
  readonly stderr?: string;
  readonly remediation?: string;

  constructor(options: {
    message: string;
    operation: string;
    projectPath?: string;
    command?: string;
    stdout?: string;
    stderr?: string;
    remediation?: string;
    cause?: unknown;
  }) {
    super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = "GeneratorError";
    this.operation = options.operation;
    if (options.projectPath !== undefined) this.projectPath = options.projectPath;
    if (options.command !== undefined) this.command = options.command;
    if (options.stdout !== undefined) this.stdout = options.stdout;
    if (options.stderr !== undefined) this.stderr = options.stderr;
    if (options.remediation !== undefined) this.remediation = options.remediation;
  }

  format(): string {
    const lines = [`${this.operation} failed: ${this.message}`];
    if (this.projectPath) {
      lines.push(`Project path: ${this.projectPath}`);
    }
    if (this.command) {
      lines.push(`Command: ${this.command}`);
    }
    if (this.stderr) {
      lines.push(`stderr:\n${this.stderr}`);
    }
    if (this.stdout) {
      lines.push(`stdout:\n${this.stdout}`);
    }
    if (this.remediation) {
      lines.push(`Suggested fix: ${this.remediation}`);
    }
    return lines.join("\n");
  }
}
