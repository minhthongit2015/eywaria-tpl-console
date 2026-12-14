import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AnalysisError, analyzeFile } from '@eywaria-tpl-console/core';

let dir: string;
let sample: string;
let empty: string;

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'console-app-test-'));
  sample = join(dir, 'sample.txt');
  empty = join(dir, 'empty.txt');
  await writeFile(sample, 'one two three\nfour five\n', 'utf8');
  await writeFile(empty, '', 'utf8');
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe('analyzeFile', () => {
  it('should count lines, words, and characters', async () => {
    const analysis = await analyzeFile(sample);

    expect(analysis).toMatchObject({ path: sample, lines: 3, words: 5 });
    expect(analysis.characters).toBe('one two three\nfour five\n'.length);
    expect(analysis.bytes).toBeGreaterThan(0);
  });

  it('should reject a file that does not exist, by name', async () => {
    const missing = join(dir, 'nope.txt');

    await expect(analyzeFile(missing)).rejects.toBeInstanceOf(AnalysisError);
    await expect(analyzeFile(missing)).rejects.toThrow(missing);
  });

  it('should reject an empty file rather than reporting zeroes', async () => {
    await expect(analyzeFile(empty)).rejects.toThrow('is empty');
  });

  it('should reject a directory', async () => {
    await expect(analyzeFile(dir)).rejects.toThrow('is not a file');
  });

  it('should refuse an oversized file before reading it', async () => {
    await expect(analyzeFile(sample, { maxInputBytes: 1 })).rejects.toThrow('byte limit');
  });
});
