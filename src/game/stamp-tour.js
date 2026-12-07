const files=import.meta.glob(['../assets/stamps/*-before-circle.svg','../assets/stamps/*-after-circle.svg','../assets/stamps/*-before-mono.png'],{eager:true,query:'?url',import:'default'});
export const STAMP_TOUR=[
 ['smoke','담타','흡연구역을 찾아 담타를 즐겨보세요.','smoking'],
 ['drink','병나발','병나발 버튼을 눌러 쭉 들이켜보세요.','chug'],
 ['matdam','맞담','담타 중인 다른 송이를 찾아\n맞담 신청을 보내보세요','matdam'],
 ['swim','입수','연못을 찾아 입수해보세요.','swim'],
 ['sky','하룰라라','하룰라라로 연결되는 포털을 찾아보세요.','harullara'],
 ['sled','썰매타기','명신언덕 눈썰매장을 찾아 썰매를 타보세요.','sled'],
 ['classroom','강의실 부수기','건물을 눌러 강의실 부수기에 도전하세요.','classroom'],
 ['kick','종강이야!','교수님 정강이를 차 종강을 앞당기세요.','kick']
];
export const STAMP_COMPLETE={smoke:'담배는 줄었고 구름은 늘었어요.',drink:'병나발로 찐하게 들이켰어요.',matdam:'처음 보는 송이와 연기로 친해졌어요.',swim:'일단 들어갔어요. 옷은 나중에 말려요.',sky:'아직 살아있는데 승천했어요.',sled:'내려오는 건 빨랐고\n올라가는 건 무빙워크가 했어요',classroom:'강의실을 부수고 교수님을 쫓아냈어요.',kick:'교수님 정강이를 차서 종강이 됐어요.',pocha:'배도 채우고 간도 일 시켰어요.'};
export const STAMP_TOUR_CSS=`
.songi-map-panel:not([hidden]){display:grid;grid-template-rows:auto minmax(0,1.25fr) minmax(0,.75fr);gap:10px;overflow:visible!important;box-sizing:border-box}
.songi-map-panel>header{margin-bottom:0!important}
.songi-map-panel>[data-map-surface]{width:auto!important;height:100%;max-width:100%;aspect-ratio:1620/971;justify-self:center;align-self:center;object-fit:contain}
.songi-map-panel>[data-map-surface]>img{width:100%!important;height:100%!important;object-fit:fill}
.songi-stamp-tour{min-height:0;width:var(--map-surface-width,100%);max-width:100%;justify-self:center;box-sizing:border-box;display:flex;flex-direction:column;margin-top:0!important;padding:10px!important}
.songi-stamp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:4px;min-height:0;flex:1;width:100%;max-width:840px;margin:8px auto 0}
.songi-stamp-cell{position:relative;min-height:0;min-width:0;display:flex;justify-content:center}
.songi-stamp{display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;height:100%;aspect-ratio:1;max-width:100%;padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent}
.songi-stamp img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
.songi-stamp[data-unearned] img[data-color-fallback]{filter:grayscale(1)}
.songi-stamp:focus-visible{outline:3px solid #9c78bc;outline-offset:2px}.songi-stamp:hover{background:#ffffff66}
.songi-stamp-bubble{position:absolute;z-index:8;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);width:max-content;max-width:min(260px,75vw);padding:10px 13px;border:1px solid #dbcbe8;border-radius:16px;background:#fffdfd;color:#665076;box-shadow:0 5px 18px #51405f26;font:700 13px/1.5 ui-rounded,'Apple SD Gothic Neo',sans-serif;white-space:pre-line;text-align:center;pointer-events:none;box-sizing:border-box}
.songi-stamp-bubble:after{content:'';position:absolute;top:100%;left:var(--stamp-arrow-x,50%);margin-left:-6px;border:6px solid transparent;border-top-color:#fffdfd}
@media(max-width:600px){.songi-map-panel:not([hidden]){padding:10px!important;gap:8px;grid-template-rows:auto minmax(0,1fr) minmax(0,1fr)}.songi-map-panel>[data-map-surface]{width:100%!important;height:auto;max-height:100%}.songi-stamp-bubble{max-width:calc(100vw - 32px);font-size:12px;white-space:nowrap}.songi-stamp-bubble#stamp-note-matdam{white-space:pre-line}}
@media(max-height:600px) and (min-aspect-ratio:17/10){.songi-map-panel:not([hidden]){grid-template-columns:minmax(0,1.35fr) minmax(0,.65fr);grid-template-rows:auto minmax(0,1fr)}.songi-map-panel>header{grid-column:1/-1}.songi-map-panel>[data-map-surface]{width:100%!important;height:auto;max-height:100%}.songi-stamp-tour{width:100%;height:100%;box-sizing:border-box}}
`;
function stampImageUrl(asset,collected){
 return files[`../assets/stamps/${asset}-${collected?'after-circle.svg':'before-mono.png'}`];
}
function fallbackStamp(name){
 const safe=name.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="none" stroke="#9277a4" stroke-width="3"/><circle cx="100" cy="100" r="80" fill="none" stroke="#9277a4" stroke-width="2"/><text x="100" y="108" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#806393">${safe}</text></svg>`);
}
function installStampImageFallback(container){
 if(container.dataset.stampImageFallback==='ready')return;
 container.dataset.stampImageFallback='ready';
 container.addEventListener('error',event=>{
  const image=event.target,button=image.closest?.('[data-stamp]');
  if(image.tagName!=='IMG'||!button)return;
  const entry=STAMP_TOUR.find(([id])=>id===button.dataset.stamp);
  if(!entry)return;
  if(button.hasAttribute('data-unearned')&&!image.hasAttribute('data-color-fallback')){
   image.setAttribute('data-color-fallback','');
   image.src=files[`../assets/stamps/${entry[3]}-before-circle.svg`]||fallbackStamp(entry[1]);
  }else if(!image.hasAttribute('data-final-fallback')){
   image.setAttribute('data-final-fallback','');
   image.removeAttribute('data-color-fallback');
   image.src=fallbackStamp(entry[1]);
  }
 },true);
}
export function stampTourMarkup(done,note='',activeId=''){
 const count=STAMP_TOUR.filter(([id])=>done.has(id)).length;
 return `<b style="font-size:15px">스탬프 투어 · ${count}/${STAMP_TOUR.length}</b><div class="songi-stamp-grid">${STAMP_TOUR.map(([id,name,,asset])=>{
 const collected=done.has(id),url=stampImageUrl(asset,collected)||fallbackStamp(name),active=id===activeId&&note;
 return `<div class="songi-stamp-cell">${active?`<div id="stamp-note-${id}" class="songi-stamp-bubble" role="status">${note}</div>`:''}<button type="button" class="songi-stamp" data-stamp="${id}" ${collected?'':'data-unearned'} ${active?`aria-describedby="stamp-note-${id}"`:''} aria-label="${name} · ${collected?'획득 완료':'아직 받지 않은 도장'}"><img src="${url}" data-source="${url}" alt="${name}" decoding="async" draggable="false" width="1254" height="1254"></button></div>`;
 }).join('')}</div>`;
}

