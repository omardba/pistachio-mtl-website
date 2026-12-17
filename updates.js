'use strict';
let lang='fr',mob=false,activePage='home',map=null,markers=[];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const tr=(fr,en)=>lang==='en'?en:fr;
const translations=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode;let t=n.nodeValue.trim();if(TRANSLATIONS[t]&&!['SCRIPT','STYLE'].includes(n.parentElement.tagName))translations.push([n,n.nodeValue, n.nodeValue.replace(t,TRANSLATIONS[t])]);}
const placeholders=$$('[placeholder]').map(e=>[e,e.placeholder,TRANSLATIONS[e.placeholder]||e.placeholder]);
function setLang(l){lang=l;document.documentElement.lang=l;$('#menu-preview-link').href=tr('menu-fr.pdf','menu-en.pdf');document.title=tr('Pistachio — Pâtisserie · Café · Crème Glacée | Montréal','Pistachio — Pastry · Coffee · Ice Cream | Montréal');translations.forEach(([n,f,e])=>n.nodeValue=tr(f,e));placeholders.forEach(([n,f,e])=>n.placeholder=tr(f,e));$('#lang-btn').textContent=tr('EN','FR');describeCake();if(!heroPlay.hidden)showHeroPlay();try{localStorage.setItem('pistachio-lang',l)}catch{};}
function tglLang(){setLang(lang==='fr'?'en':'fr');}
function openMenu(){location.href=tr('menu-fr.pdf','menu-en.pdf');}
function go(page,el){if(!$('#pg-'+page))return;activePage=page;$$('.page').forEach(p=>p.classList.toggle('on',p.id==='pg-'+page));$$('.nl').forEach(b=>b.classList.toggle('on',b.getAttribute('onclick')?.includes("'"+page+"'")));window.scrollTo(0,0);mob=false;$('#nav-links').classList.remove('mobile-open');$('.burger').setAttribute('aria-expanded','false');if(page==='visit')setTimeout(initMap,80);if(page!=='home'){$('#hero-vid')?.pause();}else {startHero();refreshInstagram()}}
function tglMob(){mob=!mob;$('#nav-links').classList.toggle('mobile-open',mob);$('.burger').setAttribute('aria-expanded',String(mob));}
const hero=$('#hero-vid'), heroPlay=$('#hero-play');
hero.defaultMuted=true;hero.muted=true;hero.autoplay=true;hero.loop=true;hero.playsInline=true;
function showHeroPlay(){
 heroPlay.textContent=tr('Lire la vidéo','Play video');
 heroPlay.hidden=activePage!=='home';
}
function startHero(){
 if(activePage!=='home'||document.hidden){hero.pause();return;}
 hero.muted=true;
 const playback=hero.play();
 if(playback&&typeof playback.catch==='function')playback.catch(()=>{
  if(hero.paused&&activePage==='home'&&!document.hidden)showHeroPlay();
 });
}
hero.addEventListener('playing',()=>{heroPlay.hidden=true});
hero.addEventListener('loadeddata',()=>{if(hero.paused&&!document.hidden&&activePage==='home')startHero()});
hero.addEventListener('canplay',()=>{if(hero.paused&&!document.hidden&&activePage==='home')startHero()});
hero.addEventListener('error',showHeroPlay);
heroPlay.addEventListener('click',startHero);
window.addEventListener('pageshow',startHero);
window.addEventListener('focus',()=>{if(hero.paused)startHero()});
document.addEventListener('pointerdown',()=>{if(hero.paused&&activePage==='home')startHero()},{passive:true});
startHero();
function visitShop(i){
 go('visit');
 const search=$('#store-search');search.value='';search.dispatchEvent(new Event('input'));
 const card=$$('[data-store].vc')[i];
 $$('.vc[data-store]').forEach(c=>c.classList.toggle('selected',c===card));
 card.tabIndex=-1;card.focus({preventScroll:true});card.scrollIntoView({block:'start'});
 card.querySelector('.map-focus')?.click();
}
const cakePhoto=$('#cake-photo');
function describeCake(){cakePhoto.alt=$('.flavour[aria-pressed="true"] span').textContent;updatePortrait();}
$$('.flavour').forEach(button=>button.addEventListener('click',()=>{
 $$('.flavour').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 cakePhoto.src='assets/maison/'+button.dataset.cake+'.webp';describeCake();
 if(!$("#big-cake").open && matchMedia('(max-width:820px)').matches && cakePhoto.getBoundingClientRect().top<70)cakePhoto.scrollIntoView({block:'center'});
}));
window.addEventListener('scroll',()=>$('#nav').classList.toggle('bg',scrollY>45),{passive:true});$$('.rev').forEach(el=>el.classList.add('in'));
const stores=[{name:'Notre-Dame Ouest',coords:[45.4897,-73.5724]},{name:'Mackay',coords:[45.4958,-73.5780]},{name:'Saint-Laurent',coords:[45.5140,-73.5748]}];
function initMap(){if(!window.L){$('#store-map').textContent=tr('Carte indisponible. Utilisez les liens d’itinéraire.','Map unavailable. Use the directions links.');return;}if(map){map.invalidateSize();return;}$('#store-map').textContent='';map=L.map('store-map');L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);markers=stores.map((s,i)=>L.marker(s.coords).addTo(map).bindPopup(s.name).on('click',()=>{$$('.vc[data-store]').forEach(c=>c.classList.toggle('selected',c.dataset.store==i));}));map.fitBounds(L.latLngBounds(stores.map(s=>s.coords)),{padding:[35,35]});}
$$('.map-focus').forEach(b=>b.onclick=()=>{initMap();const i=+b.dataset.index;if(map){map.setView(stores[i].coords,16);markers[i].openPopup();if(b===document.activeElement)$('#store-map').scrollIntoView({block:'center'});}});
$('#store-search').addEventListener('input',e=>{const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,'');const q=norm(e.target.value);let count=0;$$('.vc[data-store]').forEach(c=>{const visible=norm(c.textContent).includes(q);c.hidden=!visible;if(visible)count++;});$('#store-empty').hidden=count>0;});
$$('form[data-ajax]').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const status=f.querySelector('[role=status]'),button=f.querySelector('[type=submit]');const fail=t=>{status.textContent=t;status.className='cf-msg err';};if(f.getAttribute('name')==='careers'){if(!f.querySelector('[name^="location-"]:checked')){fail(tr('Choisissez une succursale.','Choose a location.'));return;}const cv=f.querySelector('[type=file]').files[0];if(cv&&(cv.size>4*1024*1024||!cv.name.toLowerCase().endsWith('.pdf'))){fail(tr('CV PDF de 4 Mo maximum.','PDF resume, maximum 4 MB.'));return;}}if(['localhost','127.0.0.1',''].includes(location.hostname)){fail(tr('Mode aperçu : aucun message envoyé.','Preview mode: no message was sent.'));return;}button.disabled=true;status.textContent=tr('Envoi…','Sending…');try{let data=new FormData(f);let options={method:'POST',body:data};if(f.getAttribute('name')==='contact')options={method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()};const r=await fetch('/',options);if(!r.ok)throw Error('Submission rejected');status.textContent=tr('Merci ! Votre formulaire a été reçu.','Thank you! Your form was received.');status.className='cf-msg ok';f.reset();}catch{fail(tr('Envoi impossible. Réessayez ou écrivez à pistachiomtl@gmail.com.','Unable to submit. Try again or email pistachiomtl@gmail.com.'));}finally{button.disabled=false;}}));
try{setLang(localStorage.getItem('pistachio-lang')==='en'?'en':'fr')}catch{setLang('fr')}
// Refresh the six newest posts; local preview uses honestly labelled existing brand images.
let igBusy=false;
async function refreshInstagram(){
 if(igBusy||activePage!=='home'||document.hidden||['localhost','127.0.0.1',''].includes(location.hostname))return;
 igBusy=true;
 try{
  const r=await fetch('/.netlify/functions/instagram',{signal:AbortSignal.timeout(12000)});
  if(!r.ok)return;
  const {posts}=await r.json();
  if(!Array.isArray(posts)||!posts.length)return;
  const grid=document.createElement('div');grid.className='ig-live-grid ig-connected';
  for(const post of posts.slice(0,6)){
   if(!/^https:\/\//.test(post.image)||!/^https:\/\/(www\.)?instagram\.com\//.test(post.permalink))continue;
   const a=document.createElement('a');a.href=post.permalink;a.target='_blank';a.rel='noopener noreferrer';
   const img=new Image();img.src=post.image;img.alt=post.caption||'Pistachio Instagram';img.loading='lazy';
   const icon=document.createElement('span');icon.textContent='↗';icon.setAttribute('aria-hidden','true');
   a.append(img,icon);grid.append(a);
  }
  if(!grid.children.length)return;
  await Promise.all([...grid.querySelectorAll('img')].map(async img=>{
    img.loading='eager';try{await img.decode()}catch{img.parentNode.remove()}
  }));
  if(!grid.children.length)return;
  $('.ig-connected')?.remove();$('.ig-native').hidden=true;$('.ig-live-note').hidden=false;
  $('.profile-window').insertBefore(grid,$('.ig-live-note'));
 }catch{}finally{igBusy=false;}
}
refreshInstagram();setInterval(refreshInstagram,300000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshInstagram()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hero.pause();else if(activePage==='home')startHero()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mob)tglMob();});

