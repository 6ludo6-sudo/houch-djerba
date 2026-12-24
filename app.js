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
document.querySelector('.tabs').addEventListener('click',e=>{
  const k=e.target.dataset.k;if(!k)return;
  for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-pressed',b.dataset.k===k);
  for(const i of document.querySelectorAll('.scene img')){const on=i.dataset.k===k;i.classList.toggle('on',on);i.toggleAttribute('aria-hidden',!on);if(!on)i.setAttribute('aria-hidden','true')}
});
