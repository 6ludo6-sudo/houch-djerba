const V=p=>window.VER?.[p]?p+'?v='+VER[p]:p;
{
const $=i=>document.getElementById(i),R=Math.PI/180,cv=$('c'),v=$('view'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NOTE={hier:'Imaginée bien entretenue, sans photo d’époque.',aujourdhui:'D’après les plans de 2015 et les photos.',A:'La maison retrouvée : réparer, sans rien percer.',B:'Vivre toute l’année, en janvier comme en août.',C:'La ghorfa : une aile neuve pour tout le monde.'};
const note=()=>L[r]?.sup?'Pièce supposée : elle n’a pas été photographiée.':NOTE[e];
const wrap=a=>((a+180)%360+360)%360-180,ease=x=>x*x*(3-2*x),esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`);
const Q=new URLSearchParams(location.search),ALIAS={C_patio:'patio',C_aile:'aile',C_bassin:'bassin'};
let e=MAISON[Q.get('e')]?Q.get('e'):'aujourdhui',L=MAISON[e].lieux;
const ouvert=l=>!!(l&&(l.img||l.fixe)),COURTS={hier:'Hier',aujourdhui:'Aujourd’hui',A:'Projet A',B:'Projet B',C:'Projet C'},LONG={hier:'Hier',aujourdhui:'Aujourd’hui',A:'La maison retrouvée',B:'Vivre toute l’année',C:'La ghorfa'};
const a360=(ver,r)=>!!MAISON[ver].lieux[r]?.img,premier=ver=>['patio','porte_bleue'].find(r=>a360(ver,r))||Object.keys(MAISON[ver].lieux).find(r=>a360(ver,r)||MAISON[ver].lieux[r].fixe);
let r=ALIAS[Q.get('p')]||Q.get('p');if(!ouvert(L[r]))r=premier(e);
// vue : la version et le lieu de l'image à 360° affichée. fiche : on regarde une image fixe ou une pièce à venir.
let vue=null,fiche=false,nv=0,yaw=0,pitch=0,z=1,zA=1,pA=0,mix=1,vy=0,busy=0,moved=false,dirty=true,cmp=false,cut=.5,marche=null,passe=[],tire=false;

// Portes utiles depuis une pièce. Derrière une pièce sans vue à 360°, on propose aussi les pièces suivantes.
function sorties(ver,de){
  const M=MAISON[ver],l=M.lieux[de],out=[];
  const suite=x=>M.portes.filter(d=>d[0]===x||d[1]===x).map(d=>({vers:d[0]===x?d[1]:d[0],x:d[2],y:d[3],mes:d[0]===x?d[4]:d[5]})).filter(d=>M.lieux[d.vers]);
  for(const d of suite(de)){
    let ang=d.mes;if(ang==null)ang=Math.atan2(d.y-l.pos[1],-(d.x-l.pos[0]))/R-10-l.cap;
    const vu=new Set([de,d.vers]);let f=[d.vers],ok=[];
    if(a360(ver,d.vers))ok=[d.vers];
    else while(f.length&&!ok.length){const n=[];for(const k of f)for(const s of suite(k))if(!vu.has(s.vers)){vu.add(s.vers);n.push(s.vers)}ok=n.filter(k=>a360(ver,k));f=n}
    if(M.lieux[d.vers].fixe)ok=[d.vers,...ok];
    ok.forEach((k,i)=>out.push({vers:k,ang:wrap(ang),haut:2-i*11}));
  }
  return out;
}
// Le regard se tourne vers la première porte du chemin, même quand on choisit une pièce sur le plan.
function versPorte(lieu){
  const A=MAISON[e].portes,de={[r]:r},f=[r];
  while(f.length){const x=f.shift();if(x===lieu)break;for(const[a,b]of A){const n=a===x?b:b===x?a:null;if(n&&L[n]&&!de[n]){de[n]=x;f.push(n)}}}
  if(!de[lieu]||lieu===r||!L[r].img)return;
  let k=lieu;while(de[k]!==r)k=de[k];
  const d=A.find(d=>d.includes(k)&&d.includes(r)&&d[0]!==d[1]),i=d[0]===r?4:5,p=L[r].pos;
  return wrap(d[i]??Math.atan2(d[3]-p[1],-(d[2]-p[0]))/R-10-L[r].cap);
}
let S=[];

/* Rendu */
const gl=cv.getContext('webgl',{antialias:false});
let montrerVue=async()=>false,charger=()=>{},changer=async()=>false,demarrer=()=>{};
if(!gl){$('load').textContent='Ce navigateur ne peut pas afficher la vue à 360°. Essaie avec Chrome, Edge ou Safari à jour.';$('load').hidden=false}
else{
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const hp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision>0?'highp':'mediump',pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}'));
// Projection de Panini : un champ très large, sans étirer les bords, et des murs qui restent verticaux.
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision ${hp} float;varying vec2 q;uniform sampler2D A,B;uniform vec2 s,sa;uniform float y,p,ya,pa,m,d;
vec3 S(sampler2D t,vec2 k,float o,float i){vec2 f=q*k;float l=2.*atan(f.x*.5),h=atan(f.y*(1.+cos(l))*.5);vec3 r=vec3(sin(l)*cos(h),sin(h),cos(l)*cos(h));float c=cos(i),n=sin(i);vec3 v=vec3(r.x,r.y*c+r.z*n,r.z*c-r.y*n);return texture2D(t,vec2(fract(.5+(atan(v.x,v.z)+o)/6.2831853),.5-atan(v.y,length(v.xz))/3.14159265)).rgb;}
void main(){float k=d<-1.5?m:step(d,q.x);gl_FragColor=vec4(mix(S(A,sa,ya,pa),S(B,s,y,p),k),1.);}`));
gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U=Object.fromEntries(['A','B','s','sa','y','p','ya','pa','m','d'].map(n=>[n,gl.getUniformLocation(pr,n)]));
gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);
const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,x]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([207,194,173]));return t};
let ta=mk(),tb=mk(),yawA=0;
// Un téléphone garde les images légères du dossier tel. Un ordinateur les affiche d'abord, puis charge la version fine.
const max=gl.getParameter(gl.MAX_TEXTURE_SIZE),tel=max<6144||matchMedia('(pointer:coarse)').matches;
const fill=(t,im)=>{let src=im;if(im.naturalWidth>max){src=document.createElement('canvas');src.width=max;src.height=max/2;src.getContext('2d').drawImage(im,0,0,max,max/2)}gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)};
const lis=async s=>{const i=new Image;i.src=s;await i.decode();return i};
const fine=(f,t,ok)=>{if(!tel)lis(V('img/'+f)).then(i=>{if(ok()){fill(t(),i);dirty=true}}).catch(()=>{})};
const wait=ms=>new Promise(k=>setTimeout(k,ms));
montrerVue=async(ver,lieu,{y,p=0,champ=1,porte,garde}={})=>{
  const n=++busy,l=MAISON[ver].lieux[lieu],t=setTimeout(()=>$('load').hidden=false,900);
  $('load').textContent='Chargement de la vue…';
  if(porte!=null&&!still&&!fiche)marche={t0:performance.now(),d:480,y0:yaw,dy:wrap(porte-yaw),p0:pitch,p1:0,z0:z,z1:.8};
  try{
    const[im]=await Promise.all([lis(V('tel/'+l.img)),wait(marche?480:0)]);if(n!==busy)return false;
    [ta,tb]=[tb,ta];fill(tb,im);zA=z;pA=pitch;const ny=garde?yaw:y;yawA=yaw-ny;yaw=ny;vy=0;
    if(!garde)pitch=p;mix=still||!vue?1:0;marche=null;
    if(!garde){z=champ;if(!still)marche={t0:performance.now(),d:1000,y0:yaw,dy:0,p0:p,p1:p,z0:champ*1.14,z1:champ}}
    vue={ver,lieu};$('load').hidden=true;fine(l.img,()=>tb,()=>n===busy);
    return true;
  }catch{if(n===busy){marche=null;$('load').textContent='Cette vue n’a pas pu être chargée. Choisis-la à nouveau.';$('load').hidden=false}return false}
  finally{clearTimeout(t);dirty=true}
};
charger=async()=>{const n=busy,f=MAISON.aujourdhui.lieux[r].img,im=await lis(V('tel/'+f));if(n!==busy)return false;mix=1;fill(ta,im);yawA=0;fine(f,()=>ta,()=>n===busy&&cmp);return true};
// Pendant une comparaison, on change le projet de droite sans bouger la vue ni le curseur.
changer=async ver=>{const n=++busy,f=MAISON[ver].lieux[r].img,g=MAISON.aujourdhui.lieux[r].img,im=await lis(V('tel/'+f));if(n!==busy||!cmp)return false;fill(tb,im);vue={ver,lieu:r};fine(f,()=>tb,()=>n===busy);fine(g,()=>ta,()=>n===busy&&cmp);return true};
const demi=()=>{const a=v.clientWidth/v.clientHeight;let x=1.3,y=x/a;if(y>1.12){y=1.12;x=y*a}return[x,y]};
let last=0;
demarrer=()=>requestAnimationFrame(function frame(now){
  const dt=Math.min(60,now-last);last=now;
  if(tenu.size&&!fiche){yaw+=((tenu.has('ArrowRight')?1:0)-(tenu.has('ArrowLeft')?1:0))*dt*.07;dirty=true}
  if(marche){const x=Math.min(1,Math.max(0,(now-marche.t0)/marche.d)),k=ease(x);if(marche.dy)yaw=marche.y0+marche.dy*Math.min(1,k*1.4);pitch=marche.p0+(marche.p1-marche.p0)*k;z=marche.z0+(marche.z1-marche.z0)*(marche.dy?k:1-(1-x)**3);if(x>=1&&!marche.dy)marche=null;dirty=true}
  else if(!pt.size&&Math.abs(vy)>.01&&!still){yaw+=vy;vy*=.93;dirty=true}
  if(!moved&&!still&&mix>=1&&!marche&&!cmp){yaw+=dt*.0025;dirty=true}
  if(mix<1){mix=Math.min(1,mix+dt/700);dirty=true}
  if(dirty&&vue){dirty=false;
    const w=v.clientWidth,h=v.clientHeight,q=Math.min(devicePixelRatio||1,2),W=Math.round(w*q),H=Math.round(h*q);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const[bx,by]=demi(),za=cmp?z:zA*(1-.12*mix);
    gl.viewport(0,0,W,H);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ta);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tb);
    gl.uniform2f(U.s,bx*z,by*z);gl.uniform2f(U.sa,bx*za,by*za);
    gl.uniform1f(U.y,yaw*R);gl.uniform1f(U.ya,(yaw+yawA)*R);gl.uniform1f(U.p,pitch*R);gl.uniform1f(U.pa,(cmp?pitch:pA)*R);gl.uniform1f(U.m,ease(mix));gl.uniform1f(U.d,cmp?cut*2-1:-2);
    gl.drawArrays(gl.TRIANGLES,0,3);
    const dv=devant(),B=$('portes').children,pl=$('plan'),po=[];
    for(let i=0;i<B.length;i++){const s=S[i],b=B[i];if(!s)continue;
      const o=(s.ang-yaw)*R,l=s.haut*R,x=Math.cos(l)*Math.sin(o),y=Math.sin(l),k=Math.cos(l)*Math.cos(o),c=Math.cos(pitch*R),n=Math.sin(pitch*R),Y=y*c-k*n,Z=k*c+y*n;
      const lon=Math.atan2(x,Z),X=2*Math.tan(lon/2)/(bx*z),V=2/(1+Math.cos(lon))*Y/Math.hypot(x,Z)/(by*z),ok=Math.abs(lon)<2&&Math.abs(X)<.97&&Math.abs(V)<1&&!(marche&&marche.dy)&&!fiche;
      b.hidden=!ok;b.classList.toggle('vers',s===dv);
      if(ok){const bw=b.offsetWidth/2+8;let px=Math.max(bw,Math.min(w-bw,(X+1)*w/2)),py=(1-V)*h/2;
        // Le plan ne cache pas une porte : son étiquette passe juste au-dessus, juste au-dessous, ou à côté.
        if(!cmp&&px+bw>pl.offsetLeft&&py+24>pl.offsetTop&&py-24<pl.offsetTop+pl.offsetHeight){const ht=pl.offsetTop-30,bs=pl.offsetTop+pl.offsetHeight+30;if(ht>90&&py-ht<130)py=ht;else if(bs-py<130)py=bs;else px=pl.offsetLeft-bw}
        for(const[qx,qy,qw]of po)if(Math.abs(px-qx)<bw+qw&&Math.abs(py-qy)<50)py=qy-52;
        po.push([px,py,bw]);b.style.transform=`translate(${px}px,${py}px) translate(-50%,-50%)`}}
    regard();
  }
  requestAnimationFrame(frame);
});
}

