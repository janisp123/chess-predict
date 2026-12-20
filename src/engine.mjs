export const ENGINE_RATING=Object.freeze({easy:1320,normal:1320,hard:1580});
const UCI=/^[a-h][1-8][a-h][1-8][qrbn]?$/;

// Keep the loaded engine, never an unfinished search. UCI replies carry no request ID.
export function createEngine(makeWorker){
  let worker=null,cancel=null;
  function discard(){
    if(!worker)return;
    worker.onmessage=worker.onerror=worker.onmessageerror=null;
    worker.terminate();
    worker=null;
  }
  function discardIdle(){
    if(this===worker&&!cancel)discard();
  }
  function dispose(){
    if(cancel)cancel();
    else discard();
  }
  function findMove({difficulty,moves,legalMoves,signal,timeout=12000,random=Math.random}){
    return new Promise((resolve,reject)=>{
      if(cancel){reject(new Error('Chess engine is busy'));return;}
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
      let timer,phase=worker?'ready':'uci';
      const abort=()=>finish(abortError());
      function finish(error,move){
        if(cancel!==abort)return;
        cancel=null;
        clearTimeout(timer);
        signal?.removeEventListener('abort',abort);
        if(error){discard();reject(error);return;}
        worker.onmessage=null;
        worker.onerror=worker.onmessageerror=discardIdle;
        resolve(move);
      }
      function configure(){
        worker.postMessage('setoption name UCI_LimitStrength value true');
        worker.postMessage('setoption name UCI_Elo value '+ENGINE_RATING[difficulty]);
        worker.postMessage('isready');
      }
      cancel=abort;
      try {
        worker??=makeWorker();
        timer=setTimeout(()=>finish(new Error('Chess engine timed out')),timeout);
        signal?.addEventListener('abort',abort,{once:true});
        worker.onerror=worker.onmessageerror=()=>finish(new Error('Chess engine could not load'));
        worker.onmessage=({data})=>{
          if(cancel!==abort)return;
          try {
            for(const message of String(data).split(/\r?\n/)){
              const line=message.trim();
              if(phase==='uci'&&line==='uciok'){
                phase='ready';
                configure();
              }else if(phase==='ready'&&line==='readyok'){
                phase='search';
                worker.postMessage('position startpos'+(moves.length?' moves '+moves.join(' '):''));
                worker.postMessage('go movetime 650');
              }else if(phase==='search'&&line.startsWith('bestmove ')){
                const move=line.split(/\s+/)[1];
                if(!UCI.test(move))finish(new Error('Chess engine returned an invalid move'));
                else finish(null,move);
                break;
              }
            }
          } catch(error){finish(error);}
        };
        if(phase==='uci')worker.postMessage('uci');
        else {
          // Clear previous search history so a forecast does not influence the reply.
          worker.postMessage('ucinewgame');
          configure();
        }
      }catch(error){finish(error);}
    });
  }
  return {findMove,dispose};
}
