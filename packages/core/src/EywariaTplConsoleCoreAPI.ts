import type { Config } from './config.js';
import type { FileAnalysis } from './app.js';

/** What the tool reports about itself when the Eywaria server asks. */
export interface EywariaTplConsoleStatusSnapshot {
  startedAt: string;
  uptimeSeconds: number;
  analyses: number;
  maxInputBytes: number;
}

/**
 * Every capability this console app owns, as one contract.
 *
 * The `parseArgs` entry reaches product behaviour only through the exported
 * instance of this interface, and the Eywarian API exposes that same instance
 * under its `core` branch — so a remotely requested analysis and a
 * command-line one run the same code under the same limits.
 */
export interface EywariaTplConsoleCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  /** @eywariaEffect read */
  getConfig(): Config;
  analyze(path: string): Promise<FileAnalysis>;
  /** @eywariaEffect read */
  getStatus(): EywariaTplConsoleStatusSnapshot;
}
