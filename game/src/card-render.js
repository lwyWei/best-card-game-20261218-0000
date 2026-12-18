// Rendering one card, the player's fanned hand, the opponent's hand and the
// table rows. Cost, suit shape, attack value and health are always readable.
import { SUITS, ABILITY_TEXT } from './card-deck.js';

export function cardFaceHTML(card, opts = {}) {
  const suit = SUITS[card.suit];
  const hurt = card.health < card.maxHealth ? ' hurt' : '';
  return `<div class="card suit-${card.suit} ${opts.cls || ''}" data-card-id="${card.id}"
      style="--suit:${suit.color};--deep:${suit.deep};${opts.style || ''}" title="${card.name} — ${ABILITY_TEXT[card.ability]}">
    <div class="card-cost" aria-label="cost ${card.cost}">${card.cost}</div>
    <div class="card-suit" aria-label="${suit.name} suit">${suit.shape}</div>
    <div class="card-art art-${card.suit}"><span>${suit.shape}</span></div>
    <div class="card-name">${card.name}</div>
    <div class="card-ability">${ABILITY_TEXT[card.ability]}</div>
    <div class="card-values">
      <span class="card-attack" aria-label="attack value">⚔ ${card.attack}</span>
      <span class="card-health${hurt}" aria-label="health value">♥ ${card.health}</span>
    </div>
  </div>`;
}

export function playerHandFanHTML(hand, mana, selectedId) {
  const n = hand.length;
  return hand.map((card, i) => {
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4;
    const lift = Math.abs(i - mid) * 6;
    const playable = card.cost <= mana ? ' playable' : ' unplayable';
    const sel = card.id === selectedId ? ' selected' : '';
    return cardFaceHTML(card, {
      cls: `hand-card${playable}${sel}`,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
    }).replace('data-card-id', `data-hand-index="${i}" data-card-id`);
  }).join('');
}

export function opponentHandHTML(count) {
  let backs = '';
  for (let i = 0; i < count; i++) {
    const rot = (i - (count - 1) / 2) * 5;
    backs += `<div class="card-back" style="transform:rotate(${rot}deg)"><span>✦</span></div>`;
  }
  return backs || '<div class="hand-empty">opponent hand empty</div>';
}

export function tableRowHTML(board, side, selectedId, targetable) {
  if (!board.length) return `<div class="table-empty">${side === 'player' ? 'Your table is empty — play a card from your hand' : 'Opponent table is empty'}</div>`;
  return board.map(card => {
    const ready = side === 'player' && card.ready && !card.exhausted ? ' ready-to-attack' : '';
    const tired = card.exhausted ? ' exhausted' : '';
    const sel = card.id === selectedId ? ' selected-attacker' : '';
    const tgt = targetable ? ' targetable' : '';
    return cardFaceHTML(card, { cls: `table-card${ready}${tired}${sel}${tgt}` })
      .replace('data-card-id', `data-board-side="${side}" data-card-id`);
  }).join('');
}

export function deckAndDiscardHTML(deckCount, discardCount, label) {
  return `<div class="piles" aria-label="${label} deck and discard piles">
    <div class="pile deck-pile"><span>✦</span><b>${deckCount}</b><small>DECK</small></div>
    <div class="pile discard-pile"><span>♺</span><b>${discardCount}</b><small>DISCARD</small></div>
  </div>`;
}
