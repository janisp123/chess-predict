export const ENGINE_RATING=Object.freeze({easy:1320,normal:1320,hard:1580});
const UCI=/^[a-h][1-8][a-h][1-8][qrbn]?$/;
export function findMove({difficulty,moves,legalMoves,makeWorker,signal,timeout=12000,random=Math.random}) {
  return new Promise((resolve,reject)=>{
    if(!Object.hasOwn(ENGINE_RATING,difficulty)||!Array.isArray(moves)||!moves.every(m=>typeof m==='string'&&UCI.test(m))){
      reject(new Error('Invalid chess engine request'));return;
    }
    const abortError=()=>new DOMException('Search cancelled','AbortError');
    if(signal?.aborted){reject(abortError());return;}
    // The pinned Stockfish build cannot go below 1320 UCI Elo.
    // Easy mixes that search with occasional legal practice-level mistakes.
    if(difficulty==='easy'&&legalMoves?.length>1&&legalMoves.every(m=>typeof m==='string'&&UCI.test(m))&&random()<0.45){
      resolve(legalMoves[Math.floor(random()*legalMoves.length)]);return;
    }
    let worker,timer,settled=false,phase='uci';
    function finish(error,move){
      if(settled)return;
      settled=true;clearTimeout(timer);
      signal?.removeEventListener('abort',abort);
      if(worker){worker.onmessage=null;worker.onerror=null;worker.terminate();}
      if(error)reject(error);else resolve(move);
    }
    const abort=()=>finish(abortError());
    try {
      worker=makeWorker();
      timer=setTimeout(()=>finish(new Error('Chess engine timed out')),timeout);
      signal?.addEventListener('abort',abort,{once:true});
      worker.onerror=()=>finish(new Error('Chess engine could not load'));
      worker.onmessage=({data})=>{
        try {
          for(const message of String(data).split(/\r?\n/)){
            const line=message.trim();
            if(phase==='uci'&&line==='uciok'){
              phase='ready';
              worker.postMessage('setoption name UCI_LimitStrength value true');
              worker.postMessage('setoption name UCI_Elo value '+ENGINE_RATING[difficulty]);
              worker.postMessage('isready');
            }else if(phase==='ready'&&line==='readyok'){
              phase='search';
              worker.postMessage('position startpos'+(moves.length?' moves '+moves.join(' '):''));
              worker.postMessage('go movetime 650');
            }else if(phase==='search'&&line.startsWith('bestmove ')){
              const move=line.split(/\s+/)[1];
              if(!UCI.test(move)) finish(new Error('Chess engine returned an invalid move'));
              else finish(null,move);
              break;
            }
          }
        } catch(error){finish(error);}
      };
      worker.postMessage('uci');
    }catch(error){finish(error);}
  });
}
