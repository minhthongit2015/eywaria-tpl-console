import { describe, expect, it } from 'vitest';
import {
  eywariaTplConsoleEywarianDef,
  eywariaTplConsoleEywarianRuntimeSummary,
} from '@eywaria-tpl-console/eywarian';
import { createFakeTaskContext, createTestTask } from '@eywaria/eywarian-core/testing';

/** A task id is server-supplied, so the handler is exercised with hostile input too. */
const taskIds = ['task-42', '<script>alert(1)</script>', '../../etc/passwd'];

describe('eywariaTplConsoleEywarianDef.taskHandler.handle', () => {
  it.each(taskIds)('should acknowledge task %j by echoing its id back as text', async (id) => {
    const result = await eywariaTplConsoleEywarianDef.taskHandler?.handle(
      createTestTask({ id }),
      createFakeTaskContext(),
    );

    expect(result).toEqual({
      type: 'text',
      data: `${eywariaTplConsoleEywarianRuntimeSummary.id} received task: ${id}`,
    });
  });
});