/* Aller quelque part : vue à 360°, image fixe ou pièce à venir */
async function aller(lieu,{ver=e,n=0,porte,retour,garde}={}){
  const l=MAISON[ver].lieux[lieu];if(!ouvert(l))return;
  if(cmp)comparerOn(false);
  if(l.img){
    const w=l.vues[n]||l.vues[0];
    if(!await montrerVue(ver,lieu,{y:w.y,p:w.p,champ:l.z,porte,garde}))return;
    fiche=false;$('fiche').hidden=true;
  }else{
    busy++;marche=null;fiche=true;$('load').hidden=true;
    const f=$('fiche');f.hidden=true;
    f.innerHTML=`<img src="${V(`fixe/${l.fixe}`)}" alt="${esc(l.nom)}">`+`<button id="retour">${vue?'Revenir : '+esc(MAISON[vue.ver].lieux[vue.lieu].nom).toLowerCase():'Voir le patio'}</button>`;
    f.hidden=false;
  }
  if(!retour&&(lieu!==r||ver!==e))passe.push([e,r]);
  e=ver;L=MAISON[e].lieux;r=lieu;nv=n;ui();
  history.replaceState(null,'',`?p=${r}&e=${e}`);
  if(l.img&&!navigator.connection?.saveData)for(const s of S){const k=L[s.vers].img;if(k)fetch(V('tel/'+k),{priority:'low'}).catch(()=>{})}
}
async function version(ne){
  if(ne===e)return;
  const l=MAISON[ne].lieux[r],a=L[r];
  if(cmp&&ne!=='aujourdhui'&&l?.img&&a.pos.join()===l.pos.join()&&a.cap===l.cap){
    try{if(!await changer(ne))return}catch{return}
    e=ne;L=MAISON[e].lieux;nv=0;ui();cote();$('titre').lastElementChild.textContent=AIDE;history.replaceState(null,'',`?p=${r}&e=${e}`);
    if(cut>.6)glisse([[still?1:700,.5]]);
    return}
  if(l&&(l.img||l.fixe)){const meme=l.img&&a?.img&&!fiche&&a.pos.join()===l.pos.join()&&a.cap===l.cap;return aller(r,{ver:ne,garde:meme})}
  aller(premier(ne),{ver:ne});
}
const memePoint=()=>{const a=MAISON.aujourdhui.lieux[r],b=L[r];return e!=='aujourdhui'&&a?.img&&b?.img&&a.pos.join()===b.pos.join()&&a.cap===b.cap};
// Depuis aujourd'hui, comparer ouvre le premier projet qui a la même pièce au même endroit.
const rival=()=>['B','A','C'].find(k=>{const a=L[r],b=MAISON[k]?.lieux[r];return a?.img&&b?.img&&a.pos.join()===b.pos.join()});
let avant=null,vol=0,venu=null;
const AIDE='Glisse le curseur. Change de projet en haut.',cote=()=>$('ed').innerHTML=e==='hier'?'<b>Hier</b><span>Époque imaginée</span>':`<b>Projet ${e}</b><span>${esc(LONG[e])}</span>`;
function comparerOn(on){
  cmp=on;cancelAnimationFrame(vol);$('cmp').hidden=!on;document.body.classList.toggle('compare',on);$('comparer').textContent=on?'Fermer':'Comparer';$('comparer').setAttribute('aria-pressed',on);
  $('titre').lastElementChild.textContent=on?AIDE:note();
  if(!on&&avant){z=avant;avant=null}
  dirty=true}
