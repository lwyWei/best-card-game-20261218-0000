// The opponent AI: readable choices the player can counter. It plays its
// biggest affordable card, trades into Guard and lethal threats, and goes
// for the hero when the table is open. Difficulty sharpens its targeting.
import { guardCardsOnTable } from './attack-combat.js';

export const DIFFICULTY_CHOICES = {
  casual: { label: 'Casual', aiLife: 18, blurb: 'A gentle first duel.' },
  adept: { label: 'Adept', aiLife: 22, blurb: 'Trades smartly, guards well.' },
  archmage: { label: 'Archmage', aiLife: 26, blurb: 'Ruthless lethal hunter.' },
};

export function chooseOpponentCardToPlay(state) {
  const ai = state.ai;
  if (ai.board.length >= 5) return null;
  const affordable = ai.hand.filter(c => c.cost <= ai.mana);
  if (!affordable.length) return null;
  // Prefer Guard when behind on life, otherwise the biggest body.
  if (ai.life <= 10) {
    const guard = affordable.filter(c => c.ability === 'guard').sort((a, b) => b.health - a.health)[0];
    if (guard) return guard;
  }
  return affordable.sort((a, b) => (b.attack + b.health) - (a.attack + a.health))[0];
}

export function chooseOpponentAttack(state, attacker) {
  const guards = guardCardsOnTable(state.player.board);
  if (guards.length) return guards.sort((a, b) => a.health - b.health)[0];
  const diff = state.difficulty;
  // Lethal check: finish the hero when possible.
  if (state.player.life <= attacker.attack) return 'hero';
  if (diff === 'casual') return Math.random() < 0.5 && state.player.board.length
    ? state.player.board[0] : 'hero';
  // Adept/Archmage: kill a threat it can finish, else hit the hero.
  const killable = state.player.board
    .filter(c => c.health <= attacker.attack && c.attack >= 3)
    .sort((a, b) => b.attack - a.attack)[0];
  if (killable) return killable;
  if (diff === 'archmage' && state.player.board.length && attacker.health <= 2) {
    return state.player.board.sort((a, b) => b.attack - a.attack)[0];
  }
  return 'hero';
}
