import * as T from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import lettering from '../assets/fonts/jonggang-title.json';
import jongImageUrl from '../assets/ending/jong-rounded.png';

// Real beveled geometry, drawn over the game with a screen-space camera.
export function createJonggangTitle(renderer,reduced){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,500);
 camera.position.z=150;
 scene.add(new T.HemisphereLight('#ffffff','#9e79b4',2));
 const light=new T.DirectionalLight('#fff7dc',3);light.position.set(-70,100,150);scene.add(light);
 const front=new T.MeshStandardMaterial({color:'#e5c4ff',roughness:.42,metalness:.06});
 const side=new T.MeshStandardMaterial({color:'#83539f',roughness:.55});
 const jongTexture=new T.TextureLoader().load(jongImageUrl);jongTexture.colorSpace=T.SRGBColorSpace;
 const jongMaterial=new T.MeshBasicMaterial({map:jongTexture,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 const group=new T.Group();scene.add(group);
 const baseSize=64,unit=baseSize/lettering.units,gap=7;
 const total=lettering.glyphs.reduce((sum,g)=>sum+g.advance*unit+gap,0)-gap;
 let cursor=-total/2;
 const letters=lettering.glyphs.map(g=>{
  const data=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${g.path}"/></svg>`);
  const shapes=data.paths.flatMap(path=>SVGLoader.createShapes(path));
  const geometry=new T.ExtrudeGeometry(shapes,{depth:7/unit,bevelEnabled:true,bevelThickness:1.1/unit,bevelSize:1/unit,bevelSegments:3,curveSegments:8});
  geometry.scale(unit,unit,unit);geometry.computeBoundingBox();
  const center=geometry.boundingBox.getCenter(new T.Vector3());geometry.translate(-center.x,-center.y,-center.z);
  let mesh;
  if(g.letter==='종'){const size=geometry.boundingBox.getSize(new T.Vector3());geometry.dispose();mesh=new T.Mesh(new T.PlaneGeometry(size.x,size.y),jongMaterial);}
  else mesh=new T.Mesh(geometry,[front,side]);
  const x=cursor+g.advance*unit/2;cursor+=g.advance*unit+gap;group.add(mesh);
  return {mesh,x};
 });
 let width=0,height=0;
 return {
  render(w,h,seconds){
   if(seconds<0)return;
   if(w!==width||h!==height){width=w;height=h;camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();}
   const fit=Math.min(1.18,w*.82/(total+24),h*.115/baseSize);
   group.scale.setScalar(fit);group.position.set(0,h/2-Math.max(52,Math.min(86,h*.12)),0);
   letters.forEach(({mesh,x},i)=>{
    const phase=seconds*3+i*Math.PI;
    const pulse=reduced?1:1-.13*Math.cos(phase);
    mesh.scale.setScalar(pulse);
    mesh.position.set(x+(reduced?0:Math.sin(seconds*2.2+i*Math.PI)*3.5),reduced?0:Math.sin(seconds*2+i*.75)*4,0);
    mesh.rotation.set(-.10,reduced?-.12:-.12+Math.sin(phase)*.10,reduced?0:Math.sin(seconds*2+i*Math.PI)*.045);
   });
   const auto=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=auto;
  },
  dispose(){letters.forEach(({mesh})=>mesh.geometry.dispose());front.dispose();side.dispose();jongMaterial.dispose();jongTexture.dispose();}
 };
}
