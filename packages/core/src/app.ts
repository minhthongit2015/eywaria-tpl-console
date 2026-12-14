import { readFile, stat } from 'node:fs/promises';

/** What `analyzeFile` reports about one text file. */
export interface FileAnalysis {
  path: string;
  bytes: number;
  lines: number;
  words: number;
  characters: number;
}

export interface AnalyzeOptions {
  /** Refuse files larger than this, in bytes. */
  maxInputBytes?: number;
}

/** Raised for a condition the caller can act on: a missing, empty, or oversized file. */
export class AnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AnalysisError';
  }
}

/**
 * Counts lines, words, and characters in a text file.
 *
 * The size check happens before the read, not after: the point of a limit is to
 * avoid pulling a gigabyte into memory, which a check on the loaded string has
 * already failed to do.
 */
export async function analyzeFile(
  path: string,
  options: AnalyzeOptions = {},
): Promise<FileAnalysis> {
  const maxInputBytes = options.maxInputBytes ?? Number.POSITIVE_INFINITY;

  const stats = await stat(path).catch(() => {
    throw new AnalysisError(`Cannot read ${path}`);
  });

  if (!stats.isFile()) throw new AnalysisError(`${path} is not a file`);
  if (stats.size === 0) throw new AnalysisError(`${path} is empty`);
  if (stats.size > maxInputBytes) {
    throw new AnalysisError(`${path} is ${stats.size} bytes, over the ${maxInputBytes} byte limit`);
  }

  const contents = await readFile(path, 'utf8');

  return {
    path,
    bytes: stats.size,
    lines: contents.split(/\r\n|\r|\n/).length,
    words: contents.split(/\s+/).filter((word) => word.length > 0).length,
    characters: contents.length,
  };
}
