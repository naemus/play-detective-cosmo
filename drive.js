/* The drive: chase Zib, collect the stars he drops, dodge what is in the way. It cannot be failed. */
const Drive = (() => {
  // Easy things to tune
  const DRIVE_SECONDS = 44;      // plus the landing below
  const LANDING_SECONDS = 3;
  const BURSTS = {
    stars: 55,                   // stars in every chase
    count: [6, 8],               // how many bursts in a chase (6 or 7)
    every: [0.34, 0.44],         // seconds between stars inside a burst
    tempo: 1.35,                 // how much faster the music goes
    toss: 0.2,                   // obstacles Zib throws, for each star he drops
    room: 0.8                    // extra seconds around one thrown in the middle of a burst, so it can be dodged
  };
  const OBSTACLE_EVERY = 2.2;    // seconds between obstacles
  const CROSS_SECONDS = 3.2;     // time for a star to cross the screen

  const SMOKE_EVERY = [2.5, 5];  // puffs of rocket smoke come this many seconds apart
  const TREASURE_CHANCE = 0.15;  // how likely Zib is to drop something special in a chase (0.15 is 15%)
  const TREASURES = ["gear", "wrench", "drill"]; // one of these, picked at random
  const TREASURE_STARS = 10;     // what each is worth
  const FLY_SIZE = { "fly-gull": 126, "fly-blackbird": 76, "fly-weaver": 80, "fly-balloon": 100 }; // the aliens are 112
  const MOOD_EVERY = [3, 6];     // Zib changes his face this many seconds apart
  // Zib's barrel rolls and loops. After a chase without one, the next chase always has one,
  // and after a chase with two, the next four never have two.
  const TRICK_CHANCE = 0.5;      // how likely a trick is when it is not already certain
  const DOUBLE_CHANCE = 0.5;     // how likely a chase with a trick is to have a second one, when allowed
  const TRICK_SECONDS = 1.2;

  let g, ctx, W, H, S, dpr, raf = 0, last = 0;

  const between = ([a, b]) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function size() {
    if (!g) return;
    const r = g.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const oldW = W, oldH = H;
    W = r.width; H = r.height;
    S = clamp(Math.min(W, H) / 768, 0.55, 1.4);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    g.canvas.width = Math.round(W * dpr);
    g.canvas.height = Math.round(H * dpr);
    if (oldW && g.car) { // the iPad was turned: keep everything in the same relative spot
      const fx = W / oldW, fy = H / oldH;
      [g.car, g.aim, ...g.things, ...g.bits, ...g.lost].forEach(o => { o.x *= fx; o.y *= fy; if (o.h) { o.h *= fy; o.w *= fy; } });
    }
    // Paint the backdrop once at this size; the drive just slides it along
    const sc = g.look;
    if (sc.ground) { // a bright rounded edge at the back, darker toward us
      g.soil = ctx.createLinearGradient(0, H * 0.9, 0, H);
      [[0, "#ffffff", 0.55], [0.1, "#ffffff", 0.3], [0.2, "#ffffff", 0], [1, "#4a35a0", 0.22]].forEach(([at, c, k]) => g.soil.addColorStop(at, Gloss.mix(sc.ground[0], c, k)));
    }
    g.tile = Math.ceil(W * 1.15);
    g.layers = !sc.far ? [] : [
      { img: Scenery.layer(sc.far, g.tile, H * 0.62, Math.min(dpr, 1.5), 0.34 * (sc.clear || 1), sc.air), y: H * 0.38, h: H * 0.62, speed: 0.12 },
      { img: Scenery.layer(sc.near, g.tile, H * 0.55, Math.min(dpr, 1.5), 0.24 * (sc.clear || 1), sc.air), y: H * 0.45, h: H * 0.55, speed: 0.4 }
    ];
  }

  // Split a total into random shares, the biggest at most about twice the smallest
  function shares(total, n) {
    const w = Array.from({ length: n }, () => between([0.65, 1.35])), sum = w.reduce((a, b) => a + b);
    return w.map(x => x / sum * total);
  }

  // Bursts of stars with lulls between them: { bursts: [{ from, to, times }], tosses: [when Zib throws an obstacle] }.
  // The number of stars is the same in every chase
  function planBursts() {
    const total = BURSTS.stars, n = Math.floor(between(BURSTS.count));
    let given = 0, sum = 0;
    const sizes = shares(total, n).map(x => { sum += x; const size = Math.round(sum) - given; given += size; return size; });
    const gaps = sizes.map(() => between(BURSTS.every));
    // Each throw is in the middle of a burst or in a lull, at most one in each
    const spots = sizes.flatMap((size, i) => size > 3 ? [["burst", i], ["lull", i]] : [["lull", i]]).sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(total * BURSTS.toss + Math.random()));
    const has = (kind, i) => spots.some(([k, j]) => k === kind && j === i);
    const after = sizes.map((size, i) => has("burst", i) ? 1 + Math.floor(Math.random() * (size - 2)) : Infinity); // thrown before this star
    const busy = sizes.reduce((s, size, i) => s + (size - 1) * gaps[i] + (after[i] < size ? BURSTS.room : 0), 0);
    const lulls = shares(DRIVE_SECONDS - 0.5 - busy, n), tosses = [];
    let t = 0;
    const bursts = sizes.map((size, i) => {
      const from = t + lulls[i], times = Array.from({ length: size }, (_, k) => from + k * gaps[i] + (k >= after[i] ? BURSTS.room : 0));
      if (has("lull", i)) tosses.push(between([t + 0.7, from - 0.7]));
      if (after[i] < size) tosses.push((times[after[i] - 1] + times[after[i]]) / 2);
      t = times[size - 1];
      return { from, to: t, times, quiet: !has("lull", i) };
    });
    return { bursts, tosses };
  }

  // When Zib will do his tricks in this chase, in seconds
  function planTricks() {
    if (TESTING) return [3, 8, 13, 18, 23, 28, 33, 38]; // the test link shows plenty
    const { noTrick, sinceDouble } = Save.data;
    if (!noTrick && Math.random() >= TRICK_CHANCE) return [];
    if (sinceDouble < 4 || Math.random() >= DOUBLE_CHANCE) return [between([5, 36])];
    const first = between([4, 20]);
    return [first, between([first + 5, 36])];
  }

  function start(options) {
    stop();
    W = H = 0;
    g = { ...options, t: 0, stars: 0, tools: [], run: 0, things: [], bits: [], pops: [], lost: [], trick: null, plan: planTricks(), tricks: 0,
          treasureAt: Infinity, nextRock: 2.5, bursts: null, drops: [], tosses: [], fast: false,
          look: Scenery.scenes[options.scene], mood: "", moodUntil: 0, nextMood: 2, nextSmoke: 1.2, puffs: 0,
          bumpT: 0, paused: false, pointer: null, landed: false };
    Object.assign(g, planBursts());
    g.drops = g.bursts.flatMap(b => b.times);
    if (Math.random() < TREASURE_CHANCE) { // something special comes in the middle of a lull
      const all = g.bursts.map((_, i) => i).slice(1), quiet = all.filter(i => g.bursts[i].quiet), from = quiet.length ? quiet : all;
      const i = from[Math.floor(Math.random() * from.length)];
      g.treasureAt = (g.bursts[i - 1].to + g.bursts[i].from) / 2;
      g.tosses = g.tosses.filter(t => Math.abs(t - g.treasureAt) > 1.5); // never thrown on top of it
    }
    g.canvas.style.background = g.look.sky;
    ctx = g.canvas.getContext("2d");
    size();
    g.car = { x: W * 0.2, y: H * 0.55, vy: 0 };
    g.aim = { x: g.car.x, y: g.car.y };
    g.sky = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), d: 0.2 + Math.random() * 0.8 }));
    // Get every picture ready before it is needed
    const { sun, moon2, blocks = [], ball, fly = [] } = g.look;
    [g.car.pic = Art.carPic(g.buddy, g.parts), "star", "star-side", ...TREASURES, "heart", ...(ball ? [ball] : []), ...["zib", "zib-laugh", "zib-cry", "zib-oops", "zib-tongue"].map(n => Art.withPrize(n, g.prize))].forEach(n => sprite(n));
    [...blocks, ...fly, ...fly.map(n => n + "-down").filter(Art.has)].forEach(n => sprite(n));
    [sun, moon2].forEach(o => o && sprite(o[0]));
    sprite(g.look.ground ? "gate" : g.place, planetSize());

    g.canvas.onpointerdown = e => {
      g.pointer = e.pointerId;
      try { g.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      steer(e);
      g.onSteer();
    };
    g.canvas.onpointermove = e => { if (g && e.pointerId === g.pointer) steer(e); };
    g.canvas.onpointerup = g.canvas.onpointercancel = e => { if (g && e.pointerId === g.pointer) g.pointer = null; };

    Sound.engineStart();
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function steer(e) {
    const r = g.canvas.getBoundingClientRect();
    // Sit a little above and ahead of the finger, so the hand does not hide the car
    const lift = e.pointerType === "touch" ? 45 * S : 0;
    g.aim.x = clamp(e.clientX - r.left + lift, W * 0.1, Math.min(W * 0.68, W * 0.88 - 205 * S));
    g.aim.y = clamp(e.clientY - r.top - lift, H * 0.16, H * 0.92);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    g = null;
    Sound.engineStop();
  }

  function pause() {
    if (!g || g.paused) return;
    g.paused = true;
    cancelAnimationFrame(raf);
    Sound.engineStop();
  }

  function resume() {
    if (!g || !g.paused) return;
    g.paused = false;
    Sound.engineStart();
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const planetSize = () => Math.min(W, H) * 0.62;
  const ground = () => H * 0.955;
  // Zib flies higher when there are things on the ground
  const zibY = t => H * (g.look.ground ? 0.43 + 0.19 * Math.sin(t * 0.9) + 0.05 * Math.sin(t * 2.3)
                                       : 0.54 + 0.27 * Math.sin(t * 0.9) + 0.06 * Math.sin(t * 2.3));

  // A loop needs room above him. Without it, he does a barrel roll on the spot.
  function startTrick() {
    const top = Math.min(...[0, 0.3, 0.6, 0.9, 1.2].map(d => zibY(g.t + d)));
    const high = Math.min(95 * S, (top - H * 0.15) / 2);
    const room = high > 55 * S;
    if (TESTING && g.tricks % 2 && !room) return; // the test link takes turns: roll, loop, roll, loop
    g.trick = { from: g.t, loop: room && (TESTING ? g.tricks % 2 === 1 : Math.random() < 0.5), high };
    g.tricks++;
    g.plan.shift();
    Sound.trick();
  }

  // Where Zib is, how far he is turned, and flip: 1 upright, -1 upside down.
  // Whatever he is doing, he keeps a gap ahead of the car.
  function zibNow() {
    const { t, trick } = g, zib = { x: W * 0.88, y: zibY(t), turn: Math.sin(t * 3) * 0.12, flip: 1 };
    if (trick) {
      const p = clamp((t - trick.from) / TRICK_SECONDS, 0, 1), ease = p * p * (3 - 2 * p), a = ease * Math.PI * 2;
      if (trick.loop) {
        zib.x += Math.sin(a) * (a < Math.PI ? 36 : 75) * S; // less room on the right, by the edge of the screen
        zib.y -= trick.high * (1 - Math.cos(a));
        zib.turn -= a;
      } else {
        zib.flip = Math.cos(a * 2); // over and over, twice
        zib.y -= Math.sin(ease * Math.PI) * 34 * S;
      }
    }
    zib.x = Math.max(zib.x, g.car.x + 205 * S);
    return zib;
  }
  const sprite = (name, width = 200 * S) => Art.sprite(name, width * dpr);

  function setMood(mood, seconds) {
    g.mood = mood;
    g.moodUntil = g.t + seconds;
    g.nextMood = g.moodUntil + between(MOOD_EVERY);
    if (mood === "laugh") Sound.giggle();
    if (mood === "cry") Sound.boohoo();
    if (mood === "tongue") Sound.raspberry();
  }

  function addObstacle() {
    const { blocks, ball, fly = [] } = g.look;
    if (blocks && Math.random() < (fly.length ? 0.5 : 0.65)) {
      // Stands on the ground, always low enough to leave room for the star trail above
      const trail = Math.max(...[0.3, 0.5, 0.7, 0.9, 1.1].map(d => zibY(g.t + d)));
      const h = clamp(H * (0.26 + Math.random() * 0.3), 100 * S, Math.max(100 * S, ground() - trail - 105 * S));
      g.things.push({ kind: "block", pic: blocks[Math.floor(Math.random() * blocks.length)], x: W + 90 * S, y: ground(), h, w: h / 2, a: 0, shake: 0 });
    } else {
      let y = H * (0.2 + Math.random() * 0.62);
      const gap = y - zibY(g.t);
      if (Math.abs(gap) < 135 * S) y += (gap < 0 ? -1 : 1) * 135 * S;
      y = clamp(y, H * 0.14, g.look.ground ? H * 0.82 : H * 0.88);
      if (fly.length && (!ball || Math.random() < 0.65)) {
        const pic = fly[Math.floor(Math.random() * fly.length)];
        g.things.push({ kind: "fly", pic, x: W + 80 * S, y, a: 0, wide: (FLY_SIZE[pic] || 112) * S });
      } else g.things.push({ kind: "ball", pic: ball, x: W + 80 * S, y, a: Math.random() * 6, turn: -1 - Math.random() * 1.5 });
    }
  }

  // Zib throws something that belongs in this place: an acorn, a snowball, a coconut...
  function toss() {
    g.tosses.shift();
    const { ball, fly = [] } = g.look, zib = zibNow(), at = { x: zib.x - W * 0.02, y: zib.y, a: 0, tossed: true };
    const pic = ball || fly[Math.floor(Math.random() * fly.length)];
    g.things.push(ball ? { ...at, kind: "ball", pic, turn: -5 } : { ...at, kind: "fly", pic, wide: (FLY_SIZE[pic] || 112) * S });
    if (g.t > g.moodUntil) { g.mood = "tongue"; g.moodUntil = g.t + 0.9; } // the face only; the sound is saved for bumps
    Sound.toss();
  }

  function bump(x, y) {
    g.bumpT = 1.1;
    g.run = 0;
    Sound.bump();
    burst(x, y, g.look.dust, 16);
    if (g.stars > 0) { // a star is knocked out of the car, but never below zero
      const { car } = g;
      g.stars--;
      g.lost.push({ x: car.x, y: car.y - 40 * S, vx: -190 * S, vy: -520 * S, a: 0, life: 1.5 });
      g.pops.push({ x: car.x, y: car.y - 80 * S, life: 1, text: "-1", small: true });
      Sound.loseStar();
      g.onStar(g.stars);
    }
    setMood(Math.random() < 0.5 ? "laugh" : "tongue", 1.6); // Zib thinks bumps are funny
  }

  function frame(now) {
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    update(dt);
    if (!g) return; // finished
    draw();
    raf = requestAnimationFrame(frame);
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n && g.bits.length < 90; i++) {
      const a = Math.random() * 6.28, v = (60 + Math.random() * 190) * S;
      g.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.6, full: 0.6, r: (4 + Math.random() * 6) * S, color });
    }
  }

  function update(dt) {
    g.t += dt;
    const { car, aim } = g, speed = W / CROSS_SECONDS;
    const landing = g.t - DRIVE_SECONDS; // above 0 once the planet comes into view

    if (landing > 0) {
      if (!g.landed) { g.landed = true; Sound.tempo(1); Sound.zoom(); g.onSteer(); }
      // Land on the planet, or race through the finish gate
      if (g.look.ground) { aim.x = landing > 1.7 ? W * 1.5 : W * 0.45; aim.y = ground() - 85 * S; }
      else { aim.x = W * 0.72; aim.y = H * 0.54; }
    } else {
      if (!g.trick && g.t > g.plan[0] && landing < -2 && Math.abs(g.treasureAt - g.t) > 2) startTrick();
      if (g.t > g.treasureAt) {
        g.treasureAt = Infinity;
        g.things.push({ kind: "treasure", pic: TREASURES[Math.floor(Math.random() * TREASURES.length)], x: W * 0.86, y: zibY(g.t), a: 0 });
        setMood("oops", 2);
        Sound.treasure();
      }
      // The music speeds up just before a burst, and settles as it ends
      const fast = g.bursts.some(b => g.t > b.from - 0.7 && g.t < b.to - 0.3);
      if (fast !== g.fast) Sound.tempo((g.fast = fast) ? BURSTS.tempo : 1);
      if (g.t > g.tosses[0]) toss();
      if (g.t > g.drops[0]) {
        g.drops.shift();
        const zib = zibNow();
        g.things.push({ kind: "star", x: zib.x - W * 0.02, y: zib.y, a: 0 });
      }
      if (g.t > g.nextRock && landing < -2) {
        g.nextRock += OBSTACLE_EVERY * (0.8 + Math.random() * 0.4);
        addObstacle();
      }
    }

    // Car glides toward the finger
    const ease = 1 - Math.exp(-dt * (landing > 0 ? 2.2 : 8)), oldY = car.y;
    car.x += (aim.x - car.x) * ease;
    car.y += (aim.y - car.y) * ease;
    car.vy = (car.y - oldY) / Math.max(dt, 0.001);
    g.bumpT = Math.max(0, g.bumpT - dt);

    // Rocket smoke: a few soft puffs, now and then
    if (g.t > g.nextSmoke) {
      g.nextSmoke = g.t + between(SMOKE_EVERY);
      g.puffs = 6;
      g.puffAt = g.t;
      Sound.puff();
    }
    if (g.puffs && g.t >= g.puffAt) {
      g.puffs--;
      g.puffAt = g.t + 0.07;
      g.bits.push({ x: car.x - 100 * S, y: car.y + 14 * S, vx: -speed * 0.55, vy: (Math.random() * 50 - 45) * S,
                    life: 1.3, full: 1.3, r: (11 + Math.random() * 7) * S, grow: 26 * S, color: g.look.stars ? "#d9d6ee" : "#ffffff" });
    }

    // Some boosters leave hearts or stars behind
    const { bits } = Art.fires[g.parts.fire];
    if (bits && Math.random() < dt * 9 && g.bits.length < 70) {
      g.bits.push({ pic: bits, x: car.x - 135 * S, y: car.y + (Math.random() * 30) * S, vx: -speed * 0.5, vy: (Math.random() * 80 - 50) * S,
                    life: 0.9, full: 0.9, r: (10 + Math.random() * 7) * S });
    }

    // Zib's face
    if (g.trick && g.t > g.trick.from + TRICK_SECONDS) g.trick = null;
    if (g.mood && g.t > g.moodUntil) g.mood = "";
    if (landing < 0 && g.t > g.nextMood) setMood(["laugh", "cry", "tongue", "laugh", "oops"][Math.floor(Math.random() * 5)], 1.5 + Math.random());
    if (g.mood === "cry" && Math.random() < dt * 14) {
      const zib = zibNow();
      g.bits.push({ x: zib.x + (Math.random() * 60 - 30) * S, y: zib.y, vx: -90 * S, vy: 150 * S, life: 0.8, full: 0.8, r: 6 * S, color: "#5cc8ff" });
    }

    Sound.engineSet(clamp(Math.abs(car.vy) / 500, 0, 1));

    g.things = g.things.filter(o => {
      if (o.away) { // a bumped bird or alien flutters off, unhurt
        o.away += dt;
        o.x += 160 * S * dt; o.y -= 520 * S * dt;
        return o.y > -90 * S;
      }
      o.x -= speed * (o.tossed ? 1 : o.kind === "ball" || o.kind === "fly" ? 1.15 : o.kind === "treasure" ? 0.75 : 1) * dt;
      o.a += (o.kind === "ball" ? o.turn : 2) * dt;
      const near = Math.hypot(o.x - car.x, (o.y - car.y) * 1.15);
      if (o.kind === "star") {
        if (near < 88 * S) {
          g.stars++;
          Sound.star(g.run++);
          if (g.run % 9 === 0 && g.t > g.moodUntil) setMood("cry", 2); // he hates losing his stars
          burst(o.x, o.y, "#ffe45c", 7);
          g.onStar(g.stars);
          return false;
        }
        if (o.x < -40 * S) { g.run = 0; return false; }
      } else if (o.kind === "treasure") {
        if (Math.random() < dt * 12) g.bits.push({ x: o.x + (Math.random() - 0.5) * 90 * S, y: o.y + (Math.random() - 0.5) * 90 * S, vx: 0, vy: -30 * S, life: 0.6, full: 0.6, r: 4 * S, color: "#fff6b8" });
        if (near < 105 * S) {
          g.stars += TREASURE_STARS;
          g.tools.push(o.pic);
          g.pops.push({ x: o.x, y: o.y, life: 1.4 });
          burst(o.x, o.y, "#ffd52e", 26);
          Sound.jackpot();
          g.onStar(g.stars);
          return false;
        }
        if (o.x < -80 * S) return false;
      } else {
        const free = g.bumpT === 0 && landing < 0;
        if (o.kind === "block") {
          o.shake = Math.max(0, o.shake - dt);
          const r = o.w * 0.34, y = clamp(car.y, o.y - o.h + r, o.y);
          if (free && Math.hypot(o.x - car.x, y - car.y) < r + 42 * S) { o.shake = 0.6; bump(o.x, y); }
        } else if (o.kind === "fly") {
          if (free && near < 42 * S + o.wide * 0.36) { o.away = 0.01; bump(o.x, o.y); }
        } else if (free && near < 80 * S) {
          bump(o.x, o.y); // it bursts
          return false;
        }
        if (o.x < -90 * S) return false;
      }
      return true;
    });

    g.bits = g.bits.filter(b => {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (b.grow) b.r += b.grow * dt;
      return b.life > 0;
    });

    g.lost = g.lost.filter(o => { // up out of the car, then tumbling away
      o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 1300 * S * dt; o.a += 9 * dt;
      return (o.life -= dt) > 0;
    });

    g.pops = g.pops.filter(p => { p.y -= 70 * S * dt; return (p.life -= dt) > 0; });

    g.onProgress(clamp(g.t / (DRIVE_SECONDS + LANDING_SECONDS), 0, 1));
    if (landing > LANDING_SECONDS) {
      const { onDone, stars, tools, tricks } = g;
      Save.data.noTrick = tricks ? 0 : Save.data.noTrick + 1;
      Save.data.sinceDouble = tricks > 1 ? 0 : Save.data.sinceDouble + 1;
      stop();
      onDone(stars, tools);
    }
  }

  function put(name, x, y, width, angle = 0, big = false) {
    const s = sprite(name, big ? planetSize() : undefined);
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    ctx.drawImage(s.canvas, -width / 2, -width * s.ratio / 2, width, width * s.ratio);
    ctx.restore();
  }

  // A chunky star turning like a coin: a stack of dark slices with the bright face in front
  function spinStar(o) {
    const w = 66 * S, face = Math.cos(o.a * 1.6), edge = Math.sin(o.a * 1.6);
    const wide = Math.max(0.1, Math.abs(face)) * w, thick = 13 * S * Math.abs(edge), lean = face * edge > 0 ? 1 : -1;
    const side = sprite("star-side").canvas;
    const n = Math.max(2, Math.min(18, Math.ceil(thick * 1.5))); // close together, so the edge looks smooth
    for (let i = 0; i <= n; i++) ctx.drawImage(side, o.x - wide / 2 + lean * thick * (i / n - 0.5), o.y - w / 2, wide, w);
    ctx.drawImage(sprite("star").canvas, o.x - wide / 2 + lean * thick * 0.5, o.y - w / 2, wide, w);
  }

  function draw() {
    const { car, t } = g, landing = clamp((t - DRIVE_SECONDS) / LANDING_SECONDS, 0, 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const { look } = g, dist = t * W / CROSS_SECONDS, m = Math.min(W, H);

    if (look.stars) { // streaking stars
      ctx.fillStyle = "#fff";
      for (const p of g.sky) {
        const x = (((p.x - t * p.d * 0.28) % 1) + 1) % 1;
        ctx.globalAlpha = 0.25 + p.d * 0.5;
        ctx.fillRect(x * (W + 40) - 20, p.y * H, (3 + p.d * 16) * S, (1.5 + p.d * 2) * S);
      }
      ctx.globalAlpha = 1;
    }
    for (const o of [look.sun, look.moon2]) if (o) put(o[0], W * o[1], H * o[2], m * o[3]);
    for (const l of g.layers) {
      const x = -((dist * l.speed) % g.tile);
      ctx.drawImage(l.img, x, l.y, g.tile + 1, l.h);
      if (x + g.tile < W) ctx.drawImage(l.img, x + g.tile, l.y, g.tile + 1, l.h);
    }
    if (look.bubbles) { // rising through the water
      ctx.strokeStyle = "#e6ffff";
      ctx.lineWidth = 2.5 * S;
      for (const p of g.sky.slice(0, 34)) {
        const x = (((p.x - t * 0.12 * p.d) % 1) + 1) % 1, y = (((p.y - t * 0.1 * p.d) % 1) + 1) % 1;
        ctx.globalAlpha = 0.3 + p.d * 0.35;
        ctx.beginPath();
        ctx.arc(x * (W + 40) - 20, y * H, (4 + p.d * 9) * S, 0, 6.29);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (look.ground) {
      ctx.fillStyle = g.soil;
      ctx.fillRect(0, H * 0.9, W, H * 0.1 + 1);
      ctx.fillStyle = look.ground[1];
      const step = 170 * S;
      for (let x = -(dist % step); x < W; x += step) ctx.fillRect(x, H * 0.965, 80 * S, 9 * S);
    }

    if (landing > 0) {
      const slide = 1 - Math.pow(1 - Math.min(1, landing * 1.6), 3);
      if (look.ground) {
        const gw = Math.min(planetSize() * 0.75, H * 0.5);
        put("gate", W * (1.4 - 0.68 * slide), ground() - gw * 0.625, gw, 0, true);
      } else put(g.place, W * (1.4 - 0.68 * slide), H * 0.54, planetSize(), 0, true);
    }

    if (look.ground) { // soft shadows: smaller and fainter the higher things fly
      ctx.fillStyle = "#2a1a6e";
      const shadow = (x, y, wide) => {
        const k = clamp(1 - (ground() - y) / H, 0.25, 1);
        ctx.globalAlpha = 0.24 * k;
        ctx.beginPath();
        ctx.ellipse(x, H * 0.962, wide * (0.5 + 0.5 * k), 9 * S * (0.6 + 0.4 * k), 0, 0, 6.29);
        ctx.fill();
      };
      shadow(car.x, car.y, 92 * S);
      if (landing === 0) { const zib = zibNow(); shadow(zib.x, zib.y, 80 * S); }
      for (const o of g.things) if (o.kind !== "star" && !o.away) shadow(o.x, o.y, o.kind === "block" ? o.w * 0.55 : (o.wide || 90 * S) * 0.4);
      ctx.globalAlpha = 1;
    }

    for (const o of g.things) {
      if (o.kind === "star") spinStar(o);
      else if (o.kind === "treasure") {
        const age = o.a / 2, flash = Math.max(0, 1 - age / 1.2); // the burst of light fades in just over a second
        ctx.fillStyle = "#fff3a0";
        if (flash > 0) {
          const reach = (120 + 110 * (1 - flash * flash)) * S;
          ctx.globalAlpha = flash * 0.75;
          ctx.beginPath();
          for (let i = 0; i < 20; i++) { // sun rays: long point, short point
            const turn = i * Math.PI / 10 + age * 0.8, far = i % 2 ? reach * 0.5 : reach;
            ctx.lineTo(o.x + Math.cos(turn) * far, o.y + Math.sin(turn) * far);
          }
          ctx.fill();
        }
        for (const [r, alpha] of [[90, 0.25], [70, 0.4]]) { // then a soft glow stays
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(o.x, o.y, r * S * (1 + 0.08 * Math.sin(t * 7)), 0, 6.29);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        put(o.pic, o.x, o.y, 104 * S * (1 + flash * 0.25), o.pic === "gear" ? o.a * 0.8 : Math.sin(o.a * 2) * 0.35); // the gear spins, tools rock
      } else if (o.kind === "ball") put(o.pic, o.x, o.y, 100 * S, o.a);
      else if (o.kind === "fly") {
        const down = o.pic + "-down", flap = Math.sin(o.a * 7 + (o.away || 0) * 40); // faster when it flutters off
        put(Art.has(down) && flap < 0 ? down : o.pic, o.x, o.y + Math.sin(o.a * 1.5) * 12 * S, o.wide, Math.sin(o.a * 1.2) * 0.12 + (o.away ? 0.3 : 0));
      }
      else {
        const p = sprite(o.pic);
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(Math.sin(o.shake * 30) * o.shake * 0.25);
        ctx.drawImage(p.canvas, -o.w / 2, -o.h, o.w, o.h);
        ctx.restore();
      }
    }

    // Zib stays just ahead, then zips off at the end
    const away = landing * landing * W * 1.5;
    const giggle = g.mood === "laugh" ? Math.sin(t * 34) * 7 * S : 0;
    const zib = zibNow(), face = sprite(Art.withPrize(g.mood ? "zib-" + g.mood : "zib", g.prize)), zw = 175 * S;
    const flip = Math.abs(zib.flip) < 0.12 ? 0.12 * (zib.flip < 0 ? -1 : 1) : zib.flip; // never quite edge-on, so he does not blink out
    ctx.save();
    ctx.translate(zib.x + away, zib.y - away * 0.3 + giggle);
    ctx.rotate(zib.turn);
    ctx.scale(1, flip);
    ctx.drawImage(face.canvas, -zw / 2, -zw * face.ratio / 2, zw, zw * face.ratio);
    ctx.restore();

    for (const b of g.bits) {
      ctx.globalAlpha = b.life / b.full * (b.grow ? 0.75 : 1);
      if (b.pic) { ctx.drawImage(sprite(b.pic).canvas, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); continue; }
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, 6.29);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Car, shrinking as it lands on a planet
    const shrink = look.ground ? 1 : 1 - 0.8 * Math.max(0, landing - 0.35) / 0.65;
    const cw = 190 * S * shrink;
    const wobble = Math.sin(g.bumpT * 24) * 0.4 * g.bumpT;
    ctx.save();
    ctx.translate(car.x, car.y + Math.sin(t * 5) * 3 * S);
    ctx.rotate(clamp(car.vy / 1500, -0.3, 0.3) + wobble);
    const flame = cw * (0.3 + 0.1 * Math.sin(t * 40) + 0.05 * Math.sin(t * 67));
    const { colors, bands } = Art.fires[g.parts.fire];
    if (bands) bands.forEach((color, i) => {
      const long = flame * (1.5 + 0.2 * Math.sin(t * 22 + i * 1.7));
      ctx.fillStyle = color;
      ctx.fillRect(-cw * 0.46 - long, cw * (0.08 + (i - 3) * 0.024), long, cw * 0.025);
    });
    else for (const [color, k] of [[colors[0], 1], [colors[1], 0.55]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.46, cw * (0.08 - 0.07 * k));
      ctx.lineTo(-cw * 0.46 - flame * k, cw * 0.08);
      ctx.lineTo(-cw * 0.46, cw * (0.08 + 0.07 * k));
      ctx.fill();
    }
    const s = sprite(car.pic);
    ctx.drawImage(s.canvas, -cw / 2, -cw * s.ratio / 2, cw, cw * s.ratio);
    ctx.restore();

    for (const o of g.lost) {
      ctx.globalAlpha = Math.min(1, o.life * 2);
      put("star", o.x, o.y, 62 * S, o.a);
    }

    for (const p of g.pops) { // "+10", or "-1" after a bump
      const text = p.text || "+" + TREASURE_STARS;
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.font = `800 ${Math.round((p.small ? 54 : 76) * S)}px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 12 * S;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#1d1b4b";
      ctx.fillStyle = p.small ? "#ff9db0" : "#ffd52e";
      ctx.strokeText(text, p.x, p.y);
      ctx.fillText(text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  window.addEventListener("resize", size);

  return { start, stop, pause, resume, get active() { return !!g; } };
})();
