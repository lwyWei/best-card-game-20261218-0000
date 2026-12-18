// Card suits, values, costs and deck building for Lantern Suits.
// Four suits, told apart by colour AND shape: Ember triangle, Tide disc,
// Grove blossom, Star star. Every card shows cost, attack value and health.

export const SUITS = {
  ember: { name: 'Ember', shape: '▲', color: '#ff7a45', deep: '#7a2410' },
  tide:  { name: 'Tide',  shape: '●', color: '#4fc3e8', deep: '#0d3d5c' },
  grove: { name: 'Grove', shape: '✿', color: '#7ed957', deep: '#1d4d1a' },
  star:  { name: 'Star',  shape: '★', color: '#ffd94d', deep: '#6b4e00' },
};

// [name, suit, cost, attack, health, ability, flavour]
const CARD_TEMPLATES = [
  ['Cinder Sprite', 'ember', 1, 2, 1, 'charge', 'Fast as a struck match.'],
  ['Lantern Fox', 'ember', 2, 3, 2, '', 'It carries its own light.'],
  ['Ember Knight', 'ember', 3, 4, 3, '', 'Sworn to the last lantern.'],
  ['Ash Phoenix', 'ember', 5, 5, 4, 'charge', 'Born again, angrier.'],
  ['Ember Dragon', 'ember', 7, 7, 6, 'blast', 'The table trembles.'],
  ['Tide Minnow', 'tide', 1, 1, 2, 'spark', 'Small fish, big news.'],
  ['Moon Jelly', 'tide', 2, 2, 4, 'guard', 'A drifting shield.'],
  ['Tide Singer', 'tide', 3, 3, 4, 'mend', 'Her song knits wounds.'],
  ['Wave Serpent', 'tide', 5, 5, 6, '', 'It counts the moons.'],
  ['Deep Leviathan', 'tide', 8, 8, 8, 'guard', 'Older than the shore.'],
  ['Sprout Cub', 'grove', 1, 1, 3, 'guard', 'Brave little roots.'],
  ['Thorn Archer', 'grove', 2, 3, 2, '', 'Every arrow a thorn.'],
  ['Grove Stag', 'grove', 4, 4, 6, 'mend', 'Antlers full of spring.'],
  ['Old Oakheart', 'grove', 6, 5, 9, 'guard', 'It has seen every duel.'],
  ['Star Moth', 'star', 1, 2, 2, 'spark', 'Drawn to bright ideas.'],
  ['Comet Rider', 'star', 3, 4, 3, 'charge', 'Late, but spectacular.'],
  ['Star Oracle', 'star', 4, 3, 5, 'spark', 'She reads the hand ahead.'],
  ['Moon Duchess', 'star', 6, 6, 6, 'drain', 'Her favour has a price.'],
  ['Nova Titan', 'star', 9, 10, 9, 'blast', 'A star, briefly angry.'],
  ['Paper Crane', 'star', 2, 2, 2, 'drain', 'Folded from a wish.'],
];

export const ABILITY_TEXT = {
  charge: 'Charge: attacks at once',
  guard: 'Guard: must be attacked first',
  drain: 'Drain: heals your hero',
  spark: 'Spark: draw a card',
  mend: 'Mend: heal hero 3',
  blast: 'Blast: 2 damage to enemy hero',
  '': 'A steady lantern-bearer',
};

let nextCardId = 1;
export function makeCard(template) {
  const [name, suit, cost, attack, health, ability, flavour] = template;
  return { id: nextCardId++, name, suit, cost, attack, health, maxHealth: health, ability, flavour, ready: false, exhausted: false };
}

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function shuffleDeck(deck, rng) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Deck choices: each favours one suit, splashing the others.
export const DECK_CHOICES = {
  ember: { label: '▲ Ember Rush', blurb: 'Fast attackers, Charge and Blast.' },
  tide:  { label: '● Tide Control', blurb: 'Guards, healing and card draw.' },
  grove: { label: '✿ Grove Wardens', blurb: 'Big Guard walls and steady value.' },
};

export function buildDeck(deckKind, rng) {
  const favoured = CARD_TEMPLATES.filter(t => t[1] === deckKind);
  const others = CARD_TEMPLATES.filter(t => t[1] !== deckKind);
  const deck = [];
  for (const t of favoured) { deck.push(makeCard(t), makeCard(t), makeCard(t)); }
  for (const t of others) deck.push(makeCard(t));
  // Trim to 30, keeping the cheap curve so early turns always play.
  const trimmed = shuffleDeck(deck, rng).sort((a, b) => a.cost - b.cost).slice(0, 30);
  return shuffleDeck(trimmed, rng);
}

export function cardByName(name) {
  const t = CARD_TEMPLATES.find(x => x[0] === name);
  return makeCard(t);
}
