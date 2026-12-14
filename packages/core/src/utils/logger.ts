/** Log levels, ordered by severity. */
const LEVELS = ['debug', 'info', 'warn', 'error'] as const;

export type LogLevel = (typeof LEVELS)[number];

export interface Logger {
  debug(message: string): void;
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

/**
 * Writes to stderr, never stdout.
 *
 * stdout is this tool's data channel: a caller piping its JSON into `jq` must
 * not receive log lines in the same stream.
 */
export function createLogger(level: LogLevel = 'info'): Logger {
  const threshold = LEVELS.indexOf(level);
  const write = (at: LogLevel, message: string): void => {
    if (LEVELS.indexOf(at) < threshold) return;
    process.stderr.write(`[${at}] ${message}\n`);
  };

  return {
    debug: (message) => write('debug', message),
    info: (message) => write('info', message),
    warn: (message) => write('warn', message),
    error: (message) => write('error', message),
  };
}

export const logger: Logger = createLogger(
  (process.env.LOG_LEVEL as LogLevel | undefined) ?? 'info',
);