async function comparer(){
  // En fermant, on se retrouve là d'où l'on venait.
  if(cmp){comparerOn(false);if(venu)version(venu);venu=null;return}
  venu=null;if(e==='aujourdhui'){const k=rival();if(!k)return;await aller(r,{ver:k,garde:true,retour:true});venu='aujourdhui'}
  if(!memePoint())return;
  try{if(!await charger())return}catch{return}
  cote();avant=z;
  // On se place là où la pièce se comprend d'un coup, avec un champ large.
  const c=L[r].cmp||[yaw,pitch,1.35];marche=null;vy=0;yaw=c[0];pitch=c[1];z=c[2];
  comparerOn(true);moved=true;coupe(still?.5:.98);
  // D'abord toute la pièce aujourd'hui, puis tout le projet, puis moitié moitié.
  if(!still)glisse([[1100,.98],[1700,.02],[900,.02],[1100,.5]]);
}
function glisse(etapes){cancelAnimationFrame(vol);let k=0,t0=performance.now(),d=cut;vol=requestAnimationFrame(function f(n){
  if(!cmp||tire)return;const[ms,b]=etapes[k],x=Math.min(1,Math.max(0,(n-t0)/ms));coupe(d+(b-d)*ease(x));
  if(x===1){if(++k===etapes.length)return;d=b;t0=n}vol=requestAnimationFrame(f)})}
