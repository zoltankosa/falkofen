{
  const form = document.getElementById('consult');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const note = document.getElementById('f-note'), to = form.dataset.to;
    if (!to) { note.textContent = note.dataset.off; return; }
    const lines = [...form.querySelectorAll('input,select,textarea')].map(x => `${form.querySelector(`label[for="${x.id}"]`).textContent}: ${x.value}`);
    location.href = `mailto:${to}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    note.textContent = `${note.dataset.opened} ${to}`;
  });
}
{
  // Képgaléria: az oldal minden képe megnyitható teljes képernyőn
  const box = document.getElementById('gallery'), track = box.querySelector('.track'), count = box.querySelector('.count');
  const prev = box.querySelector('.prev'), next = box.querySelector('.next');
  const pics = [...document.querySelectorAll('main img, main svg.plan')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0, last = null;
  const show = () => { count.textContent = `${at + 1} / ${pics.length}`; prev.disabled = at === 0; next.disabled = at === pics.length - 1; if (document.activeElement.disabled || document.activeElement === document.body) track.focus({ preventScroll: true }); };
  const go = (i, smooth) => {
    at = Math.max(0, Math.min(pics.length - 1, i));
    track.scrollTo({ left: at * track.clientWidth, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
    show();
  };
  pics.forEach((pic, i) => {
    const alt = pic.alt || pic.getAttribute('aria-label') || '', cap = pic.closest('figure')?.querySelector('figcaption');
    const small = cap?.querySelector('small')?.textContent, own = cap && !cap.querySelector('small') ? cap.textContent : cap?.querySelector('span')?.textContent;
    const slide = document.createElement('figure'), text = document.createElement('figcaption');
    let big;
    if (pic.tagName === 'IMG') { big = new Image(); big.loading = 'lazy'; big.alt = alt; big.width = pic.getAttribute('width'); big.height = pic.getAttribute('height'); big.src = pic.getAttribute('src'); }
    else { big = pic.cloneNode(true); }
    text.textContent = own || alt;
    if (small) { const s = document.createElement('small'); s.textContent = small; text.append(s); }
    slide.append(big, text); track.append(slide);
    const open = document.createElement('button');
    open.type = 'button'; open.className = 'zoom'; open.setAttribute('aria-label', `${box.dataset.zoom}: ${alt}`);
    pic.replaceWith(open); open.append(pic);
    open.addEventListener('click', () => { last = open; box.showModal(); document.documentElement.classList.add('locked'); go(i); });
  });
  prev.addEventListener('click', () => go(at - 1, true));
  next.addEventListener('click', () => go(at + 1, true));
  box.querySelector('.close').addEventListener('click', () => box.close());
  box.addEventListener('close', () => { document.documentElement.classList.remove('locked'); last?.focus({ preventScroll: true }); });
  document.addEventListener('keydown', e => {
    if (!box.open) return;
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: pics.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); go(to, true); }
  });
  track.addEventListener('click', e => { if (e.target.tagName === 'FIGURE') box.close(); });
  let timer;
  track.addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(() => { if (box.open) { at = Math.round(track.scrollLeft / track.clientWidth); show(); } }, 90); }, { passive: true });
  addEventListener('resize', () => { if (box.open) go(at); });
}
