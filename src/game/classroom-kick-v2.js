import * as T from 'three';
import cryingFaceUrl from '../assets/kick/songi-crying.png';
import happyFaceUrl from '../assets/kick/songi-star-happy.png';
import {createJonggangTitle} from '../models/jonggang-title.js';
import {createKickClassroom} from '../models/kick-classroom.js';
import {createProfessor} from '../models/professor.js';
import {createSongiOTL} from '../models/songi-otl.js';
import {createSongiTearyFace} from '../models/songi-teary-face.js';
import {createSongi} from '../models/songi.js';
import {clapSledRider,resetSledClap} from '../models/sled.js';
import {createSledParty} from '../models/sled-party.js';
import {recordStamp,syncStampIdentity} from './stamp-storage.js';
import {supabase} from '../lib/supabase.js';
import {createKickTimingGame,targetPosition,TARGET_MIN_Y,TARGET_MAX_Y,KICK_V2_CONTACT_MS,KICK_V2_ROUND_MS,kickSuccessReady} from './classroom-kick-v2-timing.js';

export function startClassroomKickV2(game,{preview=false}={}){
 game.replaceChildren();
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const canvas=document.createElement('canvas'),ui=document.createElement('div'),style=document.createElement('style');
 canvas.style.cssText='display:block;width:100%;height:100%;touch-action:manipulation';
 style.textContent=`.kick-v2-ui{position:absolute;inset:0;pointer-events:none;color:#665078;font-family:ui-rounded,'Apple SD Gothic Neo',sans-serif}.kick-v2-ui button,.kick-v2-ui a{pointer-events:auto}.kick-v2-top{position:absolute;top:max(16px,env(safe-area-inset-top));left:16px;right:16px;display:flex;align-items:center;justify-content:space-between;gap:12px}.kick-v2-ui a{color:#665078;background:#fffaf6e8;border-radius:22px;padding:9px 13px;text-decoration:none;font-size:13px}.kick-v2-lives{display:flex;align-items:center;gap:3px;background:#fffaf6e8;border-radius:22px;padding:6px 10px}.kick-v2-attempt{display:flex;align-items:center;justify-content:center;width:44px;height:38px}.kick-v2-attempt img{display:block;width:44px;height:38px;object-fit:contain}.kick-v2-attempt-dot{width:8px;height:8px;border-radius:50%;background:#c4acd9}.kick-v2-instruction{position:absolute;top:77px;left:16px;right:16px;text-align:center;font-size:18px;font-weight:800;line-height:1.6}.kick-v2-instruction{width:max-content;max-width:calc(100% - 32px);box-sizing:border-box;margin:0 auto;padding:9px 16px;border-radius:18px;background:#fffaf6ed}.kick-v2-instruction small{display:block;font-size:12px;font-weight:600}.kick-v2-bottom{position:absolute;bottom:max(24px,env(safe-area-inset-bottom));left:16px;right:16px;display:flex;align-items:center;flex-direction:column;gap:10px}.kick-v2-ui button{cursor:pointer;border:2px solid white;border-radius:999px;padding:13px 36px;background:#79569d;color:white;font:800 19px ui-rounded,system-ui;box-shadow:0 5px 18px #4c36552a}.kick-v2-ui button:disabled{opacity:.55;cursor:default}.kick-v2-ui button:focus-visible,.kick-v2-ui a:focus-visible{outline:3px solid #d2a966;outline-offset:3px}.kick-v2-speech{position:absolute;z-index:2;left:50%;top:23%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 48px);padding:14px 24px;border:2px solid #d7c4e7;border-radius:23px;background:#fffdf8;color:#66447f;font-size:28px;font-weight:900;text-align:center;box-shadow:0 6px 24px #503e6324}.kick-v2-speech:after{content:'';position:absolute;top:100%;left:50%;transform:translateX(-50%);border:9px solid transparent;border-top-color:#fffdf8}.kick-v2-result{display:flex;gap:10px;width:min(100%,440px)}.kick-v2-result button,.kick-v2-result a{box-sizing:border-box;flex:1;display:flex;align-items:center;justify-content:center;min-height:52px;padding:12px 8px;border:2px solid white;border-radius:999px;font:800 15px ui-rounded,system-ui;text-align:center;box-shadow:0 5px 18px #4c36552a}.kick-v2-top[hidden]{display:none}.kick-v2-result[hidden],.kick-v2-speech[hidden]{display:none}@media(max-height:500px){.kick-v2-instruction{top:55px;font-size:15px}.kick-v2-bottom{bottom:12px}.kick-v2-ui button{padding:8px 26px}.kick-v2-speech{top:26%;font-size:22px}}`;
 ui.className='kick-v2-ui';ui.innerHTML=`<div class="kick-v2-top"><a href="/">캠퍼스로</a><span class="kick-v2-lives" aria-label="남은 기회 3번"></span></div><div class="kick-v2-instruction">종강 타이밍을 잡으세요.<small>클릭 · 터치 · Space로 멈추기</small></div><div class="kick-v2-speech" role="status" hidden></div><div class="kick-v2-bottom"><button type="button" data-stop>지금!</button><div class="kick-v2-result" hidden><a href="/">캠퍼스로 돌아가기</a><button type="button" data-retry>재수강하기</button></div></div>`;
 game.append(style,canvas,ui);
 const stopButton=ui.querySelector('[data-stop]'),lives=ui.querySelector('.kick-v2-lives'),speech=ui.querySelector('.kick-v2-speech'),instruction=ui.querySelector('.kick-v2-instruction'),result=ui.querySelector('.kick-v2-result');
 function renderAttempts(misses=0,success=false){
  lives.innerHTML=Array.from({length:3},(_,i)=>{
   const state=i<misses?'failed':success&&i===misses?'success':'unused';
   const content=state==='unused'?'<i class="kick-v2-attempt-dot" aria-hidden="true"></i>':`<img src="${state==='failed'?cryingFaceUrl:happyFaceUrl}" alt="${i+1}번째 시도 ${state==='failed'?'실패':'성공'}">`;
   return `<span class="kick-v2-attempt" data-attempt="${state}">${content}</span>`;
  }).join('');
  lives.setAttribute('aria-label',success?`${misses+1}번째 시도 성공`:`남은 기회 ${3-misses}번`);
 }
 renderAttempts();
 const scene=new T.Scene();scene.background=new T.Color('#eee5ed');
 const camera=new T.PerspectiveCamera(40,1,.05,80),renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;
 const successTitle=createJonggangTitle(renderer,reduced);
 scene.add(new T.HemisphereLight('#fff8ed','#8c7b91',2.5));const light=new T.DirectionalLight('#fff2d7',2.6);light.position.set(5,9,7);scene.add(light);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.9,flatShading:true});
 const floor=new T.Mesh(new T.PlaneGeometry(30,30),mat('#d5bea4'));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;scene.add(floor);
 const updateClassroom=createKickClassroom(scene);updateClassroom(Date.now());
 const woman=Math.random()<.5,professor=createProfessor(woman?'woman':'man'),targetMaxY=woman?.74:TARGET_MAX_Y;scene.add(professor);
 const songi=createSongi();songi.position.set(-1.7,.03,1.8);songi.rotation.y=Math.PI;songi.visible=false;scene.add(songi);
 const party=createSledParty(songi);
 const poseFailure=createSongiOTL(songi);
 const setFailureFace=createSongiTearyFace(songi);
 const endingWalkMs=900,endingWalkStart=songi.position.clone(),endingWalkEnd=endingWalkStart.clone().add(new T.Vector3(-.768,0,.64).multiplyScalar(2.2));
 const failureWalkDirection=new T.Vector3(.17,0,.985).normalize(),failureWalkEnd=endingWalkStart.clone().addScaledVector(failureWalkDirection,2.2);
 // The moving marker and boundaries use the same heights as the timing rules.
 const boundaries=new T.Group();scene.add(boundaries);
 const lineMat=new T.LineBasicMaterial({color:'#fff4cf',transparent:true,opacity:.95,depthTest:false});
 for(const [lo,hi,color] of [[0,.25,'#e6a7b4'],[.25,.7,'#9bcbb5'],[.7,1,'#b9a3d5']]){const y=TARGET_MIN_Y+(lo+hi)/2*(targetMaxY-TARGET_MIN_Y);const band=new T.Mesh(new T.BoxGeometry(.018,(hi-lo)*(targetMaxY-TARGET_MIN_Y),.72),new T.MeshBasicMaterial({color,transparent:true,opacity:.14,depthTest:false}));band.position.set(.53,y,.12);band.renderOrder=2;boundaries.add(band);}
 for(const p of [0,.25,.7,1]){const y=TARGET_MIN_Y+p*(targetMaxY-TARGET_MIN_Y);const curve=new T.LineCurve3(new T.Vector3(.54,y,-.25),new T.Vector3(.54,y,.55));const line=new T.Mesh(new T.TubeGeometry(curve,1,.004,4,false),new T.MeshBasicMaterial({color:lineMat.color,transparent:true,opacity:.9,depthTest:false}));line.renderOrder=3;boundaries.add(line);}
 const marker=new T.Group();scene.add(marker);
 const ring=new T.Mesh(new T.TorusGeometry(.115,.021,6,28),new T.MeshBasicMaterial({color:'#db866b',depthTest:false}));ring.renderOrder=4;marker.add(ring);
 const dot=new T.Mesh(new T.SphereGeometry(.037,8,6),new T.MeshBasicMaterial({color:'#db866b',depthTest:false}));marker.add(dot);
 // Use intact avatar meshes. The opaque outfit stays beyond the left edge;
 // the kicking hip meets its front hem without clipping any materials.
 const shoe=new T.Group();scene.add(shoe);
 const kickingLeg=songi.userData.parts.leg1.clone(true);
 kickingLeg.position.set(0,0,0);kickingLeg.rotation.set(0,0,0);shoe.add(kickingLeg);
 const kickOutfit=new T.Group();scene.add(kickOutfit);
 const dress=songi.userData.parts.body.clone();dress.position.set(0,.55,.62);kickOutfit.add(dress);
 const sourceHem=songi.children.find(child=>child.isMesh&&child.geometry.type==='TorusGeometry'&&Math.abs(child.position.y-1.1)<.001);
 if(sourceHem){const hem=sourceHem.clone();hem.position.set(0,0,.62);kickOutfit.add(hem);}
 const standingLeg=songi.userData.parts.leg0.clone(true);
 standingLeg.position.set(0,0,.62);standingLeg.rotation.set(0,Math.PI,0);kickOutfit.add(standingLeg);
 const toeForward=new T.Vector3(0,0,-1),toeWorldRotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),inverseHip=new T.Quaternion(),toeOffset=new T.Vector3();
 const sourceFoot=new T.Vector3(0,-.72,0),contactOffset=new T.Vector3(),contactRotation=new T.Quaternion(),restRotation=new T.Quaternion(),chamberRotation=new T.Quaternion(),sideTurn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-1.15);
 function poseKick(age,targetY){
  const dy=targetY-.94,dx=.12,dz=-Math.sqrt(Math.max(.01,sourceFoot.lengthSq()-dy*dy-dx*dx));
  contactOffset.set(dx,dy,dz);contactRotation.setFromUnitVectors(sourceFoot.clone().normalize(),contactOffset.clone().normalize());
  // Lift once into a chambered pose, then sweep sideways around the hip.
  // Keep the ankle angle steady through the strike instead of pointing the toe.
  chamberRotation.copy(sideTurn).multiply(contactRotation);
  shoe.position.set(.54,targetY,.58).sub(contactOffset);
  if(age<240)shoe.quaternion.slerpQuaternions(restRotation,chamberRotation,T.MathUtils.smoothstep(age,30,240));
  else if(age<=800)shoe.quaternion.slerpQuaternions(chamberRotation,contactRotation,T.MathUtils.smoothstep(age,240,KICK_V2_CONTACT_MS));
  else if(age<1120)shoe.quaternion.slerpQuaternions(contactRotation,chamberRotation,T.MathUtils.smoothstep(age,800,1120));
  else shoe.quaternion.slerpQuaternions(chamberRotation,restRotation,T.MathUtils.smoothstep(age,1120,1450));
  // Keep the original slipper's long toe ahead of the ankle, facing the professor.
  inverseHip.copy(shoe.quaternion).invert();
  const slipper=kickingLeg.children[1];
  slipper.quaternion.copy(inverseHip).multiply(toeWorldRotation);
  toeOffset.copy(toeForward).applyQuaternion(inverseHip).multiplyScalar(.095);
  slipper.position.set(0,-.72,0).add(toeOffset);
  kickOutfit.position.copy(shoe.position);
 }
 let previewMode='basic',previewStarted=0;
 if(preview){
  ui.hidden=true;
  const controls=document.createElement('div');controls.className='kick-preview-controls';
  controls.style.cssText='position:absolute;bottom:16px;left:50%;transform:translateX(-50%);display:flex;gap:8px;padding:8px;background:#fffaf8ed;border-radius:20px;white-space:nowrap';
  controls.innerHTML='<button data-pose="basic" aria-pressed="true">기본</button><button data-pose="impact" aria-pressed="false">타격</button><button data-pose="play" aria-pressed="false">동작 재생</button><button data-pose="failure" aria-pressed="false">실패 엔딩</button>';
  style.textContent+=' .kick-preview-controls button{padding:10px 16px;border:0;border-radius:14px;background:#eee3f5;color:#665078;font:700 14px system-ui;cursor:pointer}.kick-preview-controls button[aria-pressed=true]{background:#79569d;color:white}';
  controls.addEventListener('click',event=>{const button=event.target.closest('[data-pose]');if(!button)return;if(endingStart){location.reload();return;}previewMode=button.dataset.pose;previewStarted=performance.now();if(previewMode==='failure'){controls.hidden=true;controls.style.display='none';ui.hidden=false;for(let i=0;i<3;i++){timing.stop(0);timing.contact();if(i<2)timing.retry();}finish(false,previewStarted);}for(const item of controls.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===button));});game.append(controls);
 }
 const flash=new T.Mesh(new T.RingGeometry(.14,.19,24),new T.MeshBasicMaterial({color:'#ffe099',transparent:true,opacity:0,depthTest:false,side:T.DoubleSide}));scene.add(flash);flash.renderOrder=5;
 const timing=createKickTimingGame();let aimStart=performance.now(),kickStart=0,endingStart=0,contacted=false,successContactAt=null,active=true,frameId=0,playerId=null;
 supabase?.auth.getSession().then(({data})=>{if(!active)return;playerId=data.session?.user?.id||null;syncStampIdentity(playerId);}).catch(()=>{});
 const closeCamera=new T.Vector3(),closeTarget=new T.Vector3(.25,woman?.52:.7,.15),endCamera=new T.Vector3(),endTarget=new T.Vector3();
 function resize(){const {width,height}=game.getBoundingClientRect();renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();const distance=camera.aspect<.7?4.8:3.65;closeCamera.set(distance,woman?1.05:1.3,1.35);if(!endingStart){camera.position.copy(closeCamera);camera.lookAt(closeTarget);}else fitEnding();}
 addEventListener('resize',resize);resize();
 function fitEnding(){const savedPosition=songi.position.clone();songi.position.copy(timing.state.phase==='failure'?failureWalkEnd:endingWalkEnd);const bounds=new T.Box3().setFromObject(professor).union(new T.Box3().setFromObject(songi)),sphere=bounds.getBoundingSphere(new T.Sphere());endTarget.copy(sphere.center);const half=Math.min(T.MathUtils.degToRad(camera.fov/2),Math.atan(Math.tan(T.MathUtils.degToRad(camera.fov/2))*camera.aspect));endCamera.copy(endTarget).addScaledVector(new T.Vector3(1,.33,1.2).normalize(),sphere.radius/Math.sin(half)*1.1);endTarget.y+=.65;songi.position.copy(savedPosition);songi.updateMatrixWorld(true);}
 function showSpeech(text){speech.textContent=text;speech.hidden=false;}
 function stop(){if(preview)return;if(!timing.stop(targetPosition(performance.now()-aimStart)))return;kickStart=performance.now();contacted=false;stopButton.disabled=true;instruction.hidden=true;shoe.visible=true;}
 stopButton.addEventListener('click',stop);canvas.addEventListener('pointerdown',e=>{if(e.isPrimary)stop();});
 const keydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)stop();}};addEventListener('keydown',keydown);
 ui.querySelector('[data-retry]').onclick=()=>location.reload();
 function finish(success,now){ui.querySelector('[data-retry]').textContent=success?'개강하기':'재수강하기';endingStart=now;ui.querySelector('.kick-v2-top').hidden=true;stopButton.hidden=true;instruction.hidden=true;marker.visible=false;boundaries.visible=false;songi.visible=true;shoe.visible=false;fitEnding();
  professor.userData.setExpression('fear',now/1000);
  if(success){const announcement=document.createElement('h1');announcement.textContent='종강했어요!';announcement.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';announcement.setAttribute('role','status');ui.append(announcement);showSpeech('종강이야!');recordStamp('kick',playerId);}
  else showSpeech('학생 F입니다!');
 }
 function tick(now){if(!active)return;updateClassroom(Date.now());
  if(preview&&previewMode!=='failure'){const age=previewMode==='basic'?0:previewMode==='impact'?KICK_V2_CONTACT_MS:(now-previewStarted)%2400;poseKick(age,TARGET_MIN_Y+.5*(targetMaxY-TARGET_MIN_Y));shoe.visible=kickOutfit.visible=true;marker.visible=boundaries.visible=false;camera.position.copy(closeCamera);camera.lookAt(closeTarget);renderer.render(scene,camera);frameId=requestAnimationFrame(tick);return;}
  const state=timing.state;
  if(state.phase==='aiming')poseKick(0,TARGET_MIN_Y+.5*(targetMaxY-TARGET_MIN_Y));
  const position=state.phase==='aiming'?targetPosition(now-aimStart):state.position;
  marker.position.set(.52,TARGET_MIN_Y+position*(targetMaxY-TARGET_MIN_Y),.31);marker.quaternion.copy(camera.quaternion);
  if(kickStart&&!endingStart){const age=(successContactAt===null?now:successContactAt)-kickStart,targetY=TARGET_MIN_Y+state.position*(targetMaxY-TARGET_MIN_Y);
   poseKick(age,targetY);
   if(age>=KICK_V2_CONTACT_MS&&!contacted){contacted=true;const hit=timing.contact();professor.userData.setExpression('fear',now/1000);showSpeech(hit.zone==='knee'?'무릎이야!':hit.zone==='ankle'?'발목이야!':'종강이야!');renderAttempts(hit.misses,hit.phase==='success');flash.position.copy(marker.position);flash.quaternion.copy(camera.quaternion);if(hit.phase==='success'){successContactAt=now;marker.visible=false;boundaries.visible=false;}}
   if(contacted){const reaction=Math.max(0,1-(age-KICK_V2_CONTACT_MS)/600);professor.position.y=reduced?0:Math.abs(Math.sin((age-KICK_V2_CONTACT_MS)*.016))*.12*reaction;professor.userData.limbs.legs[1].rotation.x=-.18*reaction;flash.material.opacity=Math.max(0,.9-(age-KICK_V2_CONTACT_MS)/180);}
   if(successContactAt===null&&age>=KICK_V2_ROUND_MS){shoe.visible=true;professor.position.y=0;professor.userData.limbs.legs[1].rotation.x=0;if(timing.state.phase==='failure')finish(false,now);else{timing.retry();kickStart=0;aimStart=now;speech.hidden=true;stopButton.disabled=false;instruction.hidden=false;professor.userData.setExpression('calm');}}
  }
  if(!endingStart&&kickSuccessReady(successContactAt,now))finish(true,now);
  if(endingStart){const age=now-endingStart,t=reduced?1:Math.min(1,age/650),ease=t*t*(3-2*t);camera.position.lerpVectors(closeCamera,endCamera,ease);const look=closeTarget.clone().lerp(endTarget,ease);camera.lookAt(look);const facingCamera=Math.atan2(endCamera.x-songi.position.x,endCamera.z-songi.position.z);
   if(timing.state.phase==='success'){
    const walking=age<endingWalkMs,celebrationAge=Math.max(0,age-endingWalkMs),parts=songi.userData.parts;
    songi.position.lerpVectors(endingWalkStart,endingWalkEnd,T.MathUtils.smoothstep(age,0,endingWalkMs));
    const walkYaw=Math.atan2(-.768,.64),turn=T.MathUtils.smoothstep(age,endingWalkMs,endingWalkMs+180);
    songi.rotation.y=walkYaw+Math.atan2(Math.sin(facingCamera-walkYaw),Math.cos(facingCamera-walkYaw))*turn;
    songi.userData.animate?.(now/1000,!walking&&celebrationAge<3000?'win':'idle',0);
    if(walking){const stride=reduced?0:Math.sin(age/endingWalkMs*Math.PI*2);parts.leg0.rotation.x=stride*.55;parts.leg1.rotation.x=-stride*.55;parts.arm0.rotation.x=-stride*.35;parts.arm1.rotation.x=stride*.35;songi.position.y=.03+Math.abs(stride)*.05;party.update(-1);}
    else{songi.position.y=.03;parts.leg0.rotation.x=parts.leg1.rotation.x=0;if(celebrationAge<3000)clapSledRider(parts,celebrationAge/1000);else resetSledClap(parts);party.update(reduced?-1:celebrationAge/1000);}
   }
   else{
    const parts=songi.userData.parts,walking=age<endingWalkMs;
    songi.position.lerpVectors(endingWalkStart,failureWalkEnd,T.MathUtils.smoothstep(age,0,endingWalkMs));songi.rotation.y=Math.atan2(failureWalkDirection.x,failureWalkDirection.z);songi.rotation.x=0;
    songi.userData.animate?.(now/1000,'idle',0);
    setFailureFace(true);
    if(walking){const stride=reduced?0:Math.sin(age/endingWalkMs*Math.PI*2);parts.leg0.rotation.x=stride*.55;parts.leg1.rotation.x=-stride*.55;parts.arm0.rotation.x=-stride*.35;parts.arm1.rotation.x=stride*.35;songi.position.y=.03+Math.abs(stride)*.05;}
    else{parts.arm0.rotation.x=parts.arm1.rotation.x=0;poseFailure((age-endingWalkMs)/1000);}
   }
   const bubbleAnchor=new T.Vector3(0,4.45,0).applyMatrix4(professor.matrixWorld).project(camera);speech.style.left=`${Math.max(20,Math.min(80,(bubbleAnchor.x+1)*50))}%`;speech.style.top=`${Math.max(110,(1-bubbleAnchor.y)*.5*game.clientHeight)}px`;speech.style.transform='translate(-50%,-100%)';if(age>endingWalkMs+(timing.state.phase==='success'?800:1200))result.hidden=false;
  }else{camera.position.copy(closeCamera);camera.lookAt(closeTarget);}
  shoe.visible=kickOutfit.visible=!endingStart;flash.material.opacity=endingStart?0:flash.material.opacity;renderer.render(scene,camera);if(endingStart&&timing.state.phase==='success')successTitle.render(game.clientWidth,game.clientHeight,(now-endingStart)/1000);frameId=requestAnimationFrame(tick);
 }
 frameId=requestAnimationFrame(tick);
 const cleanup=()=>{active=false;cancelAnimationFrame(frameId);removeEventListener('resize',resize);removeEventListener('keydown',keydown);successTitle.dispose();renderer.dispose();};addEventListener('pagehide',cleanup,{once:true});
 return cleanup;
}