function coupe(x){cut=Math.max(.02,Math.min(.98,x));$('cote').style.left=cut*100+'%';$('eg').classList.toggle('loin',cut<.2);$('ed').classList.toggle('loin',cut>.8);$('cote').setAttribute('aria-valuenow',Math.round(cut*100));dirty=true}

/* Plan : x va vers le sud, y vers l'est. L'est est en haut, l'entrée à droite. */
const MURS=[[0,0],[15.08,0],[15.25,10.34],[11.94,10.34],[11.94,17.3],[8.63,17.3],[8.63,13],[-.16,13]],ptsv=p=>p.map(([x,y])=>`${x},${-y}`).join(' ');
const centre=p=>{let a=0,x=0,y=0;p.forEach(([x0,y0],i)=>{const[x1,y1]=p[(i+1)%p.length],k=x0*y1-x1*y0;a+=k;x+=(x0+x1)*k;y+=(y0+y1)*k});return[x/3/a,y/3/a]};
const COURT={porte_bleue:'Dehors',entree:'Entrée',patio:'Patio',salon:'Salon',chambre1:'Chambre 1',chambre2:'Ch. 2',chambre0:'Petite',cuisine:'Cuisine',eau:'Eau',eau_chambre2:'Eau 2',eau_suite:'Eau',aile:'Aile neuve',bassin:'Bassin',ghorfa:'Ghorfa',galerie:'Galerie'};
const etat=l=>l.img?'':l.fixe?'fixe':'av';
function dessiner(){
  const c=e==='C',box=c?[-10.4,-17.8,31.7,29.7]:[-.9,-17.8,22,18.4];
  const O=['porte_bleue','bassin'];
  $('dessin').innerHTML=`<svg viewBox="${box.join(' ')}" role="group" aria-label="Plan de la maison"><defs><pattern id="hach" width=".5" height=".5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".5" height=".5" fill="#fff"/><rect width=".12" height=".5" fill="#b9b2a2"/></pattern></defs>`
  +`<polygon class="mur" points="${ptsv(MURS)}"/>`+(c?`<polygon class="mur" points="${ptsv([[1.5,-1.3],[1.5,-10.5],[9.34,-10.5],[9.34,-1.3],[5.9,-1.3],[5.9,.2],[3.95,.2],[3.95,-1.3]])}"/>`:'')
  +Object.entries(L).map(([k,l])=>`<polygon class="p ${etat(l)} ${O.includes(k)?'dehors':''} ${k===r?'ici':''} ${k==='ghorfa'?'etage':''}" points="${ptsv(l.pol)}"${ouvert(l)?` data-l="${k}" tabindex="0" role="button" aria-label="${esc(l.nom)}${l.img?'':', en image'}"`:''}/>`).join('')
  +MAISON[e].portes.filter(d=>L[d[0]]&&L[d[1]]&&d[1]!=='galerie'&&d[1]!=='bassin'&&d[1]!=='ghorfa').map(([a,b,x,y])=>{const vert=(a==='entree'&&(b==='salon'||b==='chambre0'))||b==='eau'||b==='chambre1'||b==='aile';return`<rect class="sol" pointer-events="none" x="${x-(vert?.45:.33)}" y="${-y-(vert?(b==='aile'?.75:.36):.45)}" width="${vert?.9:.66}" height="${vert?(b==='aile'?1.5:.72):.9}"/>`}).join('')
  +`<g id="moi"></g>`
  +Object.entries(L).map(([k,l])=>{let[x,y]=centre(l.pol);if(k==='salon'){x=12.7;y=2.6}if(k==='aile'){x=4.5;y=-5}const t=k==='ghorfa'||k==='cuisine'||k==='eau'||k==='chambre2'?` transform="rotate(-90 ${x} ${-y})"`:'';if(k===r&&l.img)return'';const n=e==='C'&&k==='cuisine'?'Suite':e==='C'&&k==='chambre0'?'Lits clos':COURT[k];return`<text class="nom ${k===r?'ici':''} ${etat(l)}" x="${x}" y="${-y+.25}"${t}>${n}</text>`}).join('')+'</svg>';
}
function regard(){
  const g=$('moi');if(!g||!vue)return;const l=MAISON[vue.ver].lieux[vue.lieu];
  if(fiche||vue.lieu!==r){g.innerHTML='';return}
  const h=(yaw+l.cap+10)*R,[x,y]=l.pos,p=o=>`${x-Math.cos(h+o)*3.4},${-(y+Math.sin(h+o)*3.4)}`;
  g.innerHTML=`<path class="cone" d="M${x},${-y} L${p(-.5)} A3.4,3.4 0 0 1 ${p(.5)}Z"/><circle class="pt" cx="${x}" cy="${-y}" r=".5"/>`;
}

