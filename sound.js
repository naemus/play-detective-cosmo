/* Sound effects and music, all made in code with Web Audio.
   The reading voice is separate (audio.js), so mute never silences it. */
const Sound = (() => {
  // Easy things to tune: 0 is silent, 1 is full
  const EFFECTS_VOLUME = 0.8;
  const MUSIC_VOLUME = 0.9;
  const MUSIC_UNDER_VOICE = 0.22;

  let ctx = null, master, effects, music, echo, hiss, engine = null;
  let muted = false, ducked = false, woke = -1e9;

  // Must be called from a tap: iPad blocks sound until then.
  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) build(new AC());
    // iPad can also report "interrupted" after a call or app switch
    if (ctx.state !== "running") { woke = performance.now(); ctx.resume().catch(() => {}); }
    if (wanted && !tune) startTune();
  }

  function build(c) {
    ctx = c;
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
    const limit = ctx.createDynamicsCompressor(); // keeps busy moments from crackling
    limit.connect(ctx.destination);
    master = gain(muted ? 0 : 1, limit);
    effects = gain(EFFECTS_VOLUME, master);
    music = gain(MUSIC_VOLUME, master);
    // A soft echo gives everything a little space
    echo = ctx.createDelay(1);
    echo.delayTime.value = 0.19;
    const soft = ctx.createBiquadFilter(), again = gain(0.3, echo);
    soft.type = "lowpass"; soft.frequency.value = 2400;
    echo.connect(soft);
    soft.connect(again);
    soft.connect(gain(0.3, master));
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  const awake = () => ctx && (ctx.state === "running" || performance.now() - woke < 600);

  function setMuted(m) {
    muted = m;
    if (ctx) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.02);
  }
  // Music steps back while the voice is reading
  function duck(on) {
    ducked = on;
    if (ctx) music.gain.setTargetAtTime(on ? MUSIC_UNDER_VOICE : MUSIC_VOLUME, ctx.currentTime, on ? 0.05 : 0.4);
  }

  /* ---------- Building blocks. `at` is a time on the audio clock. ---------- */

  function shape(at, attack, length, vol, to, wet = 0) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    g.connect(to);
    if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(echo); }
    return g;
  }

  function tone(freq, at, length, { type = "sine", vol = 0.2, to, attack = 0.008, wobble = 0, rate = 6, wet = 0, bus = effects } = {}) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + length);
    if (wobble) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = rate;
      lg.gain.value = wobble;
      l.connect(lg).connect(o.frequency);
      l.start(at); l.stop(at + length);
    }
    o.connect(shape(at, attack, length, vol, bus, wet));
    o.start(at);
    o.stop(at + length + 0.02);
    return o;
  }

  function air(at, length, { vol = 0.2, from = 1000, to = from, kind = "bandpass", q = 1, attack = 0.01, wet = 0, bus = effects } = {}) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = hiss; s.loop = true;
    f.type = kind; f.Q.value = q;
    f.frequency.setValueAtTime(from, at);
    f.frequency.exponentialRampToValueAtTime(to, at + length);
    s.connect(f).connect(shape(at, attack, length, vol, bus, wet));
    s.start(at, Math.random() * 0.5);
    s.stop(at + length + 0.02);
  }

  // A cartoon voice: a buzz shaped by two mouth resonances
  function mouth(at, length, { from, to, open, close = open, vol = 0.3, wobble = 0 }) {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + length);
    if (wobble) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = 7; lg.gain.value = wobble;
      l.connect(lg).connect(o.frequency);
      l.start(at); l.stop(at + length);
    }
    const g = shape(at, 0.03, length, vol, effects, 0.15);
    [0, 1].forEach(i => {
      const f = ctx.createBiquadFilter();
      f.type = "bandpass"; f.Q.value = 6;
      f.frequency.setValueAtTime(open[i], at);
      f.frequency.linearRampToValueAtTime(close[i], at + length);
      o.connect(f).connect(g);
    });
    o.start(at); o.stop(at + length + 0.02);
  }

  /* ---------- Instruments ---------- */

  function xylophone(freq, at, vol = 0.3, bus = effects, wet = 0.25) {
    tone(freq, at, 0.55, { vol, attack: 0.003, wet, bus });
    tone(freq * 3.93, at, 0.12, { vol: vol * 0.35, attack: 0.002, bus });
    air(at, 0.02, { vol: vol * 0.25, from: 3500, bus });
  }
  function flute(freq, at, length, vol = 0.14, bus = music) {
    tone(freq, at, length, { vol, attack: 0.07, wobble: freq * 0.008, rate: 5, wet: 0.35, bus });
    tone(freq * 2, at, length, { vol: vol * 0.16, attack: 0.08, bus });
    air(at, Math.min(length, 0.25), { vol: vol * 0.22, from: freq * 2, q: 2, attack: 0.04, bus });
  }
  function bongo(high, at, vol = 0.3, bus = music) {
    const f = high ? 390 : 235;
    tone(f * 1.25, at, high ? 0.13 : 0.2, { vol, to: f, attack: 0.002, bus });
    air(at, 0.03, { vol: vol * 0.35, from: high ? 2200 : 1300, bus });
  }

  /* ---------- Effects ---------- */

  const now = () => ctx.currentTime + 0.01;
  const RUN = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
  const fx = {
    tap(t) { tone(760, t, 0.08, { to: 520, vol: 0.55, attack: 0.002 }); air(t, 0.02, { vol: 0.12, from: 2600 }); },

    // Stars caught in a row climb a little tune, then dance at the top
    star(t, run = 0) {
      const f = RUN[run < RUN.length ? run : 6 + run % 3];
      xylophone(f, t, 0.36);
      xylophone(f * 1.5, t + 0.07, 0.18);
      air(t, 0.22, { vol: 0.05, from: 7000, to: 9500, q: 3 });
    },
    correct(t) {
      [523, 659, 784, 1047].forEach((f, i) => xylophone(f, t + i * 0.09, 0.3));
      [262, 330, 392].forEach(f => tone(f, t + 0.27, 0.8, { type: "triangle", vol: 0.07, attack: 0.05, wet: 0.3 }));
    },
    // Little bells for reading alone
    bonus(t) {
      [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, t + 0.42 + i * 0.085, 0.9 - i * 0.1, { vol: 0.13, attack: 0.003, wet: 0.45 }));
      air(t + 0.42, 0.5, { vol: 0.05, from: 6000, to: 10000, q: 3 });
    },
    // A kind "hm-mm?" that goes up at the end
    hmm(t) {
      mouth(t, 0.26, { from: 210, to: 185, open: [280, 900], vol: 1.1 });
      mouth(t + 0.32, 0.42, { from: 185, to: 255, open: [280, 900], vol: 1.1 });
    },
    // Boing!
    bump(t) {
      const o = tone(150, t, 0.6, { type: "triangle", vol: 0.7, attack: 0.003, wet: 0.15 });
      o.frequency.cancelScheduledValues(t);
      o.frequency.setValueCurveAtTime(Float32Array.from({ length: 60 }, (_, i) => 175 + 110 * Math.sin(i * 0.75) * Math.exp(-i / 22)), t, 0.58);
      air(t, 0.16, { vol: 0.9, from: 420, to: 90, kind: "lowpass" });
    },
    // A star falls out: two notes stepping down
    loseStar(t) {
      xylophone(988, t + 0.16, 0.34);
      xylophone(659, t + 0.28, 0.34);
      tone(659, t + 0.28, 0.3, { type: "triangle", vol: 0.1, to: 494, attack: 0.004 });
    },
    // Zib sticks out his tongue: Pfffbbbt!
    raspberry(t) {
      t += 0.25; // after the lost star
      const length = 1.25, vol = 0.23, out = ctx.createGain(), flap = ctx.createGain(), lips = ctx.createOscillator(), depth = ctx.createGain();
      out.gain.setValueAtTime(0.0001, t + 0.1); // held at full strength, then a quick stop
      out.gain.exponentialRampToValueAtTime(vol, t + 0.13);
      out.gain.linearRampToValueAtTime(vol * 0.75, t + length - 0.1);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 0.1 + length);
      out.connect(effects);
      flap.gain.value = 0.5;
      depth.gain.value = 0.5;
      lips.type = "square"; // the lips flapping, slower toward the end
      lips.frequency.setValueAtTime(34, t);
      lips.frequency.linearRampToValueAtTime(19, t + 0.1 + length);
      lips.connect(depth).connect(flap.gain);
      const buzz = ctx.createOscillator(), low = ctx.createBiquadFilter(), spit = ctx.createBufferSource(), high = ctx.createBiquadFilter(), soft = ctx.createGain();
      buzz.type = "sawtooth";
      buzz.frequency.setValueAtTime(150, t);
      buzz.frequency.exponentialRampToValueAtTime(82, t + 0.1 + length);
      low.type = "lowpass"; low.frequency.value = 950;
      spit.buffer = hiss; spit.loop = true;
      high.type = "bandpass"; high.frequency.value = 1900; high.Q.value = 0.7;
      soft.gain.value = 0.35;
      buzz.connect(low).connect(flap);
      spit.connect(high).connect(soft).connect(flap);
      flap.connect(out);
      for (const s of [lips, buzz, spit]) { s.start(t + 0.1); s.stop(t + 0.12 + length); }
    },
    // Whoosh, round he goes
    trick(t) {
      air(t, 0.6, { vol: 0.16, from: 500, to: 2600, attack: 0.2 });
      air(t + 0.55, 0.6, { vol: 0.13, from: 2600, to: 450, attack: 0.04 });
    },
    // Zib throws something: a little slide whistle going down
    toss(t) {
      tone(1050, t, 0.34, { to: 380, vol: 0.13, attack: 0.01, wet: 0.15 });
      air(t, 0.2, { vol: 0.12, from: 1800, to: 500 });
    },
    puff(t) {
      [0, 0.13, 0.26].forEach((d, i) => air(t + d, 0.17, { vol: 0.85 - i * 0.15, from: 1100 - i * 200, to: 220, kind: "lowpass", attack: 0.02 }));
    },
    // Hee hee hee hee!
    giggle(t) {
      [0, 1, 2, 3, 4].forEach(i => {
        const at = t + i * 0.145;
        air(at, 0.05, { vol: 0.09, from: 2600 });
        mouth(at + 0.03, 0.1, { from: 520 - i * 14, to: 430 - i * 14, open: [380, 2500], vol: 1 });
      });
    },
    // Wah-hoo-hoo
    boohoo(t) {
      mouth(t, 0.42, { from: 470, to: 390, open: [850, 1350], close: [700, 1150], vol: 0.4, wobble: 14 });
      [0.5, 0.86].forEach((d, i) => mouth(t + d, 0.32, { from: 430 - i * 40, to: 320 - i * 30, open: [400, 850], vol: 0.45, wobble: 12 }));
    },
    grab(t) {
      air(t, 0.2, { vol: 0.25, from: 500, to: 3200 });
      tone(330, t + 0.16, 0.12, { to: 980, vol: 0.32, attack: 0.004, wet: 0.2 });
    },
    zoom(t) {
      air(t, 0.5, { vol: 0.4, from: 260, to: 2600, attack: 0.3 });
      air(t + 0.45, 0.65, { vol: 0.32, from: 2600, to: 320, attack: 0.03 });
      tone(90, t, 1, { type: "triangle", vol: 0.16, to: 330, attack: 0.25 });
    },
    // Something special has dropped...
    treasure(t) {
      [0, 1, 2, 3, 4, 5].forEach(i => xylophone(784 * Math.pow(2, i * 2 / 12), t + i * 0.06, 0.16));
      air(t, 0.9, { vol: 0.07, from: 5000, to: 11000, q: 2, attack: 0.3, wet: 0.3 });
    },
    // ...and it was caught!
    jackpot(t) {
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => xylophone(f, t + i * 0.07, 0.3));
      [523, 659, 784, 1047].forEach(f => tone(f, t + 0.42, 1.1, { type: "triangle", vol: 0.08, attack: 0.02, wet: 0.4 }));
      air(t + 0.4, 0.9, { vol: 0.08, from: 9000, to: 6000, q: 2, wet: 0.3 });
    },
    win(t) {
      [[523, 0], [523, 0.14], [523, 0.28], [659, 0.42], [784, 0.63], [659, 0.84], [784, 0.98], [1047, 1.12]].forEach(([f, d]) => {
        xylophone(f, t + d, 0.32);
        tone(f / 2, t + d, 0.2, { type: "triangle", vol: 0.12 });
      });
      [523, 659, 784].forEach(f => tone(f, t + 1.12, 1.2, { type: "triangle", vol: 0.09, attack: 0.02, wet: 0.35 }));
      [0, 0.14, 0.28, 0.42, 0.63, 0.84, 0.98, 1.12].forEach((d, i) => bongo(i % 3 > 0, t + d, 0.25, effects));
    }
  };

  /* ---------- Engine: a soft purr with wind that rises as you steer ---------- */

  function engineStart() {
    if (!ctx || engine) return;
    const t = ctx.currentTime, g = ctx.createGain(), f = ctx.createBiquadFilter();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.setTargetAtTime(0.16, t, 0.4);
    g.connect(effects);
    f.type = "lowpass"; f.frequency.value = 230;
    f.connect(g);
    const purr = [55, 55.8, 110.6].map((hz, i) => {
      const o = ctx.createOscillator();
      o.type = i < 2 ? "sawtooth" : "triangle";
      o.frequency.value = hz;
      o.connect(f);
      o.start();
      return { o, hz };
    });
    const wind = ctx.createBufferSource(), wf = ctx.createBiquadFilter(), wg = ctx.createGain();
    wind.buffer = hiss; wind.loop = true;
    wf.type = "bandpass"; wf.frequency.value = 500; wf.Q.value = 0.8;
    wg.gain.value = 0.25;
    wind.connect(wf).connect(wg).connect(g);
    wind.start();
    engine = { g, purr, wind, wf };
  }
  // effort: 0 (cruising) to 1 (steering hard)
  function engineSet(effort) {
    if (!engine) return;
    const t = ctx.currentTime;
    engine.purr.forEach(p => p.o.frequency.setTargetAtTime(p.hz * (1 + 0.45 * effort), t, 0.12));
    engine.wf.frequency.setTargetAtTime(500 + 900 * effort, t, 0.12);
  }
  function engineStop() {
    if (!engine) return;
    const t = ctx.currentTime;
    engine.g.gain.setTargetAtTime(0.0001, t, 0.12);
    [...engine.purr.map(p => p.o), engine.wind].forEach(n => n.stop(t + 0.7));
    engine = null;
  }

  /* ---------- Music: flute, bongos and xylophone ---------- */

  const MAJOR = [0, 2, 4, 5, 7, 9, 11], DREAMY = [0, 2, 4, 6, 7, 9, 11],
        BRAVE = [0, 2, 3, 5, 7, 9, 10], SANDY = [0, 1, 4, 5, 7, 8, 10];
  // key: the home note. chords: one per bar, as steps of the scale.
  const TUNES = {
    title:   { key: 262, scale: MAJOR,  speed: 100, chords: [0, 3, 4, 0, 5, 3, 4, 4], calm: true },
    forest:  { key: 294, scale: MAJOR,  speed: 116, chords: [0, 0, 3, 0, 5, 3, 4, 4] },
    desert:  { key: 330, scale: SANDY,  speed: 108, chords: [0, 0, 1, 0, 3, 1, 1, 0] },
    snow:    { key: 349, scale: MAJOR,  speed: 104, chords: [0, 4, 5, 3, 0, 4, 3, 3] },
    crystal: { key: 311, scale: DREAMY, speed: 100, chords: [0, 1, 0, 1, 5, 1, 4, 0] },
    canyon:  { key: 294, scale: BRAVE,  speed: 120, chords: [0, 3, 0, 6, 0, 3, 6, 0] },
    space:   { key: 262, scale: DREAMY, speed: 108, chords: [0, 1, 5, 1, 0, 1, 4, 4] },
    beach:   { key: 349, scale: MAJOR,  speed: 112, chords: [0, 3, 4, 3, 0, 3, 4, 0] },
    city:    { key: 262, scale: BRAVE,  speed: 124, chords: [0, 0, 3, 3, 0, 6, 4, 0] },
    "small-city": { key: 311, scale: MAJOR, speed: 120, chords: [0, 5, 3, 4, 0, 5, 1, 4] },
    savanna: { key: 262, scale: MAJOR,  speed: 114, chords: [0, 0, 4, 3, 0, 4, 3, 0] },
    town:    { key: 294, scale: MAJOR,  speed: 106, chords: [0, 3, 0, 4, 5, 3, 4, 0] },
    village: { key: 330, scale: MAJOR,  speed: 118, chords: [0, 0, 3, 4, 0, 3, 4, 0] },
    "squid-sea": { key: 277, scale: DREAMY, speed: 98, chords: [0, 1, 4, 1, 5, 4, 1, 0] },
    "rocky-planet": { key: 294, scale: BRAVE, speed: 104, chords: [0, 0, 6, 3, 0, 4, 6, 0] },
    "rocky-moon": { key: 330, scale: DREAMY, speed: 96, chords: [0, 4, 1, 0, 5, 1, 4, 0] },
    "mushroom-world": { key: 311, scale: DREAMY, speed: 110, chords: [0, 5, 1, 4, 0, 1, 5, 0] },
    candy:   { key: 370, scale: MAJOR,  speed: 122, chords: [0, 3, 4, 5, 3, 0, 4, 4] }
  };
  // One bar is 8 steps. Notes are counted up from the bar's chord. _ is a rest.
  const _ = null;
  const XYLO = [[0, _, 2, 4, _, 2, 7, _], [4, _, 2, _, 0, 2, _, _], [0, _, 4, _, 2, _, 7, 4], [2, _, 0, _, 4, _, _, _]];
  const DRUM = ["L.hh.hLh", "L.h.L.hh"], CALM_DRUM = ["L..h..L.", "L..h.h.."];
  // Flute phrases: [step, note, length in steps]
  const FLUTE = [
    [[0, 4, 3], [3, 5, 1], [4, 4, 2], [6, 2, 2]], [[0, 0, 3], [4, 2, 4]],
    [[0, 4, 2], [2, 7, 2], [4, 6, 1], [5, 4, 3]], [[0, 2, 6]]
  ];

  let wanted = null, tune = null;

  function playMusic(name) {
    if (wanted === name && tune) return;
    stopMusic();
    wanted = name;
    if (ctx) startTune(); // otherwise it starts at the first tap
  }

  function stopMusic() {
    wanted = null;
    if (!tune) return;
    clearInterval(tune.timer);
    const { bus } = tune;
    bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
    setTimeout(() => bus.disconnect(), 2500);
    tune = null;
  }

  function startTune() {
    const bus = ctx.createGain();
    bus.connect(music);
    duck(ducked);
    const me = tune = { bus, next: ctx.currentTime + 0.15, step: 0, timer: 0, pace: 1, goal: 1 };
    const s = TUNES[wanted];
    const pitch = n => s.key * Math.pow(2, Math.floor(n / 7) + s.scale[((n % 7) + 7) % 7] / 12);
    const write = () => { // keep a third of a second of music written ahead
      if (!awake()) return;
      if (me.next < ctx.currentTime) me.next = ctx.currentTime + 0.05;
      while (me.next < ctx.currentTime + 0.35) {
        me.pace += (me.goal - me.pace) * 0.35; // glides to a new tempo over a few notes
        const beat = 60 / s.speed / 2 / me.pace;
        playStep(s, me.step++, me.next, beat, pitch, bus);
        me.next += beat;
      }
    };
    me.timer = setInterval(write, 90);
    write();
  }

  // 1 is the tune's own speed, 1.2 is a fifth faster
  function tempo(times) { if (tune) tune.goal = times; }

  function playStep(s, step, at, beat, pitch, bus) {
    const bar = Math.floor(step / 8), i = step % 8, chord = s.chords[bar % s.chords.length], calm = s.calm;
    const human = 0.85 + Math.random() * 0.3;
    if (i === 0) [0, 2, 4].forEach(n => // a warm bed under everything
      tone(pitch(chord + n) / 2, at, beat * 8.6, { type: "triangle", vol: 0.055, attack: beat * 2, bus }));
    const x = XYLO[(bar + (calm ? 1 : 0)) % XYLO.length][i];
    if (x !== _) xylophone(pitch(chord + x) * (calm ? 1 : 2), at, (calm ? 0.2 : 0.13) * human, bus);
    const d = (calm ? CALM_DRUM : DRUM)[bar % 2][i];
    if (d !== "." && (calm || bar > 0)) bongo(d === "h", at, (calm ? 0.13 : 0.2) * human, bus);
    if (!calm && i % 2) air(at, 0.045, { vol: 0.035 * human, from: 6500, bus }); // shaker
    // The flute answers every other four bars, so the music can breathe
    if (Math.floor(bar / 4) % 2 === (calm ? 0 : 1))
      for (const [when, n, long] of FLUTE[bar % 4]) if (when === i) flute(pitch(chord + n) * 2, at, beat * long * 0.95, 0.12, bus);
  }

  const api = {
    unlock, setMuted, duck, playMusic, stopMusic, tempo, engineStart, engineSet, engineStop,
    suspend() { if (ctx) ctx.suspend().catch(() => {}); },
    get muted() { return muted; }
  };
  for (const [name, play] of Object.entries(fx)) api[name] = (...a) => { if (awake()) play(now(), ...a); };
  return api;
})();
