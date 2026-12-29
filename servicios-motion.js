'use strict';
(() => {
 const root=document.querySelector('[data-marquee]');
 if(!root) return;
 const track=root.querySelector('.marquee-track'), list=root.querySelector('.marquee-list'), toggle=root.querySelector('[data-marquee-toggle]'), label=root.querySelector('[data-marquee-label]');
 if(!track||!list||!toggle||!label||!('IntersectionObserver' in window)) return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const clone=list.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.inert=true;clone.classList.add('marquee-duplicate');track.append(clone);
 let visible=false,paused=false,hover=false,focused=false;
 const sync=()=>{
  root.classList.toggle('marquee-ready',!reduced.matches);
  toggle.hidden=reduced.matches;
  root.classList.toggle('marquee-running',!reduced.matches&&visible&&!document.hidden&&!paused&&!hover&&!focused);
  toggle.setAttribute('aria-label',paused?'Reproducir lista de servicios':'Pausar lista de servicios');
  label.textContent=paused?'Reproducir':'Pausar';
  toggle.querySelector('[aria-hidden]').textContent=paused?'▶':'❚❚';
 };
 toggle.addEventListener('click',()=>{paused=!paused;sync()});
 root.addEventListener('mouseenter',()=>{hover=true;sync()});
 root.addEventListener('mouseleave',()=>{hover=false;sync()});
 root.addEventListener('focusin',()=>{focused=true;sync()});
 root.addEventListener('focusout',()=>window.setTimeout(()=>{focused=root.contains(document.activeElement);sync()},0));
 document.addEventListener('visibilitychange',sync);reduced.addEventListener?.('change',sync);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.2;sync()},{threshold:[0,.2]}).observe(root);
 sync();
})();