function ui(){
  S=L[r].img?sorties(e,r):[];
  $('versions').innerHTML=Object.entries(MAISON).map(([k,m])=>`<button data-v="${k}" aria-pressed="${k===e}" aria-label="${k.length>1?LONG[k]:COURTS[k]+', '+LONG[k]}"><b>${COURTS[k]}</b>${k.length>1?'':`<span>${LONG[k]}</span>`}</button>`).join('');
  const on=$('versions').querySelector('[aria-pressed=true]');$('versions').scrollLeft=on.offsetLeft-$('versions').offsetLeft-40;
  $('portes').innerHTML=S.map((s,i)=>{const l=L[s.vers];return`<button data-porte="${i}" class="${l.img?'':'av'}" hidden>${esc(l.nom)}${l.img?'':', en image'}</button>`}).join('');
  const B=[],ent=Object.entries(L);
  for(const[k,l]of ent)if(l.img)l.vues.forEach((w,i)=>B.push([k,i,w.n,`<img src="${V(`vig/${w.t}`)}" alt="" width="320" height="200">`]));
  for(const[k,l]of ent)if(!l.img&&l.fixe)B.push([k,0,l.nom,`<img src="${V(`vig/${l.fixe}`)}" alt="" width="320" height="200"><em>Image</em>`]);
  const av=e==='hier'?[]:ent.filter(([,l])=>!ouvert(l)).map(([,l])=>l.nom.replace(/^L[ae] /,x=>x.toLowerCase()).replace(/^L’/,'l’').replace(/^Les /,'les '));
  $('bande').innerHTML=B.map(([k,i,n,x])=>`<button data-l="${k}" data-n="${i}" aria-current="${k===r&&i===nv}"><i>${x}</i><span>${esc(n)}</span></button>`).join('')+(av.length?`<p>Bientôt : ${esc(av.join(', '))}.</p>`:'');
  const b=$('bande'),c=b.querySelector('[aria-current=true]');if(c)b.scrollTo({left:c.offsetLeft-b.clientWidth/2+c.clientWidth/2,behavior:still||!vue?'auto':'smooth'});
  $('titre').firstElementChild.textContent=L[r].nom;
  $('titre').lastElementChild.textContent=L[r].img?note():'Une image, avant la visite à 360°.';
  document.body.classList.toggle('enfiche',fiche);$('comparer').hidden=fiche||!(memePoint()||(e==='aujourdhui'&&rival()));
  for(const b of $('aide').children)if(b.dataset.k==='h')b.hidden=!S.length;else if(b.dataset.k==='b')b.hidden=!passe.length;
  dessiner();regard();dirty=true;
}

