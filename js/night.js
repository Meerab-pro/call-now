(function () {
  const $ = id => document.getElementById(id), scene = new Scene($('scene')), C = Fever.CHOICES, TEMP = 38.4;
  const tried = new Set(); let step = 'start';
  function el(t, text, cls, click) { const e = document.createElement(t); if (text) e.textContent = text; if (cls) e.className = cls; if (click) e.onclick = click; return e; }
  function show(...k) { $('panel').replaceChildren(...k); const h = $('panel').querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  const row = (...b) => { const r = el('div', '', 'row'); r.append(...b); return r; };
  // labels that sit on the pills and the phone during the choice
  const spots = [['pills', 'Take paracetamol', 'pill'], ['phone', 'Call the hospital', 'call']].map(([k, label, key]) => { const b = el('button', label, 'spot'); b.dataset.k = key; b.onclick = () => choose(key); b.hidden = true; $('spots').append(b); return { k, b }; });
  function place() { const narrow = innerWidth < 620; spots.forEach(({ k, b }, i) => { const w = scene.where(k); if (w) { b.style.left = Math.min(innerWidth - 70, Math.max(70, w.x)) + 'px'; b.style.top = (w.y + (narrow && i ? 46 : 0)) + 'px'; } }); const r = $('read'), w = scene.where('therm'); if (w) { r.style.left = w.x + 'px'; r.style.top = w.y + 'px'; } }
  scene.tick = place;
  function start() {
    step = 'start'; scene.litTo = .35; scene.redTo = 0; $('read').hidden = true; spots.forEach(s => s.b.hidden = true);
    show(el('h1', 'It is 2am.'), el('p', 'Day 9 after your chemotherapy. You wake up shivering. Your white cells are at their lowest right now.'), row(el('button', 'Take your temperature', '', read)));
  }
  function read() {
    step = 'read'; scene.litTo = 1; scene.redTo = 1; const r = $('read'); r.textContent = TEMP.toFixed(1); r.className = 'read hot'; r.hidden = false; place();
    spots.forEach(s => s.b.hidden = false);
    show(el('h1', TEMP.toFixed(1) + '°C', 'bad'), el('p', 'You do not feel terrible. You could probably sleep. What do you do?'), row(el('button', 'Go back to sleep', 'ghost', () => choose('sleep')), el('button', 'Take paracetamol', 'ghost', () => choose('pill')), el('button', 'Call the hospital', 'danger', () => choose('call'))));
  }
  function choose(key) {
    if (step !== 'read') return; step = 'done'; tried.add(key); const c = C[key]; spots.forEach(s => s.b.hidden = true); scene.redTo = c.good ? 0 : 1; scene.litTo = c.good ? 1 : .55;
    const more = ['sleep', 'pill', 'call'].filter(k => !tried.has(k));
    show(el('h1', c.good ? 'You did the right thing.' : 'That is the common mistake.', c.good ? 'good' : 'bad'), el('p', c.result),
      row(...(more.length ? [el('button', 'Try another choice', 'ghost', read)] : []), Object.assign(el('a', more.length ? 'Why 38 matters' : 'Check a real temperature'), { href: 'check.html', className: 'btn' })));
  }
  window.__night = { get step() { return step; }, choose, read, get tried() { return [...tried]; } };
  start(); place(); addEventListener('resize', place);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
