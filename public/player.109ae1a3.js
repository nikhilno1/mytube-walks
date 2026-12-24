{
const root=new URL('.',document.currentScript.src),E=JSON.parse(document.getElementById('ep-data').textContent),by=Object.fromEntries(E.map(e=>[e.slug,e]));
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],a=$('#audio'),dock=$('#dock'),full=$('#full'),toast=$('.toast');
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const fmt=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const saved=e=>{const t=+get('pos:'+e.slug)||0;return t>e.duration-20?0:t};
let cur=null,pend=0,last=0,whole=false,busy=false,url='',nap=0,want=false,tt;
const say=(t,ms=3500)=>{toast.textContent=t;clearTimeout(tt);if(ms)tt=setTimeout(()=>toast.textContent='',ms)};
const pos=()=>a.readyState&&!busy?a.currentTime:pend;
const chapter=t=>{let n=0;cur.chapters.forEach((c,i)=>{if(t>=c.start-.2)n=i});return n};
const icon=()=>{const on=cur&&(!a.paused||(busy&&want));$$('.pp').forEach(b=>{b.querySelector('use').setAttribute('href',on?'#i-pause':'#i-play');b.setAttribute('aria-label',on?'Pause':'Play')});
 $$('[data-play]').forEach(b=>{const me=on&&b.dataset.play===cur.slug,e=by[b.dataset.play],p=saved(e);b.querySelector('use').setAttribute('href',me?'#i-pause':'#i-play');const l=b.querySelector('[data-l]');if(l)l.textContent=me?'Pause':p>5?'Carry on from '+fmt(p):'Play, '+Math.round(e.duration/60)+' min';else b.setAttribute('aria-label',(me?'Pause ':'Play ')+e.title)})};
const marks=()=>$$('[data-bar]').forEach(b=>{const e=by[b.dataset.bar],p=saved(e);b.hidden=p<5;b.style.setProperty('--p',p/e.duration)});
const draw=()=>{if(!cur)return;const t=pos(),n=chapter(t),p=t/cur.duration;$$('.seek').forEach(s=>{if(s!==document.activeElement||!s.dataset.drag)s.value=t;s.style.setProperty('--p',p);s.setAttribute('aria-valuetext',fmt(t)+', '+cur.chapters[n].title)});
 $$('[data-now]').forEach(x=>x.textContent=fmt(t));$$('[data-left]').forEach(x=>x.textContent='−'+fmt(cur.duration-t));$$('[data-ch]').forEach(x=>{if(x.textContent!==cur.chapters[n].title)x.textContent=cur.chapters[n].title});
 $$(`[data-list="${cur.slug}"]`).forEach(l=>$$('button',l).forEach((b,i)=>b.setAttribute('aria-current',i===n)))};
// Some hosts can't serve part of a file, so jumping fails. Then fetch the whole episode once and play that.
const can=t=>whole||(a.seekable.length&&a.seekable.end(a.seekable.length-1)>=t);
const load=async(t,on)=>{if(whole||busy)return;const me=cur;whole=busy=true;pend=t;want=on;say('Loading the whole episode so you can jump around…',0);icon();
 try{const r=await fetch(root+me.mp3,{cache:'no-store'});if(!r.ok)throw 0;const b=await r.blob();if(cur!==me)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);a.src=url;busy=false;a.load();say('');if(want)start()}
 catch{if(cur!==me)return;whole=busy=false;say('The audio could not load. Check your connection and press Play again.',8000);icon()}};
const start=()=>{want=true;if(busy)return icon();const p=a.play();if(p)p.catch(e=>{if(e.name==='NotAllowedError')say('Press Play to start.')})};
const stop=()=>{want=false;a.pause();icon()};
const jump=t=>{a.currentTime=t;const p=!a.paused;a.addEventListener('seeked',()=>{if(!whole&&Math.abs(a.currentTime-t)>3)load(t,p)},{once:true})};
const go=t=>{t=Math.min(cur.duration-1,Math.max(0,t));pend=t;if(!busy&&a.readyState){if(can(t))jump(t);else load(t,!a.paused)}draw()};
const open=(e,t)=>{if(cur!==e){if(cur&&a.readyState&&!a.ended)set('pos:'+cur.slug,a.currentTime);cur=e;whole=busy=false;if(url){URL.revokeObjectURL(url);url=''}pend=t??saved(e);last=pend;a.src=root+e.mp3;set('last',e.slug);
  dock.hidden=false;document.body.classList.add('playing');$$('[data-art]').forEach(i=>i.src=root+'art/'+e.slug+'.svg');$$('[data-title]').forEach(x=>x.textContent=e.title);$$('.seek').forEach(s=>s.max=e.duration);$('[data-page]').href=root+'episodes/'+e.slug+'.html';
  $('#chapters').dataset.list=e.slug;$('#chapters').replaceChildren(...e.chapters.map(c=>{const l=document.createElement('li'),b=document.createElement('button'),x=document.createElement('span'),y=document.createElement('span');b.type='button';b.dataset.go=c.start;b.dataset.ep=e.slug;x.textContent=fmt(c.start);y.textContent=c.title;b.append(x,y);l.append(b);return l}));
  if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:e.title,artist:document.body.dataset.name,artwork:[{src:root+'img/'+e.slug+'.jpg',sizes:'600x600',type:'image/jpeg'}]});draw()}
 else if(t!=null)go(t)};
