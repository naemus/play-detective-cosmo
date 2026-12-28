/* The reading voice. It is separate from sound.js, so mute never silences it. */
const Voice = (() => {
  /* Human-sounding clips made by voice-maker are used first. The device's own
     voice only reads lines that have no clip yet. */
  const clips = typeof CLIPS === "undefined" ? {} : CLIPS;
  const player = new Audio();
  // Fetch the clips up front (about 2 MB) so a tapped word is heard at once
  const ready = {};
  window.addEventListener("load", async () => {
    for (const { file } of Object.values(clips)) {
      try {
        const r = await fetch("voice/" + file);
        if (r.ok) ready[file] = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: "audio/mpeg" }));
      } catch (_) {} // it will be loaded when tapped instead
    }
  });
  const synth = window.speechSynthesis;
  let voice = null, current = null;

  function pickVoice() {
    const en = synth.getVoices().filter(v => /^en/i.test(v.lang));
    const named = n => en.find(v => v.name.includes(n));
    voice = en.find(v => v.localService && /premium|enhanced/i.test(v.name + v.voiceURI)) || named("Samantha") || named("Ava") || named("Karen") || named("Daniel") ||
      en.find(v => v.localService && /US/i.test(v.lang)) || en.find(v => v.localService) || en[0] || null;
  }
  if (synth) {
    pickVoice();
    if (synth.addEventListener) synth.addEventListener("voiceschanged", pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }

  function stop() {
    const c = current;
    current = null;
    if (c) { clearTimeout(c.timer); clearInterval(c.tick); c.onEnd(); }
    player.pause();
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
  }

  // Call straight from a tap. onWord gets the character position being spoken.
  let spoken = 0; // how many times anything has been read aloud
  function speak(text, options = {}) {
    stop();
    spoken++;
    Sound.duck(true);
    const { onEnd = () => {} } = options;
    options = { ...options, onEnd: () => { Sound.duck(false); onEnd(); } };
    const clip = clips[text] || clips["word:" + text.toLowerCase()];
    if (clip) playClip(clip, text, options);
    else speakDevice(text, options);
  }

  function playClip(clip, text, options) {
    const { onWord = () => {}, onEnd = () => {} } = options;
    const job = current = { onEnd, timer: 0, tick: 0 };
    const finish = () => {
      if (current !== job) return;
      current = null;
      clearTimeout(job.timer);
      clearInterval(job.tick);
      onEnd();
    };
    const failed = () => { // clip missing or blocked: use the device voice
      if (current !== job) return;
      clearTimeout(job.timer);
      clearInterval(job.tick);
      current = null;
      speakDevice(text, options);
    };
    player.onended = finish;
    player.onerror = failed;
    player.src = ready[clip.file] || "voice/" + clip.file;
    const playing = player.play();
    if (playing) playing.catch(failed);
    if (clip.words) {
      const starts = [];
      text.split(" ").reduce((pos, w) => { starts.push(pos); return pos + w.length + 1; }, 0);
      let shown = -1;
      job.tick = setInterval(() => {
        if (!player.currentTime) return;
        const n = clip.words.filter(t => t <= player.currentTime).length - 1;
        if (n !== shown && n >= 0) onWord(starts[shown = n]);
      }, 40);
    }
    job.timer = setTimeout(finish, clip.seconds * 1000 + 5000);
  }

  function speakDevice(text, { rate = 0.8, onWord = () => {}, onEnd = () => {} } = {}) {
    if (!synth) { setTimeout(onEnd, 800); return; }
    const u = new SpeechSynthesisUtterance(text);
    if (!voice) pickVoice();
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : "en-US";
    u.rate = rate;
    const job = current = { u, onEnd, timer: 0 }; // keeping u here stops Safari dropping it
    const finish = () => {
      if (current !== job) return;
      current = null;
      clearTimeout(job.timer);
      onEnd();
    };
    u.onboundary = e => { if (current === job && (!e.name || e.name === "word")) onWord(e.charIndex); };
    u.onend = finish;
    u.onerror = finish;
    // Safety net if the device never says it finished
    job.timer = setTimeout(finish, 3000 + text.length * 250);
    synth.speak(u);
  }

  return { speak, stop, get spoken() { return spoken; } };
})();
