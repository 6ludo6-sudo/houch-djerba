// Une seule carte : on déplace le cadre, les traits et les noms gardent leur taille à l'écran.
const c=document.getElementById('carte'),pts=document.getElementById('pts'),ch=document.getElementById('chrono'),lent=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TOUT=[-2785,-1221,3500,3480],COTE=[-640,-360,1230,860];
let vb=TOUT,anim=0,route=0;
const E=(n,a,t)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',n);for(const k in a)e.setAttribute(k,a[k]);if(t)e.textContent=t;return e};
const point=(cls,nom,x,y,dx,anc,on)=>{const g=E('g',{class:'pt '+cls});g.dataset.x=x;g.dataset.y=y;g.append(E('circle',{r:cls==='pl'?8:6}),E('text',{x:dx,y:5,'text-anchor':anc},nom));if(on)g.addEventListener('click',on);pts.append(g);return g};
const plages=ILE.pl.map((p,i)=>point('pl',p[0],p[2],p[3],14,'start',()=>plage(i)));
const villes=ILE.vi.map((p,i)=>point('vi',p[0].split(',')[0],p[2],p[3],p[0]==='Ajim, le bac'?-2:i===2?-12:12,p[0]==='Ajim, le bac'?'middle':i===2?'end':'start',()=>ville(i)));
villes.at(-1).querySelector('text').setAttribute('y',24);
point('mi','Résidence Dorra',0,0,-13,'end');
const velo=E('g',{class:'velo'});velo.append(E('circle',{r:15}),E('path',{d:'M-9 3a4 4 0 1 0 .1 0M9 3a4 4 0 1 0 .1 0M-9 7l4-9h9l5 9M-5-2l5 9 4-9-2-4h3M-7-5h4'}));pts.append(velo);
function cadre(v){
  vb=v;c.style.setProperty('--pl',v[2]>2000?0:1);const b=c.getBoundingClientRect(),u=1/Math.max(b.width/v[2],b.height/v[3]);
  c.setAttribute('viewBox',v.join(' '));c.style.setProperty('--u',u);
  for(const g of pts.children)if(g.dataset.x)g.setAttribute('transform',`translate(${g.dataset.x} ${g.dataset.y}) scale(${u})`);
}
// Le cadre demandé tient toujours en entier dans la carte visible.
function ajuste([x,y,w,h]){const b=c.getBoundingClientRect(),r=b.width/b.height;return w/h>r?[x,y-(w/r-h)/2,w,w/r]:[x-(h*r-w)/2,y,h*r,h]}
function va(but,ms=1300){
  cancelAnimationFrame(anim);const a=vb,b=ajuste(but);if(lent)return cadre(b);
  const t0=performance.now();(function f(n){const x=Math.max(0,Math.min(1,(n-t0)/ms)),e=x<.5?4*x**3:1-(-2*x+2)**3/2;cadre(a.map((v,i)=>v+(b[i]-v)*e));if(x<1)anim=requestAnimationFrame(f)})(t0);
}
function choix(b){for(const q of document.querySelectorAll('.liste button,.temps button'))q.setAttribute('aria-pressed',q===b)}
function fin(){cancelAnimationFrame(route);velo.classList.remove('on');ch.hidden=true;for(const g of document.querySelectorAll('#tr g'))g.classList.remove('on');for(const g of pts.children)g.classList.remove('on')}
function temps(t){for(const p of document.querySelectorAll('#iso path'))p.classList.toggle('on',+p.getAttribute('class').match(/\d+/)[0]<=t)}
function plage(i){
  const[nom,min]=ILE.pl[i],g=document.querySelectorAll('#tr g')[i],t=g.querySelector('.tc'),L=t.getTotalLength();
  fin();choix(document.querySelector(`[data-p="${i}"]`));temps(0);va(COTE);
  g.classList.add('on');plages[i].classList.add('on');velo.classList.add('on');ch.hidden=false;
  const pose=k=>{const p=t.getPointAtLength(L*k);velo.dataset.x=p.x;velo.dataset.y=p.y;velo.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${c.style.getPropertyValue('--u')})`);t.style.strokeDashoffset=1-k;velo.classList.toggle('on',k<1);ch.textContent=k<1?`${Math.round(min*k)} min`:`${nom}, ${min} min`};
  if(lent)return pose(1);pose(0);
  const t0=performance.now()+900,d=min*170;(function f(n){const k=Math.max(0,Math.min(1,(n-t0)/d));pose(k);if(k<1)route=requestAnimationFrame(f)})(t0-900);
}
function ville(i){const[nom,min,,,d]=ILE.vi[i];fin();choix(document.querySelector(`[data-v="${i}"]`));villes[i].classList.add('on');temps(min);va(TOUT);ch.hidden=false;ch.textContent=`${nom}, ${d}`}
document.querySelector('.ile').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.p)plage(+b.dataset.p);else if(b.dataset.v)ville(+b.dataset.v);else if(b.dataset.t){fin();choix(b);temps(+b.dataset.t);va(TOUT)}
  if((b.dataset.p||b.dataset.v)&&innerWidth<800)c.scrollIntoView({behavior:lent?'auto':'smooth',block:'center'})});
new ResizeObserver(()=>cadre(ajuste(vb===TOUT?TOUT:document.querySelector('#tr .on')?COTE:TOUT))).observe(c);
cadre(ajuste(TOUT));
// À l'ouverture, les routes s'allument de proche en proche.
if(lent)temps(80);else[20,40,60,80].forEach((t,k)=>setTimeout(()=>{if(!document.querySelector('.ile [aria-pressed=true]'))temps(t)},400+k*450));
