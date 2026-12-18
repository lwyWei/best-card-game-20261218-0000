// Turn engine: match setup, drawing, playing cards with cost and abilities,
// mana growth and turn passing for both the player and the opponent.
import { buildDeck, seededRandom } from './card-deck.js';
import { pushActionLog } from './action-log.js';
import { DIFFICULTY_CHOICES } from './opponent-ai.js';

function makeSide(deckKind, life, rng) {
  return {
    deckKind, life, maxLife: life, mana: 0, maxMana: 0,
    deck: buildDeck(deckKind, rng), hand: [], board: [], discard: [],
  };
}

export function newCardMatch({ deckKind = 'ember', difficulty = 'adept', seed = Date.now() } = {}) {
  const rng = seededRandom(seed);
  const aiDeck = deckKind === 'ember' ? 'tide' : 'ember';
  const state = {
    screen: 'table', phase: 'player', round: 1, difficulty, deckKind,
    player: makeSide(deckKind, 20, rng),
    ai: makeSide(aiDeck, DIFFICULTY_CHOICES[difficulty].aiLife, rng),
    score: { player: 0, ai: 0 }, log: [], banner: '', selectedAttackerId: null,
    result: null, floater: '',
  };
  drawCards(state, 'player', 4);
  drawCards(state, 'ai', 4);
  startTurn(state, 'player');
  pushActionLog(state, 'The lanterns are lit. Your move, duelist!');
  return state;
}

export function drawCards(state, sideName, count) {
  const side = state[sideName];
  for (let i = 0; i < count; i++) {
    if (!side.deck.length) { side.life -= 1; pushActionLog(state, 'Deck empty — fatigue burns 1 life!'); continue; }
    if (side.hand.length < 8) side.hand.push(side.deck.pop());
  }
}

export function startTurn(state, sideName) {
  const side = state[sideName];
  side.maxMana = Math.min(10, side.maxMana + 1);
  side.mana = side.maxMana;
  for (const c of side.board) { c.ready = true; c.exhausted = false; }
  if (state.round > 1 || sideName === 'ai') drawCards(state, sideName, 1);
  state.phase = sideName;
  state.banner = sideName === 'player' ? '▶ YOUR TURN — play cards, then attack!' : '◀ OPPONENT TURN';
}

export function playCardFromHand(state, sideName, card) {
  const side = state[sideName];
  const foe = sideName === 'player' ? state.ai : state.player;
  if (card.cost > side.mana) return { ok: false, reason: `Not enough mana: ${card.name} costs ◆${card.cost}.` };
  if (side.board.length >= 5) return { ok: false, reason: 'Your table is full (5 cards).' };
  side.mana -= card.cost;
  side.hand = side.hand.filter(c => c.id !== card.id);
  card.ready = card.ability === 'charge';
  card.exhausted = false;
  side.board.push(card);
  pushActionLog(state, `${sideName === 'player' ? 'You play' : 'Opponent plays'} ${card.name} (◆${card.cost} ⚔${card.attack} ♥${card.health}).`);
  state.banner = `${card.name.toUpperCase()} ENTERS THE TABLE!`;
  if (card.ability === 'spark') { drawCards(state, sideName, 1); pushActionLog(state, `Spark: ${card.name} draws a card.`); }
  if (card.ability === 'mend') { side.life = Math.min(side.maxLife, side.life + 3); pushActionLog(state, `Mend: hero healed for 3 (♥${side.life}).`); }
  if (card.ability === 'blast') { foe.life -= 2; pushActionLog(state, `Blast: 2 damage to the ${sideName === 'player' ? 'opponent' : 'your'} hero (♥${foe.life}).`); }
  return { ok: true };
}
