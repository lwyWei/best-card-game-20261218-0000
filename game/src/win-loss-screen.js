// Win screen and loss screen, with final score, life totals and restart.
export function winScreenHTML(state) {
  return endScreenHTML(state, true);
}
export function lossScreenHTML(state) {
  return endScreenHTML(state, false);
}
function endScreenHTML(state, won) {
  return `<section class="end-screen ${won ? 'win-screen' : 'loss-screen'}">
    <div class="end-burst">${won ? '✦ ★ ✦' : '☾ ✦ ☽'}</div>
    <h1 class="end-title">${won ? '🏆 YOU WIN!' : '💀 YOU LOSE'}</h1>
    <p class="end-line">${won
      ? 'The opponent lantern goes dark — your suits still burn bright!'
      : 'Your lantern flickers out… the opponent keeps the moonlit table.'}</p>
    <div class="end-stats">
      <span>FINAL SCORE&nbsp; You ${state.score.player} — ${state.score.ai} Opponent</span>
      <span>LIFE&nbsp; ♥ You ${Math.max(0, state.player.life)} · ♥ Opponent ${Math.max(0, state.ai.life)}</span>
      <span>ROUNDS&nbsp; ${state.round}</span>
    </div>
    <button id="restart-duel" class="start-btn">↻ PLAY AGAIN (R)</button>
    <button id="back-to-title" class="choice-btn">Title screen</button>
  </section>`;
}
