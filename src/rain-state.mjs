export const RAIN_CAP=6;
export const INITIAL_RAIN=Object.freeze({level:0,misses:0});

export function advanceRain(state,correct) {
  if(correct)return {level:Math.min(RAIN_CAP,state.level+1),misses:0};
  const misses=Math.min(3,state.misses+1);
  return {level:misses===3?0:state.level*(3-misses)/(4-misses),misses};
}
