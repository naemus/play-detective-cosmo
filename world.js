/* The world tour: a drawing for each place, and the pictures for its answers.
   Every place is a little floating island with something famous on it. */
(() => {
  const INK = Art.INK, { eye, eyes, cheeks, smile, nose, both } = Art.faces;
  const p = body => [200, 200, `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g>`];
  const head = body => [200, 200, `<g transform="translate(100 104) scale(2.05)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g>`];
  const isle = (top, soil, body) => p(`<path d="M15 152 Q26 176 58 182 Q78 198 100 196 Q124 198 142 182 Q174 176 185 152Z" fill="${soil}"/><ellipse cx="100" cy="152" rx="86" ry="19" fill="${top}"/>${body}`);
  const puff = (x, y, r, color, k = 0.55) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x + r * 0.62}" cy="${y - r * 0.62}" r="${r * k}" fill="${color}"/>`;
  const line = (d, color, wide) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}"/>`;

  /* ---------- Animals, drawn once and used in several places ---------- */

  const giraffe = `
    <path d="M70 196 L84 74 H112 L128 196Z" fill="#ffcf70"/>
    <g fill="#c98440" stroke="none"><path d="M84 104 l14 -4 4 14 -16 4z M100 128 l16 -2 4 16 -18 0z M78 140 l14 -2 4 16 -18 4z M100 158 l20 0 4 20 -20 0z M76 174 l16 0 2 20 -20 0z"/></g>
    <path d="M86 34 V14 M108 34 V14" stroke="#c98440" stroke-width="7"/><circle cx="86" cy="13" r="6" fill="#8a5a33"/><circle cx="108" cy="13" r="6" fill="#8a5a33"/>
    <path d="M66 46 Q44 32 38 44 Q42 58 66 56Z M130 46 Q152 32 158 44 Q154 58 130 56Z" fill="#ffcf70"/>
    <path d="M97 26 Q134 26 132 58 Q130 100 97 100 Q64 100 62 58 Q60 26 97 26Z" fill="#ffcf70"/><ellipse cx="97" cy="84" rx="28" ry="19" fill="#fff0cf"/>
    <g transform="translate(97 56)">${eyes(0, 18)}${cheeks(18, 26)}</g><path d="M88 78 v3 M106 78 v3" stroke-width="5"/>${`<g transform="translate(97 0)">${smile(89, 9)}</g>`}`;
  const kangaroo = `
    <path d="M136 168 Q178 182 190 150" fill="none" stroke="#a8623a" stroke-width="20"/><path d="M136 168 Q178 182 190 150" fill="none" stroke="#d98c56" stroke-width="15"/>
    <ellipse cx="76" cy="186" rx="26" ry="10" fill="#d98c56"/><ellipse cx="126" cy="186" rx="26" ry="10" fill="#d98c56"/>
    <path d="M100 74 Q138 84 146 140 Q148 184 100 184 Q52 184 54 140 Q62 84 100 74Z" fill="#d98c56"/><path d="M100 96 Q124 106 126 144 Q124 176 100 176 Q76 176 74 144 Q76 106 100 96Z" fill="#ffe6c9"/>
    <path d="M78 34 Q62 0 74 -2 Q90 2 94 30Z M122 34 Q138 0 126 -2 Q110 2 106 30Z" fill="#d98c56" transform="translate(0 6)"/>
    <ellipse cx="100" cy="60" rx="34" ry="30" fill="#d98c56"/><ellipse cx="100" cy="74" rx="19" ry="13" fill="#ffe6c9"/><g transform="translate(100 56)">${eyes(-2, 17)}${cheeks(12, 25)}${nose(12)}${smile(18, 5)}</g>
    <circle cx="100" cy="128" r="17" fill="#e8a06c"/><path d="M88 116 L84 100 L96 111Z M112 116 L116 100 L104 111Z" fill="#e8a06c"/><g transform="translate(100 126) scale(.6)">${eyes(0, 11)}${nose(11)}</g>
    <path d="M70 136 Q100 150 130 136 Q134 172 100 174 Q66 172 70 136Z" fill="#f4bd8c"/>`;
  const lion = `<g fill="#e58a3a">${[0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => `<circle cx="0" cy="-29" r="14" transform="rotate(${a})"/>`).join("")}</g><circle r="31" fill="#e58a3a" stroke="none"/>
    <circle cx="-23" cy="-22" r="8" fill="#ffc766"/><circle cx="23" cy="-22" r="8" fill="#ffc766"/><ellipse cx="0" cy="1" rx="30" ry="27" fill="#ffc766"/><ellipse cx="0" cy="14" rx="15" ry="11" fill="#fff"/>
    ${eyes(-4, 13)}${cheeks(10, 21)}${nose(9)}${smile(15, 5)}`;
  const elephant = `<g fill="#a9b6d6">${both("M-22 -20 Q-52 -34 -47 2 Q-42 26 -22 14Z")}</g><g fill="#ffc4d6" stroke="none">${both("M-27 -14 Q-43 -20 -41 2 Q-37 16 -27 9Z")}</g>
    <path d="M0 -32 Q31 -32 30 0 Q28 16 14 18 Q12 34 22 34 Q30 32 28 26 Q38 24 38 32 Q36 46 20 46 Q-4 46 -8 18 Q-30 16 -30 0 Q-31 -32 0 -32Z" fill="#b7c3e0"/>
    <path d="M-4 22 Q4 24 13 22 M-1 31 Q6 32 13 29" fill="none" stroke="#8793b8" stroke-width="2.5"/><path d="M-18 15 Q-24 26 -14 28 Q-10 24 -10 17Z" fill="#fff"/>${eyes(-6, 14)}${cheeks(6, 22)}`;
  const zebra = `<g fill="#fff">${both("M-16 -24 Q-26 -46 -18 -46 Q-8 -42 -6 -28Z")}</g><path d="M-9 -26 Q-10 -46 0 -47 Q10 -46 9 -26Z" fill="#45426b"/>
    <path d="M0 -31 Q29 -31 27 -4 Q24 18 19 28 Q14 42 0 42 Q-14 42 -19 28 Q-24 18 -27 -4 Q-29 -31 0 -31Z" fill="#fff"/>
    <g fill="#45426b" stroke="none">${both("M-26 -14 L-12 -18 L-26 -7Z")}${both("M-26 4 L-13 7 L-24 13Z")}${both("M-15 -29 L-7 -19 L-7 -31Z")}</g>
    <path d="M0 18 Q20 16 18 30 Q14 43 0 43 Q-14 43 -18 30 Q-20 16 0 18Z" fill="#7b78a3"/>${eyes(-5, 14)}<path d="M-7 26 v2 M7 26 v2" stroke-width="4"/>${smile(33, 6)}`;
  const smallPenguin = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="-9" cy="58" rx="10" ry="5" fill="#ffa52e"/><ellipse cx="9" cy="58" rx="10" ry="5" fill="#ffa52e"/><ellipse cx="0" cy="26" rx="27" ry="33" fill="#4a66b3"/><path d="M0 4 Q20 -2 18 28 Q18 54 0 54 Q-18 54 -18 28 Q-20 -2 0 4Z" fill="#fff" stroke="none"/><g transform="translate(0 16) scale(.75)">${eyes(0, 12)}</g><path d="M-6 21 H6 L0 28Z" fill="#ffa52e" stroke-width="3"/></g>`;
  const acacia = (x, y, k, green = "#7cc060") => `<g transform="translate(${x} ${y}) scale(${k})">${line("M0 0 Q-2 -34 -20 -52 M-1 -24 Q8 -44 24 -54", "#a8704a", 8)}<ellipse cx="0" cy="-60" rx="50" ry="15" fill="${green}"/><ellipse cx="6" cy="-72" rx="30" ry="11" fill="${green}"/></g>`;

  const places = {
    egypt: isle("#ffdf94", "#e0a860", `<path d="M128 72 L172 152 H84Z" fill="#f3bf62"/><path d="M128 72 L172 152 H134Z" fill="#d99a45" stroke="none"/><path d="M78 30 L146 158 H12Z" fill="#ffd27a"/><path d="M78 30 L146 158 H92Z" fill="#e5a850" stroke="none"/>
      ${line("M44 98 H90 M31 124 H92 M62 66 H84", "#d99a45", 4)}<path d="M70 158 V142 Q78 132 86 142 V158Z" fill="#a8703a"/>${line("M164 158 Q160 138 166 122", "#b07a4a", 7)}<g fill="#58bf62" transform="translate(166 120)">${both("M0 0 Q-14 -14 -24 4 Q-10 -2 0 4Z")}<path d="M0 2 Q-8 -20 0 -22 Q8 -20 0 2Z"/></g>`),
    rainforest: isle("#5cc96d", "#a9745a", `${line("M58 154 V92 M104 156 V70 M148 154 V98", "#a9705c", 11)}${puff(56, 80, 32, "#45bd7a")}${puff(146, 88, 31, "#58c95f")}${puff(100, 54, 38, "#2fae78")}
      ${line("M78 82 Q84 116 122 86", "#7ddc7a", 5)}<path d="M112 116 Q124 100 138 112 Q144 124 134 136 Q116 138 112 116Z" fill="#f0505c"/><path d="M118 134 L112 154 L126 138Z" fill="#4aa8ff"/><path d="M136 110 Q152 110 148 124 Q142 126 136 120Z" fill="#ffc21e"/>${eye(130, 114, 0.5)}
      <g fill="#8fd6ff" stroke="none"><path d="M24 40 q-6 10 0 13 q6 -3 0 -13z M172 34 q-6 10 0 13 q6 -3 0 -13z M36 112 q-5 9 0 12 q5 -3 0 -12z M178 116 q-5 9 0 12 q5 -3 0 -12z"/></g>`),
    antarctica: isle("#ffffff", "#8fc4ee", `<path d="M22 152 L48 88 L70 106 L98 34 L126 92 L144 74 L176 152Z" fill="#dff3ff"/><path d="M98 34 L126 92 L118 152 H86 L104 100Z" fill="#a9daf7" stroke="none"/><path d="M48 88 L58 98 L52 152 H36Z M144 74 L160 112 L156 152 H140Z" fill="#b9e2fa" stroke="none"/>${smallPenguin(66, 104, 0.92)}${smallPenguin(130, 120, 0.68)}`),
    china: isle("#7ccf7a", "#b98563", `<path d="M20 152 Q50 78 92 108 Q132 50 182 150Z" fill="#69bf74"/><path d="M14 152 Q40 116 74 128 Q112 140 134 100 L150 106 Q124 164 74 150 Q48 142 34 160Z" fill="#e3c79c"/>${line("M30 146 v-8 M46 134 v-9 M62 130 v-9 M80 132 v-9 M98 131 v-10 M114 121 v-10", "#c9a873", 6)}
      <path d="M124 108 V56 H174 V122 Q150 132 124 108Z" fill="#edd3a9"/><path d="M116 58 V40 H128 V50 H142 V40 H156 V50 H170 V40 H182 V58Z" fill="#edd3a9"/><path d="M140 100 V84 Q149 74 158 84 V104Z" fill="#8a5f42"/>`),
    australia: isle("#f0a35e", "#c4643c", `<path d="M22 146 Q28 100 62 98 Q110 84 150 100 Q178 108 180 146Z" fill="#e2703f"/>${line("M52 110 Q46 124 48 138 M84 104 Q80 118 82 130 M160 112 Q164 126 162 138", "#b84f2a", 4)}<g transform="translate(44 20) scale(.72)">${kangaroo}</g>`),
    england: isle("#7ccf7a", "#b98563", `${puff(48, 122, 19, "#45bd7a")}${line("M48 138 V152", "#a9705c", 7)}<path d="M76 154 V62 H124 V154Z" fill="#f2cf8d"/>${line("M88 108 V146 M100 108 V146 M112 108 V146", "#cf9f58", 5)}<path d="M70 54 H130 V104 H70Z" fill="#ffdf9f"/><circle cx="100" cy="79" r="19" fill="#fff"/>${line("M100 79 V67 M100 79 L108 84", INK, 4)}
      <path d="M72 54 L84 32 H116 L128 54Z" fill="#7a8fb5"/><path d="M88 32 L100 4 L112 32Z" fill="#7a8fb5"/>
      <g transform="translate(130 112)"><rect x="0" y="0" width="50" height="40" rx="7" fill="#f0404e"/><g fill="#dff4ff" stroke-width="3"><rect x="6" y="6" width="38" height="10" rx="3"/><rect x="6" y="21" width="24" height="9" rx="3"/></g><circle cx="13" cy="41" r="6" fill="#3b3a66"/><circle cx="37" cy="41" r="6" fill="#3b3a66"/></g>`),
    france: isle("#8fd67e", "#b98563", `${puff(38, 128, 16, "#f58fcb")}${line("M38 142 V154", "#a9705c", 6)}${puff(160, 126, 17, "#45bd7a")}${line("M160 142 V154", "#a9705c", 6)}
      <path d="M100 8 L107 56 Q112 116 148 156 H122 Q116 130 100 130 Q84 130 78 156 H52 Q88 116 93 56Z" fill="#c98f68"/>${line("M93 62 L112 88 M107 62 L88 88 M88 90 L116 114 M112 90 L84 114", "#9c6545", 4)}<rect x="84" y="82" width="32" height="8" rx="3" fill="#dba67e"/><rect x="74" y="114" width="52" height="9" rx="3" fill="#dba67e"/><rect x="91" y="50" width="18" height="7" rx="3" fill="#dba67e"/>${line("M100 8 V2", "#9c6545", 5)}`),
    usa: isle("#8fd6f7", "#5c9fd6", `<g transform="translate(8 14) scale(.92)"><path d="M62 156 L68 126 H132 L138 156Z" fill="#e8cfa6"/><path d="M74 126 V112 H126 V126Z" fill="#f5e0bd"/>
      <path d="M124 60 Q138 44 140 28" fill="none" stroke="#4fa890" stroke-width="17"/><path d="M124 60 Q138 44 140 28" fill="none" stroke="#83d6bd" stroke-width="13"/><path d="M131 26 H151 L146 14 H136Z" fill="#ffc21e"/><path d="M141 14 Q130 6 141 -6 Q152 6 141 14Z" fill="#ff9d3c" transform="translate(0 4)"/>
      <path d="M80 60 Q100 50 124 60 L130 112 H70Z" fill="#83d6bd"/>${line("M90 68 Q84 90 86 108 M102 72 Q104 92 102 108 M114 70 Q120 92 117 108", "#4fa890", 4)}<rect x="68" y="74" width="20" height="27" rx="3" fill="#a9ecd8" transform="rotate(-10 78 88)"/>
      <g fill="#83d6bd"><path d="M78 30 L62 16 L82 20Z M86 22 L78 2 L94 14Z M97 18 L101 -2 L106 18Z M110 21 L122 6 L117 26Z" transform="translate(0 6)"/></g><circle cx="99" cy="42" r="19" fill="#83d6bd"/><path d="M79 34 Q99 24 119 34" fill="none" stroke="#4fa890" stroke-width="6"/><g transform="translate(99 43) scale(.62)">${eyes(0, 11)}${cheeks(12, 18)}${smile(12, 6)}</g></g>`),
    "wildlife-park": isle("#e8d06a", "#c08a52", `<circle cx="150" cy="38" r="21" fill="#ffc94a"/>${acacia(56, 152, 0.98)}<g transform="translate(66 34) scale(.6)">${giraffe}</g><g transform="translate(158 132) scale(.66)">${lion}</g>`)
  };

  const wall = (colors, y0 = 40) => [0, 1, 2, 3].map(r => [0, 1, 2].map(k => {
    const x = 18 + k * 56 - (r % 2) * 14, w = r % 2 && k === 2 ? 66 : 50;
    return `<rect x="${x < 18 ? 18 : x}" y="${y0 + r * 33}" width="${x < 18 ? 36 : w}" height="28" rx="6" fill="${colors[(r + k) % colors.length]}"/>`;
  }).join("")).join("");
  const blob = color => p(`<path d="M46 60 Q62 18 104 30 Q150 16 166 62 Q194 104 156 138 Q136 182 94 166 Q44 172 38 124 Q12 92 46 60Z" fill="${color}"/>`);
  const flake = (x, y, r) => `<g transform="translate(${x} ${y})" stroke="#7fc4f2" stroke-width="${r * 0.2}">${[0, 60, 120].map(a => `<path d="M0 ${-r} V${r} M${-r * 0.3} ${-r * 0.85} L0 ${-r * 0.55} L${r * 0.3} ${-r * 0.85} M${-r * 0.3} ${r * 0.85} L0 ${r * 0.55} L${r * 0.3} ${r * 0.85}" fill="none" transform="rotate(${a})"/>`).join("")}</g>`;
  const cloud = `<path d="M58 92 Q22 92 26 64 Q34 40 62 48 Q80 14 118 28 Q142 26 150 48 Q182 48 180 74 Q174 94 146 92Z" fill="#dfe9fb"/>`;
  const london = `<rect x="18" y="26" width="164" height="136" rx="18" fill="#f0404e"/><g fill="#dff4ff"><rect x="32" y="42" width="38" height="30" rx="6"/><rect x="80" y="42" width="38" height="30" rx="6"/><rect x="128" y="42" width="40" height="30" rx="6"/><rect x="32" y="100" width="38" height="30" rx="6"/><rect x="80" y="100" width="38" height="30" rx="6"/><rect x="130" y="100" width="36" height="58" rx="6"/></g>${line("M20 86 H180", "#ffd98a", 7)}<circle cx="54" cy="164" r="18" fill="#3b3a66"/><circle cx="142" cy="164" r="18" fill="#3b3a66"/><circle cx="54" cy="164" r="7" fill="#fff"/><circle cx="142" cy="164" r="7" fill="#fff"/>`;
  const clock = `<path d="M50 178 L66 156 M150 178 L134 156" stroke-width="12"/><circle cx="52" cy="40" r="19" fill="#ff7a6b"/><circle cx="148" cy="40" r="19" fill="#ff7a6b"/><circle cx="100" cy="104" r="70" fill="#ff7a6b"/><circle cx="100" cy="104" r="54" fill="#fff"/>${line("M100 58 V64 M100 144 V150 M54 104 H60 M140 104 H146", "#8a90b8", 6)}${line("M100 104 V72 M100 104 L122 116", INK, 8)}<circle cx="100" cy="104" r="6" fill="${INK}"/>`;

  Art.add({
    ...places,
    lion: head(lion), elephant: head(elephant), zebra: head(zebra),
    giraffe: p(giraffe),
    "in a pouch": p(kangaroo),
    panda: head(`<circle cx="-26" cy="-25" r="12" fill="#45426b"/><circle cx="26" cy="-25" r="12" fill="#45426b"/><ellipse cx="0" cy="1" rx="38" ry="32" fill="#fff"/>
      <g fill="#45426b" stroke="none"><ellipse cx="-16" cy="-3" rx="11" ry="13" transform="rotate(24 -16 -3)"/><ellipse cx="16" cy="-3" rx="11" ry="13" transform="rotate(-24 16 -3)"/></g><g fill="#fff" stroke="none"><circle cx="-14" cy="-4" r="7.5"/><circle cx="14" cy="-4" r="7.5"/></g>${eye(-13, -3, 0.7)}${eye(13, -3, 0.7)}${cheeks(13, 26)}${nose(10)}${smile(16, 6)}`),
    monkey: head(`<circle cx="-35" cy="0" r="12" fill="#b9774a"/><circle cx="35" cy="0" r="12" fill="#b9774a"/><g fill="#ffd9b5" stroke="none"><circle cx="-36" cy="0" r="6.5"/><circle cx="36" cy="0" r="6.5"/></g><path d="M-6 -30 Q-6 -44 6 -42 Q2 -36 6 -30Z" fill="#b9774a"/>
      <ellipse cx="0" cy="0" rx="34" ry="32" fill="#b9774a"/><path d="M0 -14 Q14 -26 25 -10 Q28 2 23 8 Q24 28 0 28 Q-24 28 -23 8 Q-28 2 -25 -10 Q-14 -26 0 -14Z" fill="#ffe0bf" stroke="none"/>${eyes(-5, 12)}${cheeks(8, 20)}<path d="M-3 8 v1 M3 8 v1" stroke-width="3.5"/>${smile(14, 9)}`),
    camel: p(`<path d="M52 130 V182 M72 136 V182 M126 136 V182 M146 130 V182" stroke="#b57a3c" stroke-width="17"/><path d="M52 130 V180 M72 136 V180 M126 136 V180 M146 130 V180" stroke="#eab268" stroke-width="12"/>
      <path d="M38 118 Q36 92 62 90 Q74 44 98 48 Q118 52 126 90 Q140 98 146 80 L144 60 H168 Q176 104 156 132 Q140 150 96 148 Q42 150 38 118Z" fill="#f2bd74"/><path d="M38 112 Q22 118 24 138" fill="none" stroke="#c98a45" stroke-width="6"/>
      <path d="M140 34 L144 20 L154 32Z" fill="#f2bd74"/><path d="M138 50 Q138 30 160 32 Q190 36 192 54 Q190 70 164 70 Q140 72 138 50Z" fill="#f2bd74"/><path d="M76 64 Q86 56 98 58" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>${eye(160, 46, 0.95)}<path d="M176 60 Q182 62 187 58" fill="none" stroke-width="4"/>`),
    whale: p(`<path d="M160 104 Q160 74 184 66 Q186 84 176 92 Q194 92 196 108 Q180 120 160 112Z" fill="#5aa6ee"/><path d="M8 116 Q10 62 74 62 Q132 64 170 100 Q172 118 150 134 Q118 158 70 156 Q12 152 8 116Z" fill="#5aa6ee"/><path d="M10 122 Q50 138 120 126 Q138 140 118 148 Q94 158 66 156 Q16 152 10 122Z" fill="#e6f4ff" stroke="none"/><path d="M92 128 Q96 158 120 162 Q124 144 112 126Z" fill="#4892dc"/>
      ${line("M70 58 Q70 34 50 32 M70 58 Q70 34 92 32", "#8fd6ff", 8)}${eye(48, 102, 1.3)}<path d="M20 120 Q32 128 44 122" fill="none" stroke-width="4"/>`),
    turtle: p(`<path d="M126 114 Q142 74 172 80 Q196 90 188 112 Q178 128 146 134Z" fill="#8fdc7a"/><path d="M40 138 Q24 168 44 172 Q62 170 68 146Z M106 146 Q104 172 124 174 Q144 170 136 140Z M30 128 L10 140 L34 142Z" fill="#8fdc7a"/><path d="M22 136 Q26 62 84 58 Q142 62 150 136 Q86 154 22 136Z" fill="#3fae7c"/><path d="M22 136 Q86 154 150 136 Q146 150 86 152 Q26 150 22 136Z" fill="#ffe3a0"/>
      <g fill="#7ed9a4" stroke="none"><path d="M70 78 H100 L110 100 L98 120 H72 L60 100Z M44 92 L54 104 L46 122 L32 122Z M126 92 L118 104 L126 122 L140 122Z"/></g>${eye(170, 98, 1)}<path d="M174 114 Q182 114 186 108" fill="none" stroke-width="4"/>`),
    stone: p(`<path d="M26 150 Q14 96 60 66 Q110 30 154 66 Q196 104 176 152 Q100 178 26 150Z" fill="#b4b8c8"/>${line("M70 92 L86 104 L82 122 M134 88 L126 102", "#868ba3", 5)}`),
    "stone and brick": p(wall(["#e08a62", "#c4c0b4", "#d9764f", "#dad5c6"])),
    rain: p(`${cloud}<g fill="#5ab4ff">${[[50, 104], [92, 112], [134, 104], [70, 146], [112, 150], [152, 142]].map(([x, y]) => `<path d="M${x} ${y} q-13 20 0 27 q13 -7 0 -27z"/>`).join("")}</g>`),
    snow: p(`${cloud}${flake(56, 122, 17)}${flake(104, 132, 20)}${flake(152, 120, 16)}${flake(80, 170, 14)}${flake(132, 174, 14)}`),
    ice: p(`<path d="M34 70 L98 40 L166 66 L104 96Z" fill="#eafaff"/><path d="M34 70 L104 96 V170 L36 140Z" fill="#b5e6fb"/><path d="M166 66 L104 96 V170 L164 136Z" fill="#8fd0f2"/>${line("M50 92 V116 M62 98 V108 M146 90 V112", "#ffffff", 7)}`),
    iron: p(`<path d="M22 66 L52 48 H182 L152 66Z" fill="#c3cadb"/><path d="M22 66 H152 V86 H104 V118 H152 V138 H22 V118 H70 V86 H22Z" fill="#8f9ab8"/><path d="M152 66 L182 48 V68 L152 86Z M152 118 L182 100 V120 L152 138Z" fill="#6f7a9c"/><g fill="#dfe5f2" stroke-width="3"><circle cx="38" cy="76" r="5"/><circle cx="136" cy="76" r="5"/><circle cx="38" cy="128" r="5"/><circle cx="136" cy="128" r="5"/></g>`),
    "long bread": p(`<g transform="rotate(-38 100 100)"><path d="M4 100 Q10 72 46 72 H154 Q190 72 196 100 Q190 128 154 128 H46 Q10 128 4 100Z" fill="#e8a552"/>${line("M44 88 L60 112 M76 86 L94 114 M110 86 L128 114 M144 88 L158 110", "#ffe3b0", 9)}</g>`),
    torch: p(`<path d="M76 96 H124 L112 186 H88Z" fill="#83d6bd"/><path d="M62 82 H138 L128 102 H72Z" fill="#ffc21e"/><path d="M100 82 Q58 76 64 44 Q74 52 82 46 Q80 22 104 6 Q104 28 122 38 Q144 60 128 76 Q116 84 100 82Z" fill="#ff8f2e"/><path d="M100 80 Q80 74 86 56 Q94 60 100 42 Q120 58 114 72 Q110 80 100 80Z" fill="#ffe45c" stroke="none"/>`),
    "red bus": p(london), "in a bus": p(london.replace("#f0404e", "#ffc21e")),
    "in a boat": p(`<path d="M98 16 V122" stroke="#8a5a3c" stroke-width="9"/><path d="M106 22 L168 106 H106Z" fill="#fff"/><path d="M90 40 V106 H40Z" fill="#ff7a6b"/><path d="M18 120 H182 L156 164 H44Z" fill="#c9814a"/><path d="M8 160 q23 -18 46 0 t46 0 t46 0 t46 0 V186 H8Z" fill="#5ab4ff"/>`),
    clock: p(clock), "tell the time": p(clock),
    green: blob("#5ccc6a"), red: blob("#f0404e"), pink: blob("#ff8fc8")
  });
  Art.draw = { p, head, isle, puff, line, lion }; // for more places in places.js
  Art.placeDrawings = ["earth", "moon", "mars", "saturn", "sun", ...Object.keys(places)];
})();
