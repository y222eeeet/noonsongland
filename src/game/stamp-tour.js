const files=import.meta.glob('../assets/stamps/*-circle.svg',{eager:true,query:'?url',import:'default'});
export const STAMP_TOUR=[
 ['smoke','담타','흡연구역에서 담타를 열고 첫 흡입을 해보세요.','smoking'],
 ['drink','병나발','병나발로 한 번 들이켜 보세요.','chug'],
 ['matdam','맞담','담타 중인 다른 송이에게 맞담을 신청해 보세요.','matdam'],
 ['swim','입수','연못을 클릭해 입수해 보세요.','swim'],
 ['sky','하룰라라','하늘나라 포털을 클릭해 올라가 보세요.','harullara'],
 ['sled','썰매타기','2층 눈밭에서 썰매를 완주해 보세요.','sled'],
 ['classroom','강의실 부수기','건물을 클릭해 강의실 부수기에 도전해 보세요.','classroom'],
 ['kick','종강이야!','교수님 정강이 차기 콘텐츠의 도장이에요.','kick'],
 ['pocha','송이포차','송이포차 이용 콘텐츠의 도장이에요.','pocha']
];
export const STAMP_TOUR_CSS=`.songi-stamp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(5px,1.5vw,18px);max-width:840px;margin:12px auto 0}.songi-stamp{display:flex;align-items:center;justify-content:center;min-width:0;padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent}.songi-stamp img{display:block;width:100%;max-width:220px;height:auto;aspect-ratio:1;object-fit:contain;pointer-events:none}.songi-stamp:focus-visible{outline:3px solid #9c78bc;outline-offset:2px}.songi-stamp:hover{background:#ffffff66}`;
export function stampTourMarkup(done,note=''){
 const count=STAMP_TOUR.filter(([id])=>done.has(id)).length;
 return `<b style="font-size:15px">스탬프 투어 · ${count}/${STAMP_TOUR.length}</b>${note?`<p role="status" style="margin:6px 0;color:#76538f;font-size:12px;line-height:1.45">${note}</p>`:''}<div class="songi-stamp-grid">${STAMP_TOUR.map(([id,name,,asset])=>{
 const collected=done.has(id),url=files[`../assets/stamps/${asset}-${collected?'after':'before'}-circle.svg`];
 return `<button type="button" class="songi-stamp" data-stamp="${id}" aria-label="${name} · ${collected?'획득 완료':'아직 받지 않은 도장'}"><img src="${url}" alt="${name}" loading="lazy" draggable="false" width="1254" height="1254"></button>`;
 }).join('')}</div>`;
}
