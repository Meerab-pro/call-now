// When a temperature after chemo is an emergency, and what to do.
// Every rule says where it comes from. Nothing here is invented.
(function (root) {
  const SOURCE = {
    fever: 'IDSA: one reading of 38.3C (101F), or 38.0C (100.4F) that stays up for an hour',
    patient: 'American Cancer Society and OncoLink: above 38.0C (100.4F), call your team right away',
    hide: 'American Cancer Society: do not take fever medicine unless your team says so, because it can hide a fever',
    only: 'American Cancer Society: with low white cells, a fever can be the only sign of infection',
    window: 'CDC: white cells are usually lowest 7 to 12 days after chemotherapy',
    hour: 'Guidelines ask for antibiotics within 60 minutes of the fever'
  };
  const HOT = 38.3, WARM = 38.0, WATCH = 37.5, LOW = 7, HIGH = 12;
  const C = f => (f - 32) * 5 / 9, F = c => c * 9 / 5 + 32;
  // Days 7 to 12 after chemo are the risky ones, but infection can happen any time.
  function phase(daysSince) {
    if (!(daysSince >= 0)) return 'unknown';
    return daysSince < LOW ? 'early' : daysSince <= HIGH ? 'low' : 'later';
  }
  // The answer. It never tells anyone they are fine.
  // temp in C. held = the 38.0 has stayed up for an hour. unwell = shivering, or just feeling wrong.
  function verdict({ temp, held = false, unwell = false, daysSince }) {
    const p = phase(daysSince);
    if (!(temp > 25 && temp < 45)) return { level: 'ask', title: 'Take your temperature again.', why: 'That reading looks wrong. Try once more, and call your team if you feel unwell.' };
    if (temp >= HOT) return { level: 'now', title: 'Call your hospital now.', why: 'A single reading this high after chemo is an emergency. It is the number doctors act on.' };
    if (temp >= WARM) return held
      ? { level: 'now', title: 'Call your hospital now.', why: 'It has stayed this high for an hour. That counts as the emergency fever.' }
      : { level: 'now', title: 'Call your hospital now.', why: 'Cancer teams ask you to ring as soon as you pass 38.0, without waiting to see what happens.' };
    if (temp >= WATCH) return { level: 'watch', title: 'Take it again in 30 minutes.', why: 'This is not the emergency number yet, but it is climbing. Do not go to sleep on it.' + (p === 'low' ? ' You are in the days when your white cells are lowest.' : '') };
    if (unwell) return { level: 'call', title: 'Ring your team anyway.', why: 'With low white cells a bad infection can come with no fever at all. If you feel wrong, say so.' };
    return { level: 'ok', title: 'No fever right now.', why: 'Keep the thermometer close and check again if you feel shivery, hot or unwell.' + (p === 'low' ? ' These are your lowest days, so check tonight too.' : '') };
  }
  // What to do, in order. Each step names its source.
  function steps(level) {
    if (level === 'ok') return [{ text: 'Keep your hospital number where you can find it at 3am.', from: 'American Cancer Society' }, { text: 'Check again if you feel shivery or hot.', from: 'American Cancer Society' }];
    if (level === 'watch') return [
      { text: 'Do not take paracetamol or any fever medicine yet. It can hide the fever.', from: 'American Cancer Society' },
      { text: 'Set a timer for 30 minutes and take your temperature again.', from: 'IDSA' },
      { text: 'If it reaches 38.0, ring your team straight away, day or night.', from: 'American Cancer Society' }];
    return [
      { text: 'Ring your cancer team now. They have a 24 hour number for this.', from: 'American Cancer Society' },
      { text: 'Say these words: "I am having chemotherapy and I have a fever."', from: 'OncoLink' },
      { text: 'Do not take paracetamol first. It hides the fever and makes it harder to find the infection.', from: 'American Cancer Society' },
      { text: 'If nobody answers, go straight to the emergency department.', from: 'American Cancer Society' },
      { text: 'Treatment is meant to start within an hour, so do not wait until morning.', from: 'IDSA and ASCO guidelines' }];
  }
  // The night in the story: what each choice leads to.
  const CHOICES = {
    sleep: { name: 'Go back to sleep', good: false, result: 'You wake at 7am much worse. Hours have passed with the infection spreading. In one study of adults, every extra hour before antibiotics raised the risk of dying within a month by 18%.' },
    pill: { name: 'Take paracetamol', good: false, result: 'The number drops and you feel better, so you go back to bed. The fever is gone from the thermometer, not from your body. Fever medicine can hide the one sign your team is waiting for.' },
    call: { name: 'Call the hospital', good: true, result: 'You are told to come in. Antibiotics are running within the hour. This is the whole point: a fever after chemo is an emergency, even at 2am, even if you feel able to wait.' }
  };
  // People mix up the two scales, especially at 2am. A number that is impossible in the
  // chosen scale but sensible in the other one is almost certainly the other one.
  function readTemp(raw, unit) {
    const n = Number(raw); if (!Number.isFinite(n)) return { temp: NaN, fixed: false, used: unit };
    if (unit === 'c' && n >= 90 && n <= 115) return { temp: C(n), fixed: true, used: 'f' };
    if (unit === 'f' && n >= 30 && n <= 45) return { temp: n, fixed: true, used: 'c' };
    return { temp: unit === 'f' ? C(n) : n, fixed: false, used: unit };
  }
  const api = { SOURCE, readTemp, HOT, WARM, WATCH, LOW, HIGH, C, F, phase, verdict, steps, CHOICES };
  if (typeof module !== 'undefined') module.exports = api; else root.Fever = api;
})(this);
