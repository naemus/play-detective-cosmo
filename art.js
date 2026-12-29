/* All pictures, drawn as SVG. Used on the page and, via Art.sprite, on the drive canvas. */
const Art = (() => {
  const INK = "#1d1b4b";

  const line = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

  // Companion heads, each centred on 0,0 and about 80 wide: round, with big shiny eyes and pink cheeks.
  const eye = (x, y, k = 1) => `<g stroke="none"><ellipse cx="${x}" cy="${y}" rx="${6.4 * k}" ry="${8.8 * k}" fill="${INK}"/><circle cx="${x - 1.8 * k}" cy="${y - 3.6 * k}" r="${2.7 * k}" fill="#fff" flat=""/><circle cx="${x + 2 * k}" cy="${y + 3.4 * k}" r="${1.4 * k}" fill="#fff" flat="" opacity=".8"/></g>`;
  const eyes = (y = -4, x = 14) => eye(-x, y) + eye(x, y);
  const cheeks = (y = 9, x = 26) => `<g fill="#ff6f9f" stroke="none" opacity=".5"><ellipse cx="${-x}" cy="${y}" rx="6.5" ry="4.5"/><ellipse cx="${x}" cy="${y}" rx="6.5" ry="4.5"/></g>`;
  const smile = (y, w = 6) => `<path d="M${-w} ${y} Q0 ${y + w} ${w} ${y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  const nose = (y, k = 1) => `<g stroke="none"><ellipse cx="0" cy="${y}" rx="${5.5 * k}" ry="${4 * k}" fill="${INK}"/><ellipse cx="${-1.6 * k}" cy="${y - 1.4 * k}" rx="${1.8 * k}" ry="${1.1 * k}" fill="#fff" opacity=".8"/></g>`;
  const both = d => `<path d="${d}"/><path d="${d}" transform="scale(-1 1)"/>`; // the same on both sides
  const heads = {
    fox: `
    <g fill="#ff8f3c" ${line}>${both("M-33 -12 Q-39 -40 -31 -44 Q-22 -45 -8 -28Z")}</g>
    <g fill="#ffd0c2">${both("M-29 -20 Q-32 -35 -28 -37 Q-22 -36 -15 -27Z")}</g>
    <ellipse cx="0" cy="1" rx="38" ry="31" fill="#ff9d4a" ${line}/>
    <path d="M-37 6 Q-20 -7 0 10 Q20 -7 37 6 Q31 32 0 32 Q-31 32 -37 6Z" fill="#fff"/>
    ${eyes(-5, 15)}${cheeks(11, 27)}${nose(12)}${smile(18, 5)}`,
    raccoon: `
    <g fill="#9ba1b8" ${line}><circle cx="-26" cy="-26" r="12"/><circle cx="26" cy="-26" r="12"/></g>
    <g fill="#ffc9d8"><circle cx="-26" cy="-26" r="6"/><circle cx="26" cy="-26" r="6"/></g>
    <ellipse cx="0" cy="1" rx="38" ry="31" fill="#b7bdd2" ${line}/>
    <path d="M-34 -10 Q-18 -25 0 -13 Q18 -25 34 -10 Q30 8 0 6 Q-30 8 -34 -10Z" fill="#fff"/>
    <g fill="#5d6282">${both("M-36 0 Q-30 -17 -14 -15 Q-3 -12 -6 1 Q-12 13 -25 12 Q-35 10 -36 0Z")}</g>
    <g fill="#fff"><circle cx="-16" cy="-3" r="10"/><circle cx="16" cy="-3" r="10"/></g>${eye(-15, -2, 0.85)}${eye(15, -2, 0.85)}
    <ellipse cx="0" cy="17" rx="15" ry="11" fill="#fff"/>${cheeks(17, 25)}${nose(12)}${smile(18, 5)}`,
    cat: `
    <g fill="#f7cf97" ${line}>${both("M-35 -10 Q-39 -40 -31 -42 Q-22 -42 -9 -28Z")}</g>
    <g fill="#ff9ec0">${both("M-30 -19 Q-33 -33 -28 -34 Q-22 -34 -16 -27Z")}</g>
    <ellipse cx="0" cy="1" rx="39" ry="31" fill="#ffe3b5" ${line}/>
    <path d="M-10 -27 Q-8 -18 -8 -17 M0 -28 V-15 M10 -27 Q8 -18 8 -17" fill="none" stroke="#e8a45c" stroke-width="5.5" stroke-linecap="round"/>
    ${eyes(-2, 15)}${cheeks(11, 27)}
    <path d="M-4 9 H4 L0 13Z" fill="#ff6fa5" ${line}/>
    <path d="M0 15 Q-5 22 -10 17 M0 15 Q5 22 10 17" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M-32 14 L-47 11 M-31 19 L-45 22 M32 14 L47 11 M31 19 L45 22" stroke="#c98d55" stroke-linecap="round" stroke-width="2.5"/>`,
    bird: `
    <path d="M-5 -29 Q-18 -42 -7 -46 Q0 -44 1 -34 Q4 -48 14 -44 Q18 -36 7 -28Z" fill="#ffd23c" ${line}/>
    <ellipse cx="0" cy="1" rx="38" ry="32" fill="#5cb4ff" ${line}/>
    <ellipse cx="0" cy="17" rx="25" ry="15" fill="#e4f4ff"/>
    ${eyes(-5, 16)}${cheeks(9, 28)}
    <path d="M-10 6 Q0 -3 10 6 Q7 16 0 18 Q-7 16 -10 6Z" fill="#ffa52e" ${line}/><path d="M-9 8 Q0 11 9 8" fill="none" stroke="#b8501a" stroke-width="2.5" stroke-linecap="round"/>`,
    puppy: `
    <ellipse cx="0" cy="1" rx="37" ry="31" fill="#e39a5b" ${line}/>
    <path d="M3 -28 Q34 -30 34 -4 Q30 11 14 8 Q0 2 3 -28Z" fill="#fff1de"/>
    <g fill="#9a5a30" ${line}>${both("M-24 -27 Q-43 -32 -44.5 -4 Q-45 19 -37 18 Q-29 14 -30 -3 Q-28 -16 -24 -27Z")}</g>
    ${eyes(-5, 14)}<ellipse cx="0" cy="15" rx="18" ry="12.5" fill="#fff"/>${cheeks(12, 25)}
    <path d="M-5 20 Q-6 31 0 31 Q6 31 5 20Z" fill="#ff7ab0" stroke="${INK}" stroke-width="2"/>${nose(9, 1.25)}
    <path d="M0 14 V18 M-9 18 Q-4 23 0 18 Q4 23 9 18" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
  };

  const HAT = `
    <path d="M-28 -26 Q-26 -62 4 -62 Q28 -58 28 -26Z" fill="#f0303e" ${line}/>
    <rect x="-34" y="-34" width="68" height="13" rx="6.5" fill="#fff" ${line}/>
    <circle cx="4" cy="-66" r="9" fill="#fff" ${line}/>`;

  // Things Zib can take, each in a 120 x 120 box. The case builder offers these.
  const prizes = {
    hat: `<g transform="translate(60 124) scale(1.32)">${HAT}</g>`,
    ball: `<circle cx="60" cy="66" r="42" fill="#fff" ${line}/><path d="M60 24 Q34 66 60 108 Q18 104 18 66 Q18 28 60 24Z" fill="#4aa8ff" ${line}/><path d="M60 24 Q86 66 60 108 Q102 104 102 66 Q102 28 60 24Z" fill="#f0303e" ${line}/><circle cx="60" cy="25" r="6" fill="#ffd52e" ${line}/>`,
    cake: `<path d="M18 62 H102 V104 H18Z" fill="#ffd9a0" ${line}/><path d="M18 62 Q18 46 34 46 H86 Q102 46 102 62 V72 Q94 84 86 72 Q78 62 70 74 Q60 88 52 74 Q44 62 35 74 Q26 84 18 72Z" fill="#ff8fc4" ${line}/><path d="M60 46 V26" stroke="#4aa8ff" stroke-width="8"/><path d="M60 8 Q70 18 60 26 Q50 18 60 8Z" fill="#ffd52e" ${line}/>`,
    crown: `<path d="M16 100 L10 38 L38 62 L60 22 L82 62 L110 38 L104 100Z" fill="#ffd52e" ${line}/><circle cx="60" cy="20" r="7" fill="#f0303e" ${line}/><circle cx="12" cy="36" r="6" fill="#4aa8ff" ${line}/><circle cx="108" cy="36" r="6" fill="#4aa8ff" ${line}/><path d="M22 86 H98" stroke="#ff9d1e" stroke-width="8"/>`,
    drum: `<path d="M16 48 V92 Q60 116 104 92 V48Z" fill="#f0303e" ${line}/><path d="M18 60 L38 100 L60 66 L82 100 L102 60" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="60" cy="48" rx="44" ry="16" fill="#fff6dd" ${line}/><path d="M30 14 L56 44 M92 12 L68 44" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="28" cy="13" r="7" fill="#ffd52e" ${line}/><circle cx="94" cy="11" r="7" fill="#ffd52e" ${line}/>`,
    teddy: `<circle cx="32" cy="26" r="14" fill="#b9793f" ${line}/><circle cx="88" cy="26" r="14" fill="#b9793f" ${line}/><circle cx="60" cy="52" r="38" fill="#cf9150" ${line}/><path d="M26 92 Q60 72 94 92 L92 112 H28Z" fill="#cf9150" ${line}/><circle cx="46" cy="46" r="5" fill="${INK}"/><circle cx="74" cy="46" r="5" fill="${INK}"/><ellipse cx="60" cy="64" rx="17" ry="13" fill="#f6d7a7"/><ellipse cx="60" cy="58" rx="7" ry="5" fill="${INK}"/><path d="M52 68 Q60 75 68 68" fill="none" ${line}/>`,
    book: `<path d="M10 30 Q36 18 60 32 Q84 18 110 30 V96 Q84 86 60 100 Q36 86 10 96Z" fill="#2f9bff" ${line}/><path d="M18 26 Q40 18 60 32 V90 Q40 78 18 86Z M102 26 Q80 18 60 32 V90 Q80 78 102 86Z" fill="#fff" ${line}/><path d="M28 42 Q40 38 50 45 M28 56 Q40 52 50 59 M92 42 Q80 38 70 45 M92 56 Q80 52 70 59" fill="none" stroke="#9aa3c7" stroke-width="4" stroke-linecap="round"/>`,
    balloon: `<path d="M60 82 Q48 96 62 104 Q72 110 62 118" fill="none" ${line}/><path d="M60 8 Q96 10 94 44 Q90 72 60 82 Q30 72 26 44 Q24 10 60 8Z" fill="#a26bf0" ${line}/><path d="M54 90 L60 80 L66 90Z" fill="#a26bf0" ${line}/><path d="M40 38 Q42 24 54 21" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`
  };

  // Zib's faces
  const openEyes = `
    <circle cx="-13" cy="-6" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="14" cy="-8" r="9" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="-15" cy="-5" r="5" fill="${INK}"/><circle cx="12" cy="-7" r="4" fill="${INK}"/>`;
  const grin = `<path d="M-16 11 Q0 26 18 9 Q2 15 -16 11Z" fill="#7a1f4b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-4 14 L2 14 L-1 20Z" fill="#fff"/>`;
  const faces = {
    grin: openEyes + grin,
    laugh: `<path d="M-25 -3 Q-14 -17 -4 -3 M5 -4 Q14 -17 24 -4" fill="none" ${line}/>
      <path d="M-20 7 Q0 3 20 7 Q18 27 0 27 Q-18 27 -20 7Z" fill="#7a1f4b" stroke="${INK}" stroke-width="3"/>
      <path d="M-11 22 Q0 13 11 22 Q0 29 -11 22Z" fill="#ff7ab0"/><path d="M-5 6 H3 L-1 12Z" fill="#fff"/>`,
    cry: `${openEyes}
      <path d="M-26 -17 L-8 -23 M8 -22 L25 -16" ${line}/>
      <path d="M-13 22 Q1 8 14 21" fill="none" ${line}/>
      <path d="M-21 4 Q-30 16 -21 19 Q-13 16 -21 4Z M20 1 Q12 13 20 16 Q29 13 20 1Z" fill="#5cc8ff" stroke="${INK}" stroke-width="2.5"/>`,
    oops: `<circle cx="-14" cy="-7" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="15" cy="-7" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/>
      <circle cx="-14" cy="-7" r="3.5" fill="${INK}"/><circle cx="15" cy="-7" r="3.5" fill="${INK}"/>
      <ellipse cx="0" cy="17" rx="7" ry="8" fill="#7a1f4b" stroke="${INK}" stroke-width="3"/>`,
    tongue: `<path d="M-25 -5 Q-14 -15 -4 -5" fill="none" ${line}/>
      <circle cx="14" cy="-8" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="12" cy="-7" r="4.5" fill="${INK}"/>
      <path d="M-15 10 Q0 18 17 9" fill="none" ${line}/>
      <path d="M-4 14 Q-5 29 3 29 Q11 28 9 13Z" fill="#ff7ab0" stroke="${INK}" stroke-width="3"/>`
  };
  // loot: the prize he is wearing on his head, or null
  const zib = (face, loot = "hat") => [200, 200, `
      <g transform="translate(100 90)">
      <path d="M-34 -8 Q-52 -12 -50 -26 M34 -8 Q52 -12 50 -26" fill="none" stroke="#6fa81c" stroke-width="6" stroke-linecap="round"/>
      <path d="M-36 34 Q-48 -34 0 -35 Q48 -34 36 34Z" fill="#a9e63c" ${line}/>
      ${cheeks(9, 28)}
      <circle cx="-50" cy="-29" r="8" fill="#ff7ac6" stroke="${INK}" stroke-width="3"/>
      <circle cx="50" cy="-29" r="8" fill="#ff7ac6" stroke="${INK}" stroke-width="3"/>
      ${faces[face]}${loot === "hat" ? HAT : loot ? `<g transform="translate(-33 -85) scale(.55)">${prizes[loot]}</g>` : ""}</g>
      <g transform="translate(0 22)">
      <path d="M58 146 Q100 176 142 146Z" fill="#7d8cf0" stroke="${INK}" stroke-width="5"/>
      <path d="M10 126 Q20 100 100 100 Q180 100 190 126 Q174 156 100 156 Q26 156 10 126Z" fill="#b679f7" stroke="${INK}" stroke-width="5"/>
      <path d="M30 116 Q58 106 100 106" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>
      <g fill="#ffe45c" stroke="${INK}" stroke-width="3"><circle cx="52" cy="143" r="7"/><circle cx="100" cy="148" r="7"/><circle cx="148" cy="143" r="7"/></g></g>`];

  const penguin = (happy, loot = "hat") => [160, 220, `
      <g fill="#ffa52e" ${line}><ellipse cx="56" cy="203" rx="19" ry="9"/><ellipse cx="104" cy="203" rx="19" ry="9"/></g>
      <path d="M32 114 Q4 134 11 164 Q26 166 38 142Z M128 114 Q156 134 149 164 Q134 166 122 142Z" fill="#3a5191" ${line}/>
      <path d="M80 60 Q130 60 134 130 Q136 200 80 200 Q24 200 26 130 Q30 60 80 60Z" fill="#4a66b3" ${line}/>
      <path d="M80 90 Q94 74 111 88 Q121 104 117 136 Q118 191 80 191 Q42 191 43 136 Q39 104 49 88 Q66 74 80 90Z" fill="#fff"/>
      <g transform="translate(80 104)">${eyes(0, 17)}${cheeks(15, 27)}</g>
      <path d="M69 113 Q80 106 91 113 Q88 125 80 127 Q72 125 69 113Z" fill="#ffa52e" ${line}/>
      ${happy ? (loot === "hat" ? `<g transform="translate(78 100) scale(1.05)">${HAT}</g>` : `<g transform="translate(43 0) scale(.62)">${prizes[loot]}</g>`)
              : `<path d="M54 91 L69 85 M91 85 L106 91" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M52 118 Q42 132 52 136 Q62 132 52 118Z" fill="#5cc8ff" stroke="${INK}" stroke-width="2.5"/>`}`];


  const ball = (fill, inner) =>
    `<circle cx="100" cy="100" r="80" fill="${fill}" stroke="${INK}" stroke-width="5"/>${inner}
     <circle cx="100" cy="100" r="83" fill="shade"/><ellipse cx="68" cy="52" rx="30" ry="20" fill="shine" transform="rotate(-32 68 52)"/>`;

  const rays = Array.from({ length: 12 }, (_, i) =>
    `<path d="M89 25 Q100 0 111 25Z" transform="rotate(${i * 30} 100 100)"/>`).join("");


  /* The car: a companion plus three parts from the garage (names and prices are in content.js) */

  const smallStar = (x, y, r, turn = 0) =>
    `<path d="M0 -10 L3 -3 L10 -2 L5 3 L6 10 L0 6 L-6 10 L-5 3 L-10 -2 L-3 -3Z" fill="#ffe45c" stroke="none" transform="translate(${x} ${y}) rotate(${turn}) scale(${r / 10})"/>`;
  const paints = {
    teal:  { body: "#1fd1c1", fin: "#ff5fa2", stripe: "#fff" },
    red:   { body: "#f0303e", fin: "#ffd52e", stripe: "#fff" },
    gold:  { body: "#ffc21a", fin: "#ff9d1e", stripe: "#fff6b8", on: `<path d="M50 56 L36 106 H50 L64 56Z M150 56 L136 106 H143 L157 56Z" fill="#fff" opacity=".65"/>` },
    tiger: { body: "#ff9d1e", fin: "#fff", on: `<path d="M44 56 L52 84 L60 56Z M74 56 L83 92 L92 56Z M108 56 L116 84 L124 56Z M138 56 L146 92 L156 56Z M170 56 L176 80 L184 56Z M60 106 L67 88 L74 106Z M96 106 L101 90 L107 106Z M124 106 L130 90 L137 106Z" fill="${INK}"/>` },
    space: { body: "#6a43e0", fin: "#ff7ac6", on: [[44, 74, 9, 10], [74, 90, 6, 0], [98, 73, 8, -12], [128, 88, 9, 14], [152, 71, 5, 0], [182, 92, 5, 9]].map(p => smallStar(...p)).join("") + `<g fill="#fff"><circle cx="62" cy="70" r="2"/><circle cx="112" cy="94" r="2"/><circle cx="142" cy="75" r="2"/><circle cx="84" cy="76" r="2"/><circle cx="172" cy="80" r="2"/></g>` }
  };
  const tyre = `<circle r="20" fill="#3b3a66"/>`;
  const wheels = {
    round:  tyre + `<circle r="8" fill="#ffd52e"/>`,
    moon:   `<circle r="20" fill="#dfe2ea"/><g fill="#a9adbb" stroke="none"><circle cx="-7" cy="-6" r="5"/><circle cx="8" cy="1" r="6"/><circle cx="-5" cy="9" r="4"/><circle cx="5" cy="-12" r="3"/></g>`,
    star:   tyre + smallStar(0, 0.5, 15),
    flower: [0, 60, 120, 180, 240, 300].map(d => `<circle cy="-13" r="8.5" fill="#ff7ac6" stroke-width="4" transform="rotate(${d})"/>`).join("") + `<circle r="11" fill="#ff7ac6" stroke="none"/><circle r="8" fill="#ffe45c" stroke-width="4"/>`,
    donut:  `<circle r="20" fill="#e0a45a"/><path d="M0 -16 Q15 -15 16 -1 Q17 12 6 14 Q0 18 -7 14 Q-18 11 -16 -2 Q-14 -15 0 -16Z" fill="#ff8fc4" stroke="none"/><circle r="6" fill="#fff" stroke-width="4"/>
             <path d="M-9 -9 l3 -2 M7 -11 l3 2 M11 3 l-1 4 M-11 5 l3 3 M2 11 l4 -1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
  };
  // Boosters: the flame's two colours, or bands; "bits" fly out behind in the chase
  const fires = {
    fire:    { box: "#8d8fa8", colors: ["#ff7a1a", "#ffe45c"] },
    slime:   { box: "#57a639", colors: ["#6fd62b", "#e6ff7a"] },
    ice:     { box: "#4aa8ff", colors: ["#3fb8ff", "#e6fbff"] },
    heart:   { box: "#ff5fa2", colors: ["#ff5fa2", "#ffd1e4"], bits: "heart" },
    rainbow: { box: "#a26bf0", bands: ["#f0303e", "#ff9d1e", "#ffe45c", "#3ecb5a", "#3f9bff", "#a26bf0"], bits: "star" }
  };
  // The flame as a still picture, pointing left from 0,0
  const flame = ({ colors, bands, bits }) =>
    (bands ? bands.map((c, i) => `<rect x="${-66 - (i % 2) * 6}" y="${i * 5 - 15}" width="${70 + (i % 2) * 6}" height="5.5" fill="${c}"/>`).join("")
           : `<path d="M0 -14 L-58 0 L0 14Z" fill="${colors[0]}"/><path d="M0 -8 L-32 0 L0 8Z" fill="${colors[1]}"/>`) +
    (bits === "heart" ? [[-50, -20, 0.2], [-62, 14, 0.15]].map(([x, y, k]) => `<g transform="translate(${x - 50 * k} ${y - 50 * k}) scale(${k})">${HEART}</g>`).join("") : "");
  const HEART = `<path d="M50 88 Q8 58 10 34 Q14 12 34 14 Q46 16 50 30 Q54 16 66 14 Q86 12 90 34 Q92 58 50 88Z" fill="#ff5fa2" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;

  const BODY = "M17 80 Q17 58 48 58 H156 Q210 60 212 85 Q212 104 190 104 H37 Q17 104 17 80Z";
  function car(head, look) {
    const p = paints[look.paint], line5 = `stroke="${INK}" stroke-width="5"`;
    return `
      <path d="M28 66 Q4 34 10 30 Q34 26 46 34 L68 62Z" fill="${p.fin}" ${line5}/>
      <path d="M66 62 A46 48 0 0 1 158 62Z" fill="#c9efff" flat=""/>
      <g transform="translate(112 41) scale(.64)">${head}</g>
      <path d="M66 62 A46 48 0 0 1 158 62Z" fill="#fff" opacity=".16"/>
      <path d="M66 62 A46 48 0 0 1 158 62" fill="none" stroke="#7fb9dd" stroke-width="4"/>
      <path d="M76 46 Q82 28 98 21" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>
      <path d="${BODY}" fill="${p.body}" ${line5}/>
      <clipPath id="@id"><path d="${BODY}"/></clipPath>
      <g clip-path="url(#@id)">${p.on || ""}${p.stripe ? `<path d="M10 85 H216" stroke="${p.stripe}" stroke-width="7"/>` : ""}
        <path d="M10 92 Q110 100 216 90 V110 H10Z" fill="#2a1a6e" opacity=".2"/></g>
      <path d="M42 66 H150" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      <circle cx="198" cy="76" r="9" fill="#ffe45c" stroke="${INK}" stroke-width="4"/>
      <rect x="4" y="70" width="18" height="24" rx="7" fill="${fires[look.fire].box}" ${line5}/>
      <g ${line5}><g transform="translate(62 103)">${wheels[look.wheels]}</g><g transform="translate(160 103)">${wheels[look.wheels]}</g></g>`;
  }

  // A fat star with room for its rounded points
  const STAR = "M50 14 L60.5 37.5 L86 40 L66.5 57 L72.5 82 L50 69 L27.5 82 L33.5 57 L14 40 L39.5 37.5Z";

  // Rank badges: a shield with a picture on it
  const badge = (fill, rim, inner) => [120, 130, `
      <path d="M60 6 Q84 20 110 20 Q116 88 60 124 Q4 88 10 20 Q36 20 60 6Z" fill="${rim}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M60 20 Q80 31 98 32 Q100 80 60 109 Q20 80 22 32 Q40 31 60 20Z" fill="${fill}"/>
      <path d="M31 40 Q46 38 58 31" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>${inner}`];
  const lens = `<path d="M70 72 L84 87" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><circle cx="56" cy="58" r="19" fill="#dff4ff" stroke="${INK}" stroke-width="6"/><path d="M46 55 Q49 47 57 47" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
  const bigStar = (x, y, k) => `<path d="${STAR}" fill="#ffcf2e" stroke="same" stroke-width="13" transform="translate(${x - 50 * k} ${y - 50 * k}) scale(${k})"/>`;

  // name: [width, height, markup]
  const pics = {
    earth: [200, 200, ball("#2f8fef", `
      <path d="M40 62 Q62 28 98 30 Q112 48 92 62 Q96 82 72 88 Q58 106 44 94 Q28 86 40 62Z" fill="#4cc552"/>
      <path d="M118 78 Q146 62 170 84 Q176 112 156 124 Q150 154 130 150 Q122 122 110 112 Q104 90 118 78Z" fill="#4cc552"/>
      <path d="M62 130 Q84 118 92 140 Q90 162 74 164 Q56 150 62 130Z" fill="#4cc552"/>
      <g fill="#fff" opacity=".9"><rect x="96" y="54" width="58" height="13" rx="6.5"/><rect x="34" y="108" width="50" height="12" rx="6"/></g>`)],
    moon: [200, 200, ball("#c9ccd6", `
      <g fill="#a3a7b5"><circle cx="70" cy="66" r="18"/><circle cx="130" cy="92" r="25"/><circle cx="78" cy="132" r="21"/>
      <circle cx="122" cy="148" r="10"/><circle cx="112" cy="46" r="9"/><circle cx="42" cy="100" r="9"/></g>`)],
    mars: [200, 200, ball("#e2502f", `
      <path d="M24 84 Q60 70 96 86 T177 82 L179 100 Q140 112 100 102 T21 104Z" fill="#b93a20"/>
      <path d="M34 134 Q80 122 110 138 T168 138 L160 152 Q120 158 90 150 T42 150Z" fill="#b93a20"/>
      <circle cx="126" cy="60" r="12" fill="#b93a20"/><circle cx="76" cy="118" r="8" fill="#f47c58"/>
      <path d="M68 28 Q100 14 132 28 Q116 42 100 37 Q84 42 68 28Z" fill="#fff"/>`)],
    saturn: [200, 200, `
      <g transform="rotate(-16 100 100)">
      <ellipse cx="100" cy="100" rx="93" ry="26" fill="none" stroke="#9a6ac9" stroke-width="16"/>
      <ellipse cx="100" cy="100" rx="93" ry="26" fill="none" stroke="#d9a7ff" stroke-width="12"/>
      <circle cx="100" cy="100" r="56" fill="#f6cf73" stroke="${INK}" stroke-width="6"/>
      <path d="M48 82 H152 M50 118 H150" stroke="#dda94a" stroke-width="9"/>
      <path d="M7 100 A93 26 0 0 0 193 100" fill="none" stroke="#9a6ac9" stroke-width="16"/>
      <path d="M7 100 A93 26 0 0 0 193 100" fill="none" stroke="#d9a7ff" stroke-width="12"/></g>`],
    sun: [200, 200, `<g fill="#ff9d1e" stroke="${INK}" stroke-width="5" stroke-linejoin="round">${rays}</g>
      <circle cx="100" cy="100" r="64" fill="#ffd52e" stroke="${INK}" stroke-width="6"/>
      <g transform="translate(100 100)">${eyes(-2, 20)}${cheeks(16, 35)}${smile(14, 11)}</g>`],

    // Small pictures that sit above a new word
    planet: [200, 200, ball("#a26bf0", `<path d="M26 74 H174 M22 112 H178 M42 148 H158" stroke="#c9a5ff" stroke-width="13"/>`)],
    gray: [200, 200, `<path d="M42 58 Q70 14 108 40 Q160 22 168 76 Q196 120 152 146 Q118 190 82 160 Q24 160 34 112 Q14 84 42 58Z" fill="#9a9da8" stroke="${INK}" stroke-width="6"/>`],
    dust: [200, 200, `<path d="M10 164 Q50 100 86 112 Q122 74 150 124 Q180 130 192 164Z" fill="#e2502f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <g fill="#e2502f"><circle cx="50" cy="82" r="9"/><circle cx="90" cy="62" r="7"/><circle cx="132" cy="50" r="10"/><circle cx="162" cy="86" r="7"/><circle cx="24" cy="112" r="6"/></g>`],

    zib: zib("grin"), "zib-laugh": zib("laugh"), "zib-cry": zib("cry"), "zib-oops": zib("oops"), "zib-tongue": zib("tongue"),
    "zib-bare": zib("grin", null), "zib-sorry": zib("cry", null),
    penguin: penguin(true), "penguin-sad": penguin(false),
    footprint: [100, 100, `<g fill="#a6e22e" ${line}><ellipse cx="50" cy="64" rx="22" ry="26"/><circle cx="24" cy="28" r="10"/><circle cx="50" cy="19" r="11"/><circle cx="76" cy="28" r="10"/></g>`],
    asteroid: [120, 120, `
      <path d="M34 14 L78 8 L108 36 L112 78 L82 110 L40 108 L10 78 L12 38Z" fill="#a1785c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="46" cy="44" r="12" fill="#7d5a43"/><circle cx="82" cy="70" r="15" fill="#7d5a43"/><circle cx="44" cy="84" r="8" fill="#7d5a43"/>`],
    star: [100, 100, `<path d="${STAR}" fill="#ffcf2e" stroke="same" stroke-width="13"/><path d="M47 22 L39 41 L23 43" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`],
    "star-side": [100, 100, `<path d="${STAR}" fill="#e08c18" stroke="#e08c18" stroke-width="14" stroke-linejoin="round" flat=""/>`],
    gear: [100, 100, `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><g fill="#ff9d1e">${[0, 45, 90, 135].map(a => `<rect x="40" y="5" width="20" height="90" rx="4" transform="rotate(${a} 50 50)"/>`).join("")}</g>
      <circle cx="50" cy="50" r="31" fill="#ffd52e"/><circle cx="50" cy="50" r="12" fill="#fff"/></g><path d="M29 44 Q34 30 47 27" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`],
    wrench: [100, 100, `<path d="M84 22 L70 36 L62 28 L76 14 Q58 6 46 19 Q37 30 42 43 L14 71 Q8 80 15 87 Q22 93 30 86 L57 58 Q72 63 82 51 Q91 38 84 22Z" fill="#5cc8ff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="22" cy="79" r="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M27 66 L50 43 Q46 31 54 23" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`],
    drill: [100, 100, `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M78 30 H97 M78 37 H93" stroke-linecap="round"/><path d="M28 46 H52 L46 78 H22Z" fill="#ff9d1e"/><path d="M50 50 H60 Q60 62 49 62Z" fill="#f0303e"/><rect x="12" y="75" width="46" height="17" rx="6" fill="#3b3a66"/>
      <path d="M62 20 L80 26 V42 L62 48Z" fill="#c9ccd6"/><path d="M8 28 Q8 16 20 16 H62 V52 H20 Q8 52 8 40Z" fill="#ffd52e"/><path d="M18 40 V28 M26 40 V28" stroke-linecap="round" stroke-width="4"/></g><path d="M36 25 H54" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`],
    readingStar: [100, 100, `<path d="${STAR}" fill="#ff7ac6" stroke="same" stroke-width="13"/>
      <path d="M50 46 Q38 38 28 42 V62 Q40 58 50 66 Q60 58 72 62 V42 Q62 38 50 46Z M50 46 V66" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M50 48 V63" stroke="#d9559c" stroke-width="3.5" stroke-linecap="round"/>`],

    heart: [100, 100, HEART],

    // Ranks, and the things won back from Zib
    "rank-rookie": badge("#8fd14f", "#5f9e2b", `<g fill="#fff" ${line}><ellipse cx="60" cy="74" rx="15" ry="18"/><circle cx="42" cy="50" r="7"/><circle cx="60" cy="44" r="8"/><circle cx="78" cy="50" r="7"/></g>`),
    "rank-detective": badge("#4aa8ff", "#2a6fc4", lens),
    "rank-star": badge("#ff7ac6", "#c93f8e", bigStar(60, 64, 0.62)),
    "rank-galaxy": badge("#6a43e0", "#ffc21a", `<circle cx="60" cy="66" r="19" fill="#f6cf73" stroke="${INK}" stroke-width="5"/>
      <path d="M33 74 Q30 82 44 78 Q74 69 87 56 Q93 48 80 51" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M33 74 Q30 82 44 78 Q74 69 87 56 Q93 48 80 51" fill="none" stroke="#d9a7ff" stroke-width="5" stroke-linecap="round"/>
      ${smallStar(39, 46, 8)}${smallStar(82, 38, 6, 15)}${smallStar(72, 95, 6)}`),
    // Stands in for a place that has no drawing yet
    pin: [200, 200, `<ellipse cx="100" cy="164" rx="78" ry="24" fill="#4cc552" stroke="${INK}" stroke-width="6"/><path d="M100 162 Q48 104 48 66 Q50 18 100 16 Q150 18 152 66 Q152 104 100 162Z" fill="#f0303e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="66" r="24" fill="#fff" stroke="${INK}" stroke-width="6"/>`],
    "prize-none": [120, 120, `<path d="M42 46 Q42 26 61 26 Q80 27 79 45 Q78 57 66 62 Q60 66 60 75" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".55"/><circle cx="60" cy="96" r="8" fill="#fff" opacity=".55"/>`],
    // Stars for the whole case: a star under the magnifying glass
    caseStar: [100, 100, `<path d="M66 66 L88 88" stroke="#b8501a" stroke-width="17" stroke-linecap="round"/><path d="M68 68 L87 87" stroke="#ff9d1e" stroke-width="10" stroke-linecap="round"/>
      <circle cx="42" cy="42" r="35" fill="#dff4ff" stroke="${INK}" stroke-width="7"/>
      <path d="M42 17 L49 33 L67 35 L54 47 L58 65 L42 56 L26 65 L30 47 L17 35 L35 33Z" fill="#ffd52e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`],

    // Icons
    fix: [100, 100, `<path d="M80 26 L67 39 L59 31 L72 18 Q56 11 45 23 Q37 33 42 45 L17 70 Q12 78 18 83 Q24 89 31 82 L55 57 Q68 62 78 52 Q87 41 80 26Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`],
    back: [100, 100, `<path d="M58 22 L30 50 L58 78 M32 50 H82" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`],
    hand: [100, 120, `<path d="M38 66 V20 Q38 10 47 10 Q56 10 56 20 V52 Q88 54 88 74 Q88 112 60 112 Q42 112 32 94 L16 74 Q14 62 26 62Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`],
    ear: [100, 100, `<path d="M28 42 Q28 14 52 14 Q76 16 76 42 Q76 56 64 64 Q58 70 57 78 Q54 90 43 88 Q34 86 34 76 M42 44 Q42 28 53 29 Q63 31 62 43 Q60 50 52 54 Q48 58 51 65" fill="none" stroke="#4a5a8c" stroke-width="8" stroke-linecap="round"/>`],
    play: [100, 100, `<path d="M32 20 L80 50 L32 80Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`],
    again: [100, 100, `<path d="M76 34 A32 32 0 1 0 82 54" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M82 14 V40 H56Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`],
    pause: [100, 100, `<path d="M36 26 V74 M64 26 V74" stroke="#fff" stroke-width="15" stroke-linecap="round"/>`],
    home: [100, 100, `<path d="M16 50 L50 20 L84 50" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 50 V80 H44 V62 H56 V80 H72 V50 L50 31Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`],
    yes: [100, 100, `<path d="M22 52 L42 72 L80 30" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`],
    no: [100, 100, `<path d="M28 28 L72 72 M72 28 L28 72" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`],
    soundOn: [100, 100, `<path d="M16 40 H32 L52 22 V78 L32 60 H16Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M64 38 Q72 50 64 62 M76 28 Q91 50 76 72" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`],
    soundOff: [100, 100, `<path d="M16 40 H32 L52 22 V78 L32 60 H16Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M66 38 L88 62 M88 38 L66 62" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`]
  };

  // Each companion gets a portrait, such as "buddy-fox"
  for (const [name, head] of Object.entries(heads)) {
    pics["buddy-" + name] = [120, 120, `<g transform="translate(60 66) scale(1.25)">${head}</g>`];
  }
  for (const [name, body] of Object.entries(prizes)) pics["prize-" + name] = [120, 120, body];
  // Each garage part gets a picture, such as "wheels-star". Paint is shown on the car itself.
  for (const [name, w] of Object.entries(wheels))
    pics["wheels-" + name] = [130, 130, `<g transform="translate(65 65) scale(2.6)" stroke="${INK}" stroke-width="5">${w}</g>`];
  for (const [name, f] of Object.entries(fires))
    pics["fire-" + name] = [130, 130, `<g transform="translate(98 65) scale(1.3)">${flame(f)}<rect x="-6" y="-17" width="24" height="34" rx="6" fill="${f.box}" stroke="${INK}" stroke-width="5"/></g>`];

  // The name of a car's picture, drawn the first time it is needed. withFlame leaves room behind it.
  function carPic(buddy, look, withFlame = false) {
    const name = ["car", buddy, look.paint, look.wheels, look.fire, withFlame ? "lit" : ""].join("-");
    if (!pics[name]) {
      const body = car(heads[buddy], look);
      pics[name] = withFlame ? [292, 130, `<g transform="translate(72 0)"><g transform="translate(4 82)">${flame(fires[look.fire])}</g>${body}</g>`] : [220, 130, body];
    }
    return name;
  }

  // Zib and the penguin with this case's prize, such as "zib-laugh+drum"
  function withPrize(name, prize) {
    if (prize === "hat" || !prizes[prize]) return name;
    const full = name + "+" + prize;
    if (!has(full)) pics[full] = name === "penguin" ? penguin(true, prize) : zib(name === "zib" ? "grin" : name.slice(4), prize);
    return full;
  }
  const has = name => Object.prototype.hasOwnProperty.call(pics, name);

  // The picture for an answer, or "": "Cat", "cat" and "a cat" share one
  const answer = label => {
    const name = String(label || "").trim().toLowerCase(), bare = name.replace(/^(a|an|the) /, "");
    return [name, bare].find(n => has(n) && !BUTTONS.has(n)) || "";
  };
  // The pictures for a question's answers: all of them, or none if any answer has no picture, so the cards always match
  const answers = labels => {
    const pics = labels.map(answer);
    return pics.every(Boolean) ? pics : pics.map(() => "");
  };

  // White symbols on buttons stay plain
  const PLAIN = new Set(["fix", "back", "play", "again", "pause", "home", "yes", "no", "soundOn", "soundOff", "ear", "prize-none"]);
  // Pictures for the game's own buttons and signs, which are never an answer: "Yes" is a word, not a tick
  const BUTTONS = new Set([...PLAIN, "hand", "pin", "gate"]);
  const lit = {};
  let ids = 0;
  function svg(name) {
    const [w, h, drawn] = pics[name];
    if (!lit[name]) lit[name] = PLAIN.has(name) ? drawn : Gloss.light(drawn);
    const body = lit[name].replaceAll("@id", "art" + ++ids); // ids must differ on one page
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;
  }

  // Turn a picture into a bitmap once, so the drive never redraws SVG each frame.
  const cache = {};
  function sprite(name, pixelWidth) {
    const key = name + "@" + Math.ceil(pixelWidth / 64) * 64;
    if (cache[key]) return cache[key];
    const [w, h] = pics[name];
    const c = document.createElement("canvas");
    c.width = Math.ceil(pixelWidth / 64) * 64;
    c.height = Math.round(c.width * h / w);
    const s = cache[key] = { canvas: c, ratio: h / w };
    const img = new Image();
    img.onload = () => c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      svg(name).replace(`width="${w}" height="${h}"`, `width="${c.width}" height="${c.height}"`));
    return s;
  }

  return {
    svg, sprite, INK, carPic, fires, withPrize, has, answer, answers,
    names: () => Object.keys(pics),
    prizes: Object.keys(prizes),
    faces: { eye, eyes, cheeks, smile, nose, both },
    // The drawing for a place: its own, or one it shares, such as two countries with a wildlife park
    place: (id, places = CONTENT.places) => {
      const name = (places[id] && places[id].picture) || id;
      return has(name) ? name : "pin";
    },
    ratio: name => pics[name][1] / pics[name][0],
    add: more => Object.assign(pics, more)
  };
})();
