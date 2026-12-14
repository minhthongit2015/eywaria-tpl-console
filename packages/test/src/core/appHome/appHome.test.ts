import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appHome } from '@eywaria-tpl-console/core';

describe('appHome', () => {
  // A temporary Eywaria home: a test that resolved the real one would read the
  // developer's settings, and one that wrote there would destroy them.
  let eywariaHome: string;

  beforeEach(() => {
    eywariaHome = mkdtempSync(join(tmpdir(), 'eywaria-home-'));
    vi.stubEnv('EYWARIA_HOME', eywariaHome);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(eywariaHome, { recursive: true, force: true });
  });

  it('should resolve a folder named after the app inside the Eywaria home', () => {
    const home = appHome();
    expect(home.dir).toBe(join(eywariaHome, 'eywaria-tpl-console'));
    expect(home.configFile).toBe(join(eywariaHome, 'eywaria-tpl-console', 'config.json'));
    expect(home.cacheDir).toBe(join(eywariaHome, 'eywaria-tpl-console', 'cache'));
  });

  it('should create nothing until a folder is asked for', () => {
    const home = appHome();
    expect(existsSync(home.dir)).toBe(false);
    expect(home.ensure('cache')).toBe(home.cacheDir);
    expect(existsSync(home.cacheDir)).toBe(true);
  });
});
