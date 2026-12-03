import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,restoreGame} from '../src/game.mjs';
import {boardPoint, moveTracks, SLOW_MOVE_MS} from '../src/move-view.mjs';

test('both board orientations address the true from/to squares',()=>{
 assert.equal(SLOW_MOVE_MS,2000);
 assert.deepEqual(boardPoint('e2','w'),[4.5,6.5]);assert.deepEqual(boardPoint('e4','w'),[4.5,4.5]);
 assert.deepEqual(boardPoint('e2','b'),[3.5,1.5]);assert.deepEqual(boardPoint('e4','b'),[3.5,3.5]);
});
test('castling includes the rook glide but one actual last-move arrow',()=>{
 assert.deepEqual(moveTracks({from:'e1',to:'g1',flags:'k'}),[{from:'e1',to:'g1'},{from:'h1',to:'f1'}]);
 assert.deepEqual(moveTracks({from:'e8',to:'c8',flags:'q'}),[{from:'e8',to:'c8'},{from:'a8',to:'d8'}]);
 assert.deepEqual(moveTracks({from:'g7',to:'g8',flags:'p'}),[{from:'g7',to:'g8'}]);
});
test('last move ignores guesses and can be restored from previous logs',()=>{
 const g=createGame({mode:'predict',side:'w',difficulty:'normal'},{legacy:true});
 assert.equal(g.lastMove(),null);g.move('e2e4');g.guess('e7e5');
 const a=restoreGame(g.snapshot());assert.equal(a.lastMove().from,'e2');assert.equal(a.lastMove().to,'e4');
 a.reply('e7e5');assert.equal(a.lastMove().from,'e7');assert.equal(a.lastMove().to,'e5');
});

test('important pieces land harder without changing move duration',async()=>{
 const {pieceLanding,slowFrames}=await import('../src/move-view.mjs');
 assert.equal(pieceLanding('p').weight,1);
 assert.ok(pieceLanding('r').compression>pieceLanding('n').compression);
 assert.ok(pieceLanding('k').compression>pieceLanding('q').compression);
 assert.ok(pieceLanding('q').duration>pieceLanding('p').duration);
 const frames=slowFrames(0,-2,'q',false);
 assert.equal(frames.at(-1).transform,'translate(0%,-200%)');
 assert.ok(frames.some(f=>f.transform.includes('scale')));
 assert.ok(!slowFrames(0,-2,'q',true).some(f=>f.transform.includes('scale')));
});

test('heavier pieces kick up more dust without extending the move',async()=>{
 const {pieceLanding}=await import('../src/move-view.mjs');
 assert.equal(pieceLanding('p').dust,3);
 assert.ok(pieceLanding('q').dust>pieceLanding('r').dust);
 assert.ok(pieceLanding('r').dust>pieceLanding('p').dust);
 assert.equal(SLOW_MOVE_MS,2000);
});
