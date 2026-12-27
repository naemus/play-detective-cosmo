/*
  THE WORDS IN THE GAME, apart from the cases.

  Cases (clues, questions, answers and hints) are in cases.js. Make and change them
  with the case builder: http://localhost:8080/builder.html on the PC.
*/
const TRYING = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("try");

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

  // The garage. Prices are in stars; a full case earns about 40 without steering, and up to about 170. The first of each row is free.
  // Names can be changed, but the id must match a drawing in art.js.
  garage: {
    text: "Make your car look cool!",
    paint: [
      { id: "teal",  name: "Teal",  price: 0 },
      { id: "red",   name: "Red",   price: 20 },
      { id: "gold",  name: "Gold",  price: 40 },
      { id: "tiger", name: "Tiger", price: 60 },
      { id: "space", name: "Space", price: 100 }
    ],
    wheels: [
      { id: "round",  name: "Round",  price: 0 },
      { id: "moon",   name: "Moon",   price: 20 },
      { id: "star",   name: "Star",   price: 40 },
      { id: "flower", name: "Flower", price: 60 },
      { id: "donut",  name: "Donut",  price: 80 }
    ],
    fire: [
      { id: "fire",    name: "Fire",    price: 0 },
      { id: "slime",   name: "Slime",   price: 30 },
      { id: "ice",     name: "Ice",     price: 50 },
      { id: "heart",   name: "Heart",   price: 80 },
      { id: "rainbow", name: "Rainbow", price: 120 }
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
  trophyText: "Look what you got back!",

  caseText: "Pick a case!",

  // Only finished cases are in the game. The builder's "Try it" button adds ?try= to play a draft.
  cases: CASES.filter(c => TRYING ? c.id === TRYING : c.status === "ready")
};
