import { createSongi } from '../models/songi.js';
import { createRemoteActions } from './remote-actions.js';
import { ROUTES } from './campus-routes-layout.js';

const DRINK_MS = 60000;
const WALK_MS = 20000;
// A loop in the upper courtyard, entirely on the west (front) side of the board.
const PATH = [[-52,7],[-56,7],[-56,17],[-52,17],[-52,7]];
const lengths = PATH.slice(1).map(([x,z],i)=>Math.hypot(x-PATH[i][0],z-PATH[i][1]));
const pathLength = lengths.reduce((sum,length)=>sum+length,0);

export function guestbookNpcFrame(wallTime) {
 const phase = ((wallTime % (DRINK_MS + WALK_MS)) + DRINK_MS + WALK_MS) % (DRINK_MS + WALK_MS);
 if (phase < DRINK_MS) {
  const sip = phase % 12000;
  return {x:PATH[0][0],z:PATH[0][1],rotation:Math.PI/2,walking:false,
   drinkPhase:sip < 2500 ? 'drink' : sip < 5500 ? 'dizzy' : 'idle',drinkAge:sip/1000};
 }
 let remaining = (phase-DRINK_MS)/WALK_MS*pathLength;
 for(let i=0;i<lengths.length;i++){
  if(remaining<=lengths[i] || i===lengths.length-1){
   const [x,z]=PATH[i], [endX,endZ]=PATH[i+1], progress=Math.min(1,remaining/lengths[i]);
   return {x:x+(endX-x)*progress,z:z+(endZ-z)*progress,
    rotation:Math.atan2(endX-x,endZ-z),walking:true,drinkPhase:'idle',drinkAge:0};
  }
  remaining-=lengths[i];
 }
}

export function createGuestbookNpc(scene){
 const avatar=createSongi();avatar.name='campus-guestbook-npc';scene.add(avatar);
 const effects=createRemoteActions(avatar,scene);
 let visible=true;
 function update(now,dt,inSky){
  if(inSky){if(visible){avatar.visible=false;effects.hide();visible=false}return}
  visible=avatar.visible=true;
  const frame=guestbookNpcFrame(Date.now());
  avatar.position.set(frame.x,ROUTES.upper+.07,frame.z);
  avatar.rotation.set(0,frame.rotation,0);
  effects.update({realm:'campus',smoking:false,drinking:!frame.walking,drinkPhase:frame.drinkPhase,
   drinkAge:frame.drinkAge,action:'idle',held:0},now,0,dt);
  const swing=frame.walking?Math.sin(now/100)*.7:0,parts=avatar.userData.parts;
  parts.arm0.rotation.x=parts.leg1.rotation.x=swing;
  parts.arm1.rotation.x=parts.leg0.rotation.x=-swing;
 }
 return {avatar,update};
}
