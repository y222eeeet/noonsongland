import * as T from 'three';
import {createSongiTearyFace} from './songi-teary-face.js';

// Failure-only rig: first lower both knees, then fold the torso over them.
export function createSongiOTL(avatar){
 let torso,kneeling,tears;
 const setTearyFace=createSongiTearyFace(avatar);
 const restArms=[avatar.userData.parts.arm0,avatar.userData.parts.arm1].map(arm=>({position:arm.children[0].position.clone(),quaternion:arm.children[0].quaternion.clone()}));
 const parts=avatar.userData.parts,handTarget=new T.Vector3(),armAxis=new T.Vector3(0,1,0);
 function setup(){
  avatar.updateMatrixWorld(true);
  const upper=avatar.children.filter(child=>child!==parts.leg0&&child!==parts.leg1);
  torso=new T.Group();torso.position.y=.94;avatar.add(torso);avatar.updateMatrixWorld(true);
  upper.forEach(child=>torso.attach(child));
  kneeling=new T.Group();avatar.add(kneeling);
  const cream=parts.leg0.children[0].material,pink=parts.leg0.children[1].material;
  for(const x of [-.29,.29]){
   const thigh=new T.Mesh(new T.CapsuleGeometry(.155,.2,4,10),cream);
   thigh.position.set(x,.75,.13);thigh.rotation.x=-.65;kneeling.add(thigh);
   const shin=new T.Mesh(new T.CapsuleGeometry(.155,.28,4,10),cream);
   shin.rotation.x=Math.PI/2;shin.position.set(x,.55,-.12);kneeling.add(shin);
   const foot=new T.Mesh(parts.leg0.children[1].geometry,pink);foot.scale.copy(parts.leg0.children[1].scale);foot.position.set(x,.57,-.49);kneeling.add(foot);
  }
  // Keep droplets outside the bowed head rig so gravity stays world-down.
  tears=new T.Group();avatar.parent.add(tears);
  const blue=new T.MeshStandardMaterial({color:'#90d6f3',emissive:'#4baddb',emissiveIntensity:.3,roughness:.35});
  for(let i=0;i<4;i++){
   const drop=new T.Mesh(new T.SphereGeometry(.065,8,6),blue);drop.scale.set(.85,1.6,.85);drop.userData.cycle=-1;drop.userData.origin=new T.Vector3();tears.add(drop);
  }
 }
 return elapsed=>{
  if(!torso)setup();
  const kneel=T.MathUtils.smoothstep(elapsed,0,.55),bow=T.MathUtils.smoothstep(elapsed,.55,1.2),sob=elapsed>1.2?Math.sin(elapsed*17)*.018:0;
  parts.leg0.visible=parts.leg1.visible=kneel<.48;kneeling.visible=kneel>=.48;
  avatar.position.y=.03-.42*kneel;
  torso.rotation.x=.85*bow+sob;torso.position.y=.94;
  parts.headPivot.rotation.x=.2*bow;
  // Plant both rounded hands in front of the knees as the torso folds.
  avatar.updateMatrixWorld(true);
  for(const [i,arm] of [parts.arm0,parts.arm1].entries()){
   arm.rotation.set(0,0,0);
   if(bow>0){
    handTarget.set(i?.45:-.45,.59,1.25);avatar.localToWorld(handTarget);torso.worldToLocal(handTarget);handTarget.sub(arm.position);
    const length=handTarget.length(),hand=arm.children[0];
    hand.position.lerpVectors(restArms[i].position,handTarget.clone().multiplyScalar(.5),bow);
    const planted=new T.Quaternion().setFromUnitVectors(armAxis,handTarget.normalize());hand.quaternion.slerpQuaternions(restArms[i].quaternion,planted,bow);hand.scale.y=T.MathUtils.lerp(1,(length+.12)/.68,bow);
   }
  }
  setTearyFace(true);tears.visible=bow>.5;
  avatar.updateMatrixWorld(true);
  tears.children.forEach((drop,i)=>{
   const time=Math.max(0,elapsed-.875)+i*.19,cycle=Math.floor(time/.76),age=time% .76;
   if(drop.userData.cycle!==cycle){
    const eye=i<2?parts.eye0:parts.eye1;
    eye.localToWorld(drop.userData.origin.set(0,-.12,.18));
    drop.userData.cycle=cycle;
   }
   drop.position.copy(drop.userData.origin);drop.position.y-=.35*age+4.9*age*age;
   drop.visible=drop.position.y>.07;
   tears.worldToLocal(drop.position);
  });
 };
}
