import { createSongi, applyBenchPose } from '../models/songi.js';
import { createRemoteActions } from './remote-actions.js';
import { BENCH_SPOTS } from '../models/campus-furniture.js';
import { orbitFrame, POND_NPC_SWIMMER } from './swim-orbit.js';
import { createGuestbookNpc } from './guestbook-npc.js';

// The lower-road bench closest to the west side of the central staircase.
const BENCH_INDEX = 2;
const SEAT_ID = `campus-bench-${BENCH_INDEX}`;
const CYCLE_MS = 9500;

// Derive each duration from the shared cycle number so every visitor sees
// the same irregular sequence, including after opening or refreshing the game.
function inhaleDuration(cycle) {
 let value = Math.imul(cycle ^ (cycle >>> 16), 0x45d9f3b);
 value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
 return 1600 + ((value ^ (value >>> 16)) >>> 0) % 1001;
}

export function createCampusNpcs(scene) {
 const [x,z] = BENCH_SPOTS[BENCH_INDEX];
 const avatar = createSongi();
 avatar.name = 'campus-smoking-npc';
 avatar.position.set(x, 0, z + .25);
 avatar.rotation.y = 0;
 scene.add(avatar);
 const effects = createRemoteActions(avatar, scene);
 const pondAvatar = createSongi();
 pondAvatar.name = 'campus-pond-npc';
 scene.add(pondAvatar);
 const guestbookNpc = createGuestbookNpc(scene);
 let visible = true;

 function update(now, dt, inSky) {
  guestbookNpc.update(now, dt, inSky);
  if (inSky) {
   if (visible) { avatar.visible = false; pondAvatar.visible = false; effects.hide(); visible = false; }
   return;
  }
  visible = avatar.visible = true;
  pondAvatar.visible = true;
  const frame = orbitFrame(POND_NPC_SWIMMER);
  pondAvatar.position.set(frame.x, -.20, frame.z);
  pondAvatar.rotation.set(-Math.PI/2, 0, frame.roll);
  const parts = pondAvatar.userData.parts;
  parts.arm0.rotation.x=.34;parts.arm1.rotation.x=-.34;
  parts.leg0.rotation.x=parts.leg1.rotation.x=.72;
  pondAvatar.userData.animate(now/1000, 'idle', 0);
  applyBenchPose(avatar, .93);
  const wallTime = Date.now();
  const phaseTime = wallTime % CYCLE_MS;
  const cycleStart = wallTime - phaseTime;
  const inhaleEnd = inhaleDuration(Math.floor(wallTime / CYCLE_MS));
  const phase = phaseTime < inhaleEnd ? 'inhale' : phaseTime < inhaleEnd + 2200 ? 'exhale' : 'idle';
  effects.update({
   realm: 'campus', smoking: true, smokePhase: phase, rotation: avatar.rotation.y,
   held: 0, smokeBurn: 1, smokeEvent: phaseTime >= inhaleEnd ? cycleStart + inhaleEnd : 0,
   smokeAge: Math.max(0, (phaseTime - inhaleEnd) / 1000), smokeHeld: inhaleEnd / 1000,
  }, now, 0, dt);
 }

 return { update, occupiedBenches: new Set([SEAT_ID]), avatars: [avatar, pondAvatar, guestbookNpc.avatar] };
}
