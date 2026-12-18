// The action log: every draw, play and attack, readable at a glance.
export function pushActionLog(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 7);
}
export function actionLogHTML(state) {
  return `<div class="action-log" aria-label="action log"><h3>ACTION LOG</h3>${
    state.log.map(l => `<div class="log-line">${l}</div>`).join('') || '<div class="log-line">The duel begins…</div>'
  }</div>`;
}
export function rulesHelpHTML() {
  return `<div class="rules-help"><h3>HOW TO PLAY</h3>
    <p>Click a glowing card in your <b>hand</b> to play it (pay its ◆ <b>cost</b> in mana).</p>
    <p>Click a ready ⚔ card on your <b>table</b>, then click an enemy card or the opponent hero.</p>
    <p><b>Guard</b> cards must be attacked first. Reduce the opponent <b>life ♥</b> to 0 to win.</p>
    <p>Keys: <b>1–7</b> play card · <b>Space</b> end turn · <b>Esc</b> cancel · <b>M</b> mute</p></div>`;
}
