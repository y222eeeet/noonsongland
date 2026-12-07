import { createSongi, applyBenchPose } from '../models/songi.js';
import { createRemoteActions } from './remote-actions.js';
import { BENCH_SPOTS } from '../models/campus-furniture.js';

// The lower-road bench closest to the west side of the central staircase.
const BENCH_INDEX = 2;
const SEAT_ID = `campus-bench-${BENCH_INDEX}`;
const CYCLE_MS = 11000;
const INHALE_END = 3000;

export function createCampusNpcs(scene) {
 const [x,z] = BENCH_SPOTS[BENCH_INDEX];
 const avatar = createSongi();
 avatar.name = 'campus-smoking-npc';
 avatar.position.set(x, 0, z + .25);
 avatar.rotation.y = 0;
 scene.add(avatar);
 const effects = createRemoteActions(avatar, scene);
 let visible = true;

 function update(now, dt, inSky) {
  if (inSky) {
   if (visible) { avatar.visible = false; effects.hide(); visible = false; }
   return;
  }
  visible = avatar.visible = true;
  applyBenchPose(avatar, .93);
  const wallTime = Date.now();
  const phaseTime = wallTime % CYCLE_MS;
  const cycleStart = wallTime - phaseTime;
  const phase = phaseTime < INHALE_END ? 'inhale' : phaseTime < INHALE_END + 2200 ? 'exhale' : 'idle';
  effects.update({
   realm: 'campus', smoking: true, smokePhase: phase, rotation: avatar.rotation.y,
   held: 0, smokeBurn: 1, smokeEvent: phaseTime >= INHALE_END ? cycleStart + INHALE_END : 0,
   smokeAge: Math.max(0, (phaseTime - INHALE_END) / 1000), smokeHeld: 3,
  }, now, 0, dt);
 }

 return { update, occupiedBenches: new Set([SEAT_ID]), avatar };
}
