import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,restoreGame} from '../src/game.mjs';
const request=side=>({mode:'predict',side,difficulty:'normal'});
test('White player cannot move before AI locks a legal guess, and both sides can score',()=>{
 const g=createGame(request('w'));
 assert.equal(g.phase(),'forecast');
 assert.equal(g.move('e2e4'),false);assert.equal(g.forecast('e2e5'),false);
 assert.equal(g.forecast('e2e4'),true);assert.equal(g.forecast('d2d4'),false);
 assert.equal(g.duelScore().ai.attempts,0);
 assert.equal(g.move('e2e5'),false);assert.equal(g.move('e2e4'),true);
 assert.deepEqual(g.duelScore().ai,{correct:1,attempts:1,last:{move:'e2e4',correct:true}});
 assert.deepEqual(g.lastMatch(),{by:'ai',move:'e2e4'});
 assert.equal(g.phase(),'guess');assert.equal(g.guess('e7e5'),true);
 assert.equal(g.reply('e7e5'),true);
 assert.equal(g.duelScore().player.correct,1);
 assert.deepEqual(g.lastMatch(),{by:'player',move:'e7e5'});
 assert.equal(g.duelScore().winner,null);
});
test('Black predicts opening; a reload while AI reply is pending awards at most one point',()=>{
 let g=createGame(request('b'));
 assert.equal(g.phase(),'guess');assert.ok(g.guess('e2e4'));
 g=restoreGame(g.snapshot());assert.equal(g.phase(),'engine');assert.ok(g.reply('e2e4'));
 assert.equal(g.reply('e2e4'),false);assert.equal(g.duelScore().player.correct,1);
 assert.equal(g.phase(),'forecast');assert.ok(g.forecast('e7e5'));
 g=restoreGame(g.snapshot());assert.equal(g.phase(),'player');assert.ok(g.move('c7c5'));
 assert.equal(g.duelScore().ai.correct,0);assert.equal(g.duelScore().ai.attempts,1);
 assert.equal(g.lastMatch(),null);
});
test('prediction winner can differ from chess winner',()=>{
 const g=createGame(request('w'));
 g.forecast('e2e4');g.move('f2f3');g.guess('e7e5');g.reply('e7e5');
 g.forecast('d2d4');g.move('g2g4');g.guess('d8h4');g.reply('d8h4');
 assert.deepEqual(g.outcome(),{kind:'mate',winner:'b'});
 assert.equal(g.duelScore().winner,'player');
 assert.equal(restoreGame(g.snapshot()).duelScore().player.correct,2);
});
test('equal correct guesses at checkmate are a prediction draw',()=>{
 const g=createGame(request('w'));
 g.forecast('f2f3');g.move('f2f3');g.guess('e7e6');g.reply('e7e5');
 g.forecast('g2g4');g.move('g2g4');g.guess('d8h4');g.reply('d8h4');
 assert.equal(g.duelScore().winner,'ai');
 const t=createGame(request('w'));
 t.forecast('f2f3');t.move('f2f3');t.guess('e7e5');t.reply('e7e5');
 t.forecast('g2g4');t.move('g2g4');t.guess('d8h4');t.reply('d8h4');
 assert.equal(t.duelScore().winner,'draw');
});
test('legacy Predict saves stay playable without changing the scoring mid-match',()=>{
 const old=restoreGame({version:1,mode:'predict',side:'b',difficulty:'normal',events:[['a','e2e4'],['p','e7e5'],['g','g1f3']]});
 assert.equal(old.phase(),'engine');assert.equal(old.duelScore(),null);assert.ok(old.reply('g1f3'));
 assert.equal(old.score().points,10); assert.equal(old.snapshot().version,1);
 assert.equal(restoreGame({version:2,mode:'predict',side:'w',difficulty:'normal',events:[['p','e2e4']]}),null);
});
