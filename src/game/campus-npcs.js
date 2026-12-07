import { createSongi, applyBenchPose } from '../models/songi.js';
import { createRemoteActions } from './remote-actions.js';
import { BENCH_SPOTS } from '../models/campus-furniture.js';
import { orbitFrame, POND_NPC_SWIMMER } from './swim-orbit.js';
import { createGuestbookNpc } from './guestbook-npc.js';
import * as T from 'three';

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
 const frustum = new T.Frustum(), projection = new T.Matrix4(), bounds = new T.Sphere(new T.Vector3(), 1);
 let smokeVisible = false, pondVisible = false, smokeLastUpdate = 0;

 function update(now, dt, inSky, camera) {
  if (!inSky && camera) {
   camera.updateMatrixWorld();
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  }
  // Generous bounds include the character, held props and drifting smoke.
  // No visible animation is throttled, including at the edges of the screen.
  const onScreen = (position, radius) => !camera || frustum.intersectsSphere(bounds.set(position, radius));
  guestbookNpc.update(now, dt, inSky, onScreen);
  if (inSky) {
   if (visible) { avatar.visible = false; pondAvatar.visible = false; effects.hide(); visible = false; smokeVisible = pondVisible = false; }
   return;
  }
  visible = true;
  const frame = orbitFrame(POND_NPC_SWIMMER);
  pondAvatar.position.set(frame.x, -.20, frame.z);
  pondVisible = pondAvatar.visible = onScreen(pondAvatar.position, 8);
  if (pondVisible) {
  pondAvatar.rotation.set(-Math.PI/2, 0, frame.roll);
  const parts = pondAvatar.userData.parts;
  parts.arm0.rotation.x=.34;parts.arm1.rotation.x=-.34;
  parts.leg0.rotation.x=parts.leg1.rotation.x=.72;
  pondAvatar.userData.animate(now/1000, 'idle', 0);
  }
  const showSmoke = onScreen(avatar.position, 10);
  avatar.visible = showSmoke;
  if (!showSmoke) {
   if (smokeVisible) effects.hide();
   smokeVisible = false;
   return;
  }
  const effectDt = smokeVisible ? dt : Math.max(dt, Math.min(2, (now-smokeLastUpdate)/1000));
  smokeVisible = true;
  smokeLastUpdate = now;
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
  }, now, 0, effectDt);
 }

 return { update, occupiedBenches: new Set([SEAT_ID]), avatars: [avatar, pondAvatar, guestbookNpc.avatar] };
}
