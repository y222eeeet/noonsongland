import * as T from 'three';

// Buildings are static. Record each visible part separately so empty space
// between wings is not mistaken for an opaque building.
export function buildingOccluders(scene){
 scene.updateMatrixWorld(true);
 const boxes=[];
 scene.traverse(root=>{
  if(!root.userData.classroomEntry)return;
  root.traverse(part=>{
   if(!part.isMesh||!part.geometry||!part.visible)return;
   for(let parent=part.parent;parent&&parent!==root;parent=parent.parent)if(!parent.visible)return;
   if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
   if(part.geometry.boundingBox&&!part.geometry.boundingBox.isEmpty())boxes.push(part.geometry.boundingBox.clone().applyMatrix4(part.matrixWorld));
  });
 });
 return boxes;
}

// Each player sees the pair from the opposite side. Check both cameras and
// both characters' heads and bodies, including a camera inside a building.
export function matchViewsClear(anchor,target,heightAt,boxes){
 const dx=target.x-anchor.x,dz=target.z-anchor.z,length=Math.hypot(dx,dz);
 if(length<.01)return false;
 const ay=heightAt(anchor.x,anchor.z)+.07,by=heightAt(target.x,target.z)+.07;
 const middle=new T.Vector3((anchor.x+target.x)/2,(ay+by)/2,(anchor.z+target.z)/2);
 const ray=new T.Ray(),hit=new T.Vector3(),direction=new T.Vector3(),camera=new T.Vector3(),point=new T.Vector3();
 for(const side of [-1,1]){
  camera.set(middle.x+side*dz/length*8.7,middle.y+4.1,middle.z-side*dx/length*8.7);
  for(const player of [{...anchor,y:ay},{...target,y:by}])for(const offset of [1.2,3]){
   point.set(player.x,player.y+offset,player.z);
   direction.subVectors(point,camera);const distance=direction.length();ray.set(camera,direction.normalize());
   for(const box of boxes)if(box.containsPoint(camera)||(ray.intersectBox(box,hit)&&hit.distanceTo(camera)<distance-.1))return false;
  }
 }
 return true;
}

export function findVisibleMatchPlacement(pair,heightAt,canOccupy,boxes){
 if(matchViewsClear(pair.anchor,pair.target,heightAt,boxes))return pair;
 const originalHeight=heightAt(pair.anchor.x,pair.anchor.z);
 for(const distance of [2,4,6,8,10,12,16,20])for(let i=0;i<16;i++){
  const angle=i*Math.PI/8,dx=Math.cos(angle)*distance,dz=Math.sin(angle)*distance;
  const anchor={x:pair.anchor.x+dx,z:pair.anchor.z+dz},target={x:pair.target.x+dx,z:pair.target.z+dz};
  if(!canOccupy(anchor.x,anchor.z)||!canOccupy(target.x,target.z))continue;
  if(Math.abs(heightAt(anchor.x,anchor.z)-originalHeight)>.3||Math.abs(heightAt(target.x,target.z)-originalHeight)>.3)continue;
  if(matchViewsClear(anchor,target,heightAt,boxes))return {anchor,target};
 }
 return null;
}
