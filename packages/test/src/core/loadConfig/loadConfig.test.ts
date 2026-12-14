import { describe, expect, it } from 'vitest';
import { loadConfig } from '@eywaria-tpl-console/core';

describe('loadConfig', () => {
  it('should fall back to documented defaults when nothing is set', () => {
    expect(loadConfig({})).toEqual({ logLevel: 'info', maxInputBytes: 5_000_000 });
  });

  it('should read the values the environment supplies', () => {
    expect(loadConfig({ LOG_LEVEL: 'debug', MAX_INPUT_BYTES: '2048' })).toEqual({
      logLevel: 'debug',
      maxInputBytes: 2048,
    });
  });

  it('should fail loudly on an invalid level rather than silently defaulting', () => {
    expect(() => loadConfig({ LOG_LEVEL: 'chatty' })).toThrow();
  });

  it('should reject a non-positive size limit, which would refuse every file', () => {
    expect(() => loadConfig({ MAX_INPUT_BYTES: '0' })).toThrow();
  });
});