// Keep existing images mounted when only the description or another stamp changes.
export function updateStampTour(container,done,note='',activeId=''){
 installStampImageFallback(container);
 if(!container.querySelector('.songi-stamp-grid')){container.innerHTML=stampTourMarkup(done,note,activeId);return}
 const count=STAMP_TOUR.filter(([id])=>done.has(id)).length;
 container.querySelector('b').textContent=`스탬프 투어 · ${count}/${STAMP_TOUR.length}`;
 container.querySelector('.songi-stamp-bubble')?.remove();
 for(const [id,name,,asset] of STAMP_TOUR){
  const button=container.querySelector(`[data-stamp="${id}"]`),collected=done.has(id);
  if(!button)continue;
  const image=button.querySelector('img'),url=stampImageUrl(asset,collected)||fallbackStamp(name);
  if(image.dataset.source!==url){image.dataset.source=url;image.removeAttribute('data-color-fallback');image.removeAttribute('data-final-fallback');image.setAttribute('src',url)}
  button.toggleAttribute('data-unearned',!collected);
  button.setAttribute('aria-label',`${name} · ${collected?'획득 완료':'아직 받지 않은 도장'}`);
  button.removeAttribute('aria-describedby');
  if(id===activeId&&note){
   const bubble=document.createElement('div');bubble.id=`stamp-note-${id}`;bubble.className='songi-stamp-bubble';
   bubble.setAttribute('role','status');bubble.textContent=note;button.before(bubble);button.setAttribute('aria-describedby',bubble.id);
  }
 }
}
