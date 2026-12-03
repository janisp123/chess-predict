import { Chess } from 'chess.js';

const settingsOK = s => s && ['predict','classic'].includes(s.mode) &&
  ['w','b'].includes(s.side) && ['normal','hard'].includes(s.difficulty);
const uci = m => m.from + m.to + (m.promotion || '');
const movePattern = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const other = side => side === 'w' ? 'b' : 'w';

export function createGame(settings) {
  if (!settingsOK(settings)) throw new TypeError('Invalid game settings');
  const {mode,side,difficulty} = settings;
  const chess = new Chess(), events = [];
  let pending = null, afterPlayer = false;
  const stats = {attempts:0,correct:0,points:0,streak:0,best:0,last:null};
  function phase() {
    if (chess.isGameOver()) return 'over';
    if (chess.turn() === side) return 'player';
    return mode === 'predict' && afterPlayer && pending === null ? 'guess' : 'engine';
  }
  function apply(kind, input) {
    if (typeof input !== 'string' || !movePattern.test(input)) return false;
    const legal = chess.moves({verbose:true}).find(m=>uci(m)===input);
    if (!legal) return false;
    if (kind === 'g') {
      if (phase() !== 'guess') return false;
      pending = input;
    } else {
      if (phase() !== (kind === 'p' ? 'player' : 'engine')) return false;
      chess.move(legal);
      if (kind === 'p') {
        afterPlayer = true;
      } else {
        afterPlayer = false;
        if (pending !== null) {
          stats.attempts++;
          stats.last = pending === input;
          if (stats.last) {
            stats.correct++;
            stats.points += 10 + Math.min(stats.streak * 2,10);
            stats.streak++;
            stats.best = Math.max(stats.best,stats.streak);
          } else {
            stats.streak = 0;
          }
          pending = null;
        }
      }
    }
    events.push([kind,input]);
    return true;
  }
  function outcome() {
    if (chess.isCheckmate()) return {kind:'mate',winner:other(chess.turn())};
    if (chess.isStalemate()) return {kind:'stalemate'};
    if (chess.isThreefoldRepetition()) return {kind:'repetition'};
    if (chess.isInsufficientMaterial()) return {kind:'material'};
    if (chess.isDraw()) return {kind:'draw'};
    return null;
  }
  return {
    move: input=>apply('p',input), guess: input=>apply('g',input), reply: input=>apply('a',input),
    legal: square=>chess.moves({verbose:true}).filter(m=>!square||m.from===square).map(uci),
    phase, outcome, turn:()=>chess.turn(), inCheck:()=>chess.inCheck(), board:()=>chess.board(),
    settings:()=>({mode,side,difficulty}), score:()=>({...stats}),
    pendingGuess:()=>pending,
    history:()=>chess.history(),
    engineMoves:()=>events.filter(([kind])=>kind!=='g').map(([,input])=>input),
    snapshot:()=>({version:1,mode,side,difficulty,events:events.map(e=>e.slice())}),
  };
}

export function restoreGame(snapshot) {
  if (!settingsOK(snapshot) || snapshot.version!==1 || !Array.isArray(snapshot.events) ||
      snapshot.events.length>30000) return null;
  const game=createGame(snapshot);
  const handler={p:game.move,g:game.guess,a:game.reply};
  for(const entry of snapshot.events) {
    if(!Array.isArray(entry)||entry.length!==2||!Object.hasOwn(handler,entry[0])||!handler[entry[0]](entry[1])) return null;
  }
  return game;
}
