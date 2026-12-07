import test from 'node:test';
import assert from 'node:assert/strict';
import { nextProjectAction } from '../src/workspace.js';
import { scenario } from '../src/scenario.js';

test('workspace highlights an active request for a replacement document',()=>{
  assert.match(nextProjectAction('Monitoring',[{review_status:'Replacement requested'}]),/Replace the requested document/);
  assert.match(nextProjectAction('Information Required'),/latest update/);
  assert.match(nextProjectAction('Completed',[{review_status:'Replacement requested'}]),/project history/);
});

test('calculator rejects a gross value outside the representable range',()=>{
  assert.equal(scenario('1e200','1e200'),null);
});
