{
const $=i=>document.getElementById(i),R=Math.PI/180,cv=$('c'),v=$('view'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const EP=[['hier','Hier'],['aujourdhui',"Aujourd'hui"],['A','La maison retrouvée'],['B',"Vivre toute l'année"],['C','La ghorfa']].filter(([k])=>POINTS.some(p=>p.images[k]));
const NOM=Object.fromEntries(EP);
const NOTE={hier:"La maison imaginée bien entretenue, sans photo d'époque.",aujourdhui:"La maison d'après les plans de 2015 et les photos.",A:'Réparer, sans rien percer.',B:'La même maison, prête pour janvier comme pour août.',C:'Une aile neuve pour réunir tout le monde.'};
// Quand un lieu n'existe pas dans une version, on ouvre le lieu équivalent.
const EQ={patio:'C_patio',C_patio:'patio',C_aile:'porte_bleue',C_bassin:'porte_bleue',salon:'C_aile',porte_bleue:'C_bassin',chambre1:'C_aile'};
const byId=Object.fromEntries(POINTS.map(p=>[p.id,p]));
const Q=new URLSearchParams(location.search);
let p=byId[Q.get('p')]||POINTS[0],e=NOM[Q.get('e')]?Q.get('e'):'aujourdhui';
if(!p.images[e])e=p.images.aujourdhui?'aujourdhui':Object.keys(p.images)[0];
const BASE=78;
let yaw=p.start||0,pitch=-4,fov=BASE,fovA=BASE,mix=1,vy=0,busy=0,moved=false,dirty=true,cmp=false,cut=.5,marche=null,passe=[];
const wrap=a=>((a+180)%360+360)%360-180,ease=x=>x*x*(3-2*x);
const gl=cv.getContext('webgl',{antialias:false});
if(!gl)$('load').textContent="Ce navigateur ne peut pas afficher la vue à 360°. Essaie avec Chrome, Edge ou Safari à jour.";
else{
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const hp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision>0?'highp':'mediump';
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}'));
// A : l'image quittée, ou celle de gauche quand on compare. B : l'image courante.
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision ${hp} float;varying vec2 q;uniform sampler2D A,B;uniform vec2 s,sa;uniform float y,p,ya,m,d;
vec3 S(sampler2D t,vec2 z,float o){vec3 r=vec3(q*z,1.);float c=cos(p),n=sin(p);vec3 v=vec3(r.x,r.y*c+r.z*n,r.z*c-r.y*n);return texture2D(t,vec2(fract(.5+(atan(v.x,v.z)+o)/6.2831853),.5-atan(v.y,length(v.xz))/3.14159265)).rgb;}
void main(){float k=d<-1.5?m:step(d,q.x);gl_FragColor=vec4(mix(S(A,sa,ya),S(B,s,y),k),1.);}`));
gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U=Object.fromEntries(['A','B','s','sa','y','p','ya','m','d'].map(n=>[n,gl.getUniformLocation(pr,n)]));
gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);
const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,x]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([207,194,173]));return t};
let ta=mk(),tb=mk(),yawA=0;
// Un téléphone garde peu de mémoire : il reçoit les images allégées du dossier tel, larges de 4096 pixels.
const max=gl.getParameter(gl.MAX_TEXTURE_SIZE),tel=max<6144||matchMedia('(pointer:coarse)').matches;
const fill=(t,im)=>{let src=im;if(im.naturalWidth>max){src=document.createElement('canvas');src.width=max;src.height=max/2;src.getContext('2d').drawImage(im,0,0,max,max/2)}gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)};
const url=u=>u.replace('img/','tel/');
const lis=async s=>{const i=new Image;i.src=s;await i.decode();return i};
const get=u=>lis(url(u));
// Sur ordinateur, l'image légère s'affiche d'abord, puis la version fine la remplace.
const fine=(u,t,ok)=>{if(!tel)lis(u).then(i=>{if(ok()){fill(t(),i);dirty=true}}).catch(()=>{})};
// Les pièces voisines se chargent d'avance, dans le cache du navigateur.
const voisins=()=>{if(navigator.connection?.saveData)return;for(const k in p.vers){const u=byId[k]?.images[e];if(u)fetch(url(u),{priority:'low'}).catch(()=>{})}};

const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function go(np,ne,{face,porte,retour}={}){
  if(!np.images[ne])ne=np.images.aujourdhui?'aujourdhui':Object.keys(np.images)[0];
  const n=++busy,meme=np===p,t=setTimeout(()=>$('load').hidden=false,900);
  if(cmp)montrer(false);
  const g=porte&&p.vers[np.id];
  // Vers une porte : le regard se tourne vers elle et avance, pendant que la pièce suivante se charge.
  if(g&&!still)marche={t0:performance.now(),d:520,y0:yaw,dy:wrap(g.angle-yaw),p0:pitch,p1:0,f0:fov,f1:44};
  try{
    const[im]=await Promise.all([get(np.images[ne]),wait(g&&!still?520:0)]);if(n!==busy)return;
    marche=null;
    const ny=meme?yaw:face??wrap(yaw+p.cap-np.cap);
    [ta,tb]=[tb,ta];yawA=yaw-ny;fill(tb,im);yaw=ny;vy=0;
    if(!meme&&!retour){passe.push(p.id);if(passe.length>30)passe.shift()}
    p=np;e=ne;mix=still?1:0;fovA=fov;
    if(!meme){fov=still?BASE:100;marche=still?null:{t0:performance.now(),d:800,y0:yaw,dy:0,p0:pitch,p1:-4,f0:100,f1:BASE}}
    $('load').hidden=true;$('load').textContent='Chargement de la vue…';ui();voisins();fine(np.images[ne],()=>tb,()=>n===busy);
    history.replaceState(null,'','?p='+p.id+'&e='+e);
  }catch{if(n===busy){marche=null;$('load').textContent="Cette vue n'a pas pu être chargée. Choisis-la à nouveau pour réessayer.";$('load').hidden=false}}
  finally{clearTimeout(t);dirty=true}
}
function version(ne){
  if(p.images[ne])return go(p,ne);
  let q=byId[EQ[p.id]];
  if(!q?.images[ne])q=POINTS.find(x=>x.images[ne]);
  go(q,ne,{face:q.start});
}
const peut=()=>!!p.images.aujourdhui&&Object.keys(p.images).some(k=>'ABC'.includes(k));
function montrer(on){cmp=on;$('cmp').hidden=!on;$('comparer').setAttribute('aria-pressed',on);$('comparer').textContent=on?'Arrêter de comparer':"Comparer avec aujourd'hui";dirty=true}
async function comparer(){
  if(cmp)return montrer(false);
  if(e==='aujourdhui'||e==='hier')await go(p,['B','A','C'].find(k=>p.images[k]));
  const n=busy;
  try{
    const im=await get(p.images.aujourdhui);if(n!==busy)return;
    mix=1;fill(ta,im);yawA=0;fovA=fov;$('ed').textContent=NOM[e];montrer(true);fine(p.images.aujourdhui,()=>ta,()=>n===busy&&cmp);
    // Le curseur balaie la vue une fois, puis attend la main.
    if(!still){const t0=performance.now();moved=true;const b=now=>{if(!cmp||tire)return;const x=Math.min(1,(now-t0)/2600);coupe(.5+.38*Math.sin(x*2*Math.PI)*(1-x*.2));if(x<1)requestAnimationFrame(b);else coupe(.5)};requestAnimationFrame(b)}
  }catch{$('load').textContent="L'image d'aujourd'hui n'a pas pu être chargée.";$('load').hidden=false}
}
let tire=false;
function coupe(x){cut=Math.max(.02,Math.min(.98,x));$('cote').style.left=cut*100+'%';$('cote').setAttribute('aria-valuenow',Math.round(cut*100));dirty=true}
$('comparer').addEventListener('click',comparer);
const co=$('cote');
co.addEventListener('pointerdown',ev=>{ev.stopPropagation();tire=true;co.setPointerCapture(ev.pointerId)});
co.addEventListener('pointermove',ev=>{if(!tire)return;ev.stopPropagation();coupe((ev.clientX-v.getBoundingClientRect().left)/v.clientWidth)});
for(const x of['pointerup','pointercancel'])co.addEventListener(x,()=>tire=false);
co.addEventListener('keydown',ev=>{const k={ArrowLeft:-.04,ArrowRight:.04}[ev.key];if(k){ev.preventDefault();ev.stopPropagation();tire=true;coupe(cut+k);tire=false}});

function ui(){
  $('epochs').innerHTML=EP.map(([k,l])=>`<button data-e="${k}" aria-pressed="${k===e}">${l}</button>`).join('');
  $('places').innerHTML=POINTS.filter(q=>q.images[e]).map(q=>`<button data-p="${q.id}" aria-pressed="${q===p}">${q.nom}</button>`).join('');
  for(const i of['places','epochs']){const b=$(i),on=b.querySelector('[aria-pressed=true]');if(on)b.scrollLeft=on.offsetLeft-b.offsetLeft-60}
  $('spots').innerHTML=Object.keys(p.vers).filter(k=>byId[k]?.images[e]).map(k=>`<button data-porte="${k}">${byId[k].nom}</button>`).join('');
  $('comparer').hidden=!peut();
  $('titre').textContent=NOM[e];$('note').textContent=NOTE[e];
}
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.porte)go(byId[b.dataset.porte],e,{porte:true});
  else if(b.dataset.p){const q=byId[b.dataset.p];if(q!==p)go(q,e,{face:q.start});else{yaw=q.start;pitch=-4;dirty=true}}
  else if(b.dataset.e)version(b.dataset.e);
  if(b.dataset.porte||b.dataset.p||b.dataset.e)v.focus({preventScroll:true})});
// La porte devant soi : celle qui est la plus proche du centre du regard.
const devant=()=>Object.keys(p.vers).filter(k=>byId[k]?.images[e]).sort((a,b)=>Math.abs(wrap(p.vers[a].angle-yaw))-Math.abs(wrap(p.vers[b].angle-yaw)))[0];

const pt=new Map;let pinch=0;
const clamp=()=>{pitch=Math.max(-85,Math.min(85,pitch));fov=Math.max(35,Math.min(95,fov));dirty=true};
v.addEventListener('pointerdown',ev=>{if(ev.target===co)return;v.setPointerCapture(ev.pointerId);pt.set(ev.pointerId,[ev.clientX,ev.clientY]);pinch=0;vy=0;moved=true});
v.addEventListener('pointermove',ev=>{const o=pt.get(ev.pointerId);if(!o)return;const k=fov/innerHeight;
  if(pt.size===1){vy=-(ev.clientX-o[0])*k;yaw+=vy;pitch+=(ev.clientY-o[1])*k}
  pt.set(ev.pointerId,[ev.clientX,ev.clientY]);
  if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)fov*=pinch/d;pinch=d}
  clamp()});
for(const x of['pointerup','pointercancel'])v.addEventListener(x,ev=>{pt.delete(ev.pointerId);pinch=0});
v.addEventListener('wheel',ev=>{ev.preventDefault();fov*=1+Math.sign(ev.deltaY)*.06;clamp()},{passive:false});
const tenu=new Set;
addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey)return;const k=ev.key;
  if(k==='ArrowLeft'||k==='ArrowRight')tenu.add(k);
  else if(k==='ArrowUp'){if(!ev.repeat){const d=devant();if(d)go(byId[d],e,{porte:true})}}
  else if(k==='ArrowDown'){if(!ev.repeat){let q;while(passe.length&&(!(q=byId[passe.pop()]).images[e]||q===p))q=null;if(q)go(q,e,{retour:true})}}
  else if(k==='+'||k==='=')fov-=6;else if(k==='-')fov+=6;else return;
  ev.preventDefault();moved=true;clamp()});
addEventListener('keyup',ev=>tenu.delete(ev.key));addEventListener('blur',()=>tenu.clear());
new ResizeObserver(()=>dirty=true).observe(v);
let last=0;
function frame(now){
  const dt=Math.min(60,now-last);last=now;
  if(tenu.size){yaw+=((tenu.has('ArrowRight')?1:0)-(tenu.has('ArrowLeft')?1:0))*dt*.075;dirty=true}
  if(marche){const x=Math.min(1,(now-marche.t0)/marche.d),k=ease(Math.max(0,x));if(marche.dy)yaw=marche.y0+marche.dy*Math.min(1,k*1.6);pitch=marche.p0+(marche.p1-marche.p0)*k;fov=marche.f0+(marche.f1-marche.f0)*k;if(x>=1)marche=null;dirty=true}
  else if(!pt.size&&Math.abs(vy)>.01&&!still){yaw+=vy;vy*=.93;dirty=true}
  if(!moved&&!still&&mix>=1&&!marche){yaw+=dt*.003;dirty=true}
  if(mix<1){mix=Math.min(1,mix+dt/650);dirty=true}
  if(dirty){dirty=false;
    const w=v.clientWidth,h=v.clientHeight,r=Math.min(devicePixelRatio||1,2),W=Math.round(w*r),H=Math.round(h*r);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const a=w/h,z=f=>{const x=Math.tan(f*R/2)*Math.min(a,1.9);return[x,x/a]},[sx,sy]=z(fov);
    gl.viewport(0,0,W,H);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ta);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tb);
    gl.uniform2f(U.s,sx,sy);gl.uniform2f(U.sa,...(cmp?[sx,sy]:z(Math.max(30,fovA-12*mix))));
    gl.uniform1f(U.y,yaw*R);gl.uniform1f(U.ya,(yaw+yawA)*R);gl.uniform1f(U.p,pitch*R);gl.uniform1f(U.m,ease(mix));gl.uniform1f(U.d,cmp?cut*2-1:-2);
    gl.drawArrays(gl.TRIANGLES,0,3);
    const dv=devant();
    for(const b of $('spots').children){
      const g=p.vers[b.dataset.porte],d=(g.angle-yaw)*R,l=(g.haut??-14)*R,x=Math.cos(l)*Math.sin(d),y=Math.sin(l),q=Math.cos(l)*Math.cos(d),c=Math.cos(pitch*R),s=Math.sin(pitch*R),Y=y*c-q*s,Z=q*c+y*s;
      const X=x/Z/sx,V=Y/Z/sy,ok=Z>.05&&Math.abs(X)<1.1&&Math.abs(V)<1.1&&!(marche&&marche.dy);b.hidden=!ok;b.classList.toggle('cible',b.dataset.porte===dv);
      if(ok)b.style.transform=`translate(${(X+1)*w/2}px,${(1-V)*h/2}px) translate(-50%,-50%)`;
    }
  }
  requestAnimationFrame(frame);
}
ui();go(p,e).then(()=>{if(Q.get('comparer')&&peut())comparer()});requestAnimationFrame(frame);v.focus({preventScroll:true});
}
}
