import { ROUTES, inRect } from './campus-routes-layout.js';
import { stairZoneAt } from './traversal.js';

export function staircaseAt(position){
 if(!position || !Number.isFinite(position.x) || !Number.isFinite(position.z))return '';
 if(stairZoneAt(position.x,position.z))return 'central';
 if(inRect(position.x,position.z,ROUTES.stairs))return 'west';
 return '';
}

// Look for two unobstructed points on the upper courtyard near the stair crest.
// Both clients receive the same pair, rather than deriving them independently.
export function findStairMatchPlacement(local,remote,forward,heightAt,canOccupy){
 const source=staircaseAt(local)?local:staircaseAt(remote)?remote:null;
 if(!source)return undefined;
 const west=staircaseAt(source)==='west';
 const baseX=Math.max(west?-38:-5,Math.min(west?-34:5,source.x));
 const baseZ=west?-10.5:-9;
 const offsets=[0,-1.5,1.5,-3,3,-4.5,4.5,-6,6];
 const directions=[forward,{x:-forward.z,z:forward.x},{x:forward.z,z:-forward.x},{x:-forward.x,z:-forward.z}];
 const safe=p=>Math.abs(heightAt(p.x,p.z)-ROUTES.upper)<.25&&canOccupy(p.x,p.z);
 for(const dz of [0,-1.5,-3,-4.5])for(const dx of offsets){
  const anchor={x:baseX+dx,z:baseZ+dz};
  if(!safe(anchor))continue;
  for(const direction of directions)for(const distance of [3.25,2.7,2.15]){
   const target={x:anchor.x+direction.x*distance,z:anchor.z+direction.z*distance};
   if(safe(target))return {anchor,target};
  }
 }
 return null;
}
