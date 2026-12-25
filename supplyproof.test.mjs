import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcile } from './reconcile.mjs';
import { handleMcp } from './agents.mjs';
import { handler } from './server.mjs';
import { Readable } from 'node:stream';

const sample = { ordered: 12, received: 11, billed: 12, price: '250', factor: 1 };
test('one extra billed unit costs 250 rupees', () => {
  assert.equal(reconcile(sample).amount, 25000);
});
test('two cartons of six match twelve boxes', () => {
  assert.equal(reconcile({ ...sample, received: 2, factor: 6 }).difference, 0);
});
test('invalid amounts and missing quantities fail', () => {
  assert.throws(() => reconcile({ ...sample, received: '' }));
  assert.throws(() => reconcile({ ...sample, price: '1.001' }));
});
test('MCP compares confirmed quantities', () => {
  const response = handleMcp({ jsonrpc: '2.0', id: 1, method: 'tools/call',
    params: { name: 'compare_supplier_lines', arguments: { ...sample, item: 'Tea', unit: 'box' } } });
  assert.equal(JSON.parse(response.result.content[0].text).billedMinusReceived, 1);
});
test('HTTP comparison returns the same result as the calculator', async () => {
  const request = Readable.from([JSON.stringify(sample)]);
  Object.assign(request, { method: 'POST', url: '/api/check', headers: { 'content-type': 'application/json' } });
  let result;
  await handler(request, { setHeader() {}, writeHead(status) { assert.equal(status, 200); }, end(text) { result = JSON.parse(text); } });
  assert.deepEqual(result, reconcile(sample));
});

