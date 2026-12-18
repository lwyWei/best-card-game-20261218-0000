// Title screen: name, suit legend, deck and difficulty choices, rules.
import { SUITS, DECK_CHOICES, cardByName } from './card-deck.js';
import { cardFaceHTML } from './card-render.js';
import { DIFFICULTY_CHOICES } from './opponent-ai.js';

export function titleScreenHTML(choice) {
  const showcase = ['Ember Dragon', 'Deep Leviathan', 'Old Oakheart', 'Moon Duchess']
    .map(n => cardFaceHTML(cardByName(n), { cls: 'showcase-card' })).join('');
  const suits = Object.values(SUITS)
    .map(s => `<span class="suit-legend" style="color:${s.color}">${s.shape} ${s.name}</span>`).join('');
  const decks = Object.entries(DECK_CHOICES).map(([k, d]) =>
    `<button class="choice-btn${choice.deckKind === k ? ' chosen' : ''}" data-deck="${k}">${d.label}<small>${d.blurb}</small></button>`).join('');
  const diffs = Object.entries(DIFFICULTY_CHOICES).map(([k, d]) =>
    `<button class="choice-btn${choice.difficulty === k ? ' chosen' : ''}" data-difficulty="${k}">${d.label} ♥${d.aiLife}<small>${d.blurb}</small></button>`).join('');
  return `<section class="title-screen">
    <div class="title-lanterns">✦ 🏮 ✦</div>
    <h1 class="game-title">LANTERN SUITS</h1>
    <p class="game-subtitle">— Moonlit Card Duel —</p>
    <p class="title-tagline">A complete card game: build a table of suit-bearers, spend mana on costs,
      attack past Guards, and burn the opponent's life ♥ to zero before yours goes dark.</p>
    <div class="suit-legends">${suits}</div>
    <div class="showcase-row">${showcase}</div>
    <h2>Choose your deck</h2><div class="choice-row">${decks}</div>
    <h2>Opponent difficulty</h2><div class="choice-row">${diffs}</div>
    <button id="start-duel" class="start-btn">▶ START THE DUEL</button>
    <p class="title-keys">Mouse: click hand card to play · click ready ⚔ card, then a target ·
      Keys: 1–7 play · Space end turn · M mute</p>
  </section>`;
}
