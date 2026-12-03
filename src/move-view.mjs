export const SLOW_MOVE_MS=2000;
const files='abcdefgh';
export function boardPoint(square,side){
  const x=files.indexOf(square[0]),y=8-Number(square[1]);
  return side==='b'?[7.5-x,7.5-y]:[x+.5,y+.5];
}
export function moveTracks(move){
  const tracks=[{from:move.from,to:move.to}],rank=move.from[1];
  if(move.flags.includes('k'))tracks.push({from:'h'+rank,to:'f'+rank});
  if(move.flags.includes('q'))tracks.push({from:'a'+rank,to:'d'+rank});
  return tracks;
}

const PIECE_WEIGHT=Object.freeze({p:1,n:3,b:3,r:5,q:9,k:10});
export function pieceLanding(piece){
  const weight=PIECE_WEIGHT[piece]??1;
  return {weight,dust:2+Math.ceil(weight*.55),compression:0.018+weight*.009,duration:108+weight*12};
}
export function slowFrames(dx,dy,piece,reduceLanding){
  const finish='translate('+(dx*100)+'%,'+(dy*100)+'%)';
  if(reduceLanding)return [{transform:'translate(0,0)'},{transform:finish}];
  const {compression}=pieceLanding(piece);
  return [
    {transform:'translate(0,0)',offset:0,easing:'cubic-bezier(.36,.03,.24,.92)'},
    {transform:finish,offset:.87,easing:'ease-out'},
    {transform:finish+' scale('+(1+compression*.55)+','+(1-compression)+')',offset:.94,easing:'ease-out'},
    {transform:finish,offset:1}
  ];
}
