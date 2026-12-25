window.VER={"img/ombre_2035-2000.jpg":"31d289de","img/ombre_2035-900.jpg":"132cd71b","img/ombre_2050-2000.jpg":"fee98b52","img/ombre_2050-900.jpg":"e7ecfd63","img/sec_2035-2000.jpg":"6f6cfc45","img/sec_2035-900.jpg":"45b77657","img/sec_2050-2000.jpg":"6927050a","img/sec_2050-900.jpg":"6b2e9a66","img/verger_2027-2000.jpg":"e69d9c27","img/verger_2027-900.jpg":"e1db3320","img/verger_2035-2000.jpg":"1769fdeb","img/verger_2035-900.jpg":"66f8aa80","img/verger_2050-2000.jpg":"b19fd789","img/verger_2050-900.jpg":"e5477f8f","img/verger_pied-2000.jpg":"c570a126","img/verger_pied-900.jpg":"7bebfe1b"};
const V=p=>window.VER?.[p]?p+'?v='+VER[p]:p;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Avant, après : un balayage à la première apparition, puis la main au visiteur.
const vu=new IntersectionObserver(l=>{for(const x of l)if(x.isIntersecting){vu.unobserve(x.target);x.target.joue()}},{threshold:.6});
for(const f of document.querySelectorAll('.ba')){
  const c=f.querySelector('input');let touche=false;
  const pose=x=>{f.style.setProperty('--x',x+'%');c.value=x};
  c.addEventListener('input',()=>{touche=true;f.style.setProperty('--x',c.value+'%')});
  c.addEventListener('pointerdown',()=>touche=true);
  f.joue=()=>{if(calme)return;const t0=performance.now();const pas=n=>{if(touche)return;const k=Math.min(1,(n-t0)/3200);pose(50+46*Math.sin(k*2*Math.PI)*(1-k*.25));if(k<1)requestAnimationFrame(pas);else pose(50)};requestAnimationFrame(pas)};
  vu.observe(f);
  // Le même endroit dans un autre projet : l'image de droite se fond dans la suivante, le curseur reste où il est.
  const et=f.parentElement.querySelector('.etats');
  et?.addEventListener('click',async ev=>{
    const p=ev.target.dataset.p;if(!p)return;touche=true;
    for(const b of et.children)b.setAttribute('aria-pressed',b===ev.target);
    const av=f.querySelector(':scope>img'),k=av.getAttribute('src').match(/aa_\w_(\w+)-/)[1],i=av.cloneNode(),s=t=>V(`img/aa_${p}_${k}-${t}.jpg`);
    i.removeAttribute('loading');i.srcset=`${s(900)} 900w, ${s(2000)} 2000w`;i.src=s(900);
    try{await i.decode()}catch{return}
    if(et.querySelector('[aria-pressed=true]')!==ev.target)return;
    av.after(i);if(!calme)i.animate([{opacity:0},{opacity:1}],{duration:600,easing:'ease'});
    // Vu du ciel, chaque projet a sa caméra : la maison d'aujourd'hui change avec lui.
    if(k==='ciel'){const j=f.querySelector('.av img'),n=x=>V(`img/aa_0${p}_ciel-${x}.jpg`),t=new Image;t.src=n(900);await t.decode().catch(()=>{});j.srcset=`${n(900)} 900w, ${n(2000)} 2000w`;j.src=n(900)}
    f.querySelector('.d').textContent='Projet '+p;c.setAttribute('aria-label',c.getAttribute('aria-label').replace(/projet \w/,'projet '+p));
    const a=et.parentElement.querySelector('a');a.href=a.getAttribute('href').replace(/e=\w/,'e='+p);
    if(+c.value>40)pose(35);setTimeout(()=>av.remove(),calme?0:620);
  });
}

