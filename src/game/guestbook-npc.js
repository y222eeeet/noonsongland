import { createSongi } from '../models/songi.js';
import { createRemoteActions } from './remote-actions.js';
import { ROUTES } from './campus-routes-layout.js';
import * as T from 'three';

const DRINK_MS = 60000;
const WALK_MS = 20000;
const HOME = [-52,7];
let cachedCycle, cachedCurve;
// Vary the curved route per cycle using a shared clock, so visitors see the
// same NPC without sending movement updates to the server.
function walkingCurve(cycle){
 if(cycle===cachedCycle)return cachedCurve;
 function offset(index){
  let hash=Math.imul(cycle ^ Math.imul(index+1,0x9e3779b1),0x45d9f3b);
  hash=Math.imul(hash ^ (hash>>>16),0x45d9f3b);
  return (((hash ^ (hash>>>16))>>>0)/4294967295-.5)*1.6;
 }
 const points=[HOME,[-57,3],[-62,7],[-62,15],[-57,20],[-51.5,16],[-50.5,11]];
 cachedCycle=cycle;
 cachedCurve=new T.CatmullRomCurve3(points.map(([x,z],i)=>new T.Vector3(x+(i?offset(i*2):0),0,z+(i?offset(i*2+1):0))),true,'centripetal');
 return cachedCurve;
}

export function guestbookNpcFrame(wallTime) {
 const phase = ((wallTime % (DRINK_MS + WALK_MS)) + DRINK_MS + WALK_MS) % (DRINK_MS + WALK_MS);
 if (phase < DRINK_MS) {
  const sip = phase % 12000;
  return {x:HOME[0],z:HOME[1],rotation:Math.PI/2,walking:false,
   drinkPhase:sip < 2500 ? 'drink' : sip < 5500 ? 'dizzy' : 'idle',drinkAge:sip/1000};
 }
 const curve=walkingCurve(Math.floor(wallTime/(DRINK_MS+WALK_MS))),progress=(phase-DRINK_MS)/WALK_MS;
 const position=curve.getPointAt(progress),direction=curve.getTangentAt(progress);
 return {x:position.x,z:position.z,rotation:Math.atan2(direction.x,direction.z),walking:true,drinkPhase:'idle',drinkAge:0};
}

export function createGuestbookNpc(scene){
 const avatar=createSongi();avatar.name='campus-guestbook-npc';scene.add(avatar);
 const effects=createRemoteActions(avatar,scene);
 let visible=true,lastUpdate=0;
 function update(now,dt,inSky,onScreen=()=>true){
  if(inSky){if(visible){avatar.visible=false;effects.hide();visible=false}return}
  const frame=guestbookNpcFrame(Date.now());
  avatar.position.set(frame.x,ROUTES.upper+.07,frame.z);
  avatar.rotation.set(0,frame.rotation,0);
  if(!onScreen(avatar.position,10)){if(visible)effects.hide();visible=avatar.visible=false;return}
  const effectDt=visible?dt:Math.max(dt,Math.min(2,(now-lastUpdate)/1000));
  visible=avatar.visible=true;lastUpdate=now;
  effects.update({realm:'campus',smoking:false,drinking:!frame.walking,drinkPhase:frame.drinkPhase,
   drinkAge:frame.drinkAge,action:'idle',held:0},now,0,effectDt);
  const swing=frame.walking?Math.sin(now/80)*.7:0,parts=avatar.userData.parts;
  parts.arm0.rotation.x=parts.leg1.rotation.x=swing;
  parts.arm1.rotation.x=parts.leg0.rotation.x=-swing;
 }
 return {avatar,update};
}
