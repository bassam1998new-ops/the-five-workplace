import { spawn } from "node:child_process";

/** Result of one finished command. */
export interface CommandResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

export interface CommandOptions {
  readonly cwd?: string;
  /** Echo the command's output live while it is captured. */
  readonly echo?: boolean;
  readonly env?: NodeJS.ProcessEnv;
}

/**
 * Runs a command without a shell and captures its output.
 * A command that cannot start (for example a missing binary) is reported as
 * exit code 127 with the start error in stderr, never thrown away.
 */
export function runCommand(
  command: string,
  args: readonly string[],
  options: CommandOptions = {},
): Promise<CommandResult> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd ?? process.cwd(),
      env: options.env ?? process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout.on("data", (chunk: Buffer) => {
      out.push(chunk);
      if (options.echo === true) process.stdout.write(chunk);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      err.push(chunk);
      if (options.echo === true) process.stderr.write(chunk);
    });
    child.on("error", (error: Error) => {
      resolve({ exitCode: 127, stdout: "", stderr: `${command}: ${error.message}` });
    });
    child.on("close", (code: number | null) => {
      resolve({
        exitCode: code ?? 1,
        stdout: Buffer.concat(out).toString("utf8"),
        stderr: Buffer.concat(err).toString("utf8"),
      });
    });
  });
}
