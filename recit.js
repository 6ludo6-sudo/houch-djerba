/* Le récit de l'accueil : la porte bleue s'ouvre, puis la même cour change d'époque au défilement.
   Sans WebGL ou avec les animations réduites, la page montre les mêmes images l'une après l'autre. */
(()=>{
const R=document.getElementById('recit'),$=q=>R.querySelector(q),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('canvas'),gl=!calme&&cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl)return;
R.classList.add('vif');document.documentElement.classList.add('avecrecit');
const S=$('.plateau'),nuit=$('#nuit'),lueur=$('.lueur'),titre=$('.titre'),dock=$('.dock'),porte=$('.porte'),cap=[...R.querySelectorAll('.temps-cour figcaption')],reperes=[...R.querySelectorAll('.reperes button')];
const N=cap.length,ENTREE=1.35,PAS=1.15,FIN=.55;           // en hauteurs d'écran
R.style.setProperty('--long',ENTREE+PAS*N+FIN);

/* Les images. Fines sur grand écran, légères sur téléphone. */
const petit=Math.min(innerWidth,innerHeight)<700||navigator.connection?.saveData,srcs=[...R.querySelectorAll('.temps-cour img')].map(i=>petit?i.dataset.m:i.dataset.g),tx=[],pret=[];
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D A,B,Z,Y;uniform vec2 r,m;uniform float t,z,f,e,rel;uniform int k;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){
  float R=r.x/r.y,I=16./9.;vec2 s=R>I?vec2(1.,I/R):vec2(R/I,1.);s/=z;
  vec2 c=vec2(mix(s.x*.5,1.-s.x*.5,f),mix(s.y*.5,1.-s.y*.5,.42)),u=c+(v-.5)*s;
  vec2 ua=u,ub=u;if(rel>0.){vec2 y=vec2(u.x,1.-u.y);ua+=m*(texture2D(Z,y).r-.35)*rel;ub+=m*(texture2D(Y,y).r-.35)*rel;u=mix(ua,ub,t);}else{u+=m*.006;ua=ub=u;}
  vec3 a=texture2D(A,vec2(ua.x,1.-ua.y)).rgb,b=texture2D(B,vec2(ub.x,1.-ub.y)).rgb,o;vec2 g=vec2(u.x*I,u.y);
  if(k==1){ // le jour se lève : le ciel d'abord, puis les murs
    float q=smoothstep(0.,1.,clamp(t*1.7-(1.-u.y)*.5-fb(g*2.)*.2,0.,1.));vec3 l=mix(a*a,b*b,q);
    l+=vec3(.28,.12,.03)*q*(1.-q)*2.*smoothstep(.2,.9,u.y);o=sqrt(max(l,0.));
  }else if(k==2){ // les années passent : l'enduit tombe par plaques
    vec2 j=floor(g*46.+vec2(n(g*30.),n(g*30.+9.))*1.6);float d=fb(g*5.)*.66+h(j)*.075+fb(g*26.)*.13+(1.-u.y)*.12,x=t*1.14-.06,q=smoothstep(d-.004,d+.004,x),mur=smoothstep(.09,.2,length(a-b));
    o=mix(a,b,q);float dessous=smoothstep(.022,0.,x-d)*q,arete=smoothstep(.009,0.,d-x)*(1.-q);o*=1.-dessous*.34*mur;o=mix(o,vec3(1.,.985,.95),arete*.55*mur*step(.001,t));
  }else if(k==3){ // on chaule : de larges coups de brosse
    float L=floor(u.y*9.+n(vec2(u.x*3.,1.))*.5),sens=mod(L,2.),x=sens>.5?1.-u.x:u.x;
    float d=(8.-L)/9.*.62+x*.3+(n(vec2(u.y*210.,x*5.))-.5)*.085+(n(vec2(u.y*46.,x*2.))-.5)*.05;
    float p=t*1.16-.08,q=smoothstep(d-.004,d+.004,p),frais=smoothstep(.16,0.,p-d)*q;
    o=mix(a,b,q);o=mix(o,vec3(.985,.975,.95)*(.93+.07*n(vec2(u.y*260.,x*9.))),frais*.94*step(t,.999)*smoothstep(.09,.22,length(a-b)));
  }else{ // la nuit vient : les lanternes s'allument avant que le ciel s'éteigne
    float lb=dot(b,vec3(.35,.45,.2)),q=smoothstep(0.,1.,clamp(t*1.75-(1.-lb)*.62,0.,1.));
    o=sqrt(mix(a*a,b*b,q));o+=vec3(.16,.07,.0)*q*(1.-q);
  }
  float vi=smoothstep(1.25,.35,length((v-.5)*vec2(1.,.9)));gl_FragColor=vec4(o*mix(.82,1.,vi)*e,1.);
}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));gl.attachShader(pr,x)};
const pr=gl.createProgram();sh(gl.VERTEX_SHADER,VS);sh(gl.FRAGMENT_SHADER,FS);gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
const U={};for(const x of['A','B','Z','Y','r','m','t','z','f','e','rel','k'])U[x]=gl.getUniformLocation(pr,x);
gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform1i(U.Z,2);gl.uniform1i(U.Y,4);
function texture(i){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t}
const charge=async(s,k)=>{const i=new Image;i.src=s;await i.decode();gl.activeTexture(gl.TEXTURE3);tx[k]=texture(i);pret[k]=true;sale=true};
/* Le relief : une carte de profondeur par époque, du blanc proche au noir lointain. */
const reliefs=[];
(async()=>{for(let k=0;k<N;k++)await charge(srcs[k],k).catch(()=>{});const l=R.dataset.relief?.split(' ')||[],faits={};for(const[k,s]of l.entries()){if(!faits[s]){const i=new Image;i.src=s;try{await i.decode()}catch{return}gl.activeTexture(gl.TEXTURE3);faits[s]=texture(i)}reliefs[k]=faits[s]}sale=true})();

