import { z } from 'zod';

const configSchema = z.object({
  /** Log level for the stderr logger. */
  logLevel: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  /** Maximum file size the analyzer will read, in bytes. */
  maxInputBytes: z.coerce.number().int().positive().default(5_000_000),
});

export type Config = z.infer<typeof configSchema>;

/**
 * Reads configuration from the environment.
 *
 * Validation lives here rather than at the call site so an invalid value fails
 * once, at startup, with a message naming the variable — instead of surfacing
 * as `NaN` somewhere inside the analyzer.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return configSchema.parse({
    logLevel: env.LOG_LEVEL,
    maxInputBytes: env.MAX_INPUT_BYTES,
  });
}
