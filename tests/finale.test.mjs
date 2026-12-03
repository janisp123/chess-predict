import test from 'node:test';
import assert from 'node:assert/strict';
import {resultSummary,collapsePlan,FINALE_MS} from '../src/finale.mjs';

test('prediction wins upgrade board victories but cannot override a draw or defeat',()=>{
 assert.deepEqual(resultSummary({kind:'mate',winner:'b'},'b','player'),
  {title:'totalVictory',board:'resultWin',predictions:'resultWin',loser:'w'});
 assert.deepEqual(resultSummary({kind:'mate',winner:'w'},'b','player'),
  {title:'boardDefeat',board:'resultLoss',predictions:'resultWin',loser:'b'});
 assert.deepEqual(resultSummary({kind:'stalemate'},'w','player'),
  {title:'boardDraw',board:'resultDraw',predictions:'resultWin',loser:null});
 assert.deepEqual(resultSummary({kind:'mate',winner:'w'},'w','ai'),
  {title:'boardVictory',board:'resultWin',predictions:'resultLoss',loser:'b'});
 assert.equal(resultSummary({kind:'mate',winner:'w'},'w',null).predictions,null);
 assert.equal(resultSummary(null,'w','player'),null);
});
test('only the checkmated pieces are staggered, starting at their king',()=>{
 const board=[[{square:'a8',type:'r',color:'b'},{square:'h8',type:'n',color:'b'}],
  [{square:'b8',type:'k',color:'b'},{square:'b7',type:'q',color:'w'}]];
 const plan=collapsePlan(board,'b');
 assert.deepEqual(plan.map(p=>p.square),['b8','a8','h8']);
 assert.equal(plan[0].delay,0);
 assert.ok(plan[1].delay>0);
 assert.ok(plan[1].delay<plan[2].delay);
 assert.ok(plan.at(-1).delay+850<=FINALE_MS);
});
