// Deterministic screenshot scenes (?shot=table|title|attack|win|loss) so the
// maker's screenshots show real game states: table, big play, win and loss.
import { cardByName } from './card-deck.js';
import { pushActionLog } from './action-log.js';

function ready(name, hurt = 0) {
  const c = cardByName(name);
  c.ready = true; c.health -= hurt;
  return c;
}

export function setupShotScene(state, shot) {
  if (shot === 'title') { state.screen = 'title'; return state; }
  state.round = 6;
  state.player.life = 14; state.ai.life = 11;
  state.player.maxMana = 7; state.player.mana = 4;
  state.ai.maxMana = 6; state.ai.mana = 1;
  state.score = { player: 3, ai: 2 };
  state.player.board = [ready('Ember Knight'), ready('Moon Jelly', 1), ready('Comet Rider')];
  state.ai.board = [ready('Grove Stag', 2), ready('Tide Singer'), ready('Thorn Archer')];
  state.player.hand = ['Cinder Sprite', 'Star Oracle', 'Ember Dragon', 'Sprout Cub', 'Paper Crane']
    .map(n => cardByName(n));
  state.ai.hand = ['x', 'x', 'x', 'x'].map(() => cardByName('Star Moth'));
  state.log = [];
  pushActionLog(state, 'Opponent plays Thorn Archer (◆2 ⚔3 ♥2).');
  pushActionLog(state, 'Ember Knight clashes with Grove Stag.');
  pushActionLog(state, 'You play Comet Rider — Charge!');
  state.banner = '▶ YOUR TURN — play cards, then attack!';
  if (shot === 'attack') {
    state.player.board[0] = ready('Ember Dragon');
    state.ai.life = 7;
    state.selectedAttackerId = state.player.board[0].id;
    state.banner = '⚔ BIG PLAY! EMBER DRAGON ⚔7 STRIKES THE OPPONENT HERO!';
    state.floater = '-7 ♥';
    pushActionLog(state, 'Ember Dragon strikes the opponent hero for 7!');
  }
  if (shot === 'win') {
    state.ai.life = 0; state.result = 'win'; state.screen = 'end'; state.phase = 'over';
  }
  if (shot === 'loss') {
    state.player.life = 0; state.result = 'loss'; state.screen = 'end'; state.phase = 'over';
  }
  return state;
}
