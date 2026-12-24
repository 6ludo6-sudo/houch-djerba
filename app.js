window.VER={"img/ombre_2035-2000.jpg":"3220f43a","img/ombre_2035-900.jpg":"2d754538","img/ombre_2050-2000.jpg":"de6d0e73","img/ombre_2050-900.jpg":"9a0780cf","img/sec_2035-2000.jpg":"a467750c","img/sec_2035-900.jpg":"cc36a464","img/sec_2050-2000.jpg":"34212a2c","img/sec_2050-900.jpg":"92e6f141","img/verger_2027-2000.jpg":"1f21f491","img/verger_2027-900.jpg":"e4bdf435","img/verger_2035-2000.jpg":"cfafa373","img/verger_2035-900.jpg":"60caf541","img/verger_2050-2000.jpg":"3069b098","img/verger_2050-900.jpg":"22b0fd48","img/verger_pied-2000.jpg":"fafdf378","img/verger_pied-900.jpg":"eaf924ab"};
const V=p=>window.VER?.[p]?p+'?v='+VER[p]:p;
if(document.getElementById('seuil')){
const img=document.getElementById('nuit'),porte=document.getElementById('porte'),seuil=document.getElementById('seuil');
// Position de la porte ouverte dans l'image, en fractions de sa largeur et de sa hauteur.
const P={x0:.548,x1:.606,y0:.49,y1:.755},POS=.58;
function placer(){
  const w=seuil.clientWidth,h=seuil.clientHeight,k=Math.max(w/16,h/9),W=16*k,H=9*k,l=(w-W)*POS,t=(h-H)/2;
  Object.assign(porte.style,{left:l+P.x0*W+'px',top:t+P.y0*H+'px',width:(P.x1-P.x0)*W+'px',height:(P.y1-P.y0)*H+'px'});
  img.style.transformOrigin=`${l+(P.x0+P.x1)/2*W}px ${t+(P.y0+P.y1)/2*H}px`;
}
placer();addEventListener('resize',placer);
// On avance vers la porte avant d'ouvrir la visite.
porte.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  e.preventDefault();seuil.classList.add('entre');img.style.transform='scale(9)';
  setTimeout(()=>location.href=porte.href,1000);
});
addEventListener('pageshow',()=>{seuil.classList.remove('entre');img.style.transform=''});
}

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
}

if(document.getElementById('pousse')){
// Le jardin : même caméra à chaque date, on fond d'une image à la suivante.
const DATES={verger:[2027,2035,2050],ombre:[2035,2050],sec:[2035,2050]},NOMS={verger:'le verger',ombre:'le jardin d’ombre',sec:'le jardin sec'};
const boite=document.querySelector('#pousse .imgs'),an=document.getElementById('an'),reg=document.getElementById('annees'),lire=document.getElementById('lire');
let calques=[],dates=[],film=0;
function jardin(j){
  dates=DATES[j];boite.replaceChildren(...calques=dates.map(d=>{const i=new Image;i.alt=`La maison et ${NOMS[j]} en ${d}, vus du ciel`;i.sizes='100vw';i.srcset=`${V(`img/${j}_${d}-900.jpg`)} 900w, ${V(`img/${j}_${d}-2000.jpg`)} 2000w`;i.src=V(`img/${j}_${d}-900.jpg`);return i}));
  for(const b of document.querySelectorAll('#jardins button'))b.setAttribute('aria-pressed',b.dataset.j===j);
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
document.getElementById('jardins').addEventListener('click',e=>{const j=e.target.dataset.j;if(j){arrete();jardin(j)}});
new IntersectionObserver((l,o)=>{if(l[0].isIntersecting){o.disconnect();jardin('verger')}},{rootMargin:'800px'}).observe(boite.parentElement);
}
