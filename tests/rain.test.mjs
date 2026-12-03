import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,restoreGame} from '../src/game.mjs';
import {advanceRain} from '../src/rain-state.mjs';

test('rain builds with hits, fades in steps and vanishes on the third consecutive miss',()=>{
 let r={level:0,misses:0};
 for(let i=1;i<=9;i++){r=advanceRain(r,true);assert.equal(r.level,Math.min(i,6));}
 r=advanceRain(r,false);assert.equal(r.level,4);
 r=advanceRain(r,false);assert.equal(r.level,2);
 r=advanceRain(r,false);assert.deepEqual(r,{level:0,misses:3});
 assert.equal(advanceRain(r,false).level,0);
 assert.deepEqual(advanceRain(r,true),{level:1,misses:0});
 assert.deepEqual(advanceRain({level:6,misses:2},true),{level:6,misses:0});
});
test('only the player’s settled guess affects rain, not the AI hit or a pending prediction',()=>{
 const g=createGame({mode:'predict',side:'w',difficulty:'normal'});
 g.forecast('e2e4');g.move('e2e4');assert.equal(g.rainLevel(),0);
 g.guess('e7e5');assert.equal(g.rainLevel(),0);
 const r=restoreGame(g.snapshot());assert.equal(r.rainLevel(),0);
 r.reply('e7e5');assert.equal(r.rainLevel(),1);
 assert.equal(restoreGame(r.snapshot()).rainLevel(),1);
 assert.equal(r.reply('e7e5'),false);assert.equal(r.rainLevel(),1);
});
test('a prediction hit still starts rain on the move that delivers checkmate against the player',()=>{
 const g=createGame({mode:'predict',side:'w',difficulty:'normal'});
 g.forecast('e2e4');g.move('f2f3');g.guess('e7e6');g.reply('e7e5');
 g.forecast('g2g4');g.move('g2g4');g.guess('d8h4');g.reply('d8h4');
 assert.equal(g.outcome().winner,'b');assert.equal(g.rainLevel(),1);
 const classic=createGame({mode:'classic',side:'w',difficulty:'normal'});
 classic.move('e2e4');classic.reply('e7e5');assert.equal(classic.rainLevel(),0);
});
