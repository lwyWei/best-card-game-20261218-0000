// Score and life totals, mana cost display and the turn indicator.

export function lifeTotalHTML(label, life, maxLife, cls) {
  const pct = Math.max(0, Math.min(100, (life / maxLife) * 100));
  return `<div class="life-total ${cls}" aria-label="${label} life total ${life}">
    <div class="life-label">${label}</div>
    <div class="life-number">♥ ${life}</div>
    <div class="life-bar"><i style="width:${pct}%"></i></div>
  </div>`;
}

export function manaCostDisplayHTML(mana, maxMana) {
  let pips = '';
  for (let i = 0; i < Math.max(maxMana, 1); i++) pips += `<span class="mana-pip${i < mana ? ' full' : ''}">◆</span>`;
  return `<div class="mana-display" aria-label="mana ${mana} of ${maxMana}">
    <b>MANA ${mana}/${maxMana}</b><div class="mana-pips">${pips}</div></div>`;
}

export function scoreAndTurnHTML(state) {
  const turn = state.phase === 'player' ? '▶ YOUR TURN' : state.phase === 'ai' ? '◀ OPPONENT TURN' : 'DUEL OVER';
  return `<div class="score-strip">
    <span class="turn-indicator">${turn}</span>
    <span class="round-score">ROUND ${state.round}</span>
    <span class="trick-score">SCORE&nbsp; You ${state.score.player} — ${state.score.ai} Opponent</span>
  </div>`;
}
