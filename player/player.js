/* iPod Classic player — moved verbatim from the original index.html (see backup/index.original.html).
   Christmas-edition changes are marked [Christmas edition]. */
{
/* ───────── Album & track config ─────────
   [Christmas edition] Albums, tracks and paths now live in config.js (CONFIG.albums / CONFIG.artist).
   Replace an MP3 under the same file name; track length is read from the file itself. */
const ALBUMS=window.CONFIG.albums;
const ARTIST=window.CONFIG.artist;
const ALL=ALBUMS.flatMap((a,ai)=>a.tracks.map((t,ti)=>({...t,ai,ti})));
/* Track lengths come from each MP3's own metadata (no hard-coded durations). */
const DUR=ALL.map(()=>NaN);
ALL.forEach((t,i)=>{const m=new Audio();m.preload='metadata';m.addEventListener('loadedmetadata',()=>{if(isFinite(m.duration))DUR[i]=m.duration},{once:true});m.src=t.src});
const PRE=ALL.map(t=>{const i=new Image();i.decoding="async";i.src=t.cover;return i});

/* ───────── Player state ───────── */
const $=s=>document.querySelector(s);
const view=$('#view'),ttl=$('#ttl'),st=$('#st'),ctr=$('#ctr'),wheel=$('#wheel');
const audio=new Audio();audio.preload='auto';
/* [Christmas edition] expose the audio element so the letter cue can follow playback (read-only use) */
window.PLAYER={audio};
let cur=-1,stack=[],scrubT=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>{if(!isFinite(s))return '--:--';s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const ICON={play:'<svg viewBox="0 0 10 10"><path d="M1 0v10l9-5z" fill="#2e7fd3"/></svg>',pause:'<svg viewBox="0 0 10 10"><rect x="1" width="3" height="10" fill="#2e7fd3"/><rect x="6" width="3" height="10" fill="#2e7fd3"/></svg>'};

function rootMenu(){const it=ALBUMS.map((a,i)=>({label:a.title,go:()=>push(albumMenu(i))}));
 it.push({label:'Play All',go:()=>{play(0);push({type:'np'})}});
 return {type:'menu',title:'Christmas',items:it,sel:0,dyn:true}}
function albumMenu(ai){const a=ALBUMS[ai];return {type:'menu',title:a.short,sel:0,items:a.tracks.map((t,ti)=>({label:t.t,go:()=>{play(ALL.findIndex(x=>x.ai===ai&&x.ti===ti));push({type:'np'})}}))}}
const top=()=>stack[stack.length-1];
function push(s){stack.push(s);render()}
function back(){if(stack.length>1){stack.pop();render()}}
function itemsOf(s){if(!s.dyn)return s.items;const it=[...s.items];if(cur>=0)it.push({label:'Now Playing',go:()=>push({type:'np'})});return it}

function render(){const s=top();
 if(s.type==='menu'){ttl.textContent=s.title;const it=itemsOf(s);s.sel=Math.min(s.sel,it.length-1);
  const rows=6,start=Math.max(0,Math.min(s.sel-rows+1,it.length-rows));
  view.innerHTML='<ul class="menu">'+it.slice(start,start+rows).map((x,i)=>`<li class="${i+start===s.sel?'on':''}"><span>${esc(x.label)}</span><i>›</i></li>`).join('')+'</ul>';
 }else{const t=ALL[cur],a=ALBUMS[t.ai];ttl.textContent=a.title;
  view.innerHTML=`<div class="np"><div class="of">${t.ti+1} of ${a.tracks.length}</div><div class="row"><div class="cv"><img alt="" src="${esc(t.cover)}" onerror="this.remove()"></div><div class="tx"><div>${esc(t.t)}</div><div>${esc(ARTIST)}</div><div>${esc(a.short)}</div></div></div><div class="prog"><b></b><i class="dia"></i></div><div class="tm"><span class="el">0:00</span><span class="rm">-${fmt(len())}</span></div></div>`;
  tick()}
 status()}
function status(){st.innerHTML=cur<0?'':(audio.paused?ICON.pause:ICON.play)}
function len(){return isFinite(audio.duration)&&audio.duration?audio.duration:DUR[cur]}
function tick(){const s=top();if(!s||s.type!=='np')return;const d=len(),c=audio.currentTime||0;
 const p=view.querySelector('.prog');if(!p)return;const pc=isFinite(d)&&d?Math.min(100,c/d*100):0;p.querySelector('b').style.width=pc+'%';p.querySelector('.dia').style.left=pc+'%';p.classList.toggle('scrub',Date.now()<scrubT);
 view.querySelector('.el').textContent=fmt(c);view.querySelector('.rm').textContent=isFinite(d)?'-'+fmt(d-c):'--:--'}
(function loop(){tick();requestAnimationFrame(loop)})();

function meta(){try{if(!('mediaSession' in navigator)||cur<0)return;const t=ALL[cur];navigator.mediaSession.metadata=new MediaMetadata({title:t.t,artist:ARTIST,album:ALBUMS[t.ai].title,artwork:[{src:new URL(t.cover,location.href).href}]})}catch(e){}}
try{navigator.mediaSession.setActionHandler('nexttrack',()=>skip(1));navigator.mediaSession.setActionHandler('previoustrack',()=>skip(-1))}catch(e){}
function play(i){if(i!==cur){cur=i;audio.src=ALL[i].src}meta();audio.currentTime=0;audio.play().catch(()=>{});status()}
function toggle(){if(cur<0){play(0);push({type:'np'});return}audio.paused?audio.play().catch(()=>{}):audio.pause()}
function skip(d){if(cur<0)return;if(d<0&&audio.currentTime>3){audio.currentTime=0;return}cur=(cur+d+ALL.length)%ALL.length;audio.src=ALL[cur].src;meta();audio.play().catch(()=>{});if(top().type==='np')render();else status()}
audio.addEventListener('play',status);audio.addEventListener('pause',status);
audio.addEventListener('ended',()=>skip(1));
audio.addEventListener('loadedmetadata',()=>{if(isFinite(audio.duration))DUR[cur]=audio.duration});audio.playsInline=true;audio.setAttribute('playsinline','');

/* ───────── Click feel ───────── */
let ac;function click(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const n=ac.sampleRate*.006,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=.3;s.buffer=b;s.connect(g).connect(ac.destination);s.start()}catch(e){}}

function scroll(d){const s=top();
 if(s.type==='menu'){const n=itemsOf(s).length,v=Math.max(0,Math.min(n-1,s.sel+d));if(v!==s.sel){s.sel=v;click();render()}}
 else if(cur>=0){const dd=len();if(!isFinite(dd))return;audio.currentTime=Math.max(0,Math.min(dd-.2,audio.currentTime+d*2));scrubT=Date.now()+1200;click()}}
function select(){const s=top();click();if(s.type==='menu'){const it=itemsOf(s)[s.sel];it&&it.go()}else toggle()}

/* ───────── Wheel gestures ───────── */
const STEP=26;let drag=null;
const ang=e=>{const r=wheel.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI};
wheel.addEventListener('pointerdown',e=>{if(e.target===ctr)return;e.preventDefault();wheel.setPointerCapture(e.pointerId);const a=ang(e);drag={a,a0:a,acc:0,mv:0}});
wheel.addEventListener('pointermove',e=>{if(!drag)return;const a=ang(e);let d=a-drag.a;if(d>180)d-=360;if(d<-180)d+=360;drag.a=a;drag.acc+=d;drag.mv+=Math.abs(d);
 const m=top().type==='menu'?-1:1;while(drag.acc>=STEP){drag.acc-=STEP;scroll(m)}while(drag.acc<=-STEP){drag.acc+=STEP;scroll(-m)}});
wheel.addEventListener('pointerup',()=>{if(!drag)return;const {a0,mv}=drag;drag=null;if(mv>12)return;click();
 if(a0>-135&&a0<-45)back();else if(a0>=-45&&a0<=45)skip(1);else if(a0>45&&a0<135)toggle();else skip(-1)});
wheel.addEventListener('pointercancel',()=>drag=null);
for(const ev of ['touchstart','touchmove'])$('#pod').addEventListener(ev,e=>{if(e.target!==ctr)e.preventDefault()},{passive:false});
wheel.addEventListener('contextmenu',e=>e.preventDefault());
ctr.addEventListener('click',select);
/* [Christmas edition] keys only act once the player is on screen */
addEventListener('keydown',e=>{if(!document.body.classList.contains('is-player'))return;const k=e.key;if(k==='ArrowDown'){scroll(1);e.preventDefault()}else if(k==='ArrowUp'){scroll(-1);e.preventDefault()}else if(k==='Enter'){select();e.preventDefault()}else if(k==='Escape'||k==='Backspace'){back();e.preventDefault()}else if(k===' '){toggle();e.preventDefault()}else if(k==='ArrowRight')skip(1);else if(k==='ArrowLeft')skip(-1)});


/* ───────── Dev-only hardware version switch (no visible UI) ─────────
   #b → Version B (PNG hardware) · #a or no hash → Version A (CSS hardware) */
const ver=()=>document.body.classList.toggle('vb',location.hash==='#b');
addEventListener('hashchange',ver);ver();
new Image().src='assets/hardware/ipod-classic-silver.png';

stack=[rootMenu()];render();
}
