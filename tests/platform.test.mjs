import test from 'node:test';
import assert from 'node:assert/strict';
import { PALETTE, loadPreferences, savePreferences, loadGame, saveGame } from '../src/preferences.mjs';
import { ENGINE_RATING, findMove } from '../src/engine.mjs';
import {createGame} from '../src/game.mjs';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('link values are allowlisted and only override that visit',()=>{
 const s=store(); assert.ok(savePreferences(s,{lang:'lv',color:'blue'}));
 assert.deepEqual(loadPreferences(s,'#lang=ru&color=violet'),{lang:'ru',color:'violet',large:false,rulesClosed:false,style:'grimdark',speed:'normal'});
 assert.deepEqual(loadPreferences(s,'#lang=XX&color=url(x)'),{lang:'lv',color:'blue',large:false,rulesClosed:false,style:'grimdark',speed:'normal'});
 assert.deepEqual(loadPreferences(s,''),{lang:'lv',color:'blue',large:false,rulesClosed:false,style:'grimdark',speed:'normal'}); assert.equal(Object.keys(PALETTE).length,4);
});
test('storage unavailable or malformed does not crash',()=>{
 const bad={getItem:()=>{throw new Error('denied')},setItem:()=>{throw new Error('denied')}};
 assert.deepEqual(loadPreferences(bad,''),{lang:'en',color:'green',large:false,rulesClosed:false,style:'grimdark',speed:'normal'});
 assert.equal(loadGame(bad).status,'unavailable');
 const g=createGame({mode:'predict',side:'w',difficulty:'hard'},{legacy:true});g.move('e2e4');g.guess('e7e5');
 const s=store(); assert.equal(saveGame(bad,g),false); assert.equal(saveGame(s,g),true);
 assert.equal(loadGame(s).game.pendingGuess(),'e7e5');
 assert.equal(loadGame({getItem:()=> 'not json'}).status,'invalid');
 assert.equal(loadGame({getItem:()=>JSON.stringify({version:2})}).status,'invalid');
});
const fake=(reply='bestmove e7e5')=>{
 const obj={commands:[],terminated:0,terminate(){this.terminated++},postMessage(msg){
  this.commands.push(msg);
  if(msg==='uci') queueMicrotask(()=>this.onmessage?.({data:'uciok'}));
  if(msg==='isready') queueMicrotask(()=>this.onmessage?.({data:'readyok'}));
  if(msg.startsWith('go ')&&reply) queueMicrotask(()=>this.onmessage?.({data:reply}));
 }};return obj;
};
test('two exact UCI strength settings and a played position, not a guess',async()=>{
 assert.deepEqual(ENGINE_RATING,{normal:1400,hard:2300});
 for(const level of ['normal','hard']) {
  const w=fake();
  assert.equal(await findMove({difficulty:level,moves:['e2e4'],makeWorker:()=>w}), 'e7e5');
  assert.ok(w.commands.includes('setoption name UCI_LimitStrength value true'));
  assert.ok(w.commands.includes('setoption name UCI_Elo value '+ENGINE_RATING[level]));
  assert.ok(w.commands.includes('position startpos moves e2e4'));
  assert.equal(w.terminated,1);
 }
});
test('malformed response and timeout clean up worker',async()=>{
 const w=fake('bestmove !!');
 await assert.rejects(findMove({difficulty:'hard',moves:[],makeWorker:()=>w}),/invalid/);
 assert.equal(w.terminated,1);
 const h=fake(null);
 await assert.rejects(findMove({difficulty:'normal',moves:[],makeWorker:()=>h,timeout:15}),/timed out/);
 assert.equal(h.terminated,1);
});
test('aborted search cannot deliver a move',async()=>{
 const c=new AbortController(), w=fake();
 const result=findMove({difficulty:'normal',moves:[],makeWorker:()=>w,signal:c.signal});
 c.abort(); await assert.rejects(result,{name:'AbortError'});
 assert.equal(w.terminated,1);
});
