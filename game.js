/* Screens and rules.
   Garage: opened from the title, the companion screen or the end of a case.
   title -> choose a companion -> choose a case (if there are several) -> theft -> its stops (clue, drive, 2 questions) -> catch Zib -> new rank, trophy room */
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

  function paintBuddy() {
    const b = save.buddy || "fox";
    ["title-car", "pick-car", "stage-car", "track-car", "landing-car"].forEach(id => paint(id, Art.carPic(b, save.look)));
    paint("clue-buddy", "buddy-" + b);
    paint("medal", "rank-" + CONTENT.ranks[rankAt(save.solved)].badge);
    // A yellow dot on the garage button when there are enough stars for something new
    const canBuy = PARTS.some(k => CONTENT.garage[k].some(p => !owns(k, p) && p.price <= save.stars));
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
    if (save.run) startStop(); // carry on from the last finished stop
    else chooseBuddy();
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
    save.run = { id: c.id, order: c.shuffle === false ? order : shuffle(order), done: 0, stars: 0, reading: 0, scenes: [] };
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

  /* ---------- Garage: tap a part to try it on, then buy it with stars ---------- */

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
    $("bank-box").classList.remove("spend");
    $("bank-box").querySelectorAll("i").forEach(x => x.remove());
    document.querySelectorAll(".tab").forEach(t => {
      const k = t.dataset.part;
      t.classList.toggle("on", k === tab);
      t.innerHTML = Art.svg(k === "paint" ? Art.carPic(buddy, look) : k + "-" + look[k]);
    });

    const buy = $("buy"), short = trying && trying.price > save.stars;
    buy.className = "buy" + (!trying ? " off" : short ? " not-yet" : "");
    if (trying) {
      buy.innerHTML = (short ? `<span class="fill" style="width:${save.stars / trying.price * 100}%"></span>` : "") + Art.svg("star") + `<b>${trying.price}</b>`;
      buy.setAttribute("aria-label", short ? `Needs ${trying.price} stars` : `Buy for ${trying.price} stars`);
    }

    const box = $("parts");
    box.textContent = "";
    for (const part of CONTENT.garage[tab]) {
      const b = document.createElement("button"), have = owns(tab, part);
      b.className = "buddy-card" + (look[tab] === part.id ? " on" : "");
      b.style.animation = "none";
      b.innerHTML = `<div class="pic">${Art.svg(tab === "paint" ? Art.carPic(buddy, { ...look, paint: part.id }) : tab + "-" + part.id)}</div>`;
      b.append(part.name);
      b.insertAdjacentHTML("beforeend", have ? `<div class="cost have">${Art.svg("yes")}</div>` : `<div class="cost">${Art.svg("star")}${part.price}</div>`);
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
    if (trying.price > save.stars) return Sound.hmm();
    const { price } = trying;
    save.stars -= price;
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

  function celebrateRank() {
    const rank = CONTENT.ranks[rankAt(save.solved)];
    const read = readable($("rank-text"), rank.says);
    $("rank-ear").onclick = () => read($("rank-ear"));
    paint("rank-badge", "rank-" + rank.badge);
    $("rank-next").onclick = () => { Sound.tap(); openTrophies(chooseBuddy, theCase.id); };
    show("rank");
    confetti($("rank"));
    Sound.jackpot();
    later(Sound.win, 700);
  }

  // justWon: the case whose trophy should spin into place
  function openTrophies(leave, justWon) {
    const read = readable($("trophy-text"), CONTENT.trophyText), now = rankAt(save.solved);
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
    $("scene-next").onclick = () => { Sound.tap(); promoted ? celebrateRank() : openTrophies(chooseBuddy, theCase.id); };
  }

  /* ---------- One stop: travel clue, drive, two questions ---------- */

  // Earned at this stop; only added to the save when the stop is finished
  let got = { stars: 0, reading: 0 };

  function startStop() {
    const run = save.run, stop = theCase.stops[run.order[run.done]];
    got = { stars: 0, reading: 0 };
    const travel = pick(stop.travel);
    ask({
      ...travel,
      cards: travel.answers.map(p => ({ label: CONTENT.places[p].label, pic: Art.place(p) }))
    }, solo => startDrive(stop, solo));
  }

  function askQuestions(stop) {
    const two = shuffle(stop.questions).slice(0, 2);
    const next = n => ask({
      ...two[n],
      cards: two[n].answers.map(a => ({ label: a, pic: a.toLowerCase() })),
      trail: n
    }, () => n === 0 ? next(1) : finishStop());
    next(0);
  }

  function finishStop() {
    const run = save.run;
    run.stars += got.stars;
    run.reading += got.reading;
    save.stars += got.stars;
    save.reading += got.reading;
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

  // Show a clue or question. The first card is the right one; onSolved(true) if read without the ear.
  function ask({ text, cards, hint, newWord, trail }, onSolved) {
    let usedEar = false;
    const readClue = readable($("clue-text"), text, newWord);
    const readHint = readable($("hint-text"), hint);
    $("clue-ear").onclick = () => { usedEar = true; readClue($("clue-ear")); };
    $("hint-ear").onclick = () => readHint($("hint-ear"));
    $("bubble").classList.remove("on");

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
          b.classList.add("wrong");
          $("bubble").classList.add("on");
          return;
        }
        Sound.correct();
        b.classList.add("right");
        box.classList.add("done");
        if (trail !== undefined) prints[trail].classList.add("found");
        if (!usedEar) got.reading++;
        later(() => onSolved(!usedEar), 1300);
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
      $("drive-case").textContent = save.run.stars + n;  // the whole case so far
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
      onDone: stars => arrive(stop, stars, solo)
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

  function arrive(stop, stars, solo) {
    got.stars = stars;
    readable($("arrive-text"), CONTENT.places[stop.place].arrive);
    paint("landing-place", Art.place(stop.place));
    paint("landing-zib", Art.withPrize(pick(["zib", "zib-laugh", "zib-tongue", "zib-oops"]), theCase.prizePic));
    $("arrive-stars").textContent = stars;
    $("arrive-case").textContent = save.run.stars + stars;
    $("reading-star").classList.toggle("on", solo);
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
      `Now: ${many(save.stars, "star")} to spend, ${many(save.solved, "case")} solved. It cannot be undone.`, "Keep playing", true);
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
