import * as T from 'three';
import {daylightAt} from '../game/day-night.js';

// A closed classroom shell; window openings look onto the campus sky.
export function createKickClassroom(scene){
 const material=color=>new T.MeshStandardMaterial({color,roughness:.9});
 const plaster=material('#e8d6c6'),trim=material('#fff0db'),wood=material('#bd9473'),metal=material('#8e829a');
 function box(w,h,d,m,x,y,z){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);scene.add(mesh);return mesh;}
 box(36,12,.24,plaster,10,6,-1.5);
 box(.24,12,26,plaster,28,6,11.5);
 box(36,12,.24,plaster,10,6,24.5);
 box(36,.2,26,trim,10,12,11.5);
 box(.24,2,26,plaster,-8,1,11.5);box(.24,6,26,plaster,-8,9,11.5);
 const skyMaterial=new T.MeshBasicMaterial({color:'#cdeaff'}),stars=new T.Group();scene.add(stars);
 for(let i=0;i<3;i++){
  const z=2.5+i*8;
  box(.24,4,2,plaster,-8,4,z-3);box(.24,4,2,plaster,-8,4,z+3);
  box(.08,4,6,skyMaterial,-8.14,4,z);
  for(const y of [2,6])box(.38,.12,6.2,trim,-7.9,y,z);
  for(const dz of [-3,0,3])box(.38,4,.12,trim,-7.9,4,z+dz);
  box(.55,.12,6.4,trim,-7.8,1.98,z);
  for(let j=0;j<9;j++){const star=new T.Mesh(new T.SphereGeometry(.025,4,4),new T.MeshBasicMaterial({color:'#fff5d9'}));star.position.set(-8.08,2.3+(j*17%31)/10,z-2.7+(j*13%53)/10);stars.add(star);}
 }
 box(36,.18,.16,trim,10,.12,-1.3);
 const boardFrame=box(6.3,2.7,.16,wood,0,3,-1.28);box(6,2.4,.08,material('#526d61'),0,3,boardFrame.position.z+.12);
 box(6.3,.1,.35,trim,0,1.65,-1.08);
 // Leave the play and ending camera area clear; furniture sits behind it.
 for(const z of [12,17,22])for(const x of [-4,2,8]){
  box(3.5,.16,1.6,wood,x,1.55,z);
  for(const dx of [-1.4,1.4])box(.12,1.5,1.25,metal,x+dx,.75,z);
  box(1.3,.16,1.2,wood,x,.83,z+1.8);box(1.3,1.1,.13,wood,x,1.35,z+2.35);
  for(const dx of [-.5,.5])box(.1,.8,.9,metal,x+dx,.4,z+1.8);
 }
 const skyNight=new T.Color('#181d3b'),skyDay=new T.Color('#cdeaff');
 return timestamp=>{const day=daylightAt(timestamp);skyMaterial.color.copy(skyNight).lerp(skyDay,day);scene.background.copy(skyMaterial.color);stars.visible=day<.5;};
}
