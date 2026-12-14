import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { eywariaTplConsoleCoreAPI } from '@eywaria-tpl-console/core';
import {
  eywariaTplConsoleEywarianAPI,
  eywariaTplConsoleEywarianDef,
  eywariaTplConsoleEywarianRuntimeSummary,
} from '@eywaria-tpl-console/eywarian';

describe('eywariaTplConsoleEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(eywariaTplConsoleEywarianDef.id).toBe(
      eywarianId(eywariaTplConsoleEywarianRuntimeSummary.id),
    );
    expect(eywariaTplConsoleEywarianDef.info.name).toBeTruthy();
    expect(eywariaTplConsoleEywarianDef.info.description).toBeTruthy();
  });

  it('should hand the server the same API object the definition carries', () => {
    expect(eywariaTplConsoleEywarianDef.api).toBe(eywariaTplConsoleEywarianAPI);
    expect(eywariaTplConsoleEywarianAPI.core.ping()).toBe('pong');
  });

  it('should enforce the same input limit a command-line analysis runs under', () => {
    expect(eywariaTplConsoleEywarianAPI.core.getConfig()).toEqual(
      eywariaTplConsoleCoreAPI.getConfig(),
    );
  });
});
