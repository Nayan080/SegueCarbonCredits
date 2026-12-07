import test from 'node:test';
import assert from 'node:assert/strict';
import { scenario } from '../src/scenario.js';

test('uses only user-entered inputs and calculates gross and net values', () => {
  assert.deepEqual(scenario(125.5, 900, 10000), {
    gross: 112950, net: 102950, quantity: 125.5, assumedPrice: 900, estimatedCosts: 10000,
  });
});

test('keeps loss-making scenarios visible instead of hiding negative net proceeds', () => {
  assert.equal(scenario(1, 100, 250).net, -150);
});

test('rejects absent, non-finite, and negative assumptions', () => {
  assert.equal(scenario('', 10), null);
  assert.equal(scenario(3, 'Infinity'), null);
  assert.equal(scenario(-1, 10), null);
  assert.equal(scenario(1, 10, -1), null);
});
