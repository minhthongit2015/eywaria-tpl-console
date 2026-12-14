import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { EywariaTplConsoleCoreService, loadConfig } from '@eywaria-tpl-console/core';

const config = loadConfig({});
let dir: string;
let sample: string;

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'console-app-core-'));
  sample = join(dir, 'sample.txt');
  await writeFile(sample, 'hello world\n', 'utf8');
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe('EywariaTplConsoleCoreService', () => {
  it('should answer ping so a connected server can prove the tool is alive', () => {
    expect(new EywariaTplConsoleCoreService(config).ping()).toBe('pong');
  });

  it('should hold the configuration it was constructed with rather than re-reading it', () => {
    const core = new EywariaTplConsoleCoreService(config);

    expect(core.getConfig()).toBe(core.getConfig());
    expect(core.getConfig().maxInputBytes).toBe(config.maxInputBytes);
  });

  it('should count each analysis and report the limit it enforces', async () => {
    const core = new EywariaTplConsoleCoreService(config, new Date('2026-01-01T00:00:00.000Z'));

    await core.analyze(sample);
    await core.analyze(sample);

    expect(core.getStatus()).toMatchObject({
      startedAt: '2026-01-01T00:00:00.000Z',
      analyses: 2,
      maxInputBytes: config.maxInputBytes,
    });
  });

  it('should not count an analysis that failed', async () => {
    const core = new EywariaTplConsoleCoreService(config);

    await expect(core.analyze(join(dir, 'missing.txt'))).rejects.toThrow();

    expect(core.getStatus().analyses).toBe(0);
  });
});
