'use strict';
// Galería progresivamente mejorada: el mosaico original sigue disponible sin JS.
(() => {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const track = root.querySelector('.carousel-track');
  const slides = Array.from(track?.querySelectorAll('figure') || []);
  const controls = root.querySelector('.carousel-controls');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const count = root.querySelector('[data-count]');
  const dots = Array.from(root.querySelectorAll('[data-dot]'));
  const play = root.querySelector('[data-play]');
  const playIcon = root.querySelector('[data-play-icon]');
  const playText = root.querySelector('[data-play-text]');
  if (!track || !controls || !prev || !next || !count || !play || !playIcon || !playText || slides.length < 2 || dots.length !== slides.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const INTERVAL = 7000;
  let active = 0;
  let timer = null;
  let visible = false;
  let hover = false;
  let focused = false;
  let paused = false;
  let frame = 0;
  let pending = null;
  const clear = () => { if (timer !== null) window.clearTimeout(timer); timer = null; };
  const canAutoplay = () => visible && !document.hidden && !reduced.matches && !hover && !focused && !paused;
  const syncPlay = () => {
    play.hidden = reduced.matches;
    play.setAttribute('aria-label', paused ? 'Iniciar reproducción automática' : 'Pausar reproducción automática');
    playIcon.textContent = paused ? '▶' : '❚❚';
    playText.textContent = paused ? 'Reproducir' : 'Pausar';
  };
  const sync = (index, announce = false) => {
    active = index;
    count.setAttribute('aria-live', announce ? 'polite' : 'off');
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };
  const schedule = () => {
    clear();
    if (canAutoplay()) timer = window.setTimeout(() => { if (canAutoplay()) go(active + 1, false); }, INTERVAL);
  };
  const stopOnInteraction = () => { paused = true; syncPlay(); clear(); };
  const distance = (slide) => slide.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
  function go(index, manual) {
    const target = (index + slides.length) % slides.length;
    if (manual) stopOnInteraction();
    pending = target;
    sync(target, manual);
    track.scrollTo({left: distance(slides[target]), behavior: reduced.matches ? 'auto' : 'smooth'});
    schedule();
  }
  // Update dots when people use the native scroll bar, touch or keyboard.
  track.addEventListener('scroll', () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      let closest = 0;
      let best = Infinity;
      slides.forEach((slide, i) => {
        const diff = Math.abs(distance(slide) - track.scrollLeft);
        if (diff < best) { closest = i; best = diff; }
      });
      if (pending !== null) {
        if (Math.abs(distance(slides[pending]) - track.scrollLeft) < 3) pending = null;
        else return;
      }
      if (closest !== active) sync(closest, paused);
    });
  }, {passive:true});
  const interrupt = () => { pending = null; stopOnInteraction(); };
  track.addEventListener('pointerdown', interrupt, {passive:true});
  track.addEventListener('wheel', interrupt, {passive:true});
  track.addEventListener('keydown', (event) => {
    if (event.target !== track) return;
    if (['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
      event.preventDefault();
      if (event.key === 'ArrowLeft') go(active - 1, true);
      if (event.key === 'ArrowRight') go(active + 1, true);
      if (event.key === 'Home') go(0, true);
      if (event.key === 'End') go(slides.length - 1, true);
    }
  });
  prev.addEventListener('click', () => go(active - 1, true));
  next.addEventListener('click', () => go(active + 1, true));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i, true)));
  play.addEventListener('click', () => { paused = !paused; syncPlay(); schedule(); });
  root.addEventListener('mouseenter', () => { hover = true; clear(); });
  root.addEventListener('mouseleave', () => { hover = false; schedule(); });
  root.addEventListener('focusin', () => { focused = true; clear(); });
  root.addEventListener('focusout', () => { window.setTimeout(() => { focused = root.contains(document.activeElement); schedule(); }, 0); });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener?.('change', () => { syncPlay(); schedule(); });
  root.classList.add('carousel-ready');
  controls.hidden = false;
  sync(0);
  syncPlay();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && entry.intersectionRatio >= 0.5; schedule(); }, {threshold:[0,0.5]}).observe(track);
  }
})();