/* La porte, en fractions de l'image. */
const P={x0:.548,x1:.606,y0:.49,y1:.755},POS=.58;let H=1,W=1,haut=64,o={x:0,y:0},zoom=12,ech=1;
function mesure(){
  const b=S.getBoundingClientRect();W=b.width;H=b.height;haut=parseFloat(getComputedStyle(S).top)||0;const n=$('.facade'),w=n.clientWidth,h=n.clientHeight,k=Math.max(w/16,h/9),iw=16*k,ih=9*k,l=(w-iw)*POS,t=(h-ih)/2;
  o={x:l+(P.x0+P.x1)/2*iw,y:t+(P.y0+P.y1)/2*ih};zoom=Math.max(W/((P.x1-P.x0)*iw),H/((P.y1-P.y0)*ih))*1.35;
  nuit.style.transformOrigin=`${o.x}px ${o.y}px`;lueur.style.setProperty('--x',o.x+'px');lueur.style.setProperty('--y',o.y+'px');
  Object.assign(porte.style,{left:l+P.x0*iw+'px',top:t+P.y0*ih+'px',width:(P.x1-P.x0)*iw+'px',height:(P.y1-P.y0)*ih+'px'});
  ech=Math.min(devicePixelRatio||1,petit?1.5:1.6);cv.width=Math.round(W*ech);cv.height=Math.round(H*ech);gl.viewport(0,0,cv.width,cv.height);sale=true;
}
const borne=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rampe=(x,a,b)=>{x=borne((x-a)/(b-a));return x*x*(3-2*x)};
let but=0,p=0,sale=true,mx=0,my=0,sx=0,sy=0,der=-1,vis=true,vu=-1;
const lire=()=>{but=borne((haut-R.getBoundingClientRect().top)/H,0,ENTREE+PAS*N+FIN)};
function image(){
  requestAnimationFrame(image);if(!vis)return;
  lire();p+=(but-p)*.14;if(Math.abs(but-p)<.0006)p=but;sx+=(mx-sx)*.06;sy+=(my-sy)*.06;
  if(Math.abs(mx-sx)+Math.abs(my-sy)>.002)sale=true;
  if(p===der&&!sale)return;der=p;sale=false;
  // 1. L'entrée
  const e=borne(p/ENTREE),z=Math.exp(Math.log(zoom)*Math.pow(borne(e/.86),1.35)),dehors=e<.9;
  nuit.style.transform=`scale(${z})`;nuit.style.visibility=porte.style.visibility=dehors?'':'hidden';
  titre.style.opacity=1-rampe(e,.04,.3);titre.style.transform=`translateY(${-e*90}px)`;porte.style.opacity=1-rampe(e,.02,.2);porte.style.pointerEvents=e>.15?'none':'';
  dock.style.transform=`translateY(${rampe(e,.0,.34)*102}%)`;dock.inert=e>.3;
  lueur.style.opacity=e<.9?rampe(e,.4,.82):1-rampe(e,.9,1);
  S.classList.toggle('dedans',e>.93);
  // 2. La cour
  const q=borne((p-ENTREE)/PAS,0,N-.0001),i=Math.min(N-1,Math.floor(q+.36)),a=borne(Math.floor(q),0,N-1),t=a>=N-1?0:borne((q-a-.36)/.58);
  if(e>.8&&pret[a]){const b=Math.min(a+1,N-1);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx[a]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx[pret[b]?b:a]);const bon=reliefs.length===N;if(bon){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,reliefs[a]);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,reliefs[b])}
    gl.uniform2f(U.r,cv.width,cv.height);gl.uniform2f(U.m,borne(sx+(bon?.7*Math.sin(q*2.6):0),-1.3,1.3),sy);gl.uniform1f(U.t,t);gl.uniform1i(U.k,a+1);gl.uniform1f(U.rel,bon?.022:0);
    gl.uniform1f(U.z,1.3-.24*rampe(p,ENTREE*.88,ENTREE+PAS)+.03*q/N);gl.uniform1f(U.f,W/H<1.2?.5+.32*Math.sin(q*1.9-.6):.5);gl.uniform1f(U.e,1);gl.drawArrays(gl.TRIANGLES,0,3)}
  const ici=e>.95?(t>.5?Math.min(a+1,N-1):a):-1;
  if(ici!==vu){vu=ici;cap.forEach((c,k)=>c.classList.toggle('la',k===ici));reperes.forEach((c,k)=>c.setAttribute('aria-pressed',k===ici));son.epoque(ici)}
}
/* Aller à une époque. */
let vol=0;
function aller(y,ms){cancelAnimationFrame(vol);const y0=scrollY,d=y-y0,t0=performance.now(),html=document.documentElement;html.style.scrollBehavior='auto';
  (function f(n){const x=borne((n-t0)/ms);scrollTo(0,y0+d*(x<.5?2*x*x:1-(-2*x+2)**2/2));if(x<1)vol=requestAnimationFrame(f);else html.style.scrollBehavior=''})(t0)}
