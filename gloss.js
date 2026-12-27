/* The 3D look. Every picture passes through here before it is shown: flat colours become
   softly lit from the top left, and dark outlines become a thin rim in the shape's own colour. */
const Gloss = (() => {
  const INK = "#1d1b4b";
  const parse = hex => {
    const h = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  };
  const mix = (a, b, k) => {
    const x = parse(a), y = parse(b);
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("");
  };
  // Shade goes cool, as it does under a blue sky, but yellows and creams go orange so they never look muddy
  function shades(color) {
    const [r, g, b] = parse(color), low = Math.min(r, g, b);
    if (low > 225) return { shine: "#ffffff", light: "#ffffff", base: mix(color, "#ffffff", 0.3), dark: "#bfc6ec", rim: "#a3abd8" };
    const warm = r > 200 && g > 140 && b < g - 25;
    const dark = warm ? mix(color, "#ea6a22", 0.36) : mix(color, "#4a35a0", 0.27);
    return { shine: mix(color, "#ffffff", 0.78), light: mix(color, "#ffffff", 0.42), base: mix(color, "#ffffff", 0.13), dark,
             rim: warm ? mix(color, "#b8501a", 0.55) : mix(color, "#33246f", 0.5) };
  }

  const isColor = v => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v || "");
  const SHAPES = { path: 1, circle: 1, ellipse: 1, rect: 1 };

  // Light a drawing. A shape marked "flat" is left as it is; stroke="same" rounds a shape with its own colour.
  function light(body) {
    const holder = document.createElement("div");
    holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
    const root = holder.firstChild, made = {};
    let defs = "";
    const gradient = color => {
      if (!made[color]) {
        const s = shades(color), id = made[color] = "@id-" + color.slice(1);
        defs += `<radialGradient id="${id}" cx=".36" cy=".27" r=".76"><stop offset="0" stop-color="${s.shine}"/><stop offset=".17" stop-color="${s.light}"/><stop offset=".48" stop-color="${s.base}"/><stop offset="1" stop-color="${s.dark}"/></radialGradient>`;
      }
      return `url(#${made[color]})`;
    };
    // Two ready-made layers for big round things
    const LAYERS = {
      shade: `<radialGradient id="@id-shade" cx=".36" cy=".3" r=".78"><stop offset=".45" stop-color="#2a1a6e" stop-opacity="0"/><stop offset="1" stop-color="#2a1a6e" stop-opacity=".5"/></radialGradient>`,
      shine: `<radialGradient id="@id-shine"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    };
    (function walk(el, up) {
      for (const e of [...el.children]) {
        if (e.tagName === "clipPath" || e.hasAttribute("flat")) continue;
        const own = { fill: e.getAttribute("fill") || up.fill, stroke: e.getAttribute("stroke") || up.stroke,
                      wide: +(e.getAttribute("stroke-width") || up.wide), clear: up.clear || e.hasAttribute("opacity") };
        if (!SHAPES[e.tagName]) { walk(e, own); continue; }
        if (LAYERS[own.fill]) {
          if (!made[own.fill]) { made[own.fill] = true; defs += LAYERS[own.fill]; }
          e.setAttribute("fill", `url(#@id-${own.fill})`);
          e.setAttribute("stroke", "none");
          continue;
        }
        if (!isColor(own.fill) || own.fill === INK || own.clear) continue;
        const paint = gradient(own.fill);
        e.setAttribute("fill", paint);
        if (own.stroke === INK || own.stroke === "same") {
          const rim = e.cloneNode();
          rim.setAttribute("fill", "none");
          rim.setAttribute("stroke", shades(own.fill).rim);
          rim.setAttribute("stroke-width", own.wide + 1.6);
          rim.setAttribute("stroke-linejoin", "round");
          el.insertBefore(rim, e);
          e.setAttribute("stroke", paint); // keeps the full size, and rounds every corner
          e.setAttribute("stroke-width", own.wide);
          e.setAttribute("stroke-linejoin", "round");
        }
      }
    })(root, { fill: "", stroke: "", wide: 1, clear: false });
    return (defs ? `<defs>${defs}</defs>` : "") + root.innerHTML;
  }

  // The same light for things painted straight onto a canvas
  function ballFill(c, color, x, y, rx, ry) {
    if (!isColor(color)) return color;
    const r = Math.max(rx, ry), g = c.createRadialGradient(x - rx * 0.32, y - ry * 0.4, r * 0.05, x - rx * 0.1, y - ry * 0.1, r * 1.15);
    g.addColorStop(0, mix(color, "#ffffff", 0.5));
    g.addColorStop(0.5, color);
    g.addColorStop(1, mix(color, shades(color).dark, 0.7));
    return g;
  }
  function slopeFill(c, color, top, bottom) {
    if (!isColor(color)) return color;
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, mix(color, "#ffffff", 0.3));
    g.addColorStop(0.35, color);
    g.addColorStop(1, mix(color, shades(color).dark, 0.7));
    return g;
  }

  return { light, mix, ballFill, slopeFill };
})();
