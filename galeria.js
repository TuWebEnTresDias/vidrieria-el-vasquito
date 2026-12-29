'use strict';
// Same carousel component for both sites. Progressive enhancement; no network calls.
(() => {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const track = root.querySelector('.carousel-track');
  const slides = Array.from(track?.querySelectorAll('figure') || []);
  const controls = root.querySelector('.carousel-controls');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const dots = Array.from(root.querySelectorAll('[data-dot]'));
  const pause = root.querySelector('[data-play]');
  const status = root.querySelector('[data-status]');
  if (!track || !controls || !prev || !next || !pause || !status || slides.length !== 3 || dots.length !== slides.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const INTERVAL = 7000;
  let active = 0, timer = null, visible = false, hover = false, focused = false, paused = false, gesture = null;
  const clear = () => { if (timer !== null) window.clearTimeout(timer); timer = null; };
  const canAutoplay = () => visible && !document.hidden && !reduced.matches && !hover && !focused && !paused;
  const syncPause = () => {
    pause.hidden = reduced.matches;
    const label = paused ? 'Reanudar reproducción automática' : 'Pausar reproducción automática';
    pause.setAttribute('aria-label', label);
    pause.textContent = paused ? 'Reanudar galería' : 'Pausar galería';
  };
  const sync = (index, announce = false) => {
    active = index;
    slides.forEach((slide, i) => {
      const distance = (i - index + slides.length) % slides.length;
      slide.dataset.slide = distance === 0 ? 'current' : distance === 1 ? 'next' : 'previous';
      if (distance === 0) slide.setAttribute('aria-current', 'true');
      else slide.removeAttribute('aria-current');
    });
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    status.setAttribute('aria-live', announce ? 'polite' : 'off');
    status.textContent = `Imagen ${index + 1} de ${slides.length}`;
  };
  const schedule = () => {
    clear();
    if (canAutoplay()) timer = window.setTimeout(() => { if (canAutoplay()) go(active + 1, false); }, INTERVAL);
  };
  const stop = () => { paused = true; syncPause(); clear(); };
  function go(index, manual) {
    if (manual) stop();
    sync((index + slides.length) % slides.length, manual);
    schedule();
  }
  prev.addEventListener('click', () => go(active - 1, true));
  next.addEventListener('click', () => go(active + 1, true));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i, true)));
  pause.addEventListener('click', () => { paused = !paused; syncPause(); schedule(); });
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowLeft') go(active - 1, true);
    if (event.key === 'ArrowRight') go(active + 1, true);
    if (event.key === 'Home') go(0, true);
    if (event.key === 'End') go(slides.length - 1, true);
  });
  // Native vertical pan and pinch remain available. Horizontal touch gesture is optional.
  track.addEventListener('pointerdown', event => {
    if (event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0)) return;
    stop();
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY};
  }, {passive:true});
  track.addEventListener('pointerup', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.4) go(active + (dx < 0 ? 1 : -1), true);
  }, {passive:true});
  track.addEventListener('pointercancel', () => { gesture = null; }, {passive:true});
  root.addEventListener('mouseenter', () => { hover = true; clear(); });
  root.addEventListener('mouseleave', () => { hover = false; gesture = null; schedule(); });
  root.addEventListener('focusin', () => { focused = true; clear(); });
  root.addEventListener('focusout', () => { window.setTimeout(() => { focused = root.contains(document.activeElement); schedule(); }, 0); });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener?.('change', () => { syncPause(); schedule(); });
  sync(0);
  syncPause();
  root.classList.add('carousel-ready');
  controls.hidden = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && entry.intersectionRatio >= 0.5; schedule(); }, {threshold:[0,0.5]}).observe(track);
  }
})();
