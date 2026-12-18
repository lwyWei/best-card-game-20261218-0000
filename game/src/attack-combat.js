// Attack combat: damage, Guard rules, Drain, deaths and score.
import { pushActionLog } from './action-log.js';

export function guardCardsOnTable(board) {
  return board.filter(c => c.ability === 'guard' && c.health > 0);
}

// Returns {ok, reason} — target is a card or the string 'hero'.
export function canAttackTarget(state, attackerSide, target) {
  const defenderBoard = attackerSide === 'player' ? state.ai.board : state.player.board;
  const guards = guardCardsOnTable(defenderBoard);
  if (guards.length && (target === 'hero' || target.ability !== 'guard')) {
    return { ok: false, reason: 'A Guard card blocks the way — attack the Guard first!' };
  }
  return { ok: true };
}

export function resolveAttack(state, attackerSide, attacker, target) {
  const atk = state[attackerSide];
  const def = attackerSide === 'player' ? state.ai : state.player;
  attacker.exhausted = true;
  const events = [];
  if (target === 'hero') {
    def.life -= attacker.attack;
    events.push(`${attacker.name} strikes the ${attackerSide === 'player' ? 'opponent' : 'your'} hero for ${attacker.attack}!`);
    state.banner = `⚔ ${attacker.attack} DAMAGE TO ${attackerSide === 'player' ? 'OPPONENT' : 'YOU'}!`;
  } else {
    target.health -= attacker.attack;
    attacker.health -= target.attack;
    events.push(`${attacker.name} ⚔${attacker.attack} clashes with ${target.name} ⚔${target.attack}.`);
    state.banner = `⚔ ${attacker.name} vs ${target.name}!`;
  }
  if (attacker.ability === 'drain' && attacker.attack > 0) {
    atk.life = Math.min(atk.maxLife, atk.life + attacker.attack);
    events.push(`Drain: ${attacker.name} restores ${attacker.attack} life.`);
  }
  for (const side of [state.player, state.ai]) {
    const dead = side.board.filter(c => c.health <= 0);
    for (const d of dead) {
      side.discard.push(d);
      events.push(`${d.name} is shattered and discarded.`);
      if (side === state.ai) state.score.player++;
      if (side === state.player) state.score.ai++;
    }
    side.board = side.board.filter(c => c.health > 0);
  }
  events.forEach(e => pushActionLog(state, e));
  return events;
}

export function checkWinOrLoss(state) {
  if (state.ai.life <= 0) return 'win';
  if (state.player.life <= 0) return 'loss';
  return null;
}
