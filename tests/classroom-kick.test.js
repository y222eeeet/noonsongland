import test from 'node:test';
import assert from 'node:assert/strict';
import { readStamps, recordStamp, hasStampNotice, clearStampNotice } from '../src/game/stamp-storage.js';

test('kick and furniture stamps are separate, and replay does not re-notify', () => {
 const store = new Map();
 globalThis.localStorage = {
  getItem: key => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, value),
  removeItem: key => store.delete(key)
 };
 try {
  assert.equal(recordStamp('kick', null), true);
  assert.deepEqual([...readStamps('songi')], ['kick']);
  assert.equal(hasStampNotice('songi'), true);
  clearStampNotice('songi');
  assert.equal(recordStamp('kick', 'songi'), false);
  assert.equal(hasStampNotice('songi'), false);
  assert.equal(recordStamp('classroom', 'songi'), true);
  assert.deepEqual([...readStamps('songi')], ['kick', 'classroom']);
 } finally {
  delete globalThis.localStorage;
 }
});
