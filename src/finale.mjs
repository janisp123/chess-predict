export const FINALE_MS=3000;
export function resultSummary(outcome,side,prediction){
  if(!outcome)return null;
  const mate=outcome.kind==='mate', win=mate&&outcome.winner===side;
  return {
    title:mate?(win?(prediction==='player'?'totalVictory':'boardVictory'):'boardDefeat'):'boardDraw',
    board:mate?(win?'resultWin':'resultLoss'):'resultDrawLoss',
    predictions:prediction==='player'?'resultWin':prediction==='ai'?'resultLoss':prediction==='draw'?'resultDraw':null,
    loser:mate?(outcome.winner==='w'?'b':'w'):'both',
  };
}

export function collapsePlan(board,loser){
  if(loser==='both')return [...collapsePlan(board,'w'),...collapsePlan(board,'b')].sort((a,b)=>a.delay-b.delay);
  if(!loser)return [];
  const pieces=board.flat().filter(p=>p?.color===loser);
  const king=pieces.find(p=>p.type==='k');
  if(!king)return [];
  const distance=p=>Math.abs(p.square.charCodeAt(0)-king.square.charCodeAt(0))+
    Math.abs(Number(p.square[1])-Number(king.square[1]));
  const furthest=Math.max(1,...pieces.map(distance));
  return pieces.map(piece=>({square:piece.square,
    delay:piece===king?0:Math.round(220+1650*distance(piece)/furthest)
  })).sort((a,b)=>a.delay-b.delay||a.square.localeCompare(b.square));
}
