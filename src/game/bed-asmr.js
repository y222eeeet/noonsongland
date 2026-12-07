const TRACKS = {
 rain: {label:'빗소리', url:`${import.meta.env.BASE_URL}asmr/rain.mp3`, gain:.3},
 fire: {label:'장작소리', url:`${import.meta.env.BASE_URL}asmr/fire.mp3`, gain:1.7},
};

export function createBedAsmr(game){
 const button=document.createElement('button'),panel=document.createElement('section');
 button.type='button';button.hidden=true;button.textContent='ASMR 듣기';
 button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','bed-asmr-panel');
 button.style.cssText="position:absolute;z-index:9;top:max(18px,env(safe-area-inset-top));right:14px;padding:10px 14px;border:2px solid #fff;border-radius:999px;background:#a98ad0;color:#fff;font:800 13px ui-rounded,'Apple SD Gothic Neo',sans-serif;box-shadow:0 7px 18px #392e4444";
 panel.id='bed-asmr-panel';panel.hidden=true;panel.setAttribute('aria-label','ASMR 선택');
 panel.style.cssText="position:absolute;z-index:10;right:14px;top:max(68px,calc(env(safe-area-inset-top) + 50px));width:min(220px,calc(100% - 28px));padding:14px;border:1px solid #fff;border-radius:18px;background:#fffaf6f2;color:#5f5473;box-shadow:0 8px 24px #392e4444;font:700 13px ui-rounded,'Apple SD Gothic Neo',sans-serif";
 panel.innerHTML='<div style="font-size:14px;margin-bottom:9px">어떤 소리를 들을까?</div><div style="display:flex;gap:6px"><button type="button" data-track="rain">빗소리</button><button type="button" data-track="fire">장작소리</button></div><p data-status role="status" style="margin:10px 0 4px;font-size:12px">소리를 선택해줘</p><p data-timer style="margin:0 0 10px;font-size:12px">들은 시간 00:00:00</p><button type="button" data-stop>ASMR 중지</button>';
 panel.querySelectorAll('button').forEach(item=>item.style.cssText="flex:1;min-height:38px;padding:8px;border:1px solid #d7c6e7;border-radius:11px;background:#f0e8f8;color:#654c7c;font:700 13px ui-rounded,'Apple SD Gothic Neo',sans-serif;cursor:pointer");
 panel.querySelector('[data-stop]').style.width='100%';game.append(button,panel);
 const audio=new Audio();audio.preload='none';audio.loop=true;
 let audioContext=null,gainNode=null;
 function setTrackGain(gain){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!gainNode&&Context){
   audioContext=new Context();
   gainNode=audioContext.createGain();
   const limiter=audioContext.createDynamicsCompressor();
   limiter.threshold.value=-1.5;limiter.knee.value=0;limiter.ratio.value=20;
   limiter.attack.value=.003;limiter.release.value=.12;
   audioContext.createMediaElementSource(audio).connect(gainNode).connect(limiter).connect(audioContext.destination);
  }
  if(gainNode){gainNode.gain.value=gain;audio.volume=1;if(audioContext.state==='suspended')void audioContext.resume()}
  else audio.volume=Math.min(1,gain);
 }
 const status=panel.querySelector('[data-status]'),timer=panel.querySelector('[data-timer]');
 let sleeping=false,selected='',elapsed=0,startedAt=null,request=0;
 const elapsedNow=()=>elapsed+(startedAt===null?0:performance.now()-startedAt);
 function renderTime(){const seconds=Math.floor(elapsedNow()/1000),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60),secs=seconds%60;timer.textContent=`들은 시간 ${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(secs).padStart(2,'0')}`}
 function pauseClock(){if(startedAt!==null){elapsed+=performance.now()-startedAt;startedAt=null}renderTime()}
 function closePanel(){panel.hidden=true;button.setAttribute('aria-expanded','false')}
 function stop(){request++;pauseClock();audio.pause();audio.removeAttribute('src');audio.load();selected='';status.textContent='소리가 중지됐어';button.textContent='ASMR 듣기';panel.querySelectorAll('[data-track]').forEach(item=>item.setAttribute('aria-pressed','false'))}
 audio.addEventListener('playing',()=>{if(!sleeping||!selected){audio.pause();return}if(startedAt===null)startedAt=performance.now();status.textContent=`${TRACKS[selected].label} 재생 중`;renderTime()});
 audio.addEventListener('waiting',pauseClock);audio.addEventListener('pause',pauseClock);
 audio.addEventListener('error',()=>{if(!selected)return;pauseClock();status.textContent='소리를 불러오지 못했어. 다시 선택해줘.'});
 async function play(id){if(!sleeping||!TRACKS[id])return;const current=++request;pauseClock();audio.pause();selected=id;audio.src=TRACKS[id].url;audio.loop=true;status.textContent=`${TRACKS[id].label} 준비 중…`;button.textContent='ASMR 듣는 중';panel.querySelectorAll('[data-track]').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.track===id)));try{setTrackGain(TRACKS[id].gain);await audio.play()}catch{if(request===current){pauseClock();status.textContent='재생하지 못했어. 다시 선택해줘.';button.textContent='ASMR 듣기'}}}
 button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden))});
 panel.addEventListener('click',event=>{const track=event.target.closest('[data-track]');if(track)void play(track.dataset.track);else if(event.target.closest('[data-stop]'))stop()});
 setInterval(()=>{if(startedAt!==null)renderTime()},1000);
 addEventListener('pagehide',stop);
 function setSleeping(active){if(sleeping&&!active){stop();closePanel();elapsed=0;renderTime()}sleeping=active;button.hidden=!active;if(!active)closePanel()}
 return {setSleeping};
}
