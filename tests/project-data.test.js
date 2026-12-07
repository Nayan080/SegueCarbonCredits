import test from 'node:test';
import assert from 'node:assert/strict';
import { areaToSquareMetres, indiaUnitConfig, pathwayIntelligence } from '../src/project-data.js';

test('converts fixed Indian project area units without deriving carbon volume', () => {
  assert.equal(areaToSquareMetres(1, 'Acre'), 4046.8564224);
  assert.equal(areaToSquareMetres(1, 'Hectare'), 10000);
  assert.equal(areaToSquareMetres(250, 'Square metre'), 250);
});

test('keeps bigha unconverted until a locality factor is configured', () => {
  assert.equal(areaToSquareMetres(2, 'Bigha', 'Rajasthan'), null);
  assert.equal(areaToSquareMetres(2, 'Bigha', 'Rajasthan', { bighaFactorsSqM: { Rajasthan: 1600 } }), 3200);
  assert.equal(areaToSquareMetres(2, 'Bigha', 'Rajasthan', { bighaFactorsSqM: { Rajasthan: 1600 }, bighaDistrictFactorsSqM: { 'Rajasthan|Jaipur': 1700 } }, 'Jaipur'), 3400);
  assert.deepEqual(indiaUnitConfig.bighaFactorsSqM, {});
});

test('rejects invalid areas and exposes a methodology status for all pathways', () => {
  assert.equal(areaToSquareMetres(-1, 'Acre'), null);
  assert.equal(areaToSquareMetres('NaN', 'Hectare'), null);
  assert.equal(Object.keys(pathwayIntelligence).length, 14);
  assert.match(pathwayIntelligence['13'].methodology[0].scope, /not a generic regenerative agriculture/);
  assert.match(pathwayIntelligence['11'].methodology[0].code, /Puro Biochar.*Verra VM0044.*Gold Standard PARC/);
  assert.match(pathwayIntelligence['11'].methodology[0].scope, /No direct BEE biochar/);
});
