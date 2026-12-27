/* The chase landscapes. Each has a sky, two layers of moving backdrop,
   things standing on the ground (blocks), things tumbling past (ball) and things flying past (fly). */
const Scenery = (() => {
  const TAU = Math.PI * 2;

  // Rolling hills that join up at both ends, so the backdrop can repeat for ever
  function hills(c, w, h, color, top, amp, n, phase = 0) {
    c.fillStyle = Gloss.slopeFill(c, color, h * (top - amp), h);
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w + 6; x += 6) {
      const a = x / w * TAU;
      c.lineTo(x, h * (top - amp * (0.65 * Math.sin(n * a + phase) + 0.35 * Math.sin((2 * n + 1) * a))));
    }
    c.lineTo(w, h);
    c.fill();
  }

  // A row of shapes, drawn again at each edge so none is cut in half
  function row(c, w, n, draw) {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 + 0.3 * Math.sin(i * 12.9)) * w / n, size = 0.75 + 0.45 * Math.abs(Math.sin(i * 7.3 + 1));
      for (const dx of [-w, 0, w]) {
        c.save();
        c.translate(x + dx, 0);
        draw(size, i);
        c.restore();
      }
    }
  }
  function shape(c, color, points) {
    const ys = points.map(p => p[1]);
    c.fillStyle = Gloss.slopeFill(c, color, Math.min(...ys), Math.max(...ys));
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.fill();
  }

  // Puffy trees: a big ball of leaves with a small one on its shoulder
  const puffs = (colors, trunk, base, tall, n) => (c, w, h) => row(c, w, n, (s, i) => {
    const t = h * tall * s, r = t * 0.32, y = h * base - t * 0.68;
    c.fillStyle = trunk;
    c.fillRect(-t * 0.05, y, t * 0.1, h * base - y + 4);
    for (const [dx, dy, k] of [[0, 0, 1], [0.62, -0.62, 0.55]]) {
      c.fillStyle = Gloss.ballFill(c, colors[i % colors.length], dx * r, y + dy * r, k * r, k * r);
      c.beginPath();
      c.arc(dx * r, y + dy * r, k * r, 0, TAU);
      c.fill();
    }
  });
  const mesas = (color, dark, base, tall) => (c, w, h) => row(c, w, 4, s => {
    const t = h * tall * s;
    shape(c, color, [[-t * 0.9, h * base], [-t * 0.62, h * base - t], [t * 0.62, h * base - t], [t * 0.9, h * base]]);
    shape(c, dark, [[-t * 0.72, h * base - t * 0.62], [-t * 0.67, h * base - t * 0.8], [t * 0.67, h * base - t * 0.8], [t * 0.72, h * base - t * 0.62]]);
  });

  const scenes = {
    space: {
      sky: "radial-gradient(circle at 75% 15%, #5a3fb0, transparent 55%), linear-gradient(#1b1650, #33288a)",
      stars: true, ball: "asteroid", dust: "#a1785c"
    },
    forest: {
      sky: "linear-gradient(#7fd0ff, #dff5ff 70%)", sun: ["sun", 0.8, 0.2, 0.2],
      far(c, w, h) { puffs(["#a8e3cf", "#b9dcf5", "#a8e3cf", "#f3c3e2"], "#b89a9a", 0.64, 0.5, 9)(c, w, h); hills(c, w, h, "#8fcfa4", 0.56, 0.05, 2); },
      near(c, w, h) { puffs(["#7fdcae", "#f58fcb", "#7fdcae", "#7cc4f7"], "#a9766a", 0.84, 0.44, 7)(c, w, h); hills(c, w, h, "#57b06e", 0.74, 0.05, 3); },
      ground: ["#3f9a4b", "#2f7f3d"], blocks: ["block-tree", "block-pine"], ball: "ball-acorn", dust: "#4cc552"
    },
    desert: {
      sky: "linear-gradient(#ffb765, #ffe9b8 75%)", sun: ["sun", 0.72, 0.24, 0.24],
      far(c, w, h) { mesas("#e39a5c", "#c97f45", 0.66, 0.34)(c, w, h); hills(c, w, h, "#eab06c", 0.61, 0.04, 2); },
      near(c, w, h) { hills(c, w, h, "#f0c27a", 0.74, 0.08, 2, 1); },
      ground: ["#e2aa58", "#c98f42"], blocks: ["block-cactus"], ball: "ball-weed", dust: "#f4d58a"
    },
    snow: {
      sky: "linear-gradient(#6fa8e8, #e4f3ff 75%)", sun: ["sun", 0.2, 0.2, 0.16],
      far(c, w, h) {
        row(c, w, 5, s => {
          const t = h * 0.6 * s, b = h * 0.72;
          shape(c, "#8fb2d8", [[-t * 0.8, b], [0, b - t], [t * 0.8, b]]);
          shape(c, "#fff", [[-t * 0.28, b - t * 0.65], [0, b - t], [t * 0.28, b - t * 0.65], [t * 0.1, b - t * 0.72], [0, b - t * 0.6], [-t * 0.12, b - t * 0.72]]);
        });
      },
      near(c, w, h) { hills(c, w, h, "#d3e6f7", 0.74, 0.06, 2); },
      ground: ["#ffffff", "#c4dcf0"], blocks: ["block-snowpine"], ball: "ball-snow", dust: "#ffffff"
    },
    crystal: {
      sky: "radial-gradient(circle at 30% 20%, #4f3a9e, transparent 60%), linear-gradient(#120f3d, #45357f)",
      stars: true, air: "#4a3b8f", sun: ["earth", 0.24, 0.27, 0.22],
      far(c, w, h) {
        row(c, w, 11, (s, i) => {
          const t = h * 0.46 * s, b = h * 0.72;
          shape(c, i % 2 ? "#6a58b8" : "#5a6fc0", [[-t * 0.16, b], [-t * 0.2, b - t * 0.7], [0, b - t], [t * 0.2, b - t * 0.7], [t * 0.16, b]]);
        });
        hills(c, w, h, "#6b64a8", 0.68, 0.04, 2);
      },
      near(c, w, h) { hills(c, w, h, "#8f8fb8", 0.78, 0.06, 3); },
      ground: ["#c0c2d4", "#9a9db4"], blocks: ["block-crystal"], ball: "ball-gem", dust: "#b58bff"
    },
    canyon: {
      sky: "linear-gradient(#5c2547, #e58a5e 80%)", stars: true, air: "#e58a5e", sun: ["moon", 0.78, 0.2, 0.12], moon2: ["moon", 0.62, 0.3, 0.07],
      far(c, w, h) { mesas("#a4432f", "#8a3324", 0.7, 0.5)(c, w, h); hills(c, w, h, "#a4432f", 0.66, 0.03, 2); },
      near(c, w, h) { hills(c, w, h, "#c25a37", 0.76, 0.08, 3, 2); },
      ground: ["#d9693f", "#a84725"], blocks: ["block-spire"], ball: "ball-boulder", dust: "#e2502f"
    }
  };

  // Paint one backdrop layer into its own bitmap
  // haze: how much it fades toward the sky, so the things to dodge stand out in front
  function layer(paint, w, h, scale, haze = 0, air = "#eef6ff") {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const c = canvas.getContext("2d");
    c.scale(canvas.width / w, canvas.height / h);
    paint(c, w, h);
    c.globalCompositeOperation = "source-atop";
    c.globalAlpha = haze;
    c.fillStyle = air;
    c.fillRect(0, 0, w, h);
    return canvas;
  }

  return { scenes, layer, hills, row, shape }; // more landscapes are in landscapes.js
})();
