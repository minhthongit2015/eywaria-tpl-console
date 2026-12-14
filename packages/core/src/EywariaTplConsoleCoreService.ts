import { analyzeFile } from './app.js';
import { loadConfig } from './config.js';
import type { FileAnalysis } from './app.js';
import type { Config } from './config.js';
import type {
  EywariaTplConsoleCoreAPI,
  EywariaTplConsoleStatusSnapshot,
} from './EywariaTplConsoleCoreAPI.js';

/**
 * The one owner of the tool's configuration and its running tally.
 *
 * Configuration is read once, at construction: a limit that could change
 * between two analyses in the same process is not a limit.
 */
export class EywariaTplConsoleCoreService implements EywariaTplConsoleCoreAPI {
  readonly #config: Config;
  readonly #startedAt: Date;
  #analyses = 0;

  constructor(config: Config = loadConfig(), startedAt: Date = new Date()) {
    this.#config = config;
    this.#startedAt = startedAt;
  }

  ping(): string {
    return 'pong';
  }

  getConfig(): Config {
    return this.#config;
  }

  async analyze(path: string): Promise<FileAnalysis> {
    const analysis = await analyzeFile(path, { maxInputBytes: this.#config.maxInputBytes });
    this.#analyses += 1;
    return analysis;
  }

  getStatus(): EywariaTplConsoleStatusSnapshot {
    return {
      startedAt: this.#startedAt.toISOString(),
      uptimeSeconds: Math.max(0, (Date.now() - this.#startedAt.getTime()) / 1000),
      analyses: this.#analyses,
      maxInputBytes: this.#config.maxInputBytes,
    };
  }
}

/** The one instance the CLI entry and the Eywaria definition both drive. */
export const eywariaTplConsoleCoreAPI: EywariaTplConsoleCoreAPI =
  new EywariaTplConsoleCoreService();
