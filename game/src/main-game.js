// Lantern Suits — main game: table layout, mouse and keyboard play,
// opponent turns, win/loss flow. Title screen, table with player's hand and
// opponent's hand, card values/suits/costs, score and life, win/loss screens.
import { newCardMatch, startTurn, playCardFromHand } from './turn-engine.js';
import { resolveAttack, canAttackTarget, checkWinOrLoss } from './attack-combat.js';
import { chooseOpponentCardToPlay, chooseOpponentAttack } from './opponent-ai.js';
import { playerHandFanHTML, opponentHandHTML, tableRowHTML, deckAndDiscardHTML } from './card-render.js';
import { lifeTotalHTML, manaCostDisplayHTML, scoreAndTurnHTML } from './score-life.js';
import { actionLogHTML, rulesHelpHTML, pushActionLog } from './action-log.js';
import { titleScreenHTML } from './title-screen.js';
import { winScreenHTML, lossScreenHTML } from './win-loss-screen.js';
import { setupShotScene } from './shot-scenes.js';
import { cardSounds, toggleMute, isMuted } from './sound-synth.js';

const root = document.getElementById('card-game-table');
const choice = { deckKind: 'ember', difficulty: 'adept' };
let state = { screen: 'title' };
let busy = false;

function tableHTML() {
  const s = state;
  const attacker = s.player.board.find(c => c.id === s.selectedAttackerId);
  return `<section class="table-screen">
    <header class="table-header">
      <div class="mini-title">🏮 LANTERN SUITS</div>
      ${scoreAndTurnHTML(s)}
      <button id="mute-btn" class="small-btn">${isMuted() ? '🔇 Sound off' : '🔊 Sound on'} (M)</button>
    </header>
    <div class="banner">${s.banner || ''}${s.floater ? `<span class="damage-floater">${s.floater}</span>` : ''}</div>
    <div class="opponent-zone">
      ${lifeTotalHTML('OPPONENT ♥ LIFE', Math.max(0, s.ai.life), s.ai.maxLife, 'opponent-life')}
      <button id="opponent-hero" class="hero-target${attacker ? ' targetable' : ''}"
        title="Attack the opponent hero">👤 OPPONENT HERO<br><b>♥ ${Math.max(0, s.ai.life)}</b></button>
      <div class="opponent-hand" aria-label="opponent hand">${opponentHandHTML(s.ai.hand.length)}
        <span class="hand-count">opponent hand ×${s.ai.hand.length}</span></div>
      ${deckAndDiscardHTML(s.ai.deck.length, s.ai.discard.length, 'opponent')}
    </div>
    <div class="table-row opponent-table" aria-label="opponent table">
      ${tableRowHTML(s.ai.board, 'ai', null, !!attacker)}</div>
    <div class="table-middle"><span>— ✦ the moonlit table ✦ —</span></div>
    <div class="table-row player-table" aria-label="your table">
      ${tableRowHTML(s.player.board, 'player', s.selectedAttackerId, false)}</div>
    <div class="player-zone">
      ${lifeTotalHTML('YOUR ♥ LIFE', Math.max(0, s.player.life), s.player.maxLife, 'player-life')}
      ${manaCostDisplayHTML(s.player.mana, s.player.maxMana)}
      <div class="player-hand" aria-label="your hand">${playerHandFanHTML(s.player.hand, s.player.mana, null)}</div>
      ${deckAndDiscardHTML(s.player.deck.length, s.player.discard.length, 'your')}
      <button id="end-turn" class="end-turn-btn" ${s.phase !== 'player' || busy ? 'disabled' : ''}>
        END TURN ⏭<small>Space</small></button>
    </div>
    <aside class="side-panel">${actionLogHTML(s)}${rulesHelpHTML()}</aside>
  </section>`;
}

function render() {
  if (state.screen === 'title') root.innerHTML = titleScreenHTML(choice);
  else if (state.screen === 'end') root.innerHTML = state.result === 'win' ? winScreenHTML(state) : lossScreenHTML(state);
  else root.innerHTML = tableHTML();
  bind();
}

function finishIfEnded() {
  const result = checkWinOrLoss(state);
  if (!result) return false;
  state.result = result; state.screen = 'end'; state.phase = 'over';
  if (result === 'win') cardSounds.winFanfare(); else cardSounds.lossToll();
  render();
  return true;
}

function startDuel() {
  state = newCardMatch(choice);
  cardSounds.turnBell();
  render();
}

