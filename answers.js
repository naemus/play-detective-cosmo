/* More pictures for question answers, in sets.
   A picture has the same name as the answer, in small letters and without "a" or "the". */
(() => {
  const INK = Art.INK, { eyes, cheeks, smile } = Art.faces;
  const p = body => [200, 200, `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${body}</g>`];
  const line = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const at = (x, y, k, body, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${body}</g>`;
  // A flower with its middle on 0,0
  const flower = (petal, middle) => [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-22" rx="14" ry="18" fill="${petal}" transform="rotate(${a})"/>`).join("") + `<circle r="14" fill="${middle}"/>`;
  // A leaf with its stalk at 0,0, growing upwards
  const leaf = (color, vein) => `${line("M0 0 V-34", "#7d8f3a", 9)}<path d="M0 -26 Q-54 -50 -44 -104 Q-32 -140 0 -164 Q32 -140 44 -104 Q54 -50 0 -26Z" fill="${color}"/>${line("M0 -30 V-140 M0 -56 L-26 -78 M0 -56 L26 -78 M0 -86 L-25 -108 M0 -86 L25 -108 M0 -114 L-15 -128 M0 -114 L15 -128", vein, 5)}`;

  // One of the things Zib takes, as big as an answer card
  const prize = name => [200, 200, Art.svg("prize-" + name).replace("<svg ", `<svg x="5" y="5" `).replace(/width="\d+" height="\d+"/, 'width="190" height="190"')];
  const wheel = (x, y, k) => at(x, y, k, `<circle r="40" fill="#3b3a66"/><circle r="24" fill="#dfe5f7"/>${line("M0 -20 V20 M-20 0 H20 M-14 -14 L14 14 M14 -14 L-14 14", "#8d97bd", 5)}<circle r="8" fill="#ffc21e"/>`);
  // A small car, 180 wide, with its wheels on y = 0
  const car = (color, dark) => `<path d="M-46 -52 Q-36 -92 -8 -92 H22 Q46 -92 58 -52Z" fill="${color}"/><path flat="" stroke="none" d="M-34 -54 Q-28 -81 -8 -81 H2 V-54Z M11 -54 V-81 H22 Q37 -80 45 -54Z" fill="#bfeaff"/>
    <path d="M-88 -20 V-42 Q-86 -56 -66 -58 H62 Q88 -56 90 -36 V-20 Q90 -12 82 -12 H-80 Q-88 -12 -88 -20Z" fill="${color}"/>${line("M6 -52 V-18 M14 -42 H24", dark, 4)}<circle cx="82" cy="-40" r="7" fill="#fff3a8" stroke-width="3"/><path d="M-88 -44 H-80 V-32 H-88Z" fill="#ff5f6d" stroke-width="2"/>${wheel(-48, -16, .5)}${wheel(50, -16, .5)}`;
  // One boot, facing right, with its heel at 0,0
  const boot = (color, dark) => `<path d="M0 -10 V-112 H54 V-58 Q58 -46 84 -42 Q108 -36 108 -10Z" fill="${color}"/><path d="M-4 -12 H112 V2 Q112 6 106 6 H46 V0 H34 V6 H2 Q-4 6 -4 0Z" fill="${dark}"/><rect x="-6" y="-120" width="66" height="20" rx="9" fill="#ffe08a"/>${line("M36 -76 H54 M36 -60 H56", "#fff", 6)}`;
  // One running shoe, facing right, with its heel at 0,0
  const shoe = (color, dark) => `<path d="M2 -12 Q-6 -40 4 -60 Q20 -52 38 -62 Q54 -36 88 -34 Q112 -30 112 -10Z" fill="${color}"/><path d="M-2 -14 H114 V-4 Q114 4 106 4 H8 Q-2 4 -2 -4Z" fill="#fff"/><path flat="" stroke="none" d="M86 -31 Q108 -28 109 -17 H84 Q80 -26 86 -31Z" fill="#fff"/>${line("M40 -44 L54 -52 M50 -34 L64 -42 M62 -28 L74 -36", "#fff", 5)}${line("M12 -30 Q26 -22 46 -20", dark, 6)}`;

  // A wrapped sweet with its middle on 0,0
  const sweet = (color, stripe) => `<path d="M-30 0 L-62 -24 Q-54 0 -62 24Z M30 0 L62 -24 Q54 0 62 24Z" fill="${color}"/><circle r="36" fill="${color}"/>${line("M-14 -29 Q2 0 -14 29 M12 -30 Q28 0 12 30", stripe, 9)}`;
  // A long leaf that bends over, starting at 0,0 and pointing right
  const blade = color => `<path d="M0 6 Q10 -44 52 -46 Q80 -44 88 -8 Q68 -28 48 -26 Q22 -22 10 8Z" fill="${color}" stroke-width="4"/>`;
  // A stalk of cane, growing up from 0,0
  const cane = (h, color) => `<path d="M-12 0 V${-h} Q0 ${-h - 8} 12 ${-h} V0 Q0 6 -12 0Z" fill="${color}"/>${[0.24, 0.5, 0.76].map(k => line(`M-11 ${-h * k} Q0 ${-h * k + 5} 11 ${-h * k}`, "#8a4f7d", 6)).join("")}`;
  // An apple with its middle on x, y, about 100 wide
  const apple = (x, y, k, color) => at(x, y, k, `${line("M0 -32 Q0 -50 10 -58", "#7d4f30", 6)}<path d="M4 -42 Q14 -66 42 -58 Q34 -36 4 -42Z" fill="#4cc552" stroke-width="4"/><path d="M0 -32 Q-22 -48 -42 -30 Q-58 -8 -42 24 Q-26 52 -8 46 Q0 42 8 46 Q26 52 42 24 Q58 -8 42 -30 Q22 -48 0 -32Z" fill="${color}"/>`);

  // A splash of paint, the same shape as the red, green and pink ones
  const splash = "M46 60 Q62 18 104 30 Q150 16 166 62 Q194 104 156 138 Q136 182 94 166 Q44 172 38 124 Q12 92 46 60Z";
  const paint = color => p(`<path d="${splash}" fill="${color}"/>`);
  // A thermometer with a face. up: how full it is, from 0 to 1
  const glass = (up, color, mouth) => `<path d="M42 122 V38 Q42 14 66 14 Q90 14 90 38 V122 Q108 134 108 154 Q106 190 66 190 Q26 190 24 154 Q24 134 42 122Z" fill="#eef3ff"/>
    <path flat="" stroke="none" d="M56 140 V${128 - up * 96} Q56 ${120 - up * 96} 66 ${120 - up * 96} Q76 ${120 - up * 96} 76 ${128 - up * 96} V140Z" fill="${color}"/><circle cx="66" cy="153" r="30" fill="${color}"/>
    ${line("M90 48 H80 M90 70 H80 M90 92 H80", "#8d97bd", 5)}${at(66, 153, .95, Art.faces.eyes(-4, 11) + mouth)}`;
  const happy = smile(8, 6), wobble = line("M-9 12 l4.500 -4 l4.500 4 l4.500 -4 l4.500 4", INK, 3), phew = `<ellipse cx="0" cy="12" rx="6" ry="5" fill="#7a2036" stroke-width="2.500"/>`;
  const sun = (x, y, r, color) => `<g>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => at(x, y, 1, line(`M0 ${-r - 9} V${-r - 18}`, color, 8), a)).join("")}<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/></g>`;
  const flake = (x, y, r) => at(x, y, 1, [0, 60, 120].map(a => `<g transform="rotate(${a})">${line(`M0 ${-r} V${r} M${-r * .3} ${-r * .82} L0 ${-r * .52} L${r * .3} ${-r * .82} M${-r * .3} ${r * .82} L0 ${r * .52} L${r * .3} ${r * .82}`, "#58b8f5", Math.max(4, r / 5.5))}</g>`).join(""));
  const flame = (x, y, k) => at(x, y, k, `<path d="M0 40 Q-34 38 -30 4 Q-28 -14 -14 -24 Q-14 -10 -6 -8 Q-10 -36 12 -54 Q10 -32 24 -18 Q38 -2 32 18 Q26 40 0 40Z" fill="#ff7a2e"/><path flat="" stroke="none" d="M2 34 Q-16 32 -14 12 Q-10 2 -2 -6 Q0 6 8 6 Q20 14 16 24 Q12 34 2 34Z" fill="#ffd52e"/>`);

  Art.add({
    /* ----- Animals and nature ----- */
    "cat": p(`${line("M144 164 Q186 168 180 128 Q176 104 158 110", "#7d6bb0", 22)}${line("M144 164 Q186 168 180 128 Q176 104 158 110", "#a99be0", 15)}
      <path d="M60 184 Q46 130 78 104 H122 Q154 130 142 184Z" fill="#a99be0"/><path d="M80 182 Q76 132 100 122 Q124 132 120 182Z" fill="#fff"/>
      <ellipse cx="78" cy="182" rx="19" ry="11" fill="#fff"/><ellipse cx="122" cy="182" rx="19" ry="11" fill="#fff"/>
      <path d="M52 62 L50 12 Q54 8 60 12 L92 34Z M148 62 L150 12 Q146 8 140 12 L108 34Z" fill="#a99be0"/><path flat="" stroke="none" d="M60 46 L60 24 L78 37Z M140 46 L140 24 L122 37Z" fill="#ffb3cf"/>
      <path d="M100 24 Q152 24 154 72 Q152 118 100 118 Q48 118 46 72 Q48 24 100 24Z" fill="#a99be0"/>${line("M100 30 V46 M84 32 L87 45 M116 32 L113 45", "#7d6bb0", 6)}
      <ellipse flat="" stroke="none" cx="100" cy="94" rx="24" ry="17" fill="#fff"/>${at(100, 72, 1.25, eyes(-1, 19) + cheeks(15, 31) + `<path d="M-6 10 H6 L0 17Z" fill="#ff7fa8" stroke-width="2"/>` + smile(20, 6))}
      ${line("M56 88 L30 82 M56 98 L32 102 M144 88 L170 82 M144 98 L168 102", "#6b5a9c", 3.5)}`),
    "bird": p(`<path d="M46 122 L8 104 Q6 122 24 132 L10 142 Q26 154 56 146Z" fill="#2f86d6"/>${line("M94 164 V188 M94 188 H80 M94 188 H108 M118 162 V188 M118 188 H104 M118 188 H132", "#e88a2a", 6)}
      <path d="M36 128 Q50 96 80 82 Q78 30 124 28 Q166 30 166 74 Q170 104 158 130 Q142 168 98 168 Q52 166 36 128Z" fill="#4aa8ff"/><path flat="" stroke="none" d="M152 100 Q158 124 140 146 Q122 162 98 162 Q84 138 104 118 Q124 100 152 100Z" fill="#ffe2a8"/>
      <path d="M46 122 Q70 98 104 108 Q110 142 74 148 Q58 146 46 122Z" fill="#2f86d6"/>${line("M66 134 Q80 136 92 126", "#7cc4ff", 5)}
      <path d="M156 66 L190 78 L156 90 Q148 78 156 66Z" fill="#ffb52e"/><path d="M118 28 Q108 12 118 6 Q128 12 126 26 Q134 12 144 16 Q144 26 132 32Z" fill="#2f86d6"/>
      ${at(131, 68, 1.35, Art.faces.eye(0, 0))}<ellipse flat="" stroke="none" cx="128" cy="92" rx="9" ry="6" fill="#ff8fb0" opacity=".7"/>`),
    "bee": p(`<path d="M92 72 Q56 58 62 28 Q72 8 96 22 Q114 38 108 72Z" fill="#dff4ff"/><path d="M104 74 Q100 34 128 20 Q154 16 154 42 Q150 66 116 80Z" fill="#dff4ff"/><path d="M22 118 L4 126 L22 134Z" fill="#3a3558"/>
      <path d="M18 124 Q24 74 92 72 Q150 72 152 122 Q150 170 92 172 Q28 172 18 124Z" fill="#ffcf2e"/><path flat="" stroke="none" d="M42 88 Q54 78 66 75 Q54 122 66 169 Q52 166 42 158 Q32 124 42 88Z M86 72 Q98 71 108 73 Q96 122 108 171 Q98 172 86 172 Q76 122 86 72Z" fill="#3a3558"/>
      ${line("M134 82 Q134 56 122 50 M158 82 Q166 58 178 58", "#3a3558", 6)}<circle cx="122" cy="48" r="7" fill="#3a3558"/><circle cx="179" cy="57" r="7" fill="#3a3558"/><circle cx="148" cy="118" r="42" fill="#ffdc5c"/>${at(150, 116, 1.05, eyes(-3, 15) + cheeks(12, 25) + smile(12, 7))}`),
    "leaf": p(at(76, 188, 1.06, leaf("#4cc552", "#2f9448"), 14)),
    "leaves": p(at(94, 182, .66, leaf("#8fd14a", "#5da02e"), -44) + at(106, 182, .66, leaf("#2fae78", "#1f8359"), 44) + at(100, 188, 1.02, leaf("#4cc552", "#2f9448"))),
    "flowers": p(`${line("M100 188 V80 M98 188 Q60 160 52 112 M102 188 Q140 160 150 108", "#3f9f52", 8)}<path d="M96 176 Q58 182 46 156 Q80 146 96 176Z M104 176 Q142 182 154 156 Q120 146 104 176Z" fill="#4cc552"/>
      ${at(48, 92, 1, flower("#ff8fc8", "#ffd52e"))}${at(153, 88, 1, flower("#b58bff", "#ffd52e"), 20)}${at(100, 54, 1.1, flower("#ff6b6b", "#ffe887"), 10)}`),
    "wave": p(`<path d="M8 180 V136 Q22 44 104 26 Q170 18 186 74 Q188 100 166 100 Q164 72 138 72 Q104 76 112 112 Q122 142 192 144 V180 Q190 188 182 188 H18 Q8 188 8 180Z" fill="#3f9fee"/>
      ${line("M30 142 Q42 80 100 56 M52 154 Q58 108 92 86 M80 160 Q78 138 88 122", "#a5dcff", 7)}<path d="M104 26 Q170 18 186 74 Q194 92 180 104 Q170 112 162 100 Q150 104 148 90 Q134 90 136 76 Q118 74 118 60 Q100 58 98 44 Q92 32 104 26Z" fill="#fff"/>
      <path d="M8 172 q20 -20 40 -4 q22 -18 44 -2 q22 -16 44 0 q24 -18 56 -2 V180 Q190 188 182 188 H18 Q8 188 8 180Z" fill="#fff"/>`),

    /* ----- Things ----- */
    "hat": prize("hat"),
    "crown": prize("crown"),
    "drum": prize("drum"),
    "shoe": p(at(18, 142, 1.45, shoe("#4aa8ff", "#1f6fc9"))),
    "shoes": p(at(20, 104, 1, shoe("#4aa8ff", "#1f6fc9")) + at(60, 172, 1.08, shoe("#4aa8ff", "#1f6fc9"))),
    "boot": p(at(36, 172, 1.24, boot("#ff7a4a", "#8a4a34"))),
    "boots": p(at(12, 138, .94, boot("#ff7a4a", "#8a4a34")) + at(72, 180, 1.02, boot("#ff7a4a", "#8a4a34"))),
    "kite": p(`<path d="M116 10 L178 66 L120 138 L58 70Z" fill="#ff5f6d"/><path flat="" stroke="none" d="M116 14 L174 66 L118 68Z M118 70 L120 133 L62 71Z" fill="#ffd52e"/>${line("M116 12 L120 136 M60 70 L176 66", INK, 4)}${line("M120 138 Q140 166 104 164 Q66 156 70 180 Q48 196 24 178", "#5b62a8", 5)}
      <path d="M116 162 L104 152 L102 176Z M116 162 L130 152 L128 176Z" fill="#4aa8ff" stroke-width="3"/><path d="M68 174 L52 166 L56 190Z M68 174 L82 162 L84 186Z" fill="#5cc96d" stroke-width="3"/>`),
    "car": p(at(100, 160, 1.04, car("#ff5f6d", "#c4384c"))),
    "cars": p(at(82, 92, .8, car("#4aa8ff", "#1f6fc9")) + at(112, 178, .88, car("#ff5f6d", "#c4384c"))),
    "wheels": p(wheel(66, 82, 1.42) + wheel(138, 128, 1.32)),
    "lighthouse": p(`<path d="M34 186 Q38 152 72 150 H130 Q164 152 168 186Z" fill="#a3a7b5"/><g fill="#ffe887" stroke="none" opacity=".8"><path flat="" d="M112 42 L192 20 V74 L112 54Z M88 42 L8 20 V74 L88 54Z"/></g><path d="M66 160 L78 66 H122 L134 160Z" fill="#fff"/><path flat="" stroke="none" d="M76 86 H124.500 L127.500 108 H73Z M70 130 H130 L133 153 H67.500Z" fill="#ff5f6d"/>
      <path d="M90 160 V142 A10 10 0 0 1 110 142 V160Z" fill="#7d4f30"/><rect x="68" y="58" width="64" height="12" rx="4" fill="#5b62a8"/><rect x="82" y="32" width="36" height="28" fill="#ffd52e"/>${line("M100 34 V58", "#5b62a8", 4)}<path d="M76 34 Q80 10 100 8 Q120 10 124 34Z" fill="#ff5f6d"/>`),

    /* ----- Food and drink ----- */
    "bread": p(`<path d="M22 84 Q8 40 56 36 H146 Q192 40 178 84 L172 92 V158 Q172 168 162 168 H38 Q28 168 28 158 V92Z" fill="#d98f45"/><path d="M36 84 Q24 52 58 50 H112 Q148 52 136 84 L130 92 V150 Q130 156 124 156 H48 Q42 156 42 150 V92Z" fill="#ffe9bd"/>
      ${line("M150 58 Q166 66 160 84 M154 104 V146", "#b56a2a", 6)}<g fill="#eec98a" stroke="none"><circle cx="66" cy="78" r="5"/><circle cx="102" cy="72" r="4"/><circle cx="88" cy="104" r="5"/><circle cx="62" cy="128" r="4"/><circle cx="110" cy="132" r="5"/></g>`),
    "milk": p(`<path d="M22 84 L48 44 H104 L124 84 V178 Q124 184 118 184 H28 Q22 184 22 178Z" fill="#fff"/><path d="M48 22 H104 V46 H48Z" fill="#4aa8ff"/><path d="M22 84 L48 44 H104 L124 84Z" fill="#7cc4ff"/><path d="M22 118 Q48 100 73 118 T124 118 V156 Q98 172 73 156 T22 156Z" fill="#4aa8ff"/>
      <path d="M116 96 H184 L176 178 Q175 186 168 186 H132 Q125 186 124 178Z" fill="#dff4ff"/><path flat="" stroke="none" d="M122.500 116 H177.500 L171.500 176 Q171 181 166 181 H134 Q129.500 181 128.500 176Z" fill="#fff"/>${line("M137 128 L140 164", "#dfe5f7", 6)}`),
    "tea": p(`<ellipse cx="92" cy="168" rx="82" ry="17" fill="#ffd0e4"/>${line("M146 94 Q186 86 182 116 Q176 142 136 140", "#ff8fc8", 13)}<path d="M28 82 H152 Q152 162 92 162 Q32 162 28 82Z" fill="#ff8fc8"/><ellipse cx="90" cy="82" rx="62" ry="17" fill="#fff"/><ellipse flat="" stroke="none" cx="90" cy="84" rx="52" ry="11.500" fill="#b5622a"/>
      ${line("M62 56 q-12 -12 0 -24 t0 -22 M92 56 q-12 -12 0 -24 t0 -22 M122 56 q-12 -12 0 -24 t0 -22", "#b9c3e6", 7)}<g fill="#fff" stroke="none"><circle cx="60" cy="122" r="7"/><circle cx="92" cy="134" r="7"/><circle cx="124" cy="120" r="7"/></g>`),
    "candy": p(at(74, 58, 1, sweet("#ff5f8f", "#fff"), -16) + at(126, 142, 1.02, sweet("#4aa8ff", "#fff"), 14) + `${line("M44 122 L30 188", "#fff", 9)}${line("M44 122 L30 188", "#c9cfe8", 5)}<circle cx="48" cy="118" r="27" fill="#ffc21e"/>${line("M48 118 q8 -8 12 2 q0 14 -14 12 q-16 -4 -12 -20 q8 -14 24 -8", "#fff", 5)}`),
    "sugar cane": p(`${at(100, 66, .86, blade("#2f9e4f"), -34)}<g transform="translate(100 66) scale(-1 1)">${at(0, 0, .86, blade("#2f9e4f"), -34)}</g>${at(100, 184, 1, cane(122, "#c3d95a"))}${at(62, 188, 1, cane(98, "#b3cf4e"), -7)}${at(138, 188, 1, cane(98, "#b3cf4e"), 7)}
      <g transform="translate(52 88) scale(-1 1)">${at(0, 0, .52, blade("#4cc552"))}</g>${at(148, 88, .52, blade("#4cc552"))}${at(62, 88, .5, blade("#5fd066"), -50)}<g transform="translate(138 88) scale(-1 1)">${at(0, 0, .5, blade("#5fd066"), -50)}</g>`),
    "cup": p(`${line("M136 74 Q184 66 182 106 Q178 144 128 142", "#35b38a", 15)}<path d="M36 40 H144 L136 172 Q135 184 124 184 H56 Q45 184 44 172Z" fill="#4fd0a4"/><ellipse cx="90" cy="42" rx="55" ry="15" fill="#c8f5e4"/><ellipse flat="" stroke="none" cx="90" cy="44" rx="45" ry="9.500" fill="#2f9a78"/><path d="M90 88 L97 104 L114 105 L101 116 L106 133 L90 123 L74 133 L79 116 L66 105 L83 104Z" fill="#ffe14d" stroke-width="4"/>`),
    "juice": p(`${line("M104 64 L124 16 L158 10", "#ff5f8f", 11)}<path d="M42 54 H146 L134 176 Q133 186 122 186 H66 Q55 186 54 176Z" fill="#dff4ff"/><path flat="" stroke="none" d="M50 82 H138 L129 174 Q128 180 121 180 H67 Q60 180 59 174Z" fill="#ff9d2e"/>${line("M68 98 L74 156", "#ffd08a", 8)}
      <circle cx="146" cy="66" r="31" fill="#ffb52e"/><circle flat="" stroke="none" cx="146" cy="66" r="23" fill="#ffe3a0"/>${line("M146 46 V86 M129 56 L163 76 M129 76 L163 56", "#ff9d2e", 4)}`),
    "apple": p(apple(100, 112, 1.5, "#f0404c")),
    "apples": p(apple(62, 82, .98, "#6fcf4a") + apple(134, 88, .98, "#ffc93c") + apple(98, 138, 1.02, "#f0404c")),

    /* ----- Colours, hot and cold ----- */
    "blue": paint("#3f8ff5"),
    "yellow": paint("#ffd52e"),
    "orange": paint("#ff9030"),
    "purple": paint("#9b5de5"),
    "brown": paint("#96603a"),
    "black": paint("#2d2b3a"),
    "white": p(`<path flat="" stroke="none" d="${splash}" transform="translate(100 98) scale(1.12) translate(-100 -98)" fill="#c3cbe8"/><path d="${splash}" fill="#fff"/>`),
    "black and white": p(`<path flat="" stroke="none" d="${splash}" transform="translate(100 98) scale(1.12) translate(-100 -98)" fill="#c3cbe8"/><path d="${splash}" fill="#fff"/><path d="M104 30 Q62 18 46 60 Q12 92 38 124 Q44 172 94 166 Q114 132 94 98 Q80 62 104 30Z" fill="#2d2b3a"/>`),
    "blue-green": paint("#35c4c0"),
    "dark green": paint("#1f6b45"),
    "a bit pink": paint("#ffd0dc"),
    "very cold": p(glass(.12, "#4aa8ff", wobble) + flake(148, 48, 34) + flake(150, 122, 27) + flake(174, 172, 16)),
    "cold": p(glass(.3, "#5cb8ff", wobble) + flake(148, 84, 36)),
    "warm": p(glass(.56, "#ffb02e", happy) + sun(148, 84, 20, "#ffd052")),
    "hot": p(glass(.8, "#ff6a4a", phew) + sun(146, 84, 27, "#ffb52e")),
    "very hot": p(glass(1, "#ee3d3d", phew) + sun(152, 48, 21, "#ffb52e") + flame(150, 142, .98))
  });
})();
