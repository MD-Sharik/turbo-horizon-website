const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hero panels: hovering, focusing or tapping one opens it and plays race footage inside.
const panels = [...document.querySelectorAll('.panel')];
function open(panel) {
  panels.forEach((p) => {
    const on = p === panel;
    p.classList.toggle('on', on);
    p.setAttribute('aria-pressed', on);
    let v = p.querySelector('video');
    if (on && !calm) {
      if (!v) {
        v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.src = p.dataset.video;
        v.addEventListener('playing', () => v.classList.add('ready'));
        p.querySelector('img').after(v);
      }
      v.play().catch(() => {});
    } else if (v) v.pause();
  });
}
panels.forEach((p) => {
  p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(p); });
  p.addEventListener('focus', () => { if (p.matches(':focus-visible')) open(p); });
  p.addEventListener('click', (e) => {
    const mouse = e.pointerType === 'mouse';
    open(p.classList.contains('on') && !mouse ? null : p);
  });
});
document.querySelector('.panels').addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') open(null); });

// Track picker, with a marker lapping the circuit. All circuits run at the same speed, so longer laps take longer.
const $ = (id) => document.getElementById(id);
const picks = [...document.querySelectorAll('.picks button')];
let lap = 8, total = 0;
function pick(b) {
  const d = b.dataset;
  picks.forEach((x) => x.setAttribute('aria-pressed', x === b));
  $('tArt').src = `img/track-${d.id}.webp`; $('tArt').alt = `Artwork for ${d.name}`;
  $('tName').textContent = d.name; $('tDesc').textContent = d.desc;
  $('tLen').textContent = `${(d.len / 1000).toFixed(1)} km`; $('tWide').textContent = `${d.wide} m`;
  $('tP0').setAttribute('d', d.path); $('tP1').setAttribute('d', d.path);
  lap = d.len / 330; total = $('tP1').getTotalLength(); place(0);
}
function place(t) {
  const p = $('tP1').getPointAtLength(((t / lap) % 1) * total);
  $('tDot').setAttribute('cx', p.x); $('tDot').setAttribute('cy', p.y);
}
picks.forEach((b) => b.addEventListener('click', () => pick(b)));
pick(picks[0]);
if (!calm) {
  let run = false;
  const step = (ms) => { if (!run) return; place(ms / 1000); requestAnimationFrame(step); };
  new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) requestAnimationFrame(step); }).observe($('tP1'));
}