async function opponentTurn() {
  busy = true; render();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(650);
  let guard = 0;
  while (guard++ < 4) {
    const card = chooseOpponentCardToPlay(state);
    if (!card) break;
    playCardFromHand(state, 'ai', card);
    cardSounds.playCard(); render();
    if (finishIfEnded()) { busy = false; return; }
    await wait(700);
  }
  for (const attacker of [...state.ai.board]) {
    if (!attacker.ready || attacker.exhausted || attacker.health <= 0) continue;
    const target = chooseOpponentAttack(state, attacker);
    resolveAttack(state, 'ai', attacker, target);
    cardSounds.attackHit(); render();
    if (finishIfEnded()) { busy = false; return; }
    await wait(750);
  }
  state.round++;
  startTurn(state, 'player');
  cardSounds.turnBell();
  busy = false;
  render();
  finishIfEnded();
}

function endPlayerTurn() {
  if (state.phase !== 'player' || busy) return;
  state.selectedAttackerId = null;
  state.floater = '';
  startTurn(state, 'ai');
  pushActionLog(state, 'You end your turn.');
  render();
  opponentTurn();
}

function playerPlayHandIndex(i) {
  if (state.phase !== 'player' || busy) return;
  const card = state.player.hand[i];
  if (!card) return;
  const res = playCardFromHand(state, 'player', card);
  if (!res.ok) { state.banner = '⚠ ' + res.reason; }
  else cardSounds.playCard();
  render();
  finishIfEnded();
}

function playerAttack(target) {
  const attacker = state.player.board.find(c => c.id === state.selectedAttackerId);
  if (!attacker) return;
  const check = canAttackTarget(state, 'player', target);
  if (!check.ok) { state.banner = '⚠ ' + check.reason; render(); return; }
  resolveAttack(state, 'player', attacker, target);
  state.floater = target === 'hero' ? `-${attacker.attack} ♥` : '💥';
  state.selectedAttackerId = null;
  cardSounds.attackHit();
  render();
  finishIfEnded();
}

function bind() {
  root.querySelectorAll('[data-deck]').forEach(b => b.onclick = () => { choice.deckKind = b.dataset.deck; render(); });
  root.querySelectorAll('[data-difficulty]').forEach(b => b.onclick = () => { choice.difficulty = b.dataset.difficulty; render(); });
  const start = root.querySelector('#start-duel');
  if (start) start.onclick = startDuel;
  const restart = root.querySelector('#restart-duel');
  if (restart) restart.onclick = startDuel;
  const back = root.querySelector('#back-to-title');
  if (back) back.onclick = () => { state = { screen: 'title' }; render(); };
  const mute = root.querySelector('#mute-btn');
  if (mute) mute.onclick = () => { toggleMute(); render(); };
  const end = root.querySelector('#end-turn');
  if (end) end.onclick = endPlayerTurn;
  root.querySelectorAll('[data-hand-index]').forEach(el =>
    el.onclick = () => playerPlayHandIndex(Number(el.dataset.handIndex)));
  root.querySelectorAll('[data-board-side="player"]').forEach(el => el.onclick = () => {
    if (state.phase !== 'player' || busy) return;
    const card = state.player.board.find(c => c.id === Number(el.dataset.cardId));
    if (!card.ready || card.exhausted) {
      state.banner = `⚠ ${card.name} cannot attack yet${card.exhausted ? ' (already attacked)' : ' (just played — Charge attacks at once)'}.`;
      render(); return;
    }
    state.selectedAttackerId = state.selectedAttackerId === card.id ? null : card.id;
    state.banner = state.selectedAttackerId
      ? `⚔ ${card.name} selected — click an enemy card or the opponent hero!` : '▶ YOUR TURN';
    render();
  });
  root.querySelectorAll('[data-board-side="ai"]').forEach(el => el.onclick = () => {
    const target = state.ai.board.find(c => c.id === Number(el.dataset.cardId));
    if (target) playerAttack(target);
  });
  const hero = root.querySelector('#opponent-hero');
  if (hero) hero.onclick = () => playerAttack('hero');
}

document.addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') { toggleMute(); render(); return; }
  if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { startDuel(); return; }
  if (state.screen === 'end' && (e.key === 'r' || e.key === 'R' || e.key === 'Enter')) { startDuel(); return; }
  if (state.screen !== 'table') return;
  if (e.key >= '1' && e.key <= '7') playerPlayHandIndex(Number(e.key) - 1);
  else if (e.key === ' ') { e.preventDefault(); endPlayerTurn(); }
  else if (e.key === 'Escape') { state.selectedAttackerId = null; render(); }
});

// Screenshot scenes for the maker's dossier screenshots.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  state = setupShotScene(newCardMatch({ ...choice, seed: 20261218 }), shot);
}
render();