// Each branch can use its own approved exterior photo.
for(const card of $$('.vc[data-photo-src]')){
 const img=new Image();img.className='vc-photo';img.alt=card.querySelector('.vc-nm').textContent;
 img.loading='lazy';img.addEventListener('load',()=>card.querySelector('.vc-bd').prepend(img),{once:true});
 img.src=card.dataset.photoSrc;
}
function askCake(){
 const subject=$('#cf-subject');
 if(!subject.value || subject.value===subject.dataset.cakeSubject){
   subject.value=tr('Gâteau entier – ','Whole cheesecake – ')+cakePhoto.alt;
   subject.dataset.cakeSubject=subject.value;
 }
 go('contact');
 $('#cf-name').focus({preventScroll:true});
}

function updatePortrait(){
 const zoom=$('#big-cake'), current=$('.flavour[aria-pressed="true"]');
 $('.cakes').style.setProperty('--wash', ['#fff8ea','#f6e6dc','#eef3de','#ffefee','#faedd9'][$$('.flavour').indexOf(current)]);
 $('#portrait').setAttribute('aria-label',tr('Agrandir la photo','Enlarge photo')+' · '+cakePhoto.alt);
 $('#dismiss').setAttribute('aria-label',tr('Fermer','Close'));
 $('#beforeCake').setAttribute('aria-label',tr('Gâteau précédent','Previous cake'));
 $('#afterCake').setAttribute('aria-label',tr('Gâteau suivant','Next cake'));
 $('#cake-title').textContent=cakePhoto.alt;
 if(zoom.open)zoom.querySelector('img').src=cakePhoto.src;
}
function stepCake(dir){
 const buttons=$$('.flavour'), i=buttons.indexOf($('.flavour[aria-pressed="true"]'));
 buttons[(i+dir+buttons.length)%buttons.length].click();
}
const viewer=$('#big-cake');
$('#portrait').onclick=()=>{viewer.showModal();updatePortrait()};
$('#dismiss').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
$('#beforeCake').onclick=()=>stepCake(-1);
$('#afterCake').onclick=()=>stepCake(1);
for(const area of [viewer,$('#portrait')]){
 area.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();stepCake(e.key==='ArrowRight'?1:-1)}};
 let start;
 area.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 area.addEventListener('touchend',e=>{
  if(!start)return;
  const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
  start=null;
  if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.4)){if(e.cancelable)e.preventDefault();stepCake(dx<0?1:-1)}
 },{passive:false});
}