/* Commandes */
const devant=()=>[...S].sort((a,b)=>Math.abs(wrap(a.ang-yaw))+(L[a.vers].img?0:8)-Math.abs(wrap(b.ang-yaw))-(L[b.vers].img?0:8))[0];
const tourne=a=>{if(marche)return;if(still){yaw+=a;dirty=true}else vy=a*.07};
const revenir=()=>{const q=passe.pop();if(q)aller(q[1],{ver:q[0],retour:true});else if(fiche)aller(premier(e),{retour:true})};
const petit=()=>$('plan').classList.contains('grand');
const plan=on=>{$('plan').classList.toggle('grand',on);$('agr').setAttribute('aria-expanded',on);$('agr').setAttribute('aria-label',on?'Réduire le plan':'Agrandir le plan')};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-v],[data-l],[data-porte],[data-k],#comparer,#retour,#agr,#eg,#ed');
  if(!b){if(petit()&&!ev.target.closest('#plan'))plan(false);return}
  if(b.id==='agr')return plan(!petit());
  moved=true;
  if(b.id==='eg'||b.id==='ed')glisse([[still?1:700,b.id==='eg'?.98:.02]]);else if(b.id==='comparer')comparer();else if(b.id==='retour')fiche&&vue?aller(vue.lieu,{ver:vue.ver,retour:true}):aller('patio');
  else if(b.dataset.k){const k=b.dataset.k;if(k==='g'||k==='d')tourne(k==='g'?-40:40);else if(k==='h'){const s=devant();if(s)aller(s.vers,{porte:s.ang})}else revenir()}
  else if(b.dataset.v)version(b.dataset.v);
  else if(b.dataset.porte){const s=S[b.dataset.porte];aller(s.vers,{porte:s.ang})}
  else{plan(false);aller(b.dataset.l,{n:+(b.dataset.n||0),porte:versPorte(b.dataset.l)})}
  v.focus({preventScroll:true})});
