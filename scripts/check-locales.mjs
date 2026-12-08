import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import ts from 'typescript';
import { fieldHelp } from '../src/field-info.js';
import { languages } from '../src/i18n.js';
import english from '../src/locales/en.js';

const directory = new URL('../src/locales/', import.meta.url);
const sourceDirectory = new URL('../src/', import.meta.url);
const codes = languages.map(([code]) => code);
const expected = Object.keys(english).sort();
const replacements = message => [...message.matchAll(/\{\w+\}/g)].map(([value]) => value).sort();

async function checkSourceMessages() {
  for (const name of (await readdir(sourceDirectory)).filter(name => name.endsWith('.js'))) {
    const code = await readFile(new URL(name,sourceDirectory),'utf8');
    const source = ts.createSourceFile(name,code,ts.ScriptTarget.Latest,true);
    const visit = node => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)
        && ['t','htmlText'].includes(node.expression.text) && node.arguments.length
        && ts.isStringLiteralLike(node.arguments[0])) {
        const key = node.arguments[0].text.trim().replace(/\s+/gu,' ');
        assert.ok(Object.hasOwn(english,key), `${name}: no English source message for "${key}"`);
      }
      ts.forEachChild(node,visit);
    };
    visit(source);
  }
}

export async function checkLocales() {
  assert.equal(new Set(codes).size,23,'Expected 22 scheduled languages and English');
  assert.deepEqual((await readdir(directory)).filter(name => name.endsWith('.js')).sort(), codes.map(code => `${code}.js`).sort());
  for (const message of Object.values(fieldHelp)) {
    assert.ok(Object.hasOwn(english,message),`No source message for field help: ${message}`);
  }
  await checkSourceMessages();
  for (const code of codes) {
    const { default: catalog } = await import(new URL(`${code}.js`,directory));
    const missing = expected.filter(key => !Object.hasOwn(catalog,key));
    const extra = Object.keys(catalog).filter(key => !Object.hasOwn(english,key));
    assert.equal(missing.length + extra.length,0,`${code} has missing or extra keys: ${[...missing,...extra].join(', ')}`);
    for (const [key,value] of Object.entries(catalog)) {
      assert.ok(typeof value === 'string' && value.trim(), `${code}: empty entry for "${key}"`);
      assert.deepEqual(replacements(value), replacements(key), `${code}: substitution keys changed in "${key}"`);
      assert.ok(!value.includes('\uFFFD'),`${code}: invalid Unicode in "${key}"`);
    }
  }
  console.info(`Checked ${expected.length} messages across ${codes.length} locale catalogs.`);
}
