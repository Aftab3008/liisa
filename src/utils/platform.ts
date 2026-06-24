import os from "node:os";

export function isWindows(): boolean {
  return process.platform === "win32";
}

export function getShell(): string {
  return isWindows() ? "cmd.exe" : "/bin/sh";
}

export function getShellArgs(command: string): string[] {
  return isWindows() ? ["/c", command] : ["-c", command];
}

export function getPlatformInfo(): string {
  return `${os.platform()} ${os.release()} (${os.arch()})`;
}