$('dessin').addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.dataset.l){ev.preventDefault();aller(ev.target.dataset.l)}});
const co=$('cote');
co.addEventListener('pointerdown',ev=>{ev.stopPropagation();tire=true;co.setPointerCapture(ev.pointerId)});
co.addEventListener('pointermove',ev=>{if(tire){ev.stopPropagation();coupe((ev.clientX-v.getBoundingClientRect().left)/v.clientWidth)}});
for(const x of['pointerup','pointercancel'])co.addEventListener(x,()=>tire=false);
co.addEventListener('keydown',ev=>{const k={ArrowLeft:-.04,ArrowRight:.04}[ev.key];if(k){ev.preventDefault();ev.stopPropagation();tire=true;coupe(cut+k);tire=false}});
const pt=new Map;let pinch=0;
const clamp=()=>{pitch=Math.max(-75,Math.min(75,pitch));z=Math.max(.35,Math.min(1.7,z));dirty=true};
v.addEventListener('pointerdown',ev=>{if(fiche||ev.target.closest('button,#plan'))return;v.setPointerCapture(ev.pointerId);pt.set(ev.pointerId,[ev.clientX,ev.clientY]);pinch=0;vy=0;moved=true});
v.addEventListener('pointermove',ev=>{const o=pt.get(ev.pointerId);if(!o)return;const k=150*z/Math.max(v.clientWidth,v.clientHeight);
  if(pt.size===1){vy=-(ev.clientX-o[0])*k;yaw+=vy;pitch+=(ev.clientY-o[1])*k}
  pt.set(ev.pointerId,[ev.clientX,ev.clientY]);
  if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)z*=pinch/d;pinch=d}
  clamp()});
for(const x of['pointerup','pointercancel'])v.addEventListener(x,ev=>{pt.delete(ev.pointerId);pinch=0});
v.addEventListener('wheel',ev=>{if(fiche)return;ev.preventDefault();z*=1+Math.sign(ev.deltaY)*.06;clamp()},{passive:false});
const tenu=new Set;
addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey||scrollY>innerHeight/3)return;const k=ev.key;
  if(k==='ArrowLeft'||k==='ArrowRight')tenu.add(k);
  else if(k==='ArrowUp'){if(!ev.repeat&&!fiche&&!marche){const s=devant();if(s)aller(s.vers,{porte:s.ang})}}
  else if(k==='ArrowDown'||k==='Escape'){if(cmp)comparerOn(false);else if(petit())plan(false);else if(!ev.repeat)revenir()}
  else if(k==='+'||k==='=')z*=.92;else if(k==='-')z*=1.08;else return;
  ev.preventDefault();moved=true;clamp()});
addEventListener('keyup',ev=>tenu.delete(ev.key));addEventListener('blur',()=>tenu.clear());
new ResizeObserver(()=>dirty=true).observe(v);
ui();demarrer();
aller(r,{retour:true}).then(()=>{if(Q.get('comparer'))comparer()});v.focus({preventScroll:true});
}
