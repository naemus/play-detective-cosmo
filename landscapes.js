/* More chase landscapes, with the birds, aliens and other things you meet in them. */
(() => {
  const INK = Art.INK, { hills, row, shape, scenes } = Scenery;
  const TAU = Math.PI * 2;

  /* ---------- Painting helpers ---------- */

  const box = (c, color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  function dot(c, color, x, y, rx, ry = rx) {
    c.fillStyle = color === INK ? color : Gloss.ballFill(c, color, x, y, rx, ry);
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fill();
  }
  function line(c, color, width, draw) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    draw(c);
    c.stroke();
  }
  // How many things fit side by side, whatever shape the screen is
  const fit = (w, size) => Math.max(2, Math.round(w / size));
  const chance = i => Math.abs(Math.sin(i * 91.7 + 2) * 437.5) % 1; // the same "random" number every time
  const paint = {}; // small things used in more than one landscape

  paint.palm = (c, x, base, tall, leaf, trunk) => {
    line(c, trunk, tall * 0.055, () => { c.moveTo(x, base); c.quadraticCurveTo(x + tall * 0.02, base - tall * 0.6, x + tall * 0.14, base - tall * 0.9); });
    const tx = x + tall * 0.14, ty = base - tall * 0.9;
    c.fillStyle = leaf;
    for (const [dx, dy] of [[-0.42, 0.1], [-0.3, -0.16], [-0.14, -0.27], [0.14, -0.27], [0.3, -0.14], [0.4, 0.12], [-0.2, 0.26], [0.2, 0.28]]) {
      c.beginPath();
      c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + dx * tall * 0.5, ty + (dy - 0.22) * tall, tx + dx * tall, ty + dy * tall);
      c.quadraticCurveTo(tx + dx * tall * 0.5, ty + (dy - 0.02) * tall, tx, ty + tall * 0.05);
      c.fill();
    }
  };

  paint.cloud = (c, x, y, r, color = "#ffffff") => {
    for (const [dx, dy, s] of [[-1.1, 0.2, 0.6], [0, 0, 1], [1.1, 0.15, 0.7]]) dot(c, color, x + dx * r, y + dy * r, r * s, r * s * 0.72);
  };

  // A row of buildings standing shoulder to shoulder
  function buildings(c, w, h, { base, wide, low, high, colors, glass, lit, top }) {
    const n = fit(w, h * wide), bw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * bw, t = h * (low + (high - low) * chance(i)), y = h * base - t, color = colors[i % colors.length];
      box(c, color, x, y, bw + 1, t + 2);
      if (top) top(c, x, y, bw, i, color, t);
      const cols = 3, gap = bw / (cols * 2 + 1), rows = Math.floor(t / (gap * 2.4));
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        const on = chance(i * 31 + r * 7 + k) < lit;
        box(c, on ? glass[0] : glass[1], x + gap * (1 + k * 2), y + gap * (1.1 + r * 2.4), gap, gap * 1.4);
      }
    }
  }

  /* A Bajan chattel house: a small wooden house on loose stone blocks, the same on both sides
     of the door, with a steep roof, window hoods, shutters and lacy trim under the roof. */
  paint.chattel = (c, x, base, s, wall, trim, roof) => {
    const w = s * 1.36, stone = s * 0.1, wallH = s * 0.52, top = base - stone - wallH, L = x - w / 2, dark = "rgba(29,27,75,.16)";
    for (let k = 0; k < 6; k++) box(c, k % 2 ? "#cfc7b4" : "#e6dfcd", L + k * w / 6, base - stone, w / 6 - s * 0.012, stone);
    // Back shed with its own smaller roof
    box(c, wall, L + w, top + wallH * 0.26, s * 0.3, wallH * 0.74);
    box(c, dark, L + w, top + wallH * 0.26, s * 0.3, wallH * 0.74);
    box(c, "#e6dfcd", L + w, base - stone, s * 0.3, stone);
    shape(c, roof, [[L + w, top - s * 0.02], [L + w + s * 0.36, top + wallH * 0.28], [L + w, top + wallH * 0.28]]);
    box(c, wall, L, top, w, wallH);
    for (let k = 1; k < 7; k++) box(c, dark, L, top + k * wallH / 7, w, s * 0.008); // boards
    box(c, trim, L, top, s * 0.045, wallH);
    box(c, trim, L + w - s * 0.045, top, s * 0.045, wallH);
    // Steep iron roof
    shape(c, roof, [[L - s * 0.09, top + s * 0.03], [L + s * 0.14, top - s * 0.42], [L + w - s * 0.14, top - s * 0.42], [L + w + s * 0.09, top + s * 0.03]]);
    line(c, dark, s * 0.012, () => {
      for (let k = 1; k < 14; k++) { const f = k / 14; c.moveTo(L + s * 0.14 + (w - s * 0.28) * f, top - s * 0.41); c.lineTo(L - s * 0.09 + (w + s * 0.18) * f, top + s * 0.02); }
    });
    // Lacy trim
    const n = 17, step = (w + s * 0.18) / n;
    for (let k = 0; k < n; k++) dot(c, trim, L - s * 0.09 + step * (k + 0.5), top + s * 0.035, step * 0.5, s * 0.035);
    // Windows with slats, open shutters and pointed hoods
    for (const side of [-1, 1]) {
      const wx = x + side * w * 0.31, ww = s * 0.2, wy = top + wallH * 0.3, wh = wallH * 0.42;
      box(c, trim, wx - ww * 1.02, wy, ww * 0.46, wh);
      box(c, trim, wx + ww * 0.56, wy, ww * 0.46, wh);
      box(c, "#fff", wx - ww / 2, wy, ww, wh);
      for (let k = 0; k < 4; k++) box(c, "#9cc3d6", wx - ww * 0.4, wy + wh * (0.09 + k * 0.23), ww * 0.8, wh * 0.13);
      shape(c, roof, [[wx - ww * 0.85, wy], [wx, wy - s * 0.12], [wx + ww * 0.85, wy]]);
    }
    // Door, its little peaked porch, and the steps
    const dw = s * 0.21, dy = top + wallH * 0.24;
    box(c, "#fff", x - dw * 0.62, dy, dw * 1.24, wallH * 0.76);
    box(c, trim, x - dw / 2, dy + s * 0.02, dw * 0.48, wallH * 0.76 - s * 0.02);
    box(c, trim, x + dw * 0.02, dy + s * 0.02, dw * 0.48, wallH * 0.76 - s * 0.02);
    shape(c, roof, [[x - dw * 1.15, dy + s * 0.02], [x, dy - s * 0.23], [x + dw * 1.15, dy + s * 0.02]]);
    shape(c, "#fff", [[x - dw * 0.72, dy], [x, dy - s * 0.14], [x + dw * 0.72, dy]]);
    box(c, "#f3ecda", x - dw * 0.8, base - stone, dw * 1.6, stone * 0.5);
    box(c, "#d9d0ba", x - dw, base - stone * 0.5, dw * 2, stone * 0.5);
  };

  paint.cottage = (c, x, base, s, wall, roof) => {
    box(c, wall, x - s * 0.42, base - s * 0.5, s * 0.84, s * 0.5);
    box(c, "#b5654a", x + s * 0.2, base - s * 0.98, s * 0.11, s * 0.3);
    shape(c, roof, [[x - s * 0.54, base - s * 0.48], [x, base - s * 0.98], [x + s * 0.54, base - s * 0.48]]);
    box(c, "#fff", x - s * 0.32, base - s * 0.38, s * 0.19, s * 0.19);
    box(c, "#fff", x + s * 0.13, base - s * 0.38, s * 0.19, s * 0.19);
    box(c, "#9fd6f2", x - s * 0.3, base - s * 0.36, s * 0.15, s * 0.15);
    box(c, "#9fd6f2", x + s * 0.15, base - s * 0.36, s * 0.15, s * 0.15);
    box(c, roof, x - s * 0.075, base - s * 0.27, s * 0.15, s * 0.27);
  };

  paint.fence = (c, w, h, y) => {
    const n = fit(w, h * 0.045), step = w / n, t = h * 0.085;
    box(c, "#fff", 0, y - t * 0.7, w, t * 0.14);
    box(c, "#fff", 0, y - t * 0.32, w, t * 0.14);
    for (let i = 0; i < n; i++) shape(c, "#fff", [[i * step + step * 0.2, y], [i * step + step * 0.2, y - t * 0.82], [i * step + step * 0.45, y - t], [i * step + step * 0.7, y - t * 0.82], [i * step + step * 0.7, y]]);
  };

  // A huge friendly octopus, half hidden behind the hills
  paint.giant = (c, x, base, s, color, dark) => {
    for (const k of [-3, -2, -1, 1, 2, 3]) {
      const d = Math.sign(k), far = Math.abs(k);
      line(c, color, s * (0.2 - far * 0.028), () => {
        c.moveTo(x + k * s * 0.1, base - s * 0.42);
        c.bezierCurveTo(x + k * s * 0.3, base - s * 0.1, x + k * s * 0.36, base - s * (0.35 + far * 0.1), x + k * s * 0.34 + d * s * 0.1, base - s * (0.5 + far * 0.13));
      });
    }
    dot(c, color, x, base - s * 0.78, s * 0.44, s * 0.5);
    box(c, color, x - s * 0.36, base - s * 0.6, s * 0.72, s * 0.62);
    for (const side of [-1, 1]) {
      dot(c, "#fff", x + side * s * 0.17, base - s * 0.72, s * 0.11, s * 0.13);
      dot(c, INK, x + side * s * 0.15, base - s * 0.7, s * 0.05, s * 0.065);
    }
    line(c, INK, s * 0.03, () => c.arc(x, base - s * 0.54, s * 0.09, 0.3, Math.PI - 0.3));
    for (const [dx, dy, r] of [[-0.24, -1.02, 0.06], [0.05, -1.14, 0.08], [0.26, -0.98, 0.05]]) dot(c, dark, x + dx * s, base + dy * s, r * s);
  };

  // Trees with flat tops, and animals far off on the grass
  paint.acacia = (c, x, base, t) => {
    line(c, "#a8704a", t * 0.07, () => { c.moveTo(x, base); c.lineTo(x, base - t * 0.4); c.lineTo(x - t * 0.28, base - t * 0.78); c.moveTo(x, base - t * 0.4); c.lineTo(x + t * 0.3, base - t * 0.8); });
    dot(c, "#8fbf62", x, base - t * 0.82, t * 0.72, t * 0.17);
    dot(c, "#9fce6e", x + t * 0.1, base - t * 0.98, t * 0.4, t * 0.12);
  };
  paint.giraffe = (c, x, base, t) => {
    const skin = "#f7c368", spot = "#c98a48";
    line(c, skin, t * 0.055, () => { for (const d of [-0.16, -0.08, 0.1, 0.18]) { c.moveTo(x + d * t, base); c.lineTo(x + d * t * 0.9, base - t * 0.42); } });
    dot(c, skin, x, base - t * 0.47, t * 0.24, t * 0.13);
    line(c, skin, t * 0.1, () => { c.moveTo(x - t * 0.16, base - t * 0.5); c.lineTo(x - t * 0.3, base - t * 0.92); });
    dot(c, skin, x - t * 0.36, base - t * 0.95, t * 0.12, t * 0.065);
    for (const [dx, dy, r] of [[-0.1, 0.5, 0.035], [0.02, 0.44, 0.04], [0.13, 0.5, 0.035], [-0.2, 0.62, 0.028], [-0.24, 0.74, 0.025]]) dot(c, spot, x + dx * t, base - dy * t, r * t);
    dot(c, INK, x - t * 0.36, base - t * 0.97, t * 0.013);
  };
  paint.elephant = (c, x, base, t) => {
    const skin = "#a9b3cf";
    line(c, skin, t * 0.2, () => { for (const d of [-0.32, -0.08, 0.3, 0.5]) { c.moveTo(x + d * t, base - t * 0.08); c.lineTo(x + d * t, base - t * 0.4); } });
    dot(c, skin, x + t * 0.1, base - t * 0.62, t * 0.6, t * 0.36);
    line(c, skin, t * 0.13, () => { c.moveTo(x - t * 0.68, base - t * 0.6); c.quadraticCurveTo(x - t * 0.86, base - t * 0.3, x - t * 0.74, base - t * 0.1); });
    dot(c, skin, x - t * 0.52, base - t * 0.72, t * 0.27, t * 0.26);
    dot(c, "#c1c9e0", x - t * 0.3, base - t * 0.7, t * 0.17, t * 0.24);
    dot(c, INK, x - t * 0.62, base - t * 0.76, t * 0.028);
  };

  // A tall worn rock. Three shapes, each with a lit side, a shady side and a few ledges.
  const CRAGS = [
    [[-0.34, 0], [-0.24, 0.3], [-0.2, 0.62], [-0.1, 0.95], [0.02, 1], [0.1, 0.8], [0.13, 0.5], [0.24, 0.24], [0.36, 0]],
    [[-0.4, 0], [-0.3, 0.24], [-0.27, 0.5], [-0.17, 0.62], [-0.12, 0.4], [-0.03, 0.46], [0.02, 0.86], [0.12, 1], [0.2, 0.84], [0.22, 0.42], [0.38, 0]],
    [[-0.52, 0], [-0.34, 0.2], [-0.16, 0.34], [-0.05, 0.62], [0.12, 0.8], [0.22, 0.7], [0.16, 0.5], [0.3, 0.26], [0.5, 0]]
  ];
  function smooth(c, color, points) {
    const ys = points.map(p => p[1]);
    c.fillStyle = Gloss.slopeFill(c, color, Math.min(...ys), Math.max(...ys));
    c.beginPath();
    c.moveTo(...points[0]);
    for (let i = 1; i < points.length - 1; i++) c.quadraticCurveTo(...points[i], (points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2);
    c.lineTo(...points[points.length - 1]);
    c.fill();
  }
  paint.crag = (c, x, base, t, color, dark, kind) => {
    const all = CRAGS[kind % 3].map(([a, b]) => [x + a * t, base - b * t]), top = all.reduce((a, b) => b[1] < a[1] ? b : a);
    smooth(c, color, all);
    smooth(c, dark, [[top[0] + t * 0.02, base], [top[0] - t * 0.03, base - t * 0.4], [top[0] + t * 0.05, top[1] + t * 0.1], ...all.slice(all.indexOf(top) + 1)]);
    line(c, dark, t * 0.022, () => { for (const k of [0.16, 0.34, 0.52]) { const lx = top[0] - t * (0.2 - k * 0.2); c.moveTo(lx, base - t * k); c.lineTo(lx + t * 0.13, base - t * (k - 0.02)); } });
  };

  // Mushrooms with wide flat caps, and round-topped towers covered in glowing eyes
  paint.mushroom = (c, x, base, t, cap, stem, glow) => {
    smooth(c, stem, [[x - t * 0.13, base], [x - t * 0.05, base - t * 0.4], [x - t * 0.07, base - t * 0.88], [x + t * 0.07, base - t * 0.88], [x + t * 0.05, base - t * 0.4], [x + t * 0.13, base]]);
    dot(c, glow, x, base - t * 0.86, t * 0.36, t * 0.06);
    c.fillStyle = Gloss.ballFill(c, cap, x, base - t * 0.88, t * 0.42, t * 0.2);
    c.beginPath();
    c.ellipse(x, base - t * 0.87, t * 0.42, t * 0.17, 0, Math.PI, TAU);
    c.fill();
    for (const [dx, dy, r] of [[-0.2, 0.93, 0.03], [0.02, 0.99, 0.035], [0.22, 0.92, 0.025]]) dot(c, glow, x + dx * t, base - dy * t, r * t, r * t * 0.6);
  };
  paint.tower = (c, x, base, t, color, glow) => {
    smooth(c, color, [[x - t * 0.2, base], [x - t * 0.13, base - t * 0.35], [x - t * 0.17, base - t * 0.62], [x - t * 0.02, base - t * 0.8], [x, base - t * 1.08], [x + t * 0.02, base - t * 0.8], [x + t * 0.17, base - t * 0.62], [x + t * 0.13, base - t * 0.35], [x + t * 0.2, base]]);
    dot(c, glow, x, base - t * 1.02, t * 0.035);
    for (const [dx, dy, r] of [[-0.05, 0.6, 0.05], [0.06, 0.45, 0.04], [-0.04, 0.3, 0.045], [0.07, 0.16, 0.035]]) { dot(c, glow, x + dx * t, base - dy * t, r * t); dot(c, INK, x + dx * t, base - dy * t, r * t * 0.45); }
  };

  paint.swirl = (c, x, base, s, color, stick = "#fff") => {
    const y = base - s * 0.78, r = s * 0.24;
    line(c, stick, s * 0.05, () => { c.moveTo(x, base); c.lineTo(x, y); });
    dot(c, color, x, y, r);
    line(c, "rgba(255,255,255,.75)", s * 0.045, () => {
      for (let a = 0; a < 12; a += 0.3) { const q = r * 0.86 * a / 12; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    });
  };

  /* ---------- The landscapes ---------- */

  Object.assign(scenes, {
    beach: {
      sky: "linear-gradient(#4db8f5, #d6f4ff 62%)", sun: ["sun", 0.74, 0.2, 0.2],
      far(c, w, h) {
        hills(c, w, h * 0.55, "#7cc9a0", 0.86, 0.12, 1, 2); // an island far away
        box(c, "#2aa9dc", 0, h * 0.5, w, h * 0.5);
        box(c, "#4cc3e8", 0, h * 0.58, w, h);
        row(c, w, fit(w, h * 0.7), s => { // sail boats
          const t = h * 0.17 * s, b = h * 0.6;
          shape(c, "#fff", [[-t * 0.06, b - t * 0.25], [-t * 0.06, b - t * 1.3], [-t * 0.62, b - t * 0.25]]);
          shape(c, "#ff7a6b", [[t * 0.06, b - t * 0.25], [t * 0.06, b - t * 1.45], [t * 0.75, b - t * 0.25]]);
          shape(c, "#8a5a3c", [[-t * 0.75, b - t * 0.2], [t * 0.85, b - t * 0.2], [t * 0.5, b + t * 0.1], [-t * 0.45, b + t * 0.1]]);
        });
        row(c, w, fit(w, h * 0.2), (s, i) => box(c, "#8fe0f2", 0, h * (0.66 + 0.1 * chance(i)), h * 0.1 * s, h * 0.009));
      },
      near(c, w, h) {
        hills(c, w, h, "#ffffff", 0.66, 0.025, 5);
        hills(c, w, h, "#ffe7ae", 0.69, 0.025, 5);
        row(c, w, fit(w, h * 0.75), (s, i) => paint.palm(c, 0, h * 0.8, h * 0.5 * s, i % 2 ? "#3fae5c" : "#58bf62", "#b98452"));
        row(c, w, fit(w, h * 1.1), (s, i) => { // towels on the sand
          shape(c, ["#ff8fa3", "#7fd0ff", "#ffd052"][i % 3], [[h * 0.22, h * 0.76], [h * 0.42, h * 0.76], [h * 0.46, h * 0.8], [h * 0.26, h * 0.8]]);
        });
      },
      ground: ["#f7d58c", "#e8bd68"], blocks: ["block-umbrella", "block-castle"], ball: "ball-beach", fly: ["fly-gull", "fly-gull", "fly-blackbird"], dust: "#ffe9b0"
    },

    city: {
      sky: "linear-gradient(#3b3a8f, #a868b8 48%, #ffb08a 80%)", sun: ["moon", 0.76, 0.18, 0.13], air: "#a87ac4",
      far(c, w, h) {
        buildings(c, w, h, { base: 1, wide: 0.17, low: 0.42, high: 0.96, colors: ["#6f63b5", "#7d6cc0", "#665aa8"], glass: ["#ffd98a", "#8b7dcb"], lit: 0.35 });
      },
      near(c, w, h) {
        buildings(c, w, h, { base: 0.83, wide: 0.27, low: 0.3, high: 0.74, colors: ["#2f3f86", "#443a8c", "#2a5490", "#52357f"], glass: ["#ffe08a", "#5e6fb8"], lit: 0.6,
          top(c, x, y, bw, i, color) {
            const m = x + bw / 2, u = bw * 0.2;
            if (i % 4 === 0) { box(c, color, m - u, y - u * 0.8, u * 2, u); box(c, color, m - u * 0.12, y - u * 2.6, u * 0.24, u * 2); dot(c, "#ff6b6b", m, y - u * 2.6, u * 0.2); }
            if (i % 4 === 1) shape(c, color, [[x, y + 1], [x + bw, y + 1], [x + bw, y - u * 2]]);
            if (i % 4 === 2) { box(c, color, x + u, y - u * 0.9, bw - u * 2, u); box(c, color, x + u * 1.8, y - u * 1.7, bw - u * 3.6, u); }
            if (i % 4 === 3) shape(c, color, [[m - u * 1.6, y + 1], [m, y - u * 3], [m + u * 1.6, y + 1]]);
          } });
        box(c, "#8d8fb5", 0, h * 0.8, w, h * 0.2);
      },
      ground: ["#4a4a68", "#ffe08a"], blocks: ["block-lamp", "block-lights"], ball: "ball-can", fly: ["fly-balloon"], dust: "#c9c6e8"
    },

    "small-city": {
      sky: "linear-gradient(#74cbf7, #fff1d6 78%)", sun: ["sun", 0.22, 0.2, 0.18],
      far(c, w, h) {
        row(c, w, fit(w, h * 0.8), (s, i) => paint.cloud(c, 0, h * (0.12 + 0.12 * chance(i)), h * 0.06 * s));
        buildings(c, w, h, { base: 1, wide: 0.24, low: 0.36, high: 0.56, colors: ["#a8cfe0", "#b7d8d2", "#c3d3ea"], glass: ["#e4f4fb", "#8fb6cf"], lit: 0.5 });
      },
      near(c, w, h) {
        buildings(c, w, h, { base: 0.83, wide: 0.34, low: 0.3, high: 0.48, colors: ["#d9705a", "#f0b35a", "#5fae9c", "#e58c8c", "#8a9fd6"], glass: ["#e9fbff", "#4f6b8f"], lit: 0.55,
          top(c, x, y, bw, i, color) {
            box(c, "#fff4e0", x - bw * 0.03, y - bw * 0.07, bw * 1.06, bw * 0.09);
            if (i % 3 === 1) { // a water tank on the roof
              const tx = x + bw * 0.6, u = bw * 0.14;
              for (const d of [-0.8, 0.8]) box(c, "#7d5a48", tx + d * u - u * 0.1, y - u * 1.4, u * 0.2, u * 1.2);
              box(c, "#a8714f", tx - u, y - u * 3, u * 2, u * 1.7);
              shape(c, "#7d5a48", [[tx - u * 1.2, y - u * 3], [tx, y - u * 4], [tx + u * 1.2, y - u * 3]]);
            }
          } });
        const n = fit(w, h * 0.34), bw = w / n, y = h * 0.66; // shop fronts with striped awnings
        for (let i = 0; i < n; i++) {
          box(c, "#fff4e0", i * bw, y, bw, h * 0.17);
          box(c, "#7ec4dd", i * bw + bw * 0.1, y + h * 0.05, bw * 0.46, h * 0.1);
          box(c, "#7d4b3a", i * bw + bw * 0.66, y + h * 0.05, bw * 0.2, h * 0.12);
          for (let k = 0; k < 8; k++) shape(c, k % 2 ? "#fff" : ["#e8505b", "#2f9e8f", "#4a73d1"][i % 3], [[(i + k / 8) * bw, y], [(i + (k + 1) / 8) * bw, y], [(i + (k + 1) / 8) * bw, y + h * 0.045], [(i + k / 8) * bw, y + h * 0.045]]);
        }
        box(c, "#d9d5cc", 0, h * 0.82, w, h * 0.18);
      },
      ground: ["#7a7d90", "#ffffff"], blocks: ["block-lights", "block-tree", "block-lamp"], ball: "ball-can", fly: ["fly-blackbird", "fly-gull"], dust: "#e6e2d8"
    },

    town: {
      sky: "linear-gradient(#8bd3ff, #f3fbff 72%)", sun: ["sun", 0.8, 0.2, 0.18],
      far(c, w, h) {
        row(c, w, fit(w, h * 0.9), (s, i) => paint.cloud(c, 0, h * (0.1 + 0.14 * chance(i)), h * 0.07 * s));
        hills(c, w, h, "#a9dca0", 0.56, 0.09, 2);
        row(c, w, fit(w, h * 1.3), s => { // a clock tower
          const t = h * 0.42 * s, b = h * 0.7;
          box(c, "#f2e3c8", -t * 0.13, b - t, t * 0.26, t);
          shape(c, "#c96a55", [[-t * 0.18, b - t], [0, b - t * 1.4], [t * 0.18, b - t]]);
          dot(c, "#fff", 0, b - t * 0.82, t * 0.09);
          line(c, INK, t * 0.018, () => { c.moveTo(0, b - t * 0.87); c.lineTo(0, b - t * 0.82); c.lineTo(t * 0.04, b - t * 0.82); });
        });
        hills(c, w, h, "#8ccb85", 0.66, 0.05, 3, 1);
      },
      near(c, w, h) {
        hills(c, w, h, "#79c172", 0.7, 0.03, 2);
        const walls = ["#fff0d9", "#bfe3f5", "#ffd9c9", "#fff6b8", "#d9ecc9"], roofs = ["#d9604f", "#4a78b8", "#a85a86", "#5b8f6a"];
        row(c, w, fit(w, h * 0.52), (s, i) => {
          dot(c, "#4fa95a", h * 0.24, h * 0.64, h * 0.09, h * 0.11);
          box(c, "#8f6242", h * 0.228, h * 0.7, h * 0.024, h * 0.12);
          paint.cottage(c, 0, h * 0.8, h * 0.36 * (0.8 + s * 0.2), walls[i % 5], roofs[i % 4]);
        });
        paint.fence(c, w, h, h * 0.84);
      },
      ground: ["#8a8f9e", "#ffffff"], blocks: ["block-mailbox", "block-tree", "block-lamp"], fly: ["fly-blackbird"], ball: "ball-leaf", dust: "#cfe8b8"
    },

    village: {
      sky: "linear-gradient(#3fb4f2, #dff7ff 68%)", sun: ["sun", 0.26, 0.2, 0.2],
      far(c, w, h) {
        row(c, w, fit(w, h * 0.9), (s, i) => paint.cloud(c, 0, h * (0.1 + 0.12 * chance(i + 4)), h * 0.065 * s));
        box(c, "#35b5dd", 0, h * 0.48, w, h * 0.3);
        hills(c, w, h, "#a5d76e", 0.6, 0.05, 2);
        row(c, w, fit(w, h * 0.03), s => line(c, "#86bf55", h * 0.008, () => { c.moveTo(0, h * 0.74); c.quadraticCurveTo(h * 0.01, h * 0.66, h * 0.035 * s, h * (0.66 - 0.05 * s)); })); // sugar cane
      },
      near(c, w, h) {
        hills(c, w, h, "#7cc25e", 0.72, 0.03, 2);
        // wall, trim, roof
        const paints = [["#ffd84f", "#2f8fc4", "#d8574c"], ["#6fd0c4", "#ff7d66", "#8c98a8"], ["#ff9db4", "#3b9c6e", "#4b7fb0"], ["#9bd45f", "#f07f2f", "#c9524a"], ["#8fb8f5", "#f2c230", "#a4574a"]];
        const n = fit(w, h * 0.82);
        for (let i = 0; i < n; i++) for (const dx of [-w, 0, w]) {
          const x = (i + 0.42) * w / n + dx;
          paint.palm(c, x + w / n * 0.52, h * 0.8, h * (0.5 + 0.12 * chance(i)), "#3da558", "#a87a4e");
          paint.chattel(c, x, h * 0.82, h * 0.38, ...paints[i % paints.length]);
        }
      },
      ground: ["#d9b98a", "#f0dcb6"], blocks: ["block-cane", "block-tree"], ball: "ball-coconut", fly: ["fly-blackbird", "fly-gull"], dust: "#ecd3a4"
    },

    "squid-sea": {
      sky: "radial-gradient(circle at 60% 0%, #7ff5e6, transparent 55%), linear-gradient(#1c9db5, #1a3d86 85%)", bubbles: true, air: "#2f86b8",
      far(c, w, h) {
        row(c, w, fit(w, h * 0.42), (s, i) => { // shell houses
          const t = h * 0.3 * s, b = h * 0.78;
          dot(c, i % 2 ? "#4a86c9" : "#3f9cc0", 0, b, t * 0.5, t);
          for (const [dx, dy] of [[-0.2, 0.3], [0.15, 0.5], [-0.05, 0.72]]) dot(c, "#ffe98a", dx * t, b - dy * t, t * 0.08);
        });
        row(c, w, fit(w, h * 1.15), (s, i) => paint.giant(c, 0, h * 0.8, h * 0.44 * s, i % 2 ? "#a26bd6" : "#e0709f", i % 2 ? "#bf90ea" : "#f39bbd"));
        hills(c, w, h, "#2f74b5", 0.7, 0.04, 2);
      },
      near(c, w, h) {
        row(c, w, fit(w, h * 0.22), (s, i) => line(c, ["#2fae8f", "#3cc79a", "#7a5cc4"][i % 3], h * 0.026, () => { // seaweed
          const t = h * 0.36 * s;
          c.moveTo(0, h * 0.84);
          for (let k = 1; k <= 10; k++) c.lineTo(Math.sin(k * 0.9 + i) * h * 0.022, h * 0.84 - t * k / 10);
        }));
        hills(c, w, h, "#3f93b8", 0.76, 0.04, 3);
        row(c, w, fit(w, h * 0.5), (s, i) => { for (const d of [-1, 0, 1]) dot(c, i % 2 ? "#ff8fa8" : "#ffc266", d * h * 0.035 * s, h * (0.8 - (d ? 0 : 0.03)), h * 0.024 * s, h * 0.05 * s); });
      },
      ground: ["#e9d7a0", "#cdb676"], blocks: ["block-coral", "block-tentacle"], fly: ["fly-squid", "fly-octo", "fly-jelly"], dust: "#c9fbff"
    },

    candy: {
      sky: "radial-gradient(circle at 25% 15%, #fff3b8, transparent 45%), linear-gradient(#ff9ed6, #ffe3f4 60%, #c9f3ff)",
      far(c, w, h) {
        row(c, w, fit(w, h * 0.6), (s, i) => paint.cloud(c, 0, h * (0.14 + 0.14 * chance(i)), h * 0.075 * s, i % 2 ? "#ffd3ee" : "#ffffff"));
        row(c, w, fit(w, h * 0.55), (s, i) => { // ice cream mountains
          const t = h * 0.42 * s, b = h * 0.76, color = ["#b8f0dc", "#ffd9a8", "#d9c2ff"][i % 3];
          shape(c, color, [[-t * 0.62, b], [-t * 0.12, b - t * 0.92], [t * 0.12, b - t * 0.92], [t * 0.62, b]]);
          dot(c, color, 0, b - t * 0.92, t * 0.13);
          shape(c, "#fff", [[-t * 0.3, b - t * 0.6], [-t * 0.12, b - t * 0.95], [t * 0.12, b - t * 0.95], [t * 0.3, b - t * 0.6]]);
          for (const d of [-0.22, 0, 0.22]) dot(c, "#fff", d * t, b - t * 0.6, t * 0.09, t * (d ? 0.1 : 0.17));
          dot(c, "#fff", 0, b - t * 0.95, t * 0.14);
          dot(c, "#e8405a", 0, b - t * 1.12, t * 0.07);
        });
        hills(c, w, h, "#ffa8d2", 0.68, 0.05, 2);
      },
      near(c, w, h) {
        row(c, w, fit(w, h * 0.42), (s, i) => paint.swirl(c, 0, h * 0.84, h * 0.5 * s, ["#ffa9bd", "#b9c2ff", "#ffd592", "#a5e6d3"][i % 4]));
        const n = fit(w, h * 0.17), step = w / n; // round hills of bubble gum
        for (let i = 0; i <= n; i++) {
          const k = i % n, r = step * (0.62 + 0.2 * chance(k));
          dot(c, ["#ff7fbd", "#ff93c9", "#f56fb0"][k % 3], i * step, h * 0.86, r, r * 1.05);
          dot(c, "rgba(255,255,255,.65)", i * step - r * 0.3, h * 0.86 - r * 0.55, r * 0.16, r * 0.1);
        }
        box(c, "#ff7fbd", 0, h * 0.84, w, h * 0.16);
      },
      ground: ["#8fe3cf", "#ffffff"], blocks: ["block-lolly", "block-cane-candy", "block-cupcake"], ball: "ball-sweet", fly: ["fly-gum", "fly-gumdrop", "fly-gum"], dust: "#ff9ed6"
    }
  });

  scenes.savanna = {
    sky: "linear-gradient(#ffb45e, #ffe7ae 70%)", sun: ["sun", 0.74, 0.22, 0.22], air: "#fff0cc",
    far(c, w, h) {
      row(c, w, fit(w, h * 1.1), (s, i) => shape(c, "#c9a6c4", [[-h * 0.6 * s, h * 0.72], [-h * 0.18 * s, h * (0.72 - 0.34 * s)], [h * 0.2 * s, h * (0.72 - 0.32 * s)], [h * 0.65 * s, h * 0.72]]));
      hills(c, w, h, "#e8c46c", 0.62, 0.04, 2);
      row(c, w, fit(w, h * 0.42), s => paint.acacia(c, 0, h * 0.68, h * 0.24 * s));
    },
    near(c, w, h) {
      hills(c, w, h, "#e3b04f", 0.7, 0.04, 2, 1);
      row(c, w, fit(w, h * 0.62), (s, i) => i % 2 ? paint.giraffe(c, 0, h * 0.8, h * 0.42 * s) : paint.elephant(c, 0, h * 0.8, h * 0.27 * s));
      const n = fit(w, h * 0.035); // long grass
      for (let i = 0; i < n; i++) shape(c, i % 3 ? "#d9a441" : "#c9b04a", [[i * w / n, h * 0.86], [(i + 0.3) * w / n, h * (0.8 - 0.05 * chance(i))], [(i + 1) * w / n, h * 0.86]]);
      box(c, "#d9a441", 0, h * 0.84, w, h * 0.16);
    },
    ground: ["#e0b05c", "#c98f42"], blocks: ["block-acacia", "block-mound"], ball: "ball-weed", fly: ["fly-weaver"], dust: "#f0d48c"
  };

  // A dry, dusty world of worn rocks and boulders. Red for any planet, gray for the Moon.
  const rocky = ({ sky, air, sun, moon2, hill, sand, streak, rock, dark, far, stone, ground, blocks, ball, dust, fly }) => ({
    sky, air, sun, moon2, stars: true, ground, blocks, ball, dust, fly,
    far(c, w, h) {
      row(c, w, fit(w, h * 0.5), s => smooth(c, hill, [[-h * 0.42 * s, h * 0.72], [-h * 0.16 * s, h * (0.72 - 0.12 * s)], [0, h * (0.72 - 0.26 * s)], [h * 0.14 * s, h * (0.72 - 0.1 * s)], [h * 0.42 * s, h * 0.72]]));
      row(c, w, fit(w, h * 0.46), (s, i) => paint.crag(c, 0, h * 0.7, h * 0.44 * s, far[0], far[1], i));
      hills(c, w, h, sand, 0.66, 0.02, 2);
    },
    near(c, w, h) {
      row(c, w, fit(w, h * 1.05), (s, i) => paint.crag(c, 0, h * 0.8, h * 0.52 * s, rock, dark, i + 1));
      hills(c, w, h, sand, 0.75, 0.025, 2, 1);
      row(c, w, fit(w, h * 0.3), (s, i) => dot(c, streak, 0, h * (0.79 + 0.05 * chance(i)), h * 0.13 * s, h * 0.008)); // swirls in the dust
      row(c, w, fit(w, h * 0.24), (s, i) => { // boulders lying about
        const y = h * (0.77 + 0.07 * chance(i + 3)), r = h * 0.034 * s;
        dot(c, stone, 0, y, r * 1.5, r);
        if (i % 2) dot(c, stone, r * 1.7, y + r * 0.4, r * 0.7, r * 0.5);
      });
    }
  });
  scenes["rocky-planet"] = rocky({
    sky: "linear-gradient(#2b2438, #6d5a63 45%, #d9b9a0 82%)", air: "#c7a79a", sun: ["pale-planet", 0.76, 0.36, 0.62], moon2: ["moon", 0.2, 0.2, 0.07],
    hill: "#a9929a", sand: "#dd9a72", streak: "#c2492c", rock: "#a5553f", dark: "#7d3c33", far: ["#a87468", "#8c5c58"], stone: "#7b7f8f",
    ground: ["#cf5f3c", "#a8432a"], blocks: ["block-crag", "block-boulders"], ball: "ball-boulder", dust: "#f0a57c", fly: ["fly-twin", "fly-fuzz"]
  });
  scenes["rocky-moon"] = rocky({
    sky: "linear-gradient(#0d0c26, #262647 60%, #55567a 85%)", air: "#6d6f92", sun: ["earth", 0.76, 0.32, 0.34],
    hill: "#7d809c", sand: "#b4b7c8", streak: "#8d90a6", rock: "#9a9db2", dark: "#747791", far: ["#8a8da6", "#6d7090"], stone: "#8b8ea3",
    ground: ["#c3c6d4", "#979ab0"], blocks: ["block-crag-gray", "block-boulders"], ball: "ball-moonrock", dust: "#e3e5ee", fly: ["fly-twin", "fly-fuzz"]
  });

  scenes["mushroom-world"] = {
    sky: "radial-gradient(circle at 70% 25%, #2b1f6b, transparent 60%), linear-gradient(#08071d, #1d1450 85%)", stars: true, air: "#251a5c", clear: 0.35, // clear: this much of the usual haze, so the colours glow
    sun: ["glow-orb", 0.72, 0.27, 0.26], moon2: ["glow-orb", 0.24, 0.3, 0.12],
    far(c, w, h) {
      row(c, w, fit(w, h * 0.4), (s, i) => i % 2 ? paint.tower(c, 0, h * 0.76, h * 0.48 * s, ["#6a4fc0", "#3f6fc4"][i % 4 >> 1], "#4df5d0")
        : paint.mushroom(c, 0, h * 0.76, h * 0.52 * s, ["#ff9a3d", "#3ecf8e"][i % 4 >> 1], "#6d56b0", "#ffe07a"));
      hills(c, w, h, "#4b2f8f", 0.68, 0.04, 2);
    },
    near(c, w, h) {
      row(c, w, fit(w, h * 0.7), (s, i) => i % 2 ? paint.mushroom(c, 0, h * 0.84, h * 0.5 * s, "#ff7a4d", "#8a6ad0", "#ffd95e") : paint.tower(c, 0, h * 0.84, h * 0.46 * s, "#7d4fd0", "#b8ff5e"));
      hills(c, w, h, "#5b2f86", 0.78, 0.03, 2);
      row(c, w, fit(w, h * 0.62), (s, i) => { // big spotty domes
        const r = h * 0.15 * s, color = ["#e83fb4", "#9a4de0", "#c03fd6"][i % 3];
        dot(c, color, 0, h * 0.87, r * 1.25, r);
        for (const [dx, dy, k] of [[-0.6, 0.5, 0.13], [0.05, 0.72, 0.16], [0.62, 0.45, 0.12]]) dot(c, "#ffa8e6", dx * r, h * 0.87 - dy * r, k * r, k * r * 0.7);
      });
      row(c, w, fit(w, h * 0.45), (s, i) => { // berries, and leafy green bulbs
        const u = h * 0.026 * s, x = h * 0.2, color = i % 2 ? "#ff9a2e" : "#8fe03a";
        for (const [dx, dy] of [[-1.7, 0], [0, 0], [1.7, 0], [-0.9, 1.5], [0.9, 1.5], [0, 2.9]]) dot(c, color, x + dx * u, h * 0.83 - dy * u, u * 1.1);
      });
      box(c, "#5b2f86", 0, h * 0.84, w, h * 0.16);
      row(c, w, fit(w, h * 0.55), s => dot(c, "#35f0e0", -h * 0.12, h * 0.818, h * 0.13 * s, h * 0.013)); // glowing pools
    },
    ground: ["#7a3fa8", "#35e0d8"], blocks: ["block-mushroom", "block-eyes", "block-bulbs"], ball: "ball-spore", fly: ["fly-jelly", "fly-fuzz", "fly-glow"], dust: "#5ff5d8"
  };

  // Odd little aliens also drift through the first alien landscapes
  scenes.space.fly = ["fly-fuzz", "fly-twin"];
  scenes.crystal.fly = ["fly-fuzz", "fly-jelly"];
  scenes.canyon.fly = ["fly-twin", "fly-fuzz"];

  /* ---------- Things in the way ---------- */

  const wrap = (w, h) => body => [w, h, `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g>`];
  const tall = wrap(120, 240), round = body => wrap(120, 120)(`<g transform="translate(5 5) scale(.92)">${body}</g>`); // a little room at the edges
  const eye = (x, y, r = 11, look = -2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke-width="4"/><circle cx="${x + look}" cy="${y + 1}" r="${r * 0.48}" fill="${INK}" stroke="none"/>`;
  const smile = (x, y, w = 9) => `<path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" fill="none" stroke-width="4"/>`;

  const lamp = `<path d="M54 238 V46 H66 V238Z" fill="#4d5a80"/><path d="M42 238 H78 V222 H42Z" fill="#3a4568"/><path d="M36 50 L44 12 H76 L84 50Z" fill="#ffe27a"/><path d="M32 50 H88 M40 12 H80 M60 12 V4" stroke-width="7"/>`;
  const gull = wing => round(`<path d="M94 58 L118 54 L112 70 L96 70Z" fill="#fff"/><path d="M22 60 Q36 44 66 52 Q92 54 104 64 Q82 86 48 82 Q24 78 22 60Z" fill="#fff"/>${wing}
    <circle cx="26" cy="54" r="15" fill="#fff"/><path d="M13 52 L1 59 L14 63Z" fill="#ffb52e" stroke-width="4"/><circle cx="23" cy="51" r="3.4" fill="${INK}" stroke="none"/>`);
  const smallBird = (body, tail, wing) => round(`<path d="M84 60 L118 46 L116 68 L90 74Z" fill="${tail}"/><path d="M24 62 Q36 42 64 48 Q90 52 98 66 Q80 88 50 84 Q26 80 24 62Z" fill="${body}"/>${wing}
    <circle cx="28" cy="52" r="17" fill="${body}"/><path d="M13 48 L0 55 L14 60Z" fill="#6a6d80" stroke-width="4"/><circle cx="25" cy="49" r="6" fill="#ffe45c" stroke-width="2.5"/><circle cx="24" cy="49" r="2.4" fill="${INK}" stroke="none"/>`);

  const wingUp = color => `<path d="M46 60 Q50 22 92 12 Q92 46 78 66Z" fill="${color}"/>`, wingDown = color => `<path d="M46 62 Q54 98 92 108 Q92 80 78 62Z" fill="${color}"/>`;

  const crag = (color, dark) => tall(`<path d="M6 238 Q18 196 22 160 Q24 110 38 78 Q42 20 64 8 Q86 14 84 60 Q82 92 96 122 Q98 170 114 238Z" fill="${color}"/><path d="M42 92 L62 98 M30 146 L56 150 M70 60 L82 64 M74 128 L94 134 M24 198 L52 200 M72 186 L100 192" stroke="${dark}" stroke-width="7"/>`);
  const mushroomEye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9ff6b" stroke-width="4"/><circle cx="${x - 1}" cy="${y + 1}" r="${r * 0.5}" fill="${INK}" stroke="none"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.2}" fill="#fff" stroke="none"/>`;

  Art.add({
    /* In the sky */
    "pale-planet": [200, 200, `<circle cx="100" cy="100" r="96" fill="#cfe0dc"/><g fill="#ffffff" opacity=".4"><path d="M10 74 Q60 56 110 70 T192 66 Q180 84 120 84 T8 90Z M24 128 Q80 112 130 128 T190 120 Q176 142 120 140 T30 146Z M60 36 Q100 26 146 38 Q120 48 60 44Z"/></g><circle cx="100" cy="100" r="96" fill="shade"/>`],
    "glow-orb": [200, 200, `<circle cx="100" cy="100" r="98" fill="#2ff5c8" flat="" opacity=".13"/><circle cx="100" cy="100" r="84" fill="#2ff5c8" flat="" opacity=".2"/><circle cx="100" cy="100" r="70" fill="#38ecc0"/><g fill="#1fc7a4" opacity=".55"><circle cx="78" cy="118" r="13"/><circle cx="122" cy="82" r="16"/><circle cx="118" cy="134" r="9"/><circle cx="80" cy="74" r="8"/></g>`],

    /* On the ground */
    "block-crag": crag("#b5573a", "#7d3426"),
    "block-crag-gray": crag("#a5a9be", "#6f738e"),
    "block-boulders": tall(`<path d="M14 172 L10 128 L34 92 L74 84 L104 112 L108 160 L84 186 L36 190Z" fill="#aeb3c4"/><path d="M50 238 L54 192 L78 168 L106 176 L118 204 L116 238Z" fill="#8a8fa4"/><path d="M2 238 L4 196 L26 172 L54 178 L70 206 L70 238Z" fill="#979cb0"/><path d="M38 114 L58 108 M78 134 L92 146 M24 204 L42 210 M84 200 L102 206" stroke="#5d6178" stroke-width="6"/>`),
    "block-mushroom": tall(`<path d="M38 238 Q52 170 46 74 H74 Q68 170 82 238Z" fill="#b99af0"/><ellipse cx="60" cy="74" rx="46" ry="12" fill="#ffe07a"/><path d="M2 74 Q8 16 60 10 Q112 16 118 74 Q60 56 2 74Z" fill="#ff7a3d"/><g fill="#ffe9a0" stroke="none"><ellipse cx="36" cy="42" rx="9" ry="6"/><ellipse cx="66" cy="28" rx="10" ry="6"/><ellipse cx="92" cy="50" rx="8" ry="5"/></g>${mushroomEye(60, 122, 14)}${smile(60, 146, 8)}`),
    "block-eyes": tall(`<path d="M16 238 Q30 190 26 140 Q18 96 44 72 Q56 50 60 8 Q64 50 76 72 Q102 96 94 140 Q90 190 104 238Z" fill="#9a63ea"/><circle cx="60" cy="14" r="10" fill="#4df5d0"/>${mushroomEye(50, 104, 14)}${mushroomEye(76, 132, 12)}${mushroomEye(48, 160, 12)}${mushroomEye(72, 192, 11)}`),
    "block-bulbs": tall(`<path d="M36 156 Q24 90 14 54 M60 130 Q60 70 62 22 M84 156 Q98 96 108 62 M48 140 Q42 90 38 40 M74 140 Q82 90 86 38" fill="none" stroke="#5fae2a" stroke-width="7"/><g fill="#ffe45c" stroke-width="3"><circle cx="14" cy="52" r="8"/><circle cx="62" cy="18" r="9"/><circle cx="108" cy="60" r="8"/><circle cx="38" cy="38" r="8"/><circle cx="86" cy="36" r="8"/></g><g fill="#9be83f"><circle cx="60" cy="146" r="23"/><circle cx="30" cy="174" r="24"/><circle cx="90" cy="174" r="24"/><circle cx="60" cy="190" r="26"/><circle cx="26" cy="214" r="23"/><circle cx="94" cy="214" r="23"/><circle cx="60" cy="216" r="22"/></g>`),
    "block-acacia": tall(`<path d="M52 238 Q58 160 54 120 L24 72 M58 130 Q66 100 98 70 M56 122 L62 66" fill="none" stroke="#7d5238" stroke-width="17"/><path d="M52 238 Q58 160 54 120 L24 72 M58 130 Q66 100 98 70 M56 122 L62 66" fill="none" stroke="#b07a52" stroke-width="12"/><path d="M2 72 Q4 48 34 50 Q60 34 88 48 Q118 48 118 72 Q60 86 2 72Z" fill="#5fae4e"/><path d="M26 48 Q30 24 62 22 Q94 24 96 46 Q60 58 26 48Z" fill="#6fbf58"/>`),
    "block-mound": tall(`<path d="M8 238 Q14 190 26 176 Q22 120 40 104 Q44 48 62 28 Q78 46 80 96 Q100 116 96 172 Q110 192 114 238Z" fill="#c9764a"/><path d="M50 84 V104 M66 126 V150 M42 154 V176 M80 184 V206 M54 198 V218" stroke="#93502f" stroke-width="7"/>`),
    "block-umbrella": tall(`<path d="M56 40 H64 V238 H56Z" fill="#fff"/><path d="M4 92 Q8 24 60 20 Q112 24 116 92 Q102 80 88 92 Q74 80 60 92 Q46 80 32 92 Q18 80 4 92Z" fill="#ff5f6d"/><path d="M32 92 Q36 40 60 20 Q84 40 88 92 Q74 80 60 92 Q46 80 32 92Z" fill="#fff"/><path d="M60 20 V8"/>`),
    "block-castle": tall(`<g fill="#f0c36b"><path d="M8 238 V150 H22 V162 H34 V150 H48 V238Z M72 238 V150 H86 V162 H98 V150 H112 V238Z"/><path d="M34 238 V96 H46 V108 H54 V96 H66 V108 H74 V96 H86 V238Z"/></g><path d="M48 238 V200 Q60 182 72 200 V238Z" fill="#8a5a33"/><path d="M60 96 V44"/><path d="M60 44 L96 56 L60 70Z" fill="#4aa8ff"/><path d="M52 134 H68" stroke="#a87a35"/>`),
    "block-lamp": tall(lamp),
    "block-lights": tall(`<path d="M53 238 V120 H67 V238Z" fill="#6a6d80"/><path d="M40 238 H80 V222 H40Z" fill="#4d5a80"/><rect x="28" y="8" width="64" height="136" rx="16" fill="#3b3a66"/><circle cx="60" cy="34" r="15" fill="#ff5f6d"/><circle cx="60" cy="76" r="15" fill="#ffd052"/><circle cx="60" cy="118" r="15" fill="#4cd07d"/>`),
    "block-mailbox": tall(`<path d="M50 238 V150 H70 V238Z" fill="#a8714f"/><path d="M12 158 V108 Q12 78 42 78 H84 Q110 78 110 108 V158Z" fill="#4a90e2"/><path d="M12 158 V108 Q12 78 40 78 Q66 78 66 108 V158Z" fill="#7bb5f5"/><path d="M26 118 H52" /><path d="M92 104 V54 H112 V72 H92" fill="#ff5f6d"/>`),
    "block-cane": tall(`<g fill="#a9cf52"><path d="M26 238 L22 70 H34 L38 238Z M54 238 V40 H67 V238Z M82 238 L88 76 H100 L95 238Z"/></g><path d="M24 118 H35 M25 166 H36 M54 96 H67 M54 146 H67 M54 194 H67 M87 122 H98 M85 172 H96" stroke-width="4"/><g fill="#5fb04a"><path d="M60 44 Q34 4 10 34 Q40 28 58 56Z"/><path d="M60 44 Q86 4 112 36 Q82 28 64 56Z"/><path d="M28 74 Q14 58 4 84 Q18 78 30 90Z"/><path d="M94 80 Q108 60 117 90 Q104 82 92 96Z"/><path d="M60 44 Q56 14 66 4 Q74 22 64 50Z"/></g>`),
    "block-coral": tall(`<path d="M48 238 V170 Q18 168 16 130 V92 Q16 80 27 80 Q38 80 38 92 V126 Q40 140 48 142 V40 Q48 26 60 26 Q72 26 72 40 V118 Q82 116 84 100 V66 Q84 54 95 54 Q106 54 106 66 V104 Q104 144 72 148 V238Z" fill="#ff7f9c"/><g fill="#ffc7d4" stroke="none"><circle cx="60" cy="62" r="5"/><circle cx="60" cy="100" r="5"/><circle cx="60" cy="186" r="5"/><circle cx="27" cy="104" r="4"/><circle cx="95" cy="82" r="4"/></g>`),
    "block-tentacle": tall(`<path d="M24 238 Q30 150 54 112 Q72 82 58 62 Q46 50 40 66 Q38 80 26 76 Q14 70 20 50 Q30 20 62 24 Q100 32 96 80 Q90 120 88 150 Q88 200 98 238Z" fill="#a26bd6"/><g fill="#e6c9ff" stroke-width="3"><circle cx="76" cy="60" r="8"/><circle cx="76" cy="92" r="8"/><circle cx="64" cy="124" r="9"/><circle cx="54" cy="160" r="9"/><circle cx="48" cy="198" r="10"/></g>`),
    "block-lolly": tall(`<path d="M54 110 H66 V238 H54Z" fill="#fff"/><circle cx="60" cy="62" r="54" fill="#ff6f91"/><path d="M60 62 Q70 50 78 62 Q82 84 58 86 Q32 82 34 56 Q42 28 70 32 Q100 42 96 74" fill="none" stroke="#fff" stroke-width="9"/>`),
    "block-cane-candy": tall(`<path d="M52 238 V70 Q52 42 32 42 Q16 44 18 68" fill="none" stroke-width="34"/><path d="M52 236 V70 Q52 42 32 42 Q16 44 18 66" fill="none" stroke="#fff" stroke-width="24"/><path d="M42 222 L62 204 M42 182 L62 164 M42 142 L62 124 M42 102 L62 84 M46 58 L62 48 M24 50 L30 32" stroke="#ff4f6d" stroke-width="10" stroke-linecap="butt"/>`),
    "block-cupcake": tall(`<path d="M16 160 H104 L92 238 H28Z" fill="#7a8cff"/><path d="M38 164 L44 236 M60 164 V236 M82 164 L76 236" stroke="#fff" stroke-width="4"/><path d="M10 160 Q2 134 24 126 Q18 100 42 96 Q44 66 60 56 Q78 66 80 96 Q102 100 96 126 Q118 134 110 160Z" fill="#ffb3dc"/><circle cx="60" cy="46" r="15" fill="#e8405a"/><path d="M60 32 Q64 16 78 12" fill="none"/><path d="M34 138 L44 132 M70 112 L78 120 M82 146 L92 142 M50 114 L54 104" stroke="#fff"/>`),

    /* Tumbling */
    "ball-moonrock": round(`<path d="M34 14 L78 8 L108 36 L112 78 L82 110 L40 108 L10 78 L12 38Z" fill="#a9adc0"/><g fill="#7e829a" stroke="none"><circle cx="44" cy="46" r="10"/><circle cx="82" cy="60" r="12"/><circle cx="52" cy="84" r="8"/></g>`),
    "ball-spore": round(`<circle cx="60" cy="60" r="50" fill="#f04dc0"/><g fill="#ffb0ea" stroke="none"><circle cx="40" cy="42" r="10"/><circle cx="78" cy="38" r="8"/><circle cx="86" cy="72" r="10"/><circle cx="52" cy="80" r="11"/></g>`),
    "ball-beach": round(`<circle cx="60" cy="60" r="52" fill="#fff"/><path d="M60 60 Q42 26 60 8 Q96 8 108 40 Q84 34 60 60Z" fill="#ff5f6d"/><path d="M60 60 Q98 50 111 70 Q104 100 76 110 Q82 78 60 60Z" fill="#ffd052"/><path d="M60 60 Q58 98 40 108 Q10 94 9 58 Q30 72 60 60Z" fill="#4aa8ff"/>`),
    "ball-can": round(`<path d="M30 24 Q60 12 90 24 V96 Q60 110 30 96Z" fill="#ff8a4c"/><ellipse cx="60" cy="25" rx="30" ry="10" fill="#e6e8f0"/><path d="M30 52 Q60 64 90 52 V74 Q60 86 30 74Z" fill="#fff"/>`),
    "ball-leaf": round(`<path d="M14 100 Q4 30 104 16 Q108 104 34 98Z" fill="#ff9d3c"/><path d="M8 110 Q50 70 84 38 M50 72 L48 46 M50 72 L78 74" fill="none"/>`),
    "ball-coconut": round(`<circle cx="60" cy="60" r="48" fill="#8a5a33"/><path d="M30 34 L38 44 M22 62 H34 M34 90 L42 80 M88 88 L80 78" stroke="#c08a55"/><g fill="${INK}" stroke="none"><circle cx="62" cy="42" r="6"/><circle cx="82" cy="44" r="6"/><circle cx="72" cy="60" r="6"/></g>`),
    "ball-sweet": round(`<path d="M30 60 L4 36 V84Z M90 60 L116 36 V84Z" fill="#ffd052"/><circle cx="60" cy="60" r="35" fill="#7a8cff"/><path d="M38 40 Q62 56 48 92 M66 26 Q90 52 76 90" fill="none" stroke="#fff" stroke-width="8"/>`),

    /* Flying: the birds have two pictures, wings up and wings down */
    "fly-gull": gull(`<path d="M44 60 Q48 18 98 4 Q96 44 76 64Z" fill="#c3cede"/><path d="M76 13 L98 4 Q97 22 91 38Z" fill="${INK}" stroke-width="3"/>`),
    "fly-gull-down": gull(`<path d="M44 62 Q52 100 98 116 Q96 84 76 62Z" fill="#c3cede"/><path d="M76 108 L98 116 Q97 100 91 85Z" fill="${INK}" stroke-width="3"/>`),
    "fly-blackbird": smallBird("#45427a", "#34325c", wingUp("#6460a8")),
    "fly-blackbird-down": smallBird("#45427a", "#34325c", wingDown("#6460a8")),
    "fly-weaver": smallBird("#ffc93c", "#8a6a3a", wingUp("#a98a4a")),
    "fly-weaver-down": smallBird("#ffc93c", "#8a6a3a", wingDown("#a98a4a")),
    "fly-glow": round(`<path d="M44 82 Q36 100 44 114 M60 84 V116 M76 82 Q84 100 76 114" fill="none" stroke="#4df5d0" stroke-width="7"/><path d="M30 60 Q34 84 60 86 Q86 84 90 60Z" fill="#d8c2ff"/><path d="M6 62 Q10 12 60 8 Q110 12 114 62 Q60 48 6 62Z" fill="#3f8cff"/><g fill="#b8ffef" stroke="none"><ellipse cx="34" cy="36" rx="7" ry="5"/><ellipse cx="62" cy="24" rx="8" ry="5"/><ellipse cx="90" cy="40" rx="7" ry="5"/></g>${eye(48, 66, 9)}${eye(74, 66, 9)}`),
    "fly-balloon": round(`<path d="M60 82 Q50 96 62 104 Q72 112 60 119" fill="none" stroke-width="4"/><path d="M60 4 Q94 6 94 40 Q92 66 60 80 Q28 66 26 40 Q26 6 60 4Z" fill="#ff5f6d"/><path d="M52 88 L60 78 L68 88Z" fill="#ff5f6d"/><path d="M40 36 Q42 20 54 16" fill="none" stroke="#fff"/>`),
    "fly-squid": round(`<path d="M40 74 Q22 92 32 114 M54 78 Q44 98 54 116 M68 78 Q76 98 66 116 M82 74 Q100 92 88 114" fill="none" stroke-width="15"/><path d="M40 74 Q22 92 32 114 M54 78 Q44 98 54 116 M68 78 Q76 98 66 116 M82 74 Q100 92 88 114" fill="none" stroke="#ff8a5c" stroke-width="7"/>
      <path d="M36 30 L14 44 L32 52Z M86 30 L108 44 L90 52Z" fill="#ff6f4c"/><path d="M61 3 Q92 26 92 62 Q92 84 61 84 Q30 84 30 62 Q30 26 61 3Z" fill="#ff8a5c"/>${eye(47, 54, 12)}${eye(75, 54, 12)}${smile(61, 70, 7)}`),
    "fly-octo": round(`<path d="M34 72 Q8 74 12 98 Q20 108 26 98 M46 80 Q30 98 40 114 M74 80 Q90 98 80 114 M86 72 Q112 74 108 98 Q100 108 94 98" fill="none" stroke-width="16"/><path d="M34 72 Q8 74 12 98 Q20 108 26 98 M46 80 Q30 98 40 114 M74 80 Q90 98 80 114 M86 72 Q112 74 108 98 Q100 108 94 98" fill="none" stroke="#c07bf0" stroke-width="8"/>
      <path d="M60 6 Q104 8 102 52 Q100 88 60 88 Q20 88 18 52 Q16 8 60 6Z" fill="#c07bf0"/>${eye(36, 48, 10)}${eye(60, 36, 13)}${eye(84, 48, 10)}<ellipse cx="59" cy="68" rx="8" ry="7" fill="${INK}" stroke="none"/>`),
    "fly-jelly": round(`<path d="M28 66 Q20 88 30 112 M48 68 Q56 90 46 114 M70 68 Q62 90 74 114 M92 66 Q100 88 88 112" fill="none" stroke="#ffb3f0" stroke-width="7"/><path d="M10 62 Q12 8 60 8 Q108 8 110 62 Q98 74 86 64 Q72 76 60 64 Q46 76 34 64 Q22 74 10 62Z" fill="#ff9ef0"/>${eye(60, 38, 17, -3)}<path d="M26 40 Q30 26 40 20" fill="none" stroke="#fff"/>`),
    "fly-gum": round(`<path d="M18 74 Q4 40 34 30 Q46 4 74 18 Q110 18 106 54 Q120 84 90 98 Q70 118 48 104 Q20 104 18 74Z" fill="#ff7fbd"/>${eye(76, 42, 17, -4)}<circle cx="34" cy="76" r="25" fill="#ffc2e0"/><path d="M22 70 Q24 60 34 58" fill="none" stroke="#fff"/><path d="M78 14 L84 2 M92 20 L104 8" /><circle cx="85" cy="4" r="4" fill="#ffd052" stroke-width="3"/><circle cx="106" cy="8" r="4" fill="#ffd052" stroke-width="3"/>`),
    "fly-gumdrop": round(`<path d="M38 40 L26 14 M60 32 V8 M82 40 L94 14"/><path d="M14 104 Q12 34 60 32 Q108 34 106 104 Q60 118 14 104Z" fill="#ffb02e"/>${eye(26, 14, 10)}${eye(60, 11, 10)}${eye(94, 14, 10)}<path d="M40 76 Q60 98 82 76Z" fill="${INK}"/><g fill="#fff" stroke="none"><circle cx="34" cy="62" r="4"/><circle cx="62" cy="52" r="4"/><circle cx="88" cy="66" r="4"/><circle cx="28" cy="92" r="4"/><circle cx="92" cy="94" r="4"/></g>`),
    "fly-fuzz": round(`<path d="M34 24 L24 4 L46 16Z M86 24 L96 4 L74 16Z" fill="#ffd052"/><path d="M60 10 L70 20 L84 16 L88 30 L102 34 L100 48 L112 58 L102 70 L106 84 L92 90 L88 104 L74 102 L62 112 L50 102 L36 106 L32 92 L18 86 L20 72 L8 60 L20 50 L16 36 L32 30 L36 16 L50 20Z" fill="#3ec9d6"/>${eye(58, 50, 20, -4)}<path d="M40 80 Q60 96 80 80 L74 90 L66 86 L60 94 L52 87 L46 90Z" fill="#fff" stroke-width="4"/>`),
    "fly-twin": round(`<path d="M38 60 V38 M82 60 V38" stroke-width="22"/><path d="M38 62 V38 M82 62 V38" stroke="#ffd052" stroke-width="13"/><path d="M14 88 Q14 56 60 56 Q106 56 106 88 Q104 112 60 112 Q16 112 14 88Z" fill="#ffd052"/><circle cx="36" cy="28" r="22" fill="#ffd052"/><circle cx="84" cy="28" r="22" fill="#ffd052"/>${eye(34, 25, 10)}${eye(82, 25, 10)}${smile(34, 39, 6)}<circle cx="82" cy="42" r="4" fill="${INK}" stroke="none"/><g fill="#ff8a4c" stroke="none"><circle cx="38" cy="84" r="7"/><circle cx="62" cy="94" r="6"/><circle cx="84" cy="82" r="8"/></g>`)
  });
})();
