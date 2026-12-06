import test from 'node:test';
import assert from 'node:assert/strict';
import { KICK_RANGE, KICK_CONTACT_MS, KICK_END_MS, withinKickRange, kickPose } from '../src/game/classroom-kick.js';
import { readStamps, recordStamp, hasStampNotice, clearStampNotice } from '../src/game/stamp-storage.js';

test('kick is available only at close horizontal range', () => {
 const professor = { x: 0, z: -9.5 };
 assert.equal(withinKickRange({ x: 0, z: -.5 }, professor), false);
 assert.equal(withinKickRange({ x: KICK_RANGE, y: 1, z: -9.5 }, professor), true);
 assert.equal(withinKickRange({ x: KICK_RANGE + .01, z: -9.5 }, professor), false);
});

test('the kick winds up, lands once in the sequence, then resolves to neutral', () => {
 assert.ok(kickPose(KICK_CONTACT_MS - 85).leg > 0);
 assert.ok(kickPose(KICK_CONTACT_MS).leg < -1);
 assert.equal(kickPose(KICK_CONTACT_MS - 1).recoil, 0);
 assert.ok(kickPose(KICK_CONTACT_MS + 105).recoil > .9);
 assert.deepEqual(kickPose(KICK_END_MS), { leg: -0, arms: 0, lunge: 0, recoil: 0 });
});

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
