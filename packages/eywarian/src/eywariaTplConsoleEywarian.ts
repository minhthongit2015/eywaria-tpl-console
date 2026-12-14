import { defineEywarian } from '@eywaria/eywarian-core';
import {
  eywariaTplConsoleEywarianAPI,
  type EywariaTplConsoleEywarianAPI,
} from './EywariaTplConsoleEywarianAPI.js';
import { describeEcosystem } from './ecosystemDemo.js';
import { setEcosystem } from './eywariaTplConsoleEywarianEcosystem.js';

export interface EywariaTplConsoleEywarianPrivateFields {
  templateId: string;
}

export const eywariaTplConsoleEywarianRuntimeSummary = {
  id: 'eywaria-tpl-console',
  name: 'Console App',
  description: 'Framework-free console tool exposed to the Eywaria ecosystem through its core API.',
} as const;

export const eywariaTplConsoleEywarianDef = defineEywarian<
  EywariaTplConsoleEywarianPrivateFields,
  EywariaTplConsoleEywarianAPI
>({
  id: eywariaTplConsoleEywarianRuntimeSummary.id,
  info: {
    name: eywariaTplConsoleEywarianRuntimeSummary.name,
    description: eywariaTplConsoleEywarianRuntimeSummary.description,
  },
  privateFields: {
    templateId: eywariaTplConsoleEywarianRuntimeSummary.id,
  },
  api: eywariaTplConsoleEywarianAPI,
  /*
    Which hook an Eywarian implements is decided by **who registers it**, not by whether it runs in a
    browser. This app registers itself through its client, so the runtime that resolves the entity is
    the server, across LiteRPC — and a context cannot make that trip: `entityMap` is a `Map`,
    which LiteRPC refuses with its path (`LITE_RPC_UNSUPPORTED_VALUE`), so the activation fails
    rather than handing over a context that only looks right.

    `handleActivate(context)` is for a definition the server's own assembly imports and resolves
    in-process. Then, and only then, wrap the context: `new EywarianContextController(context)`.
  */
  async handleClientActivate(eywaria) {
    setEcosystem(eywaria);
    // Delete this line; it is here so the first run prints proof the ecosystem is reachable.
    console.log('eywariaTplConsoleEywarian activated —', await describeEcosystem(eywaria));
  },
  taskHandler: {
    async handle(task) {
      return {
        type: 'text',
        data: `${eywariaTplConsoleEywarianRuntimeSummary.id} received task: ${task.id}`,
      };
    },
  },
});
