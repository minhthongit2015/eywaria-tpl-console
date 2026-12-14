#!/usr/bin/env node
import 'dotenv/config';
import { parseArgs } from 'node:util';
import { AnalysisError, eywariaTplConsoleCoreAPI, logger } from '@eywaria-tpl-console/core';
import { bootstrapEywariaClient } from '@eywaria-tpl-console/client';
import { eywariaTplConsoleEywarianDef } from '@eywaria-tpl-console/eywarian';

const USAGE = `Usage: console-app --input <path>

Options:
  -i, --input <path>  Path to the text file to analyze
  -s, --serve         Register with Eywaria and stay connected until interrupted
  -h, --help          Show this help
`;

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      input: { type: 'string', short: 'i' },
      serve: { type: 'boolean', short: 's', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
  });

  if (values.help) {
    process.stdout.write(USAGE);
    return;
  }

  // Being addressable is its own mode. A one-shot analysis should not spend a
  // connection handshake to do work that finishes in milliseconds.
  if (values.serve) {
    const handle = await bootstrapEywariaClient(eywariaTplConsoleEywarianDef);
    logger.info(`Registered as ${eywariaTplConsoleEywarianDef.id}. Press Ctrl+C to disconnect.`);
    const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
      logger.info(`Received ${signal}, disconnecting`);
      await handle.dispose();
      process.exit(0);
    };
    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    return;
  }

  if (!values.input) {
    logger.error('Missing required option: --input');
    process.stdout.write(USAGE);
    process.exitCode = 1;
    return;
  }

  // stdout carries the data, stderr carries the log — so the output stays pipeable.
  const analysis = await eywariaTplConsoleCoreAPI.analyze(values.input);
  process.stdout.write(`${JSON.stringify(analysis, null, 2)}\n`);
}

main().catch((error: unknown) => {
  if (error instanceof AnalysisError) {
    logger.error(error.message);
    process.exitCode = 1;
    return;
  }
  logger.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