for(const x of['wheel','touchstart','keydown'])addEventListener(x,()=>{cancelAnimationFrame(vol);document.documentElement.style.scrollBehavior=''},{passive:true});
const debut=()=>R.getBoundingClientRect().top+scrollY-haut,la=k=>debut()+(ENTREE+PAS*k+PAS*.12)*H;
reperes.forEach((b,k)=>b.addEventListener('click',()=>aller(la(k),1600)));
porte.addEventListener('click',e=>{e.preventDefault();aller(la(0),3000)});
if(matchMedia('(hover:hover)').matches)S.addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5)*2;my=-(e.clientY/innerHeight-.5)*2});

/* Le son : tout est fabriqué ici, rien n'est enregistré. Coupé tant qu'on ne le demande pas. */
const son=(()=>{let c,vent,grillons,jour,on=false,ep=-1;const b=$('.son');
  const bruit=()=>{const n=c.sampleRate*4,u=c.createBuffer(1,n,c.sampleRate),d=u.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[n-4000+i]*(1-k)}const s=c.createBufferSource();s.buffer=u;s.loop=true;s.loopEnd=(n-4000)/c.sampleRate;s.start();return s};
  function monte(){c=new AudioContext;const g=c.createGain();g.gain.value=.5;g.connect(c.destination);
    vent=c.createGain();vent.gain.value=0;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.5;bruit().connect(f).connect(vent).connect(g);const o=c.createOscillator(),og=c.createGain();o.frequency.value=.09;og.gain.value=190;o.connect(og).connect(f.frequency);o.start();
    grillons=c.createGain();grillons.gain.value=0;grillons.connect(g);
    for(const[fr,pas,pan]of[[4300,1.02,-.6],[4720,1.37,.5],[3950,1.81,.1]]){const n=Math.round(c.sampleRate*pas),u=c.createBuffer(1,n,c.sampleRate),d=u.getChannelData(0);for(let s=0;s<4;s++)for(let i=0;i<c.sampleRate*.045;i++){const j=Math.round(s*.066*c.sampleRate)+i;if(j<n)d[j]=Math.sin(2*Math.PI*fr*i/c.sampleRate)*Math.sin(Math.PI*i/(c.sampleRate*.045))**2*.09}const s=c.createBufferSource(),q=c.createStereoPanner();s.buffer=u;s.loop=true;q.pan.value=pan;s.connect(q).connect(grillons);s.start()}
  }
  const regle=()=>{if(!c)return;const n=ep===-1?.7:ep===0||ep===N-1?1:0,t=c.currentTime;grillons.gain.setTargetAtTime(on?n:0,t,.8);vent.gain.setTargetAtTime(on?.32-.14*n:0,t,.8)};
  b.addEventListener('click',()=>{if(!c)monte();c.resume();on=!on;b.setAttribute('aria-pressed',on);b.lastElementChild.textContent=on?'Couper le son':'Mettre le son';regle()});
  document.addEventListener('visibilitychange',()=>c&&(document.hidden?c.suspend():on&&c.resume()));
  return{epoque(k){ep=k;regle()},visible(v){if(c)v&&on?c.resume():c.suspend()}}})();

new IntersectionObserver(l=>{vis=l[0].isIntersecting;sale=true;son.visible(vis)}).observe(R);
new ResizeObserver(mesure).observe(S);mesure();lire();p=but;image();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
})();
