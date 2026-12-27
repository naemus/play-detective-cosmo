/* Pictures for question answers, and the things you dodge in each chase.
   An answer's picture has the same name as its label in content.js, in small letters. */
(() => {
  const INK = Art.INK;
  const p = body => [200, 200, `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${body}</g>`];
  const tall = body => [120, 240, `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g>`];
  const round = body => [120, 120, `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g>`];
  const face = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="24" fill="#f3c08f"/>
    <circle cx="-8" cy="-2" r="2.5" fill="${INK}" stroke="none"/><circle cx="8" cy="-2" r="2.5" fill="${INK}" stroke="none"/>
    <path d="M-8 8 Q0 15 8 8" fill="none" stroke-width="4"/><path d="M-24 -4 Q-20 -28 0 -27 Q20 -28 24 -4 Q8 -16 -24 -4Z" fill="#6b3f22" stroke-width="4"/></g>`;
  const wave = (y, c) => `<path d="M14 ${y} q21 -20 43 0 t43 0 t43 0 t43 0 V186 H14Z" fill="${c}"/>`;
  const tree = `<rect x="86" y="118" width="28" height="68" fill="#9a6236"/>
    <path d="M100 14 Q142 14 146 50 Q182 60 172 98 Q160 134 100 130 Q40 134 28 98 Q18 60 54 50 Q58 14 100 14Z" fill="#4cc552"/>`;
  const cloud = `<path d="M96 110 Q66 112 68 88 Q74 68 96 74 Q108 48 136 60 Q164 56 166 80 Q184 104 156 110Z" fill="#dfe9fb"/>`;
  const fish = `<path d="M136 100 L184 62 V138Z" fill="#ff7a3c"/><path d="M16 100 Q50 46 102 52 Q140 58 152 100 Q140 142 102 148 Q50 154 16 100Z" fill="#ff9d3c"/>
    <path d="M84 56 Q104 100 84 144 M112 56 Q130 100 112 144" fill="none" stroke="#fff" stroke-width="9"/><circle cx="50" cy="88" r="8" fill="${INK}"/>`;

  Art.add({
    /* ----- Answers ----- */
    "water": p(wave(66, "#8fd3ff") + wave(104, "#4aa8ff") + wave(144, "#2a7fd8")),
    "sand": p(`<path d="M12 170 Q46 92 86 120 Q126 60 188 170Z" fill="#f4d58a"/><g fill="#c99d4b" stroke="none"><circle cx="70" cy="146" r="4"/><circle cx="106" cy="128" r="4"/><circle cx="132" cy="150" r="4"/><circle cx="96" cy="156" r="4"/><circle cx="46" cy="154" r="4"/></g>
      <path d="M128 98 L156 34" /><path d="M148 20 Q176 16 176 44 L158 56 L138 44Z" fill="#ff5f6d"/>`),
    "grass": p(`<path d="M12 180 L22 92 L48 148 L58 58 L84 142 L102 40 L118 142 L142 60 L152 148 L180 90 L188 180Z" fill="#4cc552"/>`),
    "sun and rain": p(`<circle cx="66" cy="62" r="34" fill="#ffd52e"/><path d="M66 10 V16 M14 62 H20 M28 24 L33 29 M104 24 L99 29 M28 100 L33 95"/>${cloud}
      <path d="M84 132 L76 152 M114 132 L106 152 M144 132 L136 152 M98 162 L92 180 M130 162 L124 180" stroke="#2a8fe8" stroke-width="9"/>`),
    "cake": p(`<path d="M30 96 H170 V174 H30Z" fill="#c9814a"/><path d="M30 134 H170" stroke="#fff" stroke-width="9"/><path d="M26 100 Q26 74 50 74 H150 Q174 74 174 100 Q168 118 152 104 Q138 124 122 104 Q104 126 88 104 Q70 122 56 104 Q34 118 26 100Z" fill="#ff9ec8"/>
      <path d="M100 74 V44" stroke="#4aa8ff" stroke-width="10"/><path d="M100 14 Q114 32 100 38 Q86 32 100 14Z" fill="#ffd52e" stroke-width="4"/>`),
    "socks": p(`<path d="M34 24 H84 V104 Q84 124 62 138 Q30 158 18 138 Q10 120 34 104Z" fill="#ff5f6d"/><path d="M34 48 H84 M34 72 H84" stroke="#fff" stroke-width="9"/>
      <path d="M116 44 H166 V124 Q166 144 144 158 Q112 178 100 158 Q92 140 116 124Z" fill="#4aa8ff"/><path d="M116 68 H166 M116 92 H166" stroke="#fff" stroke-width="9"/>`),
    "fish": p(fish),
    "dog": [200, 200, Art.svg("buddy-puppy").replace("<svg ", `<svg x="5" y="5" `).replace('width="120" height="120"', 'width="190" height="190"')],
    "cow": p(`<path d="M52 54 Q30 44 34 22 Q54 24 66 44Z M148 54 Q170 44 166 22 Q146 24 134 44Z" fill="#f6e3b5"/><path d="M50 72 Q14 58 12 84 Q22 104 50 98Z M150 72 Q186 58 188 84 Q178 104 150 98Z" fill="#fff"/>
      <path d="M48 74 Q50 36 100 36 Q150 36 152 74 L146 140 H54Z" fill="#fff"/><path d="M106 38 Q150 38 150 82 Q124 100 108 74Z" fill="#4a4a58"/><ellipse cx="100" cy="146" rx="52" ry="34" fill="#ffb3c7"/>
      <circle cx="82" cy="146" r="6" fill="${INK}"/><circle cx="118" cy="146" r="6" fill="${INK}"/><circle cx="76" cy="88" r="7" fill="${INK}"/><circle cx="126" cy="86" r="8" fill="#fff" stroke-width="4"/><circle cx="126" cy="86" r="3" fill="${INK}"/>`),
    "space suit": p(`<path d="M58 106 L28 146 L48 158 L64 138 M142 106 L172 146 L152 158 L136 138" fill="#fff"/><path d="M58 102 H142 V156 H132 V188 H106 V166 H94 V188 H68 V156 H58Z" fill="#fff"/>
      <circle cx="100" cy="62" r="46" fill="#fff"/>${face(100, 66, 1.05)}<path d="M66 62 A34 32 0 0 1 134 62 A34 32 0 0 1 66 62Z" fill="#8fd3ff" opacity=".35"/><rect x="80" y="118" width="40" height="24" rx="5" fill="#c9ccd6"/>
      <path d="M90 130 H92 M108 130 H110" stroke="#f0303e" stroke-width="9"/>`),
    "swimsuit": p(`<path d="M62 20 V52 Q62 80 100 80 Q138 80 138 52 V20" fill="none" stroke-width="12"/><path d="M52 58 Q70 86 100 86 Q130 86 148 58 Q138 104 154 146 Q128 148 116 180 H84 Q72 148 46 146 Q62 104 52 58Z" fill="#ff5fa2"/>
      <g fill="#fff" stroke="none"><circle cx="82" cy="112" r="7"/><circle cx="118" cy="112" r="7"/><circle cx="100" cy="138" r="7"/><circle cx="76" cy="144" r="6"/><circle cx="126" cy="144" r="6"/></g>`),
    "pajamas": p(`<path d="M66 18 L22 48 L36 78 L56 68 V108 H144 V68 L164 78 L178 48 L134 18 Q100 40 66 18Z" fill="#8f9bff"/><path d="M58 114 H142 L150 188 H110 L100 144 L90 188 H50Z" fill="#8f9bff"/>
      <g fill="#ffd52e" stroke="none"><circle cx="82" cy="62" r="6"/><circle cx="118" cy="84" r="6"/><circle cx="122" cy="52" r="6"/><circle cx="80" cy="92" r="6"/><circle cx="76" cy="148" r="6"/><circle cx="126" cy="160" r="6"/></g>`),
    "rocks": p(`<path d="M76 100 L98 50 L144 44 L170 92 L160 130 H80Z" fill="#a3a7b5"/><path d="M14 172 L24 118 L62 98 L100 122 L108 172Z" fill="#c0c4d0"/><path d="M100 174 L112 130 L150 116 L188 142 L186 174Z" fill="#8b8fa0"/>`),
    "trees": p(`<g transform="translate(-10 34) scale(.68)">${tree}</g><g transform="translate(74 26) scale(.7)">${tree}</g>`),
    "tree": p(tree),
    "jump high": p(`${face(100, 48, 1.1)}<path d="M82 78 H118 V124 H82Z" fill="#ff5f6d"/><path d="M82 86 L48 48 M118 86 L152 48 M88 126 L66 144 L84 158 M112 126 L134 144 L116 158" fill="none" stroke-width="10"/><path d="M60 184 H140" stroke="#a3a7b5" stroke-width="8"/><path d="M30 156 V118 M20 130 L30 116 L40 130 M170 156 V118 M160 130 L170 116 L180 130" fill="none" stroke="#22b455" stroke-width="8"/>`),
    "swim": p(`<path d="M96 104 L60 58 L24 88" fill="none" stroke="#f3c08f" stroke-width="16"/>${face(120, 88, 1.15)}<path d="M94 74 Q120 44 148 76Z" fill="#ff5f6d"/>${wave(122, "#4aa8ff")}${wave(156, "#2a7fd8")}`),
    "fly a kite": p(`<path d="M126 12 L178 56 L140 116 L92 64Z" fill="#ff5f6d"/><path d="M126 12 L140 116 M92 64 L178 56" stroke-width="4"/><path d="M140 116 Q112 128 122 146 Q126 164 74 156" fill="none" stroke-width="4"/>
      ${face(44, 124, .8)}<path d="M44 146 V170 M44 154 L74 156 M44 170 L32 190 M44 170 L56 190" fill="none" stroke-width="8"/>`),
    "robot car": p(`<rect x="34" y="92" width="132" height="40" rx="8" fill="#e6e8f0"/><path d="M24 78 H132 V92 H24Z" fill="#3f6fd1"/><path d="M144 92 V48" stroke-width="9"/><rect x="122" y="26" width="50" height="26" rx="7" fill="#c9ccd6"/><circle cx="156" cy="39" r="6" fill="#4aa8ff"/>
      <g fill="#6a6d80"><circle cx="46" cy="152" r="21"/><circle cx="100" cy="152" r="21"/><circle cx="154" cy="152" r="21"/></g><g fill="#fff"><circle cx="46" cy="152" r="6"/><circle cx="100" cy="152" r="6"/><circle cx="154" cy="152" r="6"/></g>`),
    "bus": p(`<rect x="12" y="46" width="176" height="108" rx="16" fill="#ffc21e"/><g fill="#bfeaff"><rect x="26" y="62" width="34" height="34" rx="5"/><rect x="68" y="62" width="34" height="34" rx="5"/><rect x="110" y="62" width="30" height="34" rx="5"/><rect x="150" y="62" width="28" height="66" rx="5"/></g>
      <path d="M12 114 H142" stroke-width="7"/><circle cx="54" cy="156" r="20" fill="#3b3a66"/><circle cx="142" cy="156" r="20" fill="#3b3a66"/><circle cx="54" cy="156" r="7" fill="#fff"/><circle cx="142" cy="156" r="7" fill="#fff"/>`),
    "boat": p(`<path d="M98 18 V122" stroke-width="9"/><path d="M106 24 L166 106 H106Z" fill="#fff"/><path d="M90 40 V106 H42Z" fill="#ff5f6d"/><path d="M20 122 H180 L154 164 H46Z" fill="#c9814a"/>${wave(162, "#4aa8ff")}`),
    "red dust": p(`<path d="M10 172 Q50 104 86 118 Q122 80 150 130 Q180 136 192 172Z" fill="#e2502f"/><g fill="#e2502f" stroke-width="4"><circle cx="50" cy="80" r="11"/><circle cx="92" cy="54" r="9"/><circle cx="134" cy="38" r="12"/><circle cx="164" cy="84" r="9"/><circle cx="24" cy="116" r="7"/></g>`),
    "volcano": p(`<path d="M74 62 Q64 30 82 24 Q90 4 108 18 Q132 14 128 40 Q134 52 126 62Z" fill="#ffb52e"/><path d="M10 182 L70 60 H130 L190 182Z" fill="#8a5a44"/><path d="M70 60 H130 L138 78 Q134 116 122 104 Q112 84 104 110 Q96 138 86 112 Q78 88 62 78Z" fill="#ff5a2e"/>`),
    "school": p(`<path d="M150 20 V58" /><path d="M100 24 L166 78 H34Z" fill="#ff5f6d"/><path d="M100 24 V6 L128 13 L100 20" fill="#ffd52e" stroke-width="4"/><path d="M24 78 H176 V178 H24Z" fill="#ffe3a8"/><rect x="82" y="124" width="36" height="54" fill="#9a6236"/><g fill="#bfeaff"><rect x="38" y="96" width="30" height="30"/><rect x="132" y="96" width="30" height="30"/><rect x="38" y="140" width="30" height="24"/><rect x="132" y="140" width="30" height="24"/></g><circle cx="100" cy="102" r="13" fill="#fff"/><path d="M100 95 V102 H105" stroke-width="3" fill="none"/>`),

    /* ----- Things that stand on the ground in a chase ----- */
    "block-tree": tall(`<path d="M50 110 H70 L74 238 H46Z" fill="#a9705c"/><circle cx="55" cy="70" r="50" fill="#35b56c"/><circle cx="88" cy="32" r="26" fill="#35b56c"/>`),
    "block-pine": tall(`<path d="M49 190 H71 V238 H49Z" fill="#7d4e2b"/><path d="M60 6 L94 78 H78 L106 138 H88 L116 200 H4 L32 138 H14 L42 78 H26Z" fill="#1f8f55"/>`),
    "block-cactus": tall(`<path d="M42 238 V170 H30 Q8 170 8 146 V104 Q8 92 19 92 Q30 92 30 104 V142 H42 V30 Q42 6 60 6 Q78 6 78 30 V124 H90 V84 Q90 72 101 72 Q112 72 112 84 V128 Q112 152 90 152 H78 V238Z" fill="#3fa65a"/><path d="M60 34 V60 M60 90 V116 M60 150 V176" stroke="#d3f5c0" stroke-width="4"/><circle cx="60" cy="10" r="8" fill="#ff7ac6"/>`),
    "block-snowpine": tall(`<path d="M49 190 H71 V238 H49Z" fill="#7d4e2b"/><path d="M60 6 L94 78 H78 L106 138 H88 L116 200 H4 L32 138 H14 L42 78 H26Z" fill="#3c8fa0"/><path d="M60 6 L80 48 Q60 60 40 48Z M42 80 H78 L92 110 Q60 124 28 110Z M32 140 H88 L102 170 Q60 188 18 170Z" fill="#fff" stroke-width="3"/>`),
    "block-crystal": tall(`<path d="M34 238 L8 170 L26 120 L50 160Z" fill="#7be0ff"/><path d="M86 238 L112 160 L96 104 L72 150Z" fill="#ff9ef0"/><path d="M36 238 L30 70 L60 6 L90 70 L84 238Z" fill="#b58bff"/><path d="M60 8 V236 M30 70 L60 86 L90 70" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>`),
    "block-spire": tall(`<path d="M22 238 L36 150 L28 120 L42 62 L36 40 L56 6 L82 34 L76 66 L92 118 L82 150 L100 238Z" fill="#c9552f"/><path d="M34 122 H90 M40 64 H76 M36 152 H82 M30 196 H92" stroke="#8f3417" stroke-width="6"/>`),

    /* ----- Things that tumble through the air ----- */
    "ball-acorn": round(`<path d="M24 50 Q24 102 60 114 Q96 102 96 50Z" fill="#d6954f"/><path d="M14 52 Q18 20 60 20 Q102 20 106 52Z" fill="#8a5a33"/><path d="M60 20 V6"/>`),
    "ball-weed": round(`<circle cx="60" cy="60" r="50" fill="#d8b06a"/><path d="M20 40 Q60 90 104 50 M30 96 Q50 30 96 24 M14 70 Q70 40 100 90 M50 12 Q30 60 70 108" fill="none" stroke="#8a6630"/>`),
    "ball-snow": round(`<circle cx="60" cy="60" r="50" fill="#fff"/><path d="M34 78 Q56 98 86 80 M40 36 Q50 26 62 28" fill="none" stroke="#a9cdee"/>`),
    "ball-gem": round(`<path d="M60 6 L108 44 L92 108 H28 L12 44Z" fill="#7be0ff"/><path d="M12 44 H108 M60 6 L40 44 L60 106 L80 44Z" fill="none" stroke="#fff" stroke-width="4"/>`),
    "ball-boulder": round(`<path d="M34 14 L78 8 L108 36 L112 78 L82 110 L40 108 L10 78 L12 38Z" fill="#d9623a"/><path d="M36 40 L52 50 M74 70 L90 66 M44 84 L58 90" stroke="#8f3417"/>`),

    "gate": [240, 300, `<g stroke="${INK}" stroke-width="7" stroke-linejoin="round"><path d="M22 298 V60 H48 V298Z M192 298 V60 H218 V298Z" fill="#fff"/><rect x="8" y="14" width="224" height="62" rx="10" fill="#fff"/></g>
      <g fill="${INK}"><rect x="14" y="20" width="24" height="25"/><rect x="62" y="20" width="24" height="25"/><rect x="110" y="20" width="24" height="25"/><rect x="158" y="20" width="24" height="25"/><rect x="206" y="20" width="20" height="25"/><rect x="38" y="45" width="24" height="25"/><rect x="86" y="45" width="24" height="25"/><rect x="134" y="45" width="24" height="25"/><rect x="182" y="45" width="24" height="25"/></g>`]
  });
})();
