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
