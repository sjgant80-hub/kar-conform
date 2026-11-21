// Kar-Conform as a cell of the estate genome: its judge (the kernel's own parse and validation), its lane and its health.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, inLane, health } from './genome/cell.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const seed = read('./seed.json');
const EX = read('./examples/four-runs.json');
const out = (i) => ({ schema: EX.schema, json: EX.outputs[i].json });

test('judge: the shipped example, run by run: the valid outputs are verified, the tampered one is not', async () => {
  assert.equal(await judge(out(0)), 'verified');
  assert.equal(await judge(out(1)), 'unverified');
  assert.equal(await judge(out(2)), 'verified', 'reformatted, same content');
  assert.equal(await judge(out(3)), 'verified', 'valid, but different: drift is not a schema violation');
});

test('judge: text that is not JSON, a broken rule, a rule the validator does not check, and the false schema all fail', async () => {
  assert.equal(await judge({ schema: EX.schema, json: 'Sorry, I cannot produce JSON for that request.' }), 'unverified');
  assert.equal(await judge({ schema: { type: 'integer' }, json: '1' }), 'verified');
  assert.equal(await judge({ schema: { type: 'integer' }, json: '"1"' }), 'unverified');
  assert.equal(await judge({ schema: { if: {} }, json: '1' }), 'unverified');
  assert.equal(await judge({ schema: false, json: '1' }), 'unverified');
  assert.equal(await judge({ schema: true, json: '1' }), 'verified', 'the true schema allows anything, by the standard');
});

test('judge: the seed cases are the shipped example and split good from bad', async () => {
  assert.deepEqual(seed.judge.cases.good, out(0));
  assert.deepEqual(seed.judge.cases.bad, out(1));
  assert.equal(await judge(seed.judge.cases.good), 'verified');
  assert.equal(await judge(seed.judge.cases.bad), 'unverified');
});

test('lane: a schema and an output text are in lane; anything else is out and the judge refuses it', async () => {
  for (const ok of [out(0), seed.boundary.inLane, { schema: true, json: '' }, { schema: false, json: 'x' }, { schema: {}, json: '{}' }]) {
    assert.equal(await inLane(ok), true, JSON.stringify(ok).slice(0, 60));
  }
  const fnSchema = { schema: () => {}, json: '1' };
  const bad = [null, undefined, 'x', 5, {}, seed.boundary.outOfLane, { schema: EX.schema }, { json: '1' },
    { schema: [], json: '1' }, { schema: null, json: '1' }, { schema: 'x', json: '1' }, { schema: 5, json: '1' }, fnSchema,
    { schema: EX.schema, json: { name: 'Ada' } }, { schema: EX.schema, json: 5 }];
  for (const b of bad) {
    assert.equal(await inLane(b), false, String(JSON.stringify(b)).slice(0, 60));
    assert.equal(await judge(b), 'refused', String(JSON.stringify(b)).slice(0, 60));
  }
});

test('health says what Kar-Conform cannot measure from inside its repository', async () => {
  assert.deepEqual(await health(), { used: null, dependedOn: null, lastEarned: null });
});
