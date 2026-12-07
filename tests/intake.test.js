import test from 'node:test';
import assert from 'node:assert/strict';
import { preliminaryFit } from '../src/intake.js';
import { calculatorPresets, scenario } from '../src/scenario.js';

test('prioritizes early eligible asset types while flagging rooftop solar and older assets',()=>{
  assert.equal(preliminaryFit('cbg','planned'),'priority');
  assert.equal(preliminaryFit('biomass','construction'),'priority');
  assert.equal(preliminaryFit('biochar','new'),'priority');
  assert.equal(preliminaryFit('cbg','established'),'review');
  assert.equal(preliminaryFit('rooftop-solar','planned'),'review');
  assert.equal(preliminaryFit('ev','planned'),'screen');
});

test('illustrative preset values produce the stated fee scenarios',()=>{
  const results=Object.fromEntries(calculatorPresets.map(({id,quantity,price,development,monitoring,facilitation,costs})=>
    [id,scenario(quantity,price,development+monitoring+facilitation+costs).net]));
  assert.deepEqual(results,{cbg:6950000,biomass:2910000,biochar:25900000,custom:0});
});
