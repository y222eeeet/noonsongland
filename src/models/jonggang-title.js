import * as T from 'three';
import jongUrl from '../assets/ending/jong-rounded.png';
import gangUrl from '../assets/ending/gang-rounded.png';
import haetUrl from '../assets/ending/haet-rounded.png';
import eoUrl from '../assets/ending/eo-rounded.png';
import yoUrl from '../assets/ending/yo-rounded.png';
import exclamationUrl from '../assets/ending/exclamation-rounded.png';
import bounds from '../assets/ending/letter-bounds.json';

// Each rendered letter is an independent transparent image with the same motion.
export function createJonggangTitle(renderer,reduced){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,500);
 camera.position.z=150;
 const group=new T.Group();scene.add(group);
 const loader=new T.TextureLoader(),baseSize=64,gap=8;
 const letters=[jongUrl,gangUrl,haetUrl,eoUrl,yoUrl,exclamationUrl].map((url,i)=>{
  const {x,y,w,h,width,height}=bounds[i];
  const texture=loader.load(url);texture.colorSpace=T.SRGBColorSpace;
  texture.offset.set(x/width,1-(y+h)/height);texture.repeat.set(w/width,h/height);
  const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide});
  const letterWidth=baseSize*w/Math.max(w,h),letterHeight=baseSize*h/Math.max(w,h);
  const mesh=new T.Mesh(new T.PlaneGeometry(letterWidth,letterHeight),material);group.add(mesh);
  return {mesh,texture,width:letterWidth,x:0};
 });
 const total=letters.reduce((sum,letter)=>sum+letter.width+gap,0)-gap;
 let cursor=-total/2;
 for(const letter of letters){letter.x=cursor+letter.width/2;cursor+=letter.width+gap;}
 let width=0,height=0;
 return {
  render(w,h,seconds){
   if(seconds<0)return;
   if(w!==width||h!==height){width=w;height=h;camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();}
   const fit=Math.min(1.18,w*.82/(total+24),h*.115/baseSize);
   group.scale.setScalar(fit);group.position.set(0,h/2-Math.max(52,Math.min(86,h*.12)),0);
   letters.forEach(({mesh,x},i)=>{
    const phase=seconds*3+i*Math.PI;
    mesh.scale.setScalar(reduced?1:1-.0975*Math.cos(phase));
    mesh.position.set(x+(reduced?0:Math.sin(seconds*2.2+i*Math.PI)*3.5),reduced?0:Math.sin(seconds*2+i*.75)*4,0);
    mesh.rotation.set(-.10,reduced?-.12:-.12+Math.sin(phase)*.10,reduced?0:Math.sin(seconds*2+i*Math.PI)*.045);
   });
   const auto=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=auto;
  },
  dispose(){letters.forEach(({mesh,texture})=>{mesh.geometry.dispose();mesh.material.dispose();texture.dispose();});}
 };
}
