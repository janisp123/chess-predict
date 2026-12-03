import { Chess } from 'chess.js';
import {advanceRain, INITIAL_RAIN} from './rain-state.mjs';

const settingsOK = s => s && ['predict','classic'].includes(s.mode) &&
  ['w','b'].includes(s.side) && ['easy','normal','hard'].includes(s.difficulty);
const uci = m => m.from + m.to + (m.promotion || '');
const movePattern = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const other = side => side === 'w' ? 'b' : 'w';
function moveDetails({from,to,flags,piece,captured,san}) {
  const move={from,to,flags,piece,san};
  if(captured)move.captureSquare=flags.includes('e')?to[0]+from[1]:to;
  return move;
}

export function createGame(settings, {legacy=false}={}) {
  if (!settingsOK(settings)) throw new TypeError('Invalid game settings');
  const {mode,side,difficulty} = settings;
  const chess = new Chess(), events = [];
  const duel = mode === 'predict' && !legacy;
  let rain=INITIAL_RAIN;
  let pending = null, afterPlayer = false, prediction = null, match = null, lastMove=null, beforeLastMove=null;
  const duelStats = {
    player:{correct:0,attempts:0,last:null},
    ai:{correct:0,attempts:0,last:null}
  };
  function scoreDuel(by, guessed, played) {
    const row=duelStats[by], correct=guessed===played;
    row.attempts++;
    if(correct)row.correct++;
    row.last={move:guessed,correct};
    return correct ? {by,move:played} : null;
  }
  function duelScore() {
    if(!duel)return null;
    const {player,ai}=duelStats;
    const clone=row=>({...row,last:row.last&&{...row.last}});
    const winner=phase()!=='over'?null:player.correct===ai.correct?'draw':player.correct>ai.correct?'player':'ai';
    return {player:clone(player),ai:clone(ai),winner};
  }
  const stats = {attempts:0,correct:0,points:0,streak:0,best:0,last:null};
  function phase() {
    if (chess.isGameOver()) return 'over';
    if (chess.turn() === side) return duel && prediction===null ? 'forecast' : 'player';
    return mode === 'predict' && (duel || afterPlayer) && pending === null ? 'guess' : 'engine';
  }
  function apply(kind, input) {
    if (typeof input !== 'string' || !movePattern.test(input)) return false;
    const legal = chess.moves({verbose:true}).find(m=>uci(m)===input);
    if (!legal) return false;
    if (kind === 'f') {
      if(phase()!=='forecast')return false;
      prediction=input;
    } else if (kind === 'g') {
      if (phase() !== 'guess') return false;
      pending = input;
    } else {
      if (phase() !== (kind === 'p' ? 'player' : 'engine')) return false;
      chess.move(legal);
      beforeLastMove=legal.before;
      lastMove=moveDetails(legal);
      match = null;
      if (kind === 'p') {
        afterPlayer = true;
        if(duel){match=scoreDuel('ai',prediction,input);prediction=null;}
      } else {
        afterPlayer = false;
        if (pending !== null) {
          if(duel)match=scoreDuel('player',pending,input);
          stats.attempts++;
          stats.last = pending === input;
          rain=advanceRain(rain,stats.last);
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
  // Snapshot replay positions once the game is over; the live board stays untouched.
  let replayMoves;
  function replayPosition(index) {
    if (phase()!=='over') return null;
    replayMoves ??= chess.history({verbose:true});
    const total=replayMoves.length;
    index ??= total;
    if (!Number.isInteger(index)||index<0||index>total) return null;
    const move=replayMoves[index-1];
    const position=move?.after??replayMoves[0]?.before??chess.fen();
    return {index,total,board:new Chess(position).board(),
      move:move?moveDetails(move):null};
  }
  return {
    move: input=>apply('p',input), guess: input=>apply('g',input), reply: input=>apply('a',input),
    legal: square=>chess.moves({verbose:true}).filter(m=>!square||m.from===square).map(uci),
    forecast: input=>apply('f',input), duelScore, lastMatch:()=>match&&{...match}, rainLevel:()=>rain.level, lastMove:()=>lastMove&&{...lastMove},
    boardBeforeLastMove:()=>beforeLastMove?new Chess(beforeLastMove).board():null,
    phase, outcome, turn:()=>chess.turn(), inCheck:()=>chess.inCheck(), board:()=>chess.board(),
    settings:()=>({mode,side,difficulty}), score:()=>({...stats}),
    pendingGuess:()=>pending,
    history:()=>chess.history(), replayPosition,
    engineMoves:()=>events.filter(([kind])=>kind==='p'||kind==='a').map(([,input])=>input),
    snapshot:()=>({version:duel?2:1,mode,side,difficulty,events:events.map(e=>e.slice())}),
  };
}

export function restoreGame(snapshot) {
  if (!settingsOK(snapshot) || ![1,2].includes(snapshot.version) || (snapshot.version===2 && snapshot.mode!=='predict') || !Array.isArray(snapshot.events) ||
      snapshot.events.length>30000) return null;
  const game=createGame(snapshot,{legacy:snapshot.version===1});
  const handler={p:game.move,g:game.guess,a:game.reply,f:game.forecast};
  for(const entry of snapshot.events) {
    if(!Array.isArray(entry)||entry.length!==2||!Object.hasOwn(handler,entry[0])||!handler[entry[0]](entry[1])) return null;
  }
  return game;
}