const next=()=>{const s=E.filter(e=>e.track===cur.track),i=s.indexOf(cur),rest=E.filter(e=>!saved(e)&&!get('done:'+e.slug));return s.slice(i+1).find(e=>!get('done:'+e.slug))||rest.find(e=>e!==cur)};
a.addEventListener('error',()=>{if(cur&&a.src&&!busy)load(pend,want)});
a.addEventListener('loadedmetadata',()=>{if(pend>1){if(!can(pend))return load(pend,want);jump(pend)}a.playbackRate=+$('#rate').value;draw()});
a.addEventListener('timeupdate',()=>{if(busy||a.readyState<1)return;draw();if(Math.abs(a.currentTime-last)>4){last=pend=a.currentTime;set('pos:'+cur.slug,last)}if(nap&&Date.now()>nap){nap=0;$('#nap').value='0';stop();say('Sleep timer: paused.')}});
for(const e of['play','pause'])a.addEventListener(e,()=>{if(!busy&&cur&&a.readyState)set('pos:'+cur.slug,a.currentTime);icon();marks()});
a.addEventListener('ended',()=>{set('pos:'+cur.slug,0);set('done:'+cur.slug,1);const n=next();if($('#nap').value==='end'){$('#nap').value='0';return icon()}if(n){open(n,0);start();say('Next: '+n.title,6000)}else icon();marks()});
document.addEventListener('click',ev=>{const b=ev.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(d.play){const e=by[d.play];if(cur===e&&(!a.paused||(busy&&want)))stop();else{open(e);start()}}
 else if(d.go){open(by[d.ep],+d.go);start()}
 else if(b.matches('.pp'))a.paused&&!(busy&&want)?start():stop();
 else if(d.skip)go(pos()+ +d.skip);
 else if(b.matches('.now'))full.showModal();
 else if(b.matches('.x'))full.close();
 else if(d.track!=null){$$('.chips button').forEach(c=>c.setAttribute('aria-pressed',c===b));let n=0;$$('.ep').forEach(e=>{e.hidden=!!d.track&&e.dataset.t!==d.track;n+=!e.hidden});$('#count').textContent=n+(n===1?' episode':' episodes')}
 else if(d.share!=null){const u=location.href.split('#')[0];if(navigator.share)navigator.share({title:document.title,url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>say('Link copied.'),()=>say('Copy the link from the address bar.'));else say('Copy the link from the address bar.')}
 else if(b.matches('a[href]')&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey&&!b.target&&!b.hasAttribute('download')){const u=new URL(b.href);if(u.origin!==location.origin||!u.href.startsWith(root)||/\.(xml|mp3)$/.test(u.pathname))return;if(u.pathname===location.pathname&&u.hash)return;if(!cur)return;ev.preventDefault();if(full.open)full.close();visit(u.href,true)}
});
// Swap the page under the player, so the audio never stops while you browse.
const visit=async(h,push)=>{try{const r=await fetch(h);if(!r.ok)throw 0;const d=new DOMParser().parseFromString(await r.text(),'text/html'),m=$('main',d);if(!m)throw 0;if(push)history.pushState({},'',h);
 const swap=()=>{document.title=d.title;$('main').replaceWith(document.adoptNode(m));icon();marks();draw();const t=location.hash&&$(location.hash);if(t)t.scrollIntoView();else scrollTo(0,0);m.tabIndex=-1;m.style.outline='none';m.focus({preventScroll:true})};
 document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.startViewTransition(swap):swap()}catch{location.href=h}};
addEventListener('popstate',()=>visit(location.href,false));
$$('.seek').forEach(s=>s.addEventListener('input',()=>go(+s.value)));
$('#rate').value=get('rate')||'1';$('#rate').addEventListener('change',e=>{a.playbackRate=+e.target.value;set('rate',e.target.value);$('[data-rate]').textContent=e.target.value+'×'});$('[data-rate]').textContent=$('#rate').value+'×';
$('[data-rate]').addEventListener('click',()=>{const o=$$('#rate option').map(x=>x.value),r=$('#rate');r.value=o[(o.indexOf(r.value)+1)%o.length];r.dispatchEvent(new Event('change'))});
$('#nap').addEventListener('change',e=>{const m=+e.target.value;nap=m?Date.now()+m*6e4:0});
addEventListener('keydown',e=>{if(!cur||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,button,a,summary'))return;const k={' ':()=>a.paused?start():stop(),ArrowLeft:()=>go(pos()-15),ArrowRight:()=>go(pos()+30)}[e.key];if(k){e.preventDefault();k()}});
if('mediaSession'in navigator){const m=(n,f)=>{try{navigator.mediaSession.setActionHandler(n,f)}catch{}};m('play',start);m('pause',stop);m('seekbackward',()=>go(pos()-15));m('seekforward',()=>go(pos()+30));m('nexttrack',()=>{const n=next();if(n){open(n);start()}})}
addEventListener('pagehide',()=>{if(cur&&a.readyState&&!a.ended)set('pos:'+cur.slug,a.currentTime)});
const l=by[get('last')];if(l&&saved(l)>5){a.preload='none';open(l)}
icon();marks()}
