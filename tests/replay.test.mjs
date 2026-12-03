import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreGame} from '../src/game.mjs';

const settings={version:1,mode:'classic',side:'w',difficulty:'normal'};
const restore=moves=>restoreGame({...settings,events:moves.map((move,i)=>[i%2?'a':'p',move])});
const foolsMate=['f2f3','e7e5','g2g4','d8h4'];

test('finished game replay reconstructs positions without changing the saved match',()=>{
  const game=restore(foolsMate);
  const saved=game.snapshot();
  const final=game.replayPosition();
  assert.equal(final.index,4);
  assert.equal(final.total,4);
  assert.deepEqual(final.board,game.board());
  assert.equal(final.move.san,'Qh4#');
  const earlier=game.replayPosition(3);
  assert.equal(earlier.board.flat().find(piece=>piece?.square==='d8').type,'q');
  assert.equal(earlier.move.san,'g4');
  const start=game.replayPosition(0);
  assert.equal(start.move,null);
  assert.equal(start.board.flat().find(piece=>piece?.square==='f2').type,'p');
  assert.equal(game.replayPosition(-1),null);
  assert.equal(game.replayPosition(5),null);
  assert.deepEqual(game.snapshot(),saved);
  assert.equal(game.phase(),'over');
  assert.equal(restore(foolsMate.slice(0,2)).replayPosition(),null);
});

test('draw replay retains captures and castling in the correct positions',()=>{
  const game=restore(['e2e4','d7d5','e4d5','g8f6','g1f3','e7e6','f1e2','f8e7','e1g1','e8g8',
    'f3h4','f6h5','h4f3','h5f6','f3h4','f6h5','h4f3','h5f6']);
  assert.equal(game.outcome().kind,'repetition');
  const at=(index,square)=>game.replayPosition(index).board.flat().find(piece=>piece?.square===square);
  assert.equal(at(2,'d5').color,'b');
  assert.equal(at(3,'d5').color,'w');
  assert.equal(at(8,'e1').type,'k');
  assert.equal(at(8,'h1').type,'r');
  assert.equal(at(9,'g1').type,'k');
  assert.equal(at(9,'f1').type,'r');
});
