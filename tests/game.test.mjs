import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame, restoreGame} from '../src/game.mjs';

const game = (mode='predict',side='w') => createGame({mode,side,difficulty:'normal'},{legacy:true});
test('turns and legal moves, including unscored AI opening when player is Black',()=>{
  const black=game('predict','b');
  assert.equal(black.phase(),'engine'); assert.equal(black.move('e2e4'),false);
  assert.equal(black.reply('e2e4'),true); assert.equal(black.phase(),'player');
  assert.equal(black.score().attempts,0);
  assert.equal(black.move('e7e4'),false); assert.equal(black.move('e7e5'),true);
  assert.equal(black.phase(),'guess'); assert.equal(black.reply('g1f3'),false);
});
test('pending guess restores and cannot score twice',()=>{
  const g=game(); g.move('e2e4'); assert.equal(g.guess('e7e4'),false); g.guess('e7e5');
  const r=restoreGame(g.snapshot()); assert.equal(r.phase(),'engine');
  assert.equal(r.reply('e7e5'),true); assert.equal(r.reply('e7e5'),false);
  assert.deepEqual(r.score(),{attempts:1,correct:1,points:10,streak:1,best:1,last:true});
  assert.deepEqual(restoreGame(r.snapshot()).snapshot(),r.snapshot());
});
test('streak bonus and miss; classic has no prediction phase',()=>{
  const g=game();
  for(const [a,b,c] of [['e2e4','e7e5','e7e5'],['g1f3','b8c6','b8c6'],['f1c4','g8f6','f8c5']]) {
    assert.ok(g.move(a)); assert.ok(g.guess(b)); assert.ok(g.reply(c));
  }
  assert.deepEqual(g.score(),{attempts:3,correct:2,points:22,streak:0,best:2,last:false});
  const classic=game('classic'); classic.move('d2d4'); assert.equal(classic.phase(),'engine');
  assert.equal(classic.guess('d7d5'),false); classic.reply('d7d5'); assert.equal(classic.score().attempts,0);
});
test('castling and underpromotion replay as exact legal coordinate moves',()=>{
  const g=game('classic');
  for(const [a,b] of [['e2e4','e7e5'],['g1f3','b8c6'],['f1e2','g8f6'],['e1g1','f8c5']]) { assert.ok(g.move(a)); assert.ok(g.reply(b)); }
  assert.equal(restoreGame(g.snapshot()).board().flat().find(p=>p?.square==='g1')?.type,'k');
  const p=game('classic');
  for(const [a,b] of [['a2a4','h7h5'],['a4a5','h5h4'],['a5a6','h4h3'],['a6b7','h3g2']]) {assert.ok(p.move(a)); assert.ok(p.reply(b));}
  assert.equal(p.move('b7a8'),false);
  assert.equal(p.move('b7a8n'),true);
  assert.equal(restoreGame(p.snapshot()).board().flat().find(t=>t?.square==='a8')?.type,'n');
});
test('checkmate makes further inputs no-ops; corrupt histories are refused',()=>{
  const g=game('classic'); g.move('f2f3'); g.reply('e7e5'); g.move('g2g4'); g.reply('d8h4');
  assert.equal(g.phase(),'over'); assert.deepEqual(g.outcome(),{kind:'mate',winner:'b'});
  assert.equal(g.move('e2e4'),false);
  assert.equal(restoreGame({...g.snapshot(),events:[['p','e2e5']]}),null);
  assert.equal(restoreGame({...g.snapshot(),difficulty:'expert'}),null);
  assert.equal(restoreGame({...g.snapshot(),version:2}),null);
});
test('en passant and threefold position survive replay',()=>{
  const e=game('classic'); e.move('e2e4');e.reply('a7a6');e.move('e4e5');e.reply('d7d5');assert.ok(e.move('e5d6'));
  assert.ok(!restoreGame(e.snapshot()).board().flat().some(p=>p?.square==='d5'));
  const r=game('classic');
  for(let i=0;i<2;i++){r.move('g1f3');r.reply('g8f6');r.move('f3g1');r.reply('f6g8');}
  assert.equal(restoreGame(r.snapshot()).outcome().kind,'repetition');
});
