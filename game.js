/* Screens and rules.
   Garage: opened from the title, the companion screen or the end of a case.
   title -> rank and next goal -> choose a companion -> choose a case (if there are several) -> theft -> its stops (clue, drive, 2 questions) -> catch Zib -> new rank, trophy room */
(() => {
  const $ = id => document.getElementById(id);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const paint = (id, pic) => { $(id).innerHTML = Art.svg(pic); };

  const save = Save.data;
  let theCase = CONTENT.cases.find(c => save.run && c.id === save.run.id) || CONTENT.cases[0];
  document.querySelectorAll("[data-art]").forEach(el => { el.innerHTML = Art.svg(el.dataset.art); });

  $("version").textContent = "v" + VERSION;

  // Moving to another screen stops the voice and anything still waiting to happen
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function show(name) {
    timers.forEach(clearTimeout);
    timers = [];
    Voice.stop();
    if (name !== "drive") Drive.stop();
    $("menu-open").classList.toggle("off", ["title", "garage", "rank", "trophies"].includes(name));
    document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === name));
    if (["title", "pick", "cases", "garage", "rank", "trophies"].includes(name)) Sound.playMusic("title");
    else Sound.stopMusic(); // quiet for reading; the chase starts its own
  }

  // The highest rank reached with this many solved cases
  const rankAt = solved => CONTENT.ranks.reduce((best, r, i) => solved >= r.cases ? i : best, 0);

  const PARTS = ["paint", "wheels", "fire"];
  const owns = (kind, part) => save.owned.includes(kind + ":" + part.id);

  // What a part needs, what the child has of it, and how to draw it. Stars first.
  const itemsLeft = () => Object.values(save.tools).reduce((a, b) => a + b, 0) - save.used;
  const anyItem = () => `<span class="any">${Art.svg("gear")}${Art.svg("wrench")}</span>`; // any special item will do
  const needs = p => [
    { n: p.price, has: save.stars, pic: Art.svg("star"), says: "stars" },
    { n: p.reads || 0, has: save.reading, pic: Art.svg("readingStar"), says: "answers read alone" },
    { n: p.items || 0, has: itemsLeft(), pic: anyItem(), says: "special item" }
  ].filter((x, i) => !i || x.n);
  const canGet = p => needs(p).every(x => x.has >= x.n);

  function paintBuddy() {
    const b = save.buddy || "fox";
    ["title-car", "pick-car", "stage-car", "track-car", "landing-car"].forEach(id => paint(id, Art.carPic(b, save.look)));
    paint("clue-buddy", "buddy-" + b);
    paint("medal", "rank-" + CONTENT.ranks[rankAt(save.solved)].badge);
    // A yellow dot on the garage button when something new can be bought
    const canBuy = PARTS.some(k => CONTENT.garage[k].some(p => !owns(k, p) && canGet(p)));
    document.querySelectorAll(".fix").forEach(x => x.classList.toggle("can-buy", canBuy));
  }

  /* ---------- Reading help ---------- */

  // Fill a box with words that can each be tapped. Returns a function that reads it all.
  function readable(box, text, newWord) {
    box.textContent = "";
    let pos = 0;
    const words = text.split(" ").map(w => {
      const b = document.createElement("button");
      const plain = w.replace(/[^\w'-]/g, "");
      b.className = "word";
      if (newWord && plain === newWord.word) {
        const p = document.createElement("span");
        p.className = "new-pic";
        p.innerHTML = Art.svg(newWord.picture);
        b.append(p);
      }
      b.append(w);
      b.onclick = () => {
        Voice.speak(plain, { onEnd: () => b.classList.remove("lit") });
        b.classList.add("lit");
      };
      box.append(b);
      const start = pos;
      pos += w.length + 1;
      return { b, start };
    });
    const light = test => words.forEach((w, i) => w.b.classList.toggle("lit", test(i)));

    return ear => {
      Voice.speak(text, {
        // Word by word if the device reports words...
        onWord: at => {
          let n = 0;
          words.forEach((w, i) => { if (w.start <= at) n = i; });
          light(i => i === n);
        },
        onEnd: () => { light(() => false); ear.classList.remove("busy"); }
      });
      // ...otherwise the whole sentence stays lit.
      light(() => true);
      ear.classList.add("busy");
    };
  }

  /* ---------- Title and companion ---------- */

  $("go").onclick = () => {
    Sound.tap();
    openRank(save.run ? startStop : chooseBuddy); // a case not finished yet carries on from its last finished stop
  };

  function chooseBuddy() {
    const readPick = readable($("pick-text"), CONTENT.pickText);
    $("pick-ear").onclick = () => readPick($("pick-ear"));
    const box = $("buddies");
    box.textContent = "";
    CONTENT.companions.forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "buddy-card";
      b.style.animationDelay = i * 0.1 + "s";
      b.innerHTML = Art.svg("buddy-" + c.id);
      b.append(c.name);
      const choose = () => {
        save.buddy = c.id;
        box.querySelectorAll(".buddy-card").forEach(x => x.classList.toggle("on", x === b));
        $("pick-go").parentElement.classList.remove("off");
        paintBuddy();
      };
      b.onclick = () => { Sound.tap(); choose(); Voice.speak(c.name); };
      box.append(b);
      if (c.id === save.buddy) choose();
    });
    $("pick-go").parentElement.classList.toggle("off", !save.buddy);
    show("pick");
  }

  $("pick-go").onclick = () => {
    Sound.tap();
    if (CONTENT.cases.length > 1) chooseCase();
    else startCase(CONTENT.cases[0]);
  };

  function startCase(c) {
    theCase = c;
    const order = c.stops.map((_, i) => i);
    save.run = { id: c.id, order: c.shuffle === false ? order : shuffle(order), done: 0, stars: 0, reading: 0, chase: 0, tools: { gear: 0, wrench: 0, drill: 0 }, scenes: [] };
    Save.now();
    theft();
  }

  /* ---------- Choosing a case ---------- */

  const PER_PAGE = 6;
  let kind = null, page = 0;

  function chooseCase() {
    const read = readable($("cases-text"), CONTENT.caseText);
    $("cases-ear").onclick = () => read($("cases-ear"));
    const kinds = [...new Set(CONTENT.cases.map(c => c.category))];
    if (!kinds.includes(kind)) kind = kinds[0];
    page = 0;
    $("kinds").classList.toggle("off", kinds.length < 2);
    $("kinds").textContent = "";
    kinds.forEach(k => {
      const b = document.createElement("button");
      b.className = "kind" + (k === kind ? " on" : "");
      b.textContent = k;
      b.onclick = () => {
        Sound.tap();
        kind = k;
        page = 0;
        [...$("kinds").children].forEach(x => x.classList.toggle("on", x === b));
        drawCases();
        Voice.speak(k);
      };
      $("kinds").append(b);
    });
    drawCases();
    show("cases");
  }

  function drawCases() {
    const all = CONTENT.cases.filter(c => c.category === kind), box = $("case-cards");
    box.textContent = "";
    all.slice(page * PER_PAGE, (page + 1) * PER_PAGE).forEach(c => {
      const b = document.createElement("button");
      b.className = "buddy-card";
      b.innerHTML = Art.svg("prize-" + c.prizePic) + (save.trophies[c.id] ? `<div class="solved">${Art.svg("yes")}</div>` : "");
      b.append(c.title);
      b.onclick = () => { Sound.tap(); startCase(c); };
      box.append(b);
    });
    $("cases-prev").classList.toggle("off", !page);
    $("cases-more").classList.toggle("off", (page + 1) * PER_PAGE >= all.length);
  }
  $("cases-prev").onclick = () => { Sound.tap(); page--; drawCases(); };
  $("cases-more").onclick = () => { Sound.tap(); page++; drawCases(); };

  /* ---------- Garage: tap a part to try it on, then buy it ---------- */

  let tab = "paint", trying = null, leaveGarage, counting = 0;
  const back = $("garage-back"); // stays at the end of the row of parts

  function openGarage(leave) {
    leaveGarage = leave;
    trying = null;
    const read = readable($("garage-text"), CONTENT.garage.text);
    $("garage-ear").onclick = () => read($("garage-ear"));
    drawGarage();
    show("garage");
  }

  function drawGarage() {
    const buddy = save.buddy || "fox", look = { ...save.look };
    if (trying) look[tab] = trying.id;
    $("bench-car").classList.remove("new");
    paint("bench-car", Art.carPic(buddy, look, true));
    clearInterval(counting);
    $("bank").textContent = save.stars;
    $("purse").innerHTML = `<span>${Art.svg("readingStar")}</span><b>${save.reading}</b>${anyItem()}<b>${itemsLeft()}</b>`;
    $("purse").setAttribute("aria-label", `${save.reading} answers read alone, ${itemsLeft()} special items`);
    $("bank-box").classList.remove("spend");
    $("bank-box").querySelectorAll("i").forEach(x => x.remove());
    document.querySelectorAll(".tab").forEach(t => {
      const k = t.dataset.part;
      t.classList.toggle("on", k === tab);
      t.innerHTML = Art.svg(k === "paint" ? Art.carPic(buddy, look) : k + "-" + look[k]);
    });

    const buy = $("buy"), short = trying && !canGet(trying);
    buy.className = "buy" + (!trying ? " off" : short ? " not-yet" : "");
    if (trying) {
      // Grey and filling up until everything is there. What is still missing glows
      const list = needs(trying), full = Math.min(...list.map(x => x.has / x.n));
      buy.classList.toggle("two", list.length > 1);
      buy.innerHTML = (short ? `<span class="fill" style="width:${full * 100}%"></span>` : "") +
        list.map(x => `<span class="need${x.has < x.n ? " lack" : ""}">${x.pic}<b>${x.n}</b></span>`).join("");
      buy.setAttribute("aria-label", (short ? "Needs " : "Buy for ") + list.map(x => `${x.n} ${x.says}`).join(" and "));
    }

    const box = $("parts");
    box.textContent = "";
    for (const part of CONTENT.garage[tab]) {
      const b = document.createElement("button"), have = owns(tab, part);
      b.className = "buddy-card" + (look[tab] === part.id ? " on" : "");
      b.style.animation = "none";
      b.innerHTML = `<div class="pic">${Art.svg(tab === "paint" ? Art.carPic(buddy, { ...look, paint: part.id }) : tab + "-" + part.id)}</div>`;
      b.append(part.name);
      b.insertAdjacentHTML("beforeend", have ? `<div class="cost have">${Art.svg("yes")}</div>` : needs(part).map(x => `<div class="cost">${x.pic}${x.n}</div>`).join(""));
      b.onclick = () => {
        Sound.tap();
        trying = have ? null : part;
        if (have) { save.look[tab] = part.id; Save.now(); paintBuddy(); }
        drawGarage();
        Voice.speak(part.name);
      };
      box.append(b);
    }
    box.append(back);
  }

  // Show the stars leaving: "-60" floats up while the total counts down
  function countDown(price) {
    const from = save.stars + price, began = performance.now();
    const minus = document.createElement("i");
    minus.textContent = "-" + price;
    $("bank-box").append(minus);
    $("bank-box").classList.add("spend");
    $("bank").textContent = from;
    counting = setInterval(() => {
      const part = Math.min(1, (performance.now() - began) / 900);
      $("bank").textContent = Math.round(from - price * part);
      if (part === 1) clearInterval(counting);
    }, 40);
  }

  document.querySelectorAll(".tab").forEach(t => {
    t.onclick = () => { Sound.tap(); tab = t.dataset.part; trying = null; drawGarage(); };
  });
  $("buy").onclick = () => {
    if (!trying) return;
    if (!canGet(trying)) {
      $("buy").querySelectorAll(".lack").forEach(x => { x.classList.remove("look"); void x.offsetWidth; x.classList.add("look"); });
      return Sound.hmm();
    }
    const { price, items = 0 } = trying;
    save.stars -= price;
    save.used += items;
    save.owned.push(tab + ":" + trying.id);
    save.look[tab] = trying.id;
    trying = null;
    Save.now();
    paintBuddy();
    drawGarage();
    countDown(price);
    Sound.jackpot();
    $("bench-car").classList.add("new");
    later(() => $("bench-car").classList.remove("new"), 600);
  };
  document.querySelectorAll(".fix").forEach(f => {
    f.onclick = () => {
      Sound.tap();
      openGarage($("title").classList.contains("on") ? () => show("title") : chooseBuddy);
    };
  });
  back.onclick = () => { Sound.tap(); leaveGarage(); };

  /* ---------- Ranks and the trophy room ---------- */

  // What to aim for next: { text, pic, done, of }
  function nextGoal() {
    const { ranks, goals, cases, garage } = CONTENT, now = rankAt(save.solved), next = ranks[now + 1];
    if (next) {
      const from = ranks[now].cases, more = next.cases - save.solved;
      return { text: goals.rank(more, next.name, !save.solved), pic: "rank-" + next.badge, done: save.solved - from, of: next.cases - from, locked: true };
    }
    const won = cases.filter(c => save.trophies[c.id]).length;
    if (won < cases.length) return { text: goals.trophies, pic: "prize-none", done: won, of: cases.length };
    const parts = PARTS.flatMap(k => garage[k].filter(p => p.price).map(p => owns(k, p))), have = parts.filter(Boolean).length;
    if (have < parts.length) return { text: goals.parts, pic: "fix", done: have, of: parts.length };
    return { text: goals.done, pic: "star", done: 0, of: 0 };
  }

  // The rank now and the next goal: at the start of a game, and as a celebration when a rank is reached
  function openRank(next, isNew) {
    const rank = CONTENT.ranks[rankAt(save.solved)], goal = nextGoal();
    const read = readable($("rank-text"), rank.says), readGoal = readable($("goal-text"), goal.text);
    $("rank-ear").onclick = () => read($("rank-ear"));
    $("goal-ear").onclick = () => readGoal($("goal-ear"));
    paint("rank-badge", "rank-" + rank.badge);
    paint("goal-pic", goal.pic);
    $("goal-pic").classList.toggle("locked", !!goal.locked);
    // A dot for each step, or numbers when there are many
    $("goal-steps").innerHTML = goal.of > 5 ? `${goal.done} / ${goal.of}` : Array.from({ length: goal.of }, (_, n) => `<i class="${n < goal.done ? "full" : ""}"></i>`).join("");
    $("rank-next").onclick = () => { Sound.tap(); next(); };
    document.querySelectorAll(".confetti").forEach(c => c.remove());
    show("rank");
    if (!isNew) return;
    confetti($("rank"));
    Sound.jackpot();
    later(Sound.win, 700);
  }

  // justWon: the case whose trophy should spin into place
  function openTrophies(leave, justWon) {
    const back = CONTENT.cases.filter(c => save.trophies[c.id]).length, now = rankAt(save.solved);
    const read = readable($("trophy-text"), CONTENT.trophyText[Math.min(back, 2)]);
    $("trophy-ear").onclick = () => read($("trophy-ear"));

    $("ranks").textContent = "";
    CONTENT.ranks.forEach((r, i) => {
      const b = document.createElement("button");
      b.className = "rank" + (i > now ? " locked" : i === now ? " now" : "");
      b.innerHTML = `<div class="pic">${Art.svg("rank-" + r.badge)}</div>`;
      b.append(r.name);
      if (i === now + 1) { // a dot for each case still to solve, filled as they are
        const from = CONTENT.ranks[now].cases;
        b.insertAdjacentHTML("beforeend", `<div class="dots">${Array.from({ length: r.cases - from }, (_, n) => `<i class="${n < save.solved - from ? "full" : ""}"></i>`).join("")}</div>`);
      }
      b.onclick = () => { Sound.tap(); Voice.speak(r.name); };
      $("ranks").append(b);
    });

    $("shelf").textContent = "";
    // Things won back come first, then a ? for each one still to find (up to 10 fit)
    const won = CONTENT.cases.filter(c => save.trophies[c.id]).sort((a, b) => (b.id === justWon) - (a.id === justWon));
    const places = Math.min(10, Math.max(4, CONTENT.cases.length));
    $("shelf").classList.toggle("many", places > 5);
    for (let i = 0; i < places; i++) {
      const c = won[i], times = c ? save.trophies[c.id] : 0;
      const b = document.createElement(times ? "button" : "div");
      b.className = "trophy" + (times && c.id === justWon ? " new" : "");
      b.innerHTML = Art.svg(!times ? "prize-none" : "prize-" + c.prizePic) + (times > 1 ? `<b>${times}</b>` : "");
      if (times) {
        b.append(c.prize);
        b.onclick = () => { Sound.tap(); Voice.speak(c.prize); };
      }
      $("shelf").append(b);
    }
    $("trophies-back").onclick = () => { Sound.tap(); leave(); };
    show("trophies");
  }
  $("medal").onclick = () => { Sound.tap(); openTrophies(() => show("title")); };

  function confetti(box) {
    document.querySelectorAll(".confetti").forEach(c => c.remove());
    for (let i = 0; i < 26; i++) {
      const c = document.createElement("div");
      c.className = "confetti";
      c.style.cssText = `left:${Math.random() * 100}%;background:${pick(["#ffd52e", "#ff5fa2", "#1fd1c1", "#4aa8ff", "#a6e22e"])};animation-delay:${-Math.random() * 2.6}s`;
      box.append(c);
    }
  }

  /* ---------- Story scenes ---------- */

  const move = (id, x, y = 0) => { $(id).style.transform = `translate(${x}%, ${y}%)`; };

  function setScene(text, { zib, penguin, car }) {
    const read = readable($("scene-text"), text);
    $("scene-ear").onclick = () => read($("scene-ear"));
    document.querySelectorAll(".confetti").forEach(c => c.remove());
    $("stage-zib").classList.remove("shake");
    $("stage-penguin").classList.remove("hop");
    paint("stage-zib", zib);
    paint("stage-penguin", penguin);
    $("stage-car").style.display = car ? "" : "none";
    $("scene-text").parentElement.classList.add("off");
    $("scene-foot").classList.add("off");
  }
  function sceneSays() {
    $("scene-text").parentElement.classList.remove("off");
  }

  function theft() {
    const happy = Art.withPrize("penguin", theCase.prizePic);
    setScene(theCase.theft, { zib: "zib-bare", penguin: happy, car: false });
    $("scene-tally").classList.add("off");
    $("scene-fix").style.display = "none";
    paint("scene-next", "play");
    move("stage-zib", 260, -60);
    show("scene");
    later(() => { move("stage-zib", -50, 0); Sound.zoom(); }, 500);
    later(() => {
      paint("stage-zib", Art.withPrize("zib-laugh", theCase.prizePic));
      paint("stage-penguin", "penguin-sad");
      $("stage-zib").classList.add("shake");
      Sound.grab();
      Sound.giggle();
    }, 1900);
    later(() => { move("stage-zib", 260, -40); sceneSays(); }, 3300);
    later(() => $("scene-foot").classList.remove("off"), 4600);
    $("scene-next").onclick = () => { Sound.tap(); startStop(); };
  }

  function catchZib(run) {
    setScene(theCase.sorry, { zib: Art.withPrize("zib-oops", theCase.prizePic), penguin: "penguin-sad", car: true });
    $("scene-tally").classList.remove("off");
    const promoted = rankAt(save.solved) > rankAt(save.solved - 1);
    $("scene-fix").style.display = promoted ? "none" : ""; // the new rank comes first
    paintBuddy(); // new stars may be enough for a new part
    $("case-stars").textContent = run.stars;
    $("case-reading").textContent = run.reading;
    drawItems("case-tools", run.tools);
    paint("scene-next", "play");
    move("stage-car", -180);
    move("stage-penguin", 120);
    move("stage-zib", -40);
    show("scene");
    later(() => { move("stage-car", 0); Sound.zoom(); }, 400);
    later(() => { paint("stage-zib", Art.withPrize("zib-cry", theCase.prizePic)); Sound.boohoo(); }, 1600);
    later(sceneSays, 2700);
    later(() => {
      paint("stage-zib", "zib-sorry");
      paint("stage-penguin", Art.withPrize("penguin", theCase.prizePic));
      $("stage-penguin").classList.add("hop");
      Sound.win();
      confetti($("stage"));
    }, 4300);
    later(() => { paint("stage-zib", "zib-bare"); $("scene-foot").classList.remove("off"); }, 6000);
    $("scene-next").onclick = () => { Sound.tap(); promoted ? openRank(() => openTrophies(chooseBuddy, theCase.id), true) : openTrophies(() => openRank(chooseBuddy), theCase.id); };
  }

  /* ---------- One stop: travel clue, drive, two questions ---------- */

  // Earned at this stop; only added to the save when the stop is finished
  // stars: from the chase, special items included. reading: right first time with nothing read aloud. tools: special items
  const READING_STARS = 5;
  let got = { stars: 0, reading: 0, tools: [] };
  const caseReading = () => save.run.reading + got.reading;
  const caseStars = () => save.run.stars + got.stars + got.reading * READING_STARS;

  function startStop() {
    const run = save.run, stop = theCase.stops[run.order[run.done]];
    got = { stars: 0, reading: 0, tools: [] };
    const travel = pick(stop.travel);
    ask({
      ...travel,
      cards: travel.answers.map(p => ({ label: CONTENT.places[p].label, pic: Art.place(p) }))
    }, solo => startDrive(stop, solo));
  }

  // The whole case along the top: places visited, the one now, a ? for each still to come, then Zib.
  // here: has the car landed? Until then the place now is a ? too, as its picture would give the clue away
  function drawMap(here) {
    const { order, done } = save.run, line = i => `<i class="${i < done ? "gone" : ""}"></i>`;
    $("map").innerHTML = order.map((stop, i) => {
      const seen = i < done || (i === done && here);
      return `<span class="${i < done ? "gone" : i === done ? "now" : ""}${seen ? "" : " hidden"}">` +
        (seen ? Art.svg(Art.place(theCase.stops[stop].place)) : "<b>?</b>") + (i < done ? `<em>${Art.svg("yes")}</em>` : "") + `</span>${line(i)}`;
    }).join("") + `<span class="zib">${Art.svg(Art.withPrize("zib", theCase.prizePic))}</span>`;
    $("map").setAttribute("aria-label", `Place ${done + 1} of ${order.length}`);
  }

  function askQuestions(stop) {
    const two = shuffle(stop.questions).slice(0, 2);
    const pics = two.map(q => Art.answers(q.answers));
    const next = n => ask({
      ...two[n],
      cards: two[n].answers.map((a, i) => ({ label: a, pic: pics[n][i] })),
      trail: n
    }, () => n === 0 ? next(1) : finishStop());
    next(0);
  }

  // The special items caught in this case, hidden if there are none. Ones just caught spin in
  function drawItems(id, have, caught = []) {
    const kinds = Object.keys(have).filter(k => have[k]);
    $(id).style.display = kinds.length ? "" : "none";
    $(id).innerHTML = kinds.map(k => `<span class="${caught.includes(k) ? "caught" : ""}">${Art.svg(k)}</span>${have[k] > 1 ? `<b>${have[k]}</b>` : ""}`).join("");
  }

  function finishStop() {
    const run = save.run;
    const stars = got.stars + got.reading * READING_STARS;
    run.stars += stars;
    save.stars += stars;
    for (const total of [run, save]) {
      total.chase += got.stars;
      total.reading += got.reading;
      got.tools.forEach(k => total.tools[k]++);
    }
    run.done++;
    if (run.done < run.order.length) {
      Save.now();
      startStop();
    } else {
      save.solved++;
      save.trophies[theCase.id]++;
      save.run = null;
      Save.now();
      catchZib(run);
    }
  }

  // "+5" and a burst of stars out of the right answer
  function reward(card) {
    const plus = document.createElement("div");
    plus.className = "plus";
    plus.innerHTML = `+${READING_STARS}${Art.svg("star")}`;
    card.append(plus);
    for (let i = 0; i < 8; i++) {
      const s = document.createElement("div"), a = i * Math.PI / 4;
      s.className = "spark";
      s.innerHTML = Art.svg("star");
      s.style.setProperty("--x", Math.cos(a) * 150 + "px");
      s.style.setProperty("--y", Math.sin(a) * 130 + "px");
      card.append(s);
    }
  }

  // Show a clue or question. The first card is the right one; onSolved(true) if right first time with nothing read aloud.
  function ask({ text, cards, hint, newWord, trail }, onSolved) {
    const before = Voice.spoken; // any reading aloud, of the clue, a word or the hint, counts as help
    let missed = false;
    $("clue-next").classList.remove("on");
    $("clue-reading").textContent = caseReading();
    $("read-count").classList.remove("up");
    const readClue = readable($("clue-text"), text, newWord);
    const readHint = readable($("hint-text"), hint);
    $("clue-ear").onclick = () => readClue($("clue-ear"));
    $("hint-ear").onclick = () => readHint($("hint-ear"));
    $("bubble").classList.remove("on");

    drawMap(trail !== undefined);

    // Two footprints to find at each stop
    $("trail").classList.toggle("on", trail !== undefined);
    const prints = [...$("trail").children];
    prints.forEach((p, i) => p.classList.toggle("found", i < trail));

    const box = $("answers");
    box.className = "answers";
    box.textContent = "";
    shuffle(cards).forEach((card, i) => {
      const b = document.createElement("button");
      b.className = "answer" + (card.label.length > 8 ? " two-words" : "");
      b.style.animationDelay = 1.2 + i * 0.15 + "s"; // the words come first
      if (Art.has(card.pic)) b.innerHTML = Art.svg(card.pic);
      b.append(card.label);
      b.onclick = () => {
        if (box.classList.contains("done") || b.classList.contains("wrong")) return;
        Voice.stop();
        if (card !== cards[0]) {
          Sound.hmm();
          missed = true;
          b.classList.add("wrong");
          $("bubble").classList.add("on");
          return;
        }
        Sound.correct();
        b.classList.add("right");
        box.classList.add("done");
        if (trail !== undefined) prints[trail].classList.add("found");
        const alone = !missed && Voice.spoken === before;
        if (alone) {
          got.reading++;
          Sound.bonus();
          reward(b);
          later(() => { $("clue-reading").textContent = caseReading(); $("read-count").classList.add("up"); }, 600);
        }
        // Stay here for as long as they like, to listen or read it again
        later(() => $("clue-next").classList.add("on"), 700);
        $("clue-next").onclick = () => { $("clue-next").onclick = null; Sound.tap(); onSolved(alone); };
      };
      box.append(b);
    });
    show("clue");
  }

  /* ---------- Drive ---------- */

  function startDrive(stop, solo) {
    const { place } = stop;
    // A landscape not seen yet in this case, if there is one
    const unseen = stop.scenes.filter(s => !save.run.scenes.includes(s));
    const scene = pick(unseen.length ? unseen : stop.scenes);
    save.run.scenes.push(scene);

    show("drive");
    paint("track-end", Art.place(place));
    const showStars = n => {
      $("drive-stars").textContent = n;                  // this chase
      $("drive-case").textContent = caseStars() + n;  // the whole case so far
    };
    showStars(0);
    $("hand").classList.add("on");
    Drive.start({
      canvas: $("space"),
      place: Art.place(place), scene,
      prize: theCase.prizePic,
      buddy: save.buddy,
      parts: save.look,
      onSteer: () => $("hand").classList.remove("on"),
      onStar: showStars,
      onProgress: p => { $("track-car").style.left = p * 100 + "%"; },
      onDone: (stars, tools) => arrive(stop, stars, tools, solo)
    });
    Sound.playMusic(scene);
    if (document.hidden || menuOpen()) pauseDrive();
  }

  function pauseDrive() {
    if (!Drive.active) return;
    Drive.pause();
    Sound.stopMusic();
    openMenu();
  }

  /* ---------- Menu: keep playing, restart, end game ---------- */

  const menuOpen = () => $("menu").classList.contains("on");
  function openMenu() {
    $("menu").classList.remove("sure");
    $("menu").classList.add("on");
  }
  const closeMenu = () => $("menu").classList.remove("on", "sure");

  $("menu-open").onclick = () => {
    Sound.tap();
    Voice.stop();
    if (Drive.active) pauseDrive();
    else openMenu();
  };
  $("resume").onclick = () => {
    closeMenu();
    if (!Drive.active) return;
    Sound.playMusic(save.run.scenes[save.run.scenes.length - 1]);
    Drive.resume();
  };

  // Restart drops the unfinished case. Stars from finished stops are already banked.
  function restart() {
    Sound.tap();
    closeMenu();
    save.run = null;
    Save.now();
    paintBuddy();
    chooseBuddy();
  }
  $("restart").onclick = () => {
    if (save.run) { Sound.tap(); $("menu").classList.add("sure"); } // ask first, in case of a stray tap
    else restart();
  };
  $("sure-yes").onclick = restart;
  $("sure-no").onclick = () => { Sound.tap(); $("menu").classList.remove("sure"); };

  // End game goes to the title. The case is kept, from the last finished stop.
  $("end").onclick = () => { Sound.tap(); closeMenu(); paintBuddy(); show("title"); };

  function arrive(stop, stars, tools, solo) {
    got.stars = stars;
    got.tools = tools;
    readable($("arrive-text"), CONTENT.places[stop.place].arrive);
    paint("landing-place", Art.place(stop.place));
    paint("landing-zib", Art.withPrize(pick(["zib", "zib-laugh", "zib-tongue", "zib-oops"]), theCase.prizePic));
    $("arrive-stars").textContent = stars;
    $("arrive-case").textContent = caseStars();
    $("arrive-reading").textContent = caseReading();
    $("reading-star").classList.toggle("on", solo);
    const items = { ...save.run.tools };
    tools.forEach(k => items[k]++);
    drawItems("arrive-tools", items, tools);
    $("arrive-next").onclick = () => { Sound.tap(); askQuestions(stop); };
    show("arrive");
    Sound.win();
  }

  /* ---------- For grown-ups: start fresh ---------- */

  let holding;
  const letGo = () => { clearTimeout(holding); $("grown-clear").classList.remove("held"); };
  function sayGrown(title, text, back, canClear) {
    $("grown-title").textContent = title;
    $("grown-text").textContent = text;
    $("grown-back").textContent = back;
    $("grown-clear").style.display = canClear ? "" : "none";
  }
  $("grown-open").onclick = () => {
    Sound.tap();
    const many = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
    sayGrown("Start fresh?", `This clears the stars, trophies, rank and garage parts on this device, and any case being played. ` +
      `Now: ${many(save.stars, "star")} and ${many(itemsLeft(), "special item")} to spend, ${many(save.solved, "case")} solved, ${many(save.reading, "answer")} read alone. It cannot be undone.`, "Keep playing", true);
    $("grown").classList.add("on");
  };
  $("grown-back").onclick = () => { Sound.tap(); letGo(); $("grown").classList.remove("on"); };
  $("grown-clear").onpointerdown = () => {
    letGo();
    $("grown-clear").classList.add("held");
    holding = setTimeout(() => {
      letGo();
      Save.startFresh();
      paintBuddy();
      sayGrown("All clear!", "The game is ready for a new detective.", "Done", false);
    }, 3000);
  };
  ["onpointerup", "onpointercancel", "onpointerleave"].forEach(e => { $("grown-clear")[e] = letGo; });

  /* ---------- Sound, background, iPad behaviour ---------- */

  function drawMute() {
    paint("mute", Sound.muted ? "soundOff" : "soundOn");
    $("mute").setAttribute("aria-pressed", String(!Sound.muted));
  }
  $("mute").onclick = () => { Sound.setMuted(!Sound.muted); drawMute(); };
  drawMute();

  // Every tap re-wakes the sound, as iPad may have put it to sleep.
  ["pointerdown", "pointerup", "click"].forEach(e => document.addEventListener(e, () => {
    if (!document.hidden) Sound.unlock();
  }, true));

  function toBackground() {
    letGo();
    pauseDrive();
    Voice.stop();
    Sound.suspend();
  }
  document.addEventListener("visibilitychange", () => document.hidden ? toBackground() : Sound.unlock());
  window.addEventListener("pagehide", toBackground);

  // No scrolling, pinch zoom, double-tap zoom or long-press menus
  ["touchmove", "gesturestart", "dblclick", "contextmenu"].forEach(e =>
    document.addEventListener(e, ev => ev.preventDefault(), { passive: false }));

  paintBuddy();
  show("title");
})();
