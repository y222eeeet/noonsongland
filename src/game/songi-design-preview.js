import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createSongi,applyBenchPose} from '../models/songi.js';
import {createSongiTearyFace} from '../models/songi-teary-face.js';
import {createSongiOTL} from '../models/songi-otl.js';
import {createRemoteActions} from './remote-actions.js';
import {createSled,SLED_RIDER_OFFSET,createSledMedal,clapSledRider} from '../models/sled.js';
import {createSledParty} from '../models/sled-party.js';
import {sampleClassroomSwing} from './classroom-swing.js';
import {getSkyRollFrame} from './sky-realm.js';
import {createBedMotion} from './bed-motion.js';

// Models are inspected locally; the kick entry embeds its existing preview.
const items=[
 ['표정','normal','기본 · 미소',4.8,'face'],
 ['표정','blink','눈 깜빡임',1,'face'],
 ['표정','inhale','들이쉬는 표정',4,'face'],
 ['표정','exhale','내쉬는 표정',4,'face'],
 ['표정','pink','숨 참기 · 붉은 얼굴',4,'face'],
 ['표정','gray','숨 참기 · 잿빛 얼굴',4,'face'],
 ['표정','happy','웃는 눈 · 활짝 웃음',4,'face'],
 ['표정','teary','그렁그렁 울상 · 새 시안',4,'face'],
 ['표정','oldcry','기존 실패 울상',4,'face'],
 ['캠퍼스','idle','서 있기',4.8,'body'],
 ['캠퍼스','walk','걷기',4,'body'],
 ['캠퍼스','bench','벤치 앉기',4,'body'],
 ['캠퍼스','sigh-in','한숨 · 들숨',12,'body'],
 ['캠퍼스','sigh-out','한숨 · 날숨',5,'body'],
 ['캠퍼스','smoke-idle','담타 · 대기',4,'body'],
 ['캠퍼스','smoke-in','담타 · 흡입',4,'body'],
 ['캠퍼스','smoke-out','담타 · 내뿜기',5,'body'],
 ['캠퍼스','bench-smoke','앉아서 담타',4,'body'],
 ['캠퍼스','drink-idle','병나발 · 대기',4,'body'],
 ['캠퍼스','drink','병나발 · 들이키기',5,'body'],
 ['캠퍼스','dizzy','병나발 · 헤롱헤롱',5,'body'],
 ['캠퍼스','swim','입수 · 수영 자세',5,'body'],
 ['하룰라라','sleep','누워서 잠자기',8,'body'],
 ['하룰라라','bed-in','침대에 눕기',5,'body'],
 ['하룰라라','bed-out','침대에서 일어나기',2.6,'body'],
 ['하룰라라','roll','데굴데굴 구르기',9.6,'body'],
 ['썰매 · 엔딩','sled','썰매 타기',5,'body'],
 ['썰매 · 엔딩','clap','완주 · 박수와 폭죽',5,'body'],
 ['강의실 · 엔딩','bat-idle','배트로 손바닥 치기',3,'body'],
 ['강의실 · 엔딩','bat-hit','양손 배트 타격',1.4,'body'],
 ['강의실 · 엔딩','victory','강의실 환호 · 3번 점프',5,'body'],
 ['강의실 · 엔딩','otl','실패 · 무릎 꿇고 OTL',5,'body'],
 ['강의실 · 엔딩','kick','종강이차기 · 실제 구도',5,'body'],
].map(([category,id,label,duration,view])=>({category,id,label,duration,view}));
const stage=document.querySelector('#stage'),catalog=document.querySelector('#catalog');
const scene=new T.Scene();scene.background=new T.Color('#eae2f0');
scene.add(new T.HemisphereLight('#fff7ee','#a293b5',2));
const light=new T.DirectionalLight('#fff5e5',2.5);light.position.set(-3,6,7);scene.add(light);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));stage.append(renderer.domElement);
const camera=new T.PerspectiveCamera(32,1,.1,100),controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.minDistance=2;controls.maxDistance=32;
const floor=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshStandardMaterial({color:'#e0d5e7',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;scene.add(floor);
const cache=new Map(),buttons=new Map();let current,active,time=0,paused=false,view='face',angle='front',event=1,iframe;
const timeline=document.querySelector('#timeline'),pauseButton=document.querySelector('#pause');
function makeBat(avatar){
 const bat=new T.Group();avatar.add(bat);
 const grip=new T.Mesh(new T.CylinderGeometry(.115,.135,.54,12),new T.MeshStandardMaterial({color:'#705043'}));
 const barrel=new T.Mesh(new T.CylinderGeometry(.25,.125,3.645-.26,12),new T.MeshStandardMaterial({color:'#c99361'}));barrel.position.y=(3.645+.26)/2;bat.add(grip,barrel);
 const gripPoint=new T.Vector3(),direction=new T.Vector3(),axis=new T.Vector3(0,1,0),reach=new T.Vector3();
 return (age,hitting)=>{
  if(hitting){const ms=Math.min(700,Math.max(0,(age-.25)*1000)),progress=ms<=200?.69*ms/200:T.MathUtils.lerp(.69,1,(ms-200)/500);sampleClassroomSwing(progress,gripPoint,direction);}
  else{const beat=age%1,lift=.38*T.MathUtils.smoothstep(beat,.48,.80)*(1-T.MathUtils.smoothstep(beat,.82,1));gripPoint.set(.97,1.9,1.19);direction.set(-Math.cos(lift),Math.sin(lift)+.045,.025).normalize();}
  bat.position.copy(gripPoint);bat.quaternion.setFromUnitVectors(axis,direction);
  for(const [i,arm] of [avatar.userData.parts.arm0,avatar.userData.parts.arm1].entries()){
   const target=hitting||i===1?gripPoint.clone().addScaledVector(direction,i===1?.13:-.13):new T.Vector3(-.94,1.74,1.24);
   reach.subVectors(target,arm.position);const hand=arm.children[0];hand.position.copy(reach).multiplyScalar(.56);hand.scale.y=reach.length()*.88/.68;hand.quaternion.setFromUnitVectors(axis,reach.normalize());
  }
 };
}
function createEntry(item){
 const group=new T.Group();scene.add(group);const avatar=createSongi();group.add(avatar);
 const entry={group,avatar};
 if(item.id==='teary')entry.teary=createSongiTearyFace(avatar);
 if(item.id==='otl')entry.otl=createSongiOTL(avatar);
 if(/^(sigh|smoke|drink|dizzy|bench-smoke)/.test(item.id))entry.effects=createRemoteActions(avatar,group);
 if(item.id.startsWith('bat-'))entry.bat=makeBat(avatar);
 if(['clap','victory'].includes(item.id)){entry.party=createSledParty(avatar);if(item.id==='clap')avatar.add(createSledMedal());}
 if(item.id==='sled'){entry.sled=createSled();group.add(entry.sled);}
 return entry;
}
function setCamera(preserveAngle=false){
 if(!current||current.id==='kick')return;
 const direction=camera.position.clone().sub(controls.target).normalize();
 const horizontal=['sleep','swim','roll'].includes(current.id),target=view==='face'?active.avatar.userData.parts.face.getWorldPosition(new T.Vector3()):horizontal?new T.Vector3(0,.9,-1.4):new T.Vector3(0,2.25,0);
 const wide=current.id.startsWith('bat-')||current.id.startsWith('bed-')?16:13;
 const distance=view==='face'?Math.max(6.5,4.7/camera.aspect):Math.max(wide,9/camera.aspect);
 const yaw=angle==='side'?Math.PI/2:angle==='quarter'?.5:0;
 const offset=preserveAngle&&direction.lengthSq()>0?direction.multiplyScalar(distance):new T.Vector3(Math.sin(yaw)*distance,distance*(horizontal?.55:.10),Math.cos(yaw)*distance);
 controls.target.copy(target);camera.position.copy(target).add(offset);controls.update();
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 document.querySelectorAll('[data-angle]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.angle===angle)));
}
function select(item){
 const preserveAngle=!!current;
 current=item;time=0;event++;paused=false;pauseButton.textContent='일시정지';view=item.view;
 for(const entry of cache.values())entry.group.visible=false;
 iframe?.remove();iframe=null;renderer.domElement.hidden=item.id==='kick';
 if(item.id==='kick'){
  iframe=document.createElement('iframe');iframe.title='종강이차기 실제 게임 모션 프리뷰';iframe.src='/classroom?mode=kick&preview=1';stage.append(iframe);active=null;
 }else{if(!cache.has(item.id))cache.set(item.id,createEntry(item));active=cache.get(item.id);active.group.visible=true;active.lastTime=undefined;pose(active,item,0,1/60);active.avatar.updateMatrixWorld(true);}
 document.querySelector('#title').textContent=item.label;
 document.querySelector('#note').textContent=item.id==='kick'?'기본 / 타격 / 동작 재생 / 실패 엔딩을 게임 프리뷰 안에서 선택하세요.':item.id==='teary'?'새 울상 시안 · 아직 게임에 적용 전':item.id==='oldcry'?'현재 실패 엔딩의 표정과 비교용':item.id==='bat-hit'?'현재 강의실의 타격 궤적 · 내려치기 0.2초 / 복귀 0.5초':'드래그로 각도를 바꾸거나 아래 시점 버튼으로 비교하세요.';
 for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(item.id===id));
 for(const element of document.querySelectorAll('.controls,.timeline'))element.hidden=item.id==='kick';
 setCamera(preserveAngle);
}
for(const category of new Set(items.map(i=>i.category))){
 const heading=document.createElement('h2');heading.textContent=category;catalog.append(heading);
 for(const item of items.filter(i=>i.category===category)){const button=document.createElement('button');button.textContent=item.label;button.onclick=()=>select(item);catalog.append(button);buttons.set(item.id,button);}
}
document.querySelector('#count').textContent=`${items.length}가지`;
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;setCamera(true);};
for(const b of document.querySelectorAll('[data-angle]'))b.onclick=()=>{angle=b.dataset.angle;setCamera();};
pauseButton.onclick=()=>{paused=!paused;pauseButton.textContent=paused?'재생':'일시정지';};
document.querySelector('#replay').onclick=()=>{time=0;event++;};
timeline.oninput=()=>{time=Number(timeline.value)*current.duration;event++;paused=true;pauseButton.textContent='재생';};
controls.addEventListener('start',()=>{angle='custom';document.querySelectorAll('[data-angle]').forEach(b=>b.setAttribute('aria-pressed','false'));});
new ResizeObserver(()=>{const {width,height}=stage.getBoundingClientRect();renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();setCamera(true);}).observe(stage);
function pose(entry,item,t,dt){
 const {avatar}=entry,p=avatar.userData.parts,id=item.id;
 if(!id.startsWith('bed-')){avatar.position.set(0,0,0);avatar.rotation.set(0,0,0);}avatar.scale.setScalar(1);
 const state=['inhale','pink','gray'].includes(id)?'inhale':id==='exhale'?'exhale':['happy','clap','victory'].includes(id)?'win':id==='sleep'?'sleep':'idle';
 avatar.userData.animate(id==='blink'?4.55:t,state,id==='gray'?12:id==='pink'?8:0);
 if(entry.teary)entry.teary(true);
 if(id==='oldcry'){p.eye0.scale.y=p.eye1.scale.y=.25;p.mouth.rotation.z=Math.PI;}
 if(entry.effects){
  const smoke=id.includes('smoke'),drink=id.startsWith('drink')||id==='dizzy',phase=id.endsWith('-in')?'inhale':id.endsWith('-out')?'exhale':'idle';
  entry.effects.update({realm:'campus',rotation:0,action:smoke||drink?'idle':phase,held:phase==='inhale'?t:0,
   sighEvent:id==='sigh-out'?event:0,sighAge:t,sighVisual:{origin:[0,2.65,1],rotation:0,puff:.1,profile:{count:10,scale:1.4,opacity:.53}},
   smoking:smoke,smokePhase:phase,smokeEvent:smoke&&phase==='exhale'?event:0,smokeAge:t,smokeHeld:3,smokeBurn:phase==='inhale'?Math.max(.2,1-t*.12):1,
   drinking:drink,drinkPhase:id==='drink'?'drink':id==='dizzy'?'dizzy':'idle',drinkAge:t},t*1000,0,dt);
 }
 if(id==='walk'){const swing=Math.sin(t*11)*.55;p.arm0.rotation.x=p.leg1.rotation.x=swing;p.arm1.rotation.x=p.leg0.rotation.x=-swing;}
 if(id==='bench'||id==='bench-smoke')applyBenchPose(avatar,1.02);
 if(id==='swim'){avatar.rotation.set(-Math.PI/2,0,Math.sin(t*2)*.08);avatar.position.set(0,.8,1.8);p.arm0.rotation.x=.34;p.arm1.rotation.x=-.34;p.leg0.rotation.x=p.leg1.rotation.x=.72;}
 if(id==='sleep'){avatar.rotation.x=-Math.PI/2;avatar.position.set(0,.84,2.25);}
 if(id.startsWith('bed-')){
  if(entry.lastTime===undefined||t<entry.lastTime){
   const leaving=id==='bed-out';avatar.userData.skyPose='idle';avatar.position.set(leaving?0:-2.3,leaving?.84:0,leaving?2.25:4.2);avatar.rotation.set(leaving?-Math.PI/2:0,0,0);
   entry.bed=createBedMotion(avatar,0,()=>{});entry.bed[leaving?'leave':'enter']({x:0,z:0,worldY:0},0);
  }
  entry.bed.update(t*1000);entry.lastTime=t;
 }
 if(id==='roll'){const frame=getSkyRollFrame(0,t*1000),direction=[1,-1,-1,1][frame.leg],start=[0,4.6,0,-4.6][frame.leg],end=[4.6,0,-4.6,0][frame.leg];avatar.rotation.set(-Math.PI/2,0,0);avatar.rotateY(direction*frame.progress*Math.PI*2);avatar.position.set(start+(end-start)*frame.progress,.72,0).sub(new T.Vector3(0,2.25,0).applyQuaternion(avatar.quaternion));}
 if(id==='sled'){avatar.position.set(0,SLED_RIDER_OFFSET,-.35);p.leg0.rotation.x=p.leg1.rotation.x=-1.72;p.arm0.rotation.x=p.arm1.rotation.x=-.58;}
 if(id==='clap')clapSledRider(p,t);
 if(id==='victory')avatar.position.y=t<.9?Math.sin(Math.PI*(t%.3)/.3)*.62:0;
 entry.party?.update(t);entry.bat?.(t,id==='bat-hit');entry.otl?.(t);
}
select(items.find(i=>i.id==='teary'));
let previous=performance.now();
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.05,(now-previous)/1000);previous=now;
 if(current.id==='kick')return;
 if(!paused){time+=dt*Number(document.querySelector('#speed').value);if(time>current.duration){if(document.querySelector('#loop').checked){time%=current.duration;event++;}else{time=current.duration;paused=true;pauseButton.textContent='재생';}}}
 pose(active,current,time,paused?1:dt);controls.update();renderer.render(scene,camera);
 timeline.value=time/current.duration;document.querySelector('#time').textContent=`${time.toFixed(1)} / ${current.duration}초`;
});
