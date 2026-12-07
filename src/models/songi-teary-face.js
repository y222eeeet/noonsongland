import * as T from 'three';

// Raised, shaded geometry keeps the expression consistent with the avatar.
export function createSongiTearyFace(avatar){
 if(avatar.userData.setTearyFace)return avatar.userData.setTearyFace;
 const parts=avatar.userData.parts,face=new T.Group();face.position.z=.22;face.visible=false;parts.headPivot.add(face);
 const purple=new T.MeshStandardMaterial({color:'#624080',roughness:.65});
 const white=new T.MeshStandardMaterial({color:'#fffaf0',roughness:.35});
 const water=new T.MeshStandardMaterial({color:'#8fd6ee',roughness:.2,metalness:.08});
 function ball(parent,material,position,scale){const mesh=new T.Mesh(new T.SphereGeometry(1,12,8),material);mesh.position.set(...position);mesh.scale.set(...scale);parent.add(mesh);return mesh;}
 function line(parent,material,points,radius){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const mesh=new T.Mesh(new T.TubeGeometry(curve,20,radius,6,false),material);parent.add(mesh);return mesh;}
 for(const sign of [-1,1]){
  const eye=new T.Group();eye.position.set(sign*.38,.49,.72);eye.rotation.z=sign*-.13;face.add(eye);
  ball(eye,purple,[0,0,0],[.125,.215,.065]);
  ball(eye,white,[-.035,.085,.06],[.035,.065,.018]);
  ball(eye,white,[.045,-.055,.063],[.025,.028,.017]);
  // A curved blue meniscus sits below each eye, with a small wet glint.
  line(eye,water,[[-.12,-.13,.06],[-.065,-.175,.078],[0,-.185,.085],[.07,-.17,.078],[.12,-.13,.06]],.034);
  line(eye,white,[[-.065,-.16,.104],[-.025,-.174,.111],[.015,-.173,.111]],.009);
  line(face,purple,[[sign*.25,.83,.71],[sign*.34,.79,.72],[sign*.48,.77,.70]],.023);
 }
 line(face,purple,[[-.20,.035,.72],[-.12,.12,.74],[0,.15,.75],[.12,.12,.74],[.20,.035,.72]],.028);
 const setTearyFace=active=>{
  if(active)avatar.userData.setFaceState('normal');
  face.visible=active;
  parts.eye0.visible=parts.eye1.visible=parts.mouth.visible=!active;
 };
 avatar.userData.setTearyFace=setTearyFace;
 return setTearyFace;
}
