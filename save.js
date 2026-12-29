/* Progress, kept on this device only. The game still plays if saving fails. */
const Save = (() => {
  const KEY = TESTING ? "space-detective-test" : TRYING ? "space-detective-try" : "space-detective"; // trying a case or testing never touches real progress
  const PARTS = ["paint", "wheels", "fire"];
  const fresh = { buddy: null, look: {}, owned: [], trophies: null, stars: 0, reading: 0, solved: 0, chase: 0, tools: null, used: 0, noTrick: 0, sinceDouble: 9, run: null };
  if (TESTING) Object.assign(fresh, { stars: 3000, reading: 25, tools: { gear: 2, wrench: 1, drill: 1 } });
  const TOOLS = ["gear", "wrench", "drill"];
  // stars: ready to spend. look: the parts on the car, { paint, wheels, fire }. owned: bought parts, such as "paint:red"
  // Earned over all cases, and never spent. chase: stars from the chases. reading: answers right first time with nothing
  // read aloud. tools: special items caught from Zib, such as { gear: 1, wrench: 0, drill: 2 }
  // used: how many of those special items have been spent in the garage
  // noTrick: chases in a row in which Zib did no trick. sinceDouble: chases since he last did two
  // trophies: how many times each case was solved, such as { "red-hat": 2 }
  // run: the case being played = { id: which case, order: [stop numbers], done, stars, reading, chase, tools, scenes: [used] }

  const count = n => Number.isInteger(n) && n >= 0;

  const cleanTools = t => Object.fromEntries(TOOLS.map(k => [k, t && count(t[k]) ? t[k] : 0]));

  // Free parts are always owned; the car only wears parts that exist and are owned
  function clean(s) {
    const bought = Array.isArray(s.owned) ? s.owned : [], wore = s.look || {};
    s.owned = PARTS.flatMap(k => CONTENT.garage[k].filter(p => !p.price || bought.includes(k + ":" + p.id)).map(p => k + ":" + p.id));
    s.look = Object.fromEntries(PARTS.map(k => [k, s.owned.includes(k + ":" + wore[k]) ? wore[k] : CONTENT.garage[k][0].id]));
    // Saves from before the trophy room: every solved case was the first one
    const won = s.trophies || { "red-hat": s.solved };
    s.trophies = Object.fromEntries(CASES.map(c => [c.id, count(won[c.id]) ? won[c.id] : 0]));
    s.tools = cleanTools(s.tools);
    if (!count(s.chase)) s.chase = 0;
    if (!count(s.noTrick)) s.noTrick = 0;
    if (!count(s.sinceDouble)) s.sinceDouble = 9;
    s.used = count(s.used) ? Math.min(s.used, TOOLS.reduce((n, k) => n + s.tools[k], 0)) : 0;
    if (s.run) { // a case begun before these were counted
      s.run.tools = cleanTools(s.run.tools);
      if (!count(s.run.chase)) s.run.chase = 0;
    }
    return s;
  }

  function load() {
    try {
      const s = { ...fresh, ...JSON.parse(localStorage.getItem(KEY)) };
      const r = s.run;
      if (r && !r.id) r.id = "red-hat"; // saved before there were more cases
      const playing = r && CONTENT.cases.find(c => c.id === r.id), stops = playing ? playing.stops.length : 0;
      if (!["stars", "reading", "solved"].every(k => count(s[k]))) return clean({ ...fresh });
      clean(s);
      if (!CONTENT.companions.some(c => c.id === s.buddy)) s.buddy = s.run = null;
      // Drop a half-played case that no longer fits, for example after it was edited
      if (r && !(playing && Array.isArray(r.order) && Array.isArray(r.scenes) && r.order.length === stops &&
                 new Set(r.order).size === stops && r.order.every(i => count(i) && i < stops) &&
                 count(r.done) && r.done < stops && count(r.stars) && count(r.reading))) s.run = null;
      return s;
    } catch (_) {
      return clean({ ...fresh });
    }
  }

  const data = load();
  // ?test=5 starts the test link with 5 cases solved, to look at any rank
  const solved = TESTING && parseInt(new URLSearchParams(location.search).get("test"), 10);
  if (solved >= 0 && solved !== false) data.solved = solved;
  return {
    data,
    now() {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {}
    },
    // Back to a brand new game on this device
    startFresh() {
      Object.assign(data, clean({ ...fresh }));
      this.now();
    }
  };
})();
