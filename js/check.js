(function () {
  const main = document.getElementById('main');
  function el(t, text, cls) { const e = document.createElement(t); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  const row = (...b) => { const r = el('div', '', 'row'); r.append(...b); return r; };
  function page(title, ...k) { const h = el('h1', title); h.tabIndex = -1; main.replaceChildren(h, ...k); scrollTo(0, 0); h.focus({ preventScroll: true }); }
  const save = o => { try { localStorage.setItem('call-now', JSON.stringify(o)); } catch (_) {} };
  const load = () => { try { return JSON.parse(localStorage.getItem('call-now') || '{}'); } catch (_) { return {}; } };
  function tick(id, text) { const l = el('label', '', 'tick'), i = el('input'); i.type = 'checkbox'; i.id = id; l.htmlFor = id; l.prepend(i); l.append(el('span', text)); return l; }

  function form() {
    const old = load(), f = el('div', '', 'form'), two = el('div', '', 'two');
    const t = el('label', 'What does the thermometer say?'); const ti = el('input'); ti.id = 'temp'; ti.type = 'number'; ti.step = '0.1'; ti.placeholder = '38.4'; ti.inputMode = 'decimal'; t.htmlFor = 'temp'; t.append(ti);
    const u = el('label', 'Degrees'); const ui = el('select'); ui.id = 'unit'; [['c', 'Celsius (°C)'], ['f', 'Fahrenheit (°F)']].forEach(([v, n]) => { const o = el('option', n); o.value = v; ui.append(o); }); ui.value = old.unit || 'c'; u.htmlFor = 'unit'; u.append(ui);
    two.append(t, u);
    const d = el('label', 'Date of your last chemo (if you know it)'); const di = el('input'); di.id = 'day'; di.type = 'date'; di.max = new Date().toISOString().slice(0, 10); di.value = old.day || ''; d.htmlFor = 'day'; d.append(di);
    const b = el('button', 'Tell me what to do'); b.onclick = go;
    f.append(two, d, tick('held', 'It has stayed this high for an hour'), tick('unwell', 'I feel shivery, confused or just wrong'), row(b));
    page('Check a temperature.', el('p', 'This is for someone having chemotherapy. It gives the answer cancer teams give, and never tells you that you are fine.', 'lead'), f,
      el('p', 'Everything stays on your device. Nothing is sent anywhere.', 'note'));
  }
  function go() {
    const raw = parseFloat(document.getElementById('temp').value), unit = document.getElementById('unit').value;
    const read = Fever.readTemp(raw, unit), temp = read.temp, day = document.getElementById('day').value;
    const held = document.getElementById('held').checked, unwell = document.getElementById('unwell').checked;
    const daysSince = day ? Math.max(0, Math.floor((Date.now() - new Date(day + 'T12:00:00').getTime()) / 864e5)) : -1;
    save({ unit, day }); result({ temp, held, unwell, daysSince, unit: read.used, raw, fixed: read.fixed, typed: unit });
  }
  function result({ temp, held, unwell, daysSince, unit, raw, fixed, typed }) {
    const v = Fever.verdict({ temp, held, unwell, daysSince }), p = Fever.phase(daysSince);
    const card = el('div', '', 'card'); card.append(el('div', v.title, 'verdict ' + v.level), el('p', v.why));
    if (fixed) card.append(el('p', 'You had ' + (typed === 'f' ? 'Fahrenheit' : 'Celsius') + ' selected, but ' + raw + ' is only possible in ' + (unit === 'f' ? 'Fahrenheit' : 'Celsius') + '. I read it as ' + (unit === 'f' ? raw + '°F' : raw + '°C') + '.', 'note'));
    if (Number.isFinite(temp) && temp > 25 && temp < 45) card.append(el('p', 'You typed ' + (unit === 'f' ? raw + '°F, which is ' + temp.toFixed(1) + '°C' : raw + '°C, which is ' + Fever.F(temp).toFixed(1) + '°F') + '. The emergency line is 38.0°C (100.4°F).', 'note'));
    if (daysSince >= 0) card.append(el('p', daysSince + (daysSince === 1 ? ' day' : ' days') + ' since your chemo. ' + (p === 'low' ? 'These are the days when white cells are usually lowest (days 7 to 12).' : p === 'early' ? 'Your white cells usually drop further around days 7 to 12.' : 'You are past the usual lowest days, but infection is still possible.'), 'note'));
    const ol = el('ol', '', 'steps'); Fever.steps(v.level).forEach(s => { const li = el('li', s.text); li.append(el('cite', s.from)); ol.append(li); });
    const c2 = el('div', '', 'card'); c2.append(el('h2', 'Do this now'), ol);
    const bits = [card, c2];
    if (v.level === 'now' || v.level === 'call') bits.push(callCard());
    page('What to do', ...bits, row(Object.assign(el('button', 'Check another reading'), { onclick: form }), Object.assign(el('a', 'See the 2am story'), { href: 'index.html', className: 'btn ghost' })),
      el('p', 'This is the standard advice cancer hospitals give. It is not a message from your own team, and it cannot examine you. When in doubt, ring them.', 'note'));
  }
  function callCard() {
    const old = load(), box = el('div', '', 'callcard');
    box.append(el('div', 'Your hospital', 'verdict'));
    const l = el('label', 'Save the 24 hour number here'); const i = el('input'); i.id = 'num'; i.type = 'tel'; i.placeholder = '0300 000 0000'; i.value = old.num || ''; l.htmlFor = 'num'; l.append(i);
    const a = el('a', 'Call'); const set = () => { const n = (i.value || '').trim(); a.href = 'tel:' + n.replace(/[^0-9+]/g, ''); a.hidden = !n; };
    i.oninput = () => { save({ ...load(), num: i.value }); set(); }; set();
    box.append(l, a, el('p', 'If nobody answers, go to the emergency department.'));
    return box;
  }
  window.__check = { form, result }; form(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
