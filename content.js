/*
  THE WORDS IN THE GAME, apart from the cases.

  Cases (clues, questions, answers and hints) are in cases.js. Make and change them
  with the case builder: http://localhost:8080/builder.html on the PC.
*/
const TRYING = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("try");
// The test link, ?test: its own progress with plenty to spend, and Zib does several tricks in every chase
const TESTING = typeof location !== "undefined" && new URLSearchParams(location.search).has("test");

// The tiny number in the bottom left corner. Add 1 whenever the game changes.
const VERSION = 21;

const CONTENT = {
  places: {
    earth:  { label: "Earth",  arrive: "You are on Earth!" },
    moon:   { label: "Moon",   arrive: "You are on the Moon!" },
    mars:   { label: "Mars",   arrive: "You are on Mars!" },
    saturn: { label: "Saturn", arrive: "You are at Saturn!" },
    sun:    { label: "Sun",    arrive: "You are at the Sun!" },
    ...MORE_PLACES // added in the case builder
  },

  pickText: "Pick Your Friend!",
  companions: [
    { id: "raccoon", name: "Rocky Raccoon" },
    { id: "fox",     name: "Charlie Fox" },
    { id: "cat",     name: "Muffin Cat" },
    { id: "bird",    name: "Tooty Bird" },
    { id: "puppy",   name: "Rusty Puppy" }
  ],

  // The garage. The first of each row is free.
  // price: stars, which are spent. reads: also needs this many answers read alone, ever (not spent).
  // items: also costs this many special items from Zib, of any kind (spent).
  // Names can be changed, but the id must match a drawing in art.js.
  garage: {
    text: "Make your car look cool!",
    paint: [
      { id: "teal",  name: "Teal",  price: 0 },
      { id: "red",   name: "Red",   price: 40 },
      { id: "gold",  name: "Gold",  price: 160 },
      { id: "tiger", name: "Tiger", price: 240, reads: 10 },
      { id: "space", name: "Space", price: 400, items: 1 }
    ],
    wheels: [
      { id: "round",  name: "Round",  price: 0 },
      { id: "moon",   name: "Moon",   price: 40 },
      { id: "star",   name: "Star",   price: 160 },
      { id: "flower", name: "Flower", price: 240, reads: 20 },
      { id: "donut",  name: "Donut",  price: 400, items: 1 }
    ],
    fire: [
      { id: "fire",    name: "Fire",    price: 0 },
      { id: "slime",   name: "Slime",   price: 50 },
      { id: "ice",     name: "Ice",     price: 180 },
      { id: "heart",   name: "Heart",   price: 280, reads: 30 },
      { id: "rainbow", name: "Rainbow", price: 500, items: 1 }
    ]
  },

  // Ranks. "cases" is how many cases must be solved to get there; playing a case again counts.
  // The first must be 0. "badge" must match a drawing in art.js.
  ranks: [
    { badge: "rookie",    name: "Rookie",           cases: 0, says: "You are a Rookie!" },
    { badge: "detective", name: "Detective",        cases: 1, says: "You are a Detective!" },
    { badge: "star",      name: "Star Detective",   cases: 3, says: "You are a Star Detective!" },
    { badge: "galaxy",    name: "Galaxy Detective", cases: 6, says: "You are a Galaxy Detective!" }
  ],
  // The next goal, shown with the rank when a game starts and when a new rank is reached
  goals: {
    rank(more, name, first) { return `Solve ${more}${first ? "" : " more"} case${more === 1 ? "" : "s"} to be a ${name}!`; },
    // After the last rank: win back something from every case, then buy every car part
    trophies: "Get a prize from every case!",
    parts: "Get every car part!",
    done: "You did it all! Play again!"
  },
  // Over the shelf in the trophy room, for none, one and more things won back
  trophyText: ["Get things back from Zib!", "You got this back from Zib!", "You got these back from Zib!"],

  caseText: "Pick a case!",

  // Only finished cases are in the game. The builder's "Try it" button adds ?try= to play a draft.
  cases: CASES.filter(c => TRYING ? c.id === TRYING : c.status === "ready")
};