if(document.getElementById('pousse')){
// Le jardin : même caméra à chaque date, on fond d'une image à la suivante.
const DATES={verger:[2027,2035,2050],ombre:[2035,2050],sec:[2035,2050]},NOMS={verger:'le verger',ombre:'le jardin d’ombre',sec:'le jardin sec'};
const boite=document.querySelector('#pousse .imgs'),an=document.getElementById('an'),reg=document.getElementById('annees'),lire=document.getElementById('lire');
let calques=[],dates=[],film=0;
function jardin(j){
  dates=DATES[j];boite.replaceChildren(...calques=dates.map(d=>{const i=new Image;i.alt=`La maison et ${NOMS[j]} en ${d}, vus du ciel`;i.sizes='100vw';i.srcset=`${V(`img/${j}_${d}-900.jpg`)} 900w, ${V(`img/${j}_${d}-2000.jpg`)} 2000w`;i.src=V(`img/${j}_${d}-900.jpg`);return i}));
  for(const b of document.querySelectorAll('.jardins button'))b.setAttribute('aria-pressed',b.dataset.j===j);
  for(const a of document.querySelectorAll('.arbres li')){const n=+a.dataset[j];a.classList.toggle('non',!n);a.querySelector('span').textContent=n||'Absent'}
  montrer();
}
function montrer(){
  const x=reg.value/1000,y=dates[0]+x*(dates.at(-1)-dates[0]);
  let n=dates.findLastIndex(d=>d<=y+1e-6);n=Math.min(n,dates.length-2);
  const k=(y-dates[n])/(dates[n+1]-dates[n]);
  calques.forEach((c,i)=>{c.style.opacity=i===n?1:i===n+1?k:0;c.ariaHidden=String(i!==(k>.5?n+1:n))});
  an.textContent=Math.round(y);reg.setAttribute('aria-valuetext',an.textContent);
}
function arrete(){cancelAnimationFrame(film);film=0;lire.textContent='Voir pousser'}
reg.addEventListener('input',()=>{arrete();montrer()});
lire.addEventListener('click',async()=>{
  if(film)return arrete();
  await Promise.all(calques.map(c=>c.decode().catch(()=>{})));
  if(calme){reg.value=1000;return montrer()}
  const t0=performance.now();lire.textContent='Arrêter';
  const pas=n=>{const k=Math.min(1,(n-t0)/7000);reg.value=k*1000;montrer();if(k<1)film=requestAnimationFrame(pas);else arrete()};film=requestAnimationFrame(pas);
});
for(const t of document.querySelectorAll('.jardins'))t.addEventListener('click',e=>{const j=e.target.dataset.j;if(j){arrete();jardin(j)}});
new IntersectionObserver((l,o)=>{if(l[0].isIntersecting){o.disconnect();jardin('verger')}},{rootMargin:'800px'}).observe(boite.parentElement);
}

// Films : muets, joués une fois quand ils arrivent à l'écran. Avec les animations réduites, la dernière image reste et on attend le bouton.
for(const f of document.querySelectorAll('.film')){
  const v=f.querySelector('video'),b=f.querySelector('button');let voulu=!calme&&!navigator.connection?.saveData;
  if(!voulu)v.poster=V(v.dataset.fin);
  const suit=()=>b.textContent=v.ended?'Revoir':v.paused?'Lire':'Pause';for(const e of['play','pause','ended'])v.addEventListener(e,suit);
  v.addEventListener('ended',()=>voulu=false);
  b.addEventListener('click',()=>{voulu=v.paused||v.ended;voulu?v.play():v.pause()});
  new IntersectionObserver(l=>{l[0].isIntersecting?voulu&&v.play().catch(()=>{}):v.pause()},{threshold:.35}).observe(f);
}

// La cour de l'aube à la nuit : la journée passe une fois toute seule, puis le curseur déplace le soleil.
for(const s of document.querySelectorAll('.journee')){
  const v=s.querySelector('video'),c=s.querySelector('input'),bs=[...s.querySelectorAll('button')],FIN=4.95;
  let pret,main=false,vise=null,glisse=0;
  // Le film entier est gardé en mémoire : chaque position répond sans attendre le réseau.
  const charge=()=>pret??=fetch(V(v.dataset.src)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>new Promise((ok,non)=>{v.onloadeddata=ok;v.onerror=non;v.preload='auto';v.src=URL.createObjectURL(b);v.load()})).catch(()=>{pret=null});
  const dit=()=>{const x=+c.value,b=bs.reduce((a,b)=>Math.abs(b.dataset.x-x)<Math.abs(a.dataset.x-x)?b:a);for(const o of bs)o.setAttribute('aria-pressed',o===b);c.setAttribute('aria-valuetext',b.textContent)};
  const place=()=>{if(vise===null||v.seeking||v.readyState<1)return;const t=vise;vise=null;v.currentTime=t};
  v.addEventListener('seeked',place);
  const va=async()=>{vise=c.value/100*FIN;dit();await charge();place()};
  const prend=()=>{main=true;cancelAnimationFrame(glisse);v.pause()};
  c.addEventListener('pointerdown',prend);c.addEventListener('input',()=>{prend();va()});
  // Au clavier, un pas visible : un vingtième de la journée.
  c.addEventListener('keydown',e=>{const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(!d)return;e.preventDefault();prend();c.value=+c.value+d;va()});
  for(const b of bs)b.addEventListener('click',()=>{
    prend();const a=+c.value,z=+b.dataset.x,t0=performance.now(),d=calme?1:300+Math.abs(z-a)*18;
    const pas=n=>{const k=Math.min(1,Math.max(0,(n-t0)/d));c.value=a+(z-a)*k;va();if(k<1)glisse=requestAnimationFrame(pas)};charge().then(()=>{glisse=requestAnimationFrame(pas)});
  });
  const suit=()=>{if(main||v.paused&&!v.ended)return;c.value=v.currentTime/FIN*100;dit();if(!v.ended)requestAnimationFrame(suit);else main=true};
  const eco=navigator.connection?.saveData;
  if(!eco)new IntersectionObserver((l,o)=>{if(l[0].isIntersecting){o.disconnect();charge()}},{rootMargin:'900px'}).observe(s);
  if(!eco&&!calme)new IntersectionObserver(l=>{if(main)return;if(l[0].isIntersecting)charge().then(()=>{if(main)return;v.playbackRate=.7;v.play().then(suit,()=>{})});else v.pause()},{threshold:.6}).observe(v);
}
