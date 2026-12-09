import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { explorerChoices } from '../src/experience-data.js';
import { ProjectExplorer } from '../src/experience.js';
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

test('every pathway has its own linked image, description and deep link', async () => {
  assert.equal(explorerChoices.length,15);
  assert.equal(new Set(explorerChoices.map(({anchor})=>anchor)).size,15);
  const hashes = await Promise.all(explorerChoices.map(async ({image,alt})=>{
    assert.ok(alt.trim(),image);
    const file = await readFile(new URL(`../public/pathways/${image}.jpg`,import.meta.url));
    assert.equal(file.readUInt16BE(0),0xffd8,image);
    return createHash('sha256').update(file).digest('hex');
  }));
  assert.equal(new Set(hashes).size,15);
});

test('the pathway directory links every activity to its own detail view', () => {
  const overview = ProjectExplorer([]);
  const catalog = overview.split('id="all-pathways"')[1].split('aria-labelledby="priority-pathways"')[0];
  const listed = Array.from(catalog.matchAll(/href="\/opportunities#([^"]+)"/g),match=>match[1]);
  assert.deepEqual(listed.sort(),explorerChoices.map(choice=>choice.anchor).sort());
  const projects = explorerChoices.map(choice=>[choice.id,choice.title,'Overview','Screening','Documents']);
  for (const choice of explorerChoices) {
    const detail = ProjectExplorer(projects,choice.anchor);
    assert.ok(detail.includes(`id="${choice.anchor}" data-pathway-detail`));
    assert.ok(detail.includes(`/public/pathways/${choice.image}.jpg`));
    assert.match(detail,/<details class="audit-method-detail">/);
    assert.match(detail,/href="\/opportunities#project-explorer"/);
  }
});
