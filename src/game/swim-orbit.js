// A single safe current lane, kept well inside the rectangular part of the pond.
// All clients derive positions from the same timestamp, so swimmers glide around
// the water like a conveyor belt without drifting into banks.
export const SWIM_ORBIT={x:15,z:10.5,rx:3.45,rz:9.15,speed:.062,slots:8};
// The first position belongs to the pond NPC and uses a shared clock on every client.
export const POND_NPC_SWIMMER=Object.freeze({swimEnteredAt:0,swimOrbitAngle:0,swimDirection:1});

export function orbitFrame(state,now=Date.now()){
 const started=Number.isFinite(state?.swimEnteredAt)?state.swimEnteredAt:now;
 const start=Number.isFinite(state?.swimOrbitAngle)?state.swimOrbitAngle:0;
 const direction=state?.swimDirection===-1?-1:1;
 const angle=start+(now-started)/1000*SWIM_ORBIT.speed*direction;
 const x=SWIM_ORBIT.x+Math.cos(angle)*SWIM_ORBIT.rx;
 const z=SWIM_ORBIT.z+Math.sin(angle)*SWIM_ORBIT.rz;
 // Local +Y is Song-i's head.  Once tilted back, this roll keeps that head
 // pointing along the instantaneous tangent of the lane.
 const dx=-Math.sin(angle)*SWIM_ORBIT.rx*direction;
 const dz=Math.cos(angle)*SWIM_ORBIT.rz*direction;
 const roll=Math.atan2(-dx,-dz);
 return {x,z,roll,angle,direction};
}

export function chooseOrbitAngle(swimmers,now=Date.now()){
 const spacing=Math.PI*2/SWIM_ORBIT.slots;
 const first=orbitFrame(POND_NPC_SWIMMER,now).angle%(Math.PI*2);
 const occupied=swimmers.map(swimmer=>orbitFrame(swimmer,now).angle);
 for(let slot=1;slot<SWIM_ORBIT.slots;slot++){
  const candidate=first+slot*spacing;
  const free=occupied.every(angle=>Math.abs(Math.atan2(Math.sin(angle-candidate),Math.cos(angle-candidate)))>=spacing/2);
  if(free)return candidate;
 }
 return null;
}
