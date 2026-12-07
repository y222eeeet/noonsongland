export const TARGET_MIN_Y=.28;
export const TARGET_MAX_Y=1.06;
export const KICK_V2_CONTACT_MS=600;
export const KICK_V2_ROUND_MS=1600;
export const KICK_V2_SUCCESS_FREEZE_MS=2000;
export function kickSuccessReady(contactAt,now){return contactAt!==null&&now-contactAt>=KICK_V2_SUCCESS_FREEZE_MS;}
export function targetPosition(elapsedMs){
 const phase=((elapsedMs%1800)+1800)%1800/900;
 return phase<=1?phase:2-phase;
}
export function kickZone(position){return position<.25?'ankle':position>.7?'knee':'shin';}
export function createKickTimingGame(){
 let phase='aiming',misses=0,position=null,zone=null;
 return {
  get state(){return {phase,misses,position,zone};},
  stop(value){if(phase!=='aiming')return false;position=Math.max(0,Math.min(1,value));zone=kickZone(position);phase='kicking';return true;},
  contact(){if(phase!=='kicking')return null;if(zone==='shin')phase='success';else{misses++;phase=misses===3?'failure':'reaction';}return {phase,misses,zone};},
  retry(){if(phase!=='reaction')return false;phase='aiming';position=null;zone=null;return true;}
 };
}
