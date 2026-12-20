import './style.css';
import iconGreen from './icons/favicon-green.svg?url&no-inline';
import iconBlue from './icons/favicon-blue.svg?url&no-inline';
import iconAmber from './icons/favicon-amber.svg?url&no-inline';
import iconViolet from './icons/favicon-violet.svg?url&no-inline';
import {createGame} from './game.mjs';
import {findMove} from './engine.mjs';
import {loadPreferences,savePreferences,loadGame,saveGame,PALETTE,EFFECTS} from './preferences.mjs';
import {STRINGS} from './i18n.mjs';
import {createPredictionRain} from './prediction-rain.mjs';
import {createGrimPiece} from './pieces.mjs';
import {resultSummary,collapsePlan,FINALE_MS} from './finale.mjs';
import {boardPoint, moveTracks, SLOW_MOVE_MS, pieceLanding, slowFrames} from './move-view.mjs';

const $=id=>document.getElementById(id);
const setup=$('setup'),board=$('board'),dialog=$('promotion'),gameRegion=$('game');
const rules=$('rules-panel'),resultDialog=$('result-dialog'),finaleLayer=$('finale-layer');
const buildInfo=$('build-info-panel'),buildToggle=$('build-info-toggle');
const buildMeta=document.querySelector('meta[name="chess-build-info"]');
const buildId=buildMeta?.content??'',buildCommit=buildMeta?.dataset.source??'';
if(/^public_v1_[0-9]{8}_[0-9]{2}\.[0-9]{2}$/.test(buildId)&&/^[0-9a-f]{40}$/.test(buildCommit)){
  $('build-info-id').textContent=buildId;
  $('build-info-commit').textContent=buildCommit;
  $('build-info-data').hidden=false;
  $('build-info-unavailable').hidden=true;
}
buildToggle.addEventListener('click',()=>buildInfo.showModal());
$('rules-sword').append($('phase-token').querySelector('.phase-sword').cloneNode(true));
$('rules-question').append($('phase-token').querySelector('.phase-question').cloneNode(true));
const rain=createPredictionRain($('prediction-rain'));
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let travel=null;
let predictionCue=null,predictionCueTimer;
const PREDICTION_CUE_MS=5000;
function clearPredictionCue(){
  clearTimeout(predictionCueTimer);
  predictionCue=null;
}
function showPredictionCue(current){
  const match=current.lastMatch();
  if(!match)return;
  clearPredictionCue();
  predictionCue=match;
  predictionCueTimer=setTimeout(()=>{
    predictionCue=null;
    if(!showSetup&&game===current)renderBoard(current.settings().side);
  },PREDICTION_CUE_MS);
}
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
const favicon=document.querySelector('link[rel="icon"]');
const icons={green:iconGreen,blue:iconBlue,amber:iconAmber,violet:iconViolet};
const launch=location.hash;
const prefs=loadPreferences(storage,launch);
const selectedEffects=()=>reducedMotion.matches&&!prefs.effectsOverride?'off':prefs.effects;
if(launch&&['lang','color'].some(key=>new URLSearchParams(launch.slice(1)).has(key))){
  history.replaceState(null,'',location.pathname+location.search);
}
const restored=loadGame(storage);
let game=restored.game??null,showSetup=!game;
const restoredFinished=game?.outcome()?game:null;
let finaleSeen=null,finaleScene=null,replayFrame=null;
let issue=restored.status==='invalid'?'storedInvalid':restored.status==='unavailable'?'storageError':null;
let selected=null,focusSquare=null,promotion=[],coin=null,flipping=false,activeSearch=null,engineFailed=false;
const t=key=>STRINGS[prefs.lang][key];
const sideName=side=>t(side==='w'?'white':'black');
const files='abcdefgh';
const glyph={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const el=(tag,cls,value)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node;};
const squareElement=square=>board.querySelector('[data-square="'+square+'"]');
const workerAsset=new URL(import.meta.env.BASE_URL+'engine/stockfish-19-lite-single.js',document.baseURI);

function render(){
  document.documentElement.lang=prefs.lang;
  document.documentElement.dataset.color=prefs.color;
  if(favicon.getAttribute('href')!==icons[prefs.color])favicon.setAttribute('href',icons[prefs.color]);
  document.documentElement.dataset.boardStyle=prefs.style;
  rain.update(showSetup?0:game?.rainLevel()??0,PALETTE[prefs.color]);
  document.documentElement.classList.toggle('large-board',prefs.large);
  document.documentElement.style.setProperty('--accent',PALETTE[prefs.color]);
  document.querySelectorAll('[data-t]').forEach(node=>{node.textContent=t(node.dataset.t);});
  buildToggle.setAttribute('aria-label',t('buildInfo'));
  buildToggle.title=t('buildInfo');
  document.querySelectorAll('button.lang').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===prefs.lang)));
  const homeLocales={en:'/',lv:'/lv/',ru:'/ru/'};
  $('back-main').href='https://paegle.dev'+homeLocales[prefs.lang];
  $('back-main').setAttribute('aria-label',t('homeLink'));
  $('contact-link').setAttribute('aria-label',t('emailLink'));
  $('contact-link').title=t('emailLink');
  const grim=prefs.style==='grimdark';
  $('board-style').textContent=t('styleLabel')+': '+t(grim?'styleDark':'styleLight');
  $('board-style').setAttribute('aria-pressed',String(grim));
  $('move-speed').textContent=t('speedLabel')+': '+t(prefs.speed==='slow'?'speedSlow':'speedNormal');
  const effectNames={both:'effectsBoth',off:'effectsOff',landing:'effectsLanding',captures:'effectsCaptures'};
  const currentEffects=selectedEffects();
  $('move-effects').textContent=t('effects')+': '+t(effectNames[currentEffects]);
  $('move-effects').dataset.active=String(currentEffects!=='off');
  $('move-speed').setAttribute('aria-pressed',String(prefs.speed==='slow'));
  $('board-size').textContent=t(prefs.large?'smallBoard':'largeBoard');
  $('board-size').setAttribute('aria-pressed',String(prefs.large));
  $('rules-toggle').setAttribute('aria-expanded',String(!prefs.rulesClosed));
  if(prefs.rulesClosed&&rules.open)rules.close();
  else if(!prefs.rulesClosed&&!rules.open)rules.showModal();
  $('new-game').hidden=showSetup||!game;
  $('theme').setAttribute('aria-label',t('theme'));$('theme').title=t('theme');
  document.querySelector('nav').setAttribute('aria-label',t('preferences'));
  board.setAttribute('aria-label',t('chessboard'));gameRegion.setAttribute('aria-label',t('game'));
  $('notice').hidden=!issue;$('notice').textContent=issue?t(issue):'';
  $('coin-result').textContent=flipping?t('tossing'):coin?t('coin')+' '+sideName(coin):'';
  $('coin-result').classList.toggle('toss',flipping);
  setup.hidden=!showSetup;gameRegion.hidden=showSetup;
  setup.querySelectorAll('fieldset').forEach(x=>{x.disabled=flipping;});
  $('start').textContent=t(game?'replace':'start');$('start').disabled=flipping;
  $('replace-warning').hidden=!game;$('back').hidden=!game;$('back').disabled=flipping;
  if(showSetup || !game)return;
  const phase=game.phase(),outcome=game.outcome();
  const token=$('phase-token');
  token.dataset.kind=travel?'':phase==='player'?'move':phase==='guess'?'predict':'';
  token.hidden=!token.dataset.kind;
  const status=outcome?(outcome.kind==='mate'?(outcome.winner===game.settings().side?'won':'lost'):outcome.kind):
    (phase==='engine'||phase==='forecast')&&engineFailed?'engineError':phase==='player'&&game.inCheck()?'check':phase;
  const phaseCopy=$('phase'),moving=Boolean(travel)&&!replayFrame;
  const inCheck=!travel&&!outcome&&game.inCheck();
  phaseCopy.dataset.importance=!moving&&outcome?.kind==='mate'?'mate':inCheck?'check':'';
  phaseCopy.classList.toggle('sr-only',!travel&&!outcome&&!inCheck&&(phase==='player'||phase==='guess'));
  phaseCopy.textContent=t(moving?'moving':status)+(inCheck&&phase!=='player'&&game.turn()!==game.settings().side?' '+t('opponentCheck'):'');
  $('retry').hidden=!((phase==='engine'||phase==='forecast')&&engineFailed);
  const {mode,side,difficulty}=game.settings();
  const score=game.score();
  $('stats').hidden=mode!=='predict';
  const duel=game.duelScore();
  if(duel){
    const row=(by,who)=>{
      const result=duel[by].last;
      const isPlayer=by==='player';
      const text=result?t(result.correct?(isPlayer?'youHit':'aiHit'):(isPlayer?'youMiss':'aiMiss'))+' ('+result.move+')':'';
      const block=el('div','score-row');
      block.append(el('strong','',t(who)+': '+duel[by].correct+' / '+duel[by].attempts));
      if(result)block.append(el('span',result.correct?'hit-cue':'miss-cue',(result.correct?'✓ ':'')+text));
      return block;
    };
    $('stats').replaceChildren(row('player','you'),row('ai','ai'));
    if(duel.winner)$('stats').append(el('strong','duel-result',t(duel.winner==='player'?'duelWon':duel.winner==='ai'?'duelLost':'duelDraw')));
  }else $('stats').textContent=[t('points')+': '+score.points,t('accuracy')+': '+score.correct+' / '+score.attempts+
    (score.attempts?' ('+Math.round(score.correct/score.attempts*100)+'%)':''),t('streak')+': '+score.streak,
    t('best')+': '+score.best,score.last===null?'':t(score.last?'hit':'miss')].filter(Boolean).join(' · ');
  $('match').textContent=[t(mode),t('difficulty')+': '+t(difficulty),sideName(side)].join(' · ');
  const moves=game.history();$('moves').textContent=moves.length?t('moves')+': '+moves.slice(-16).join(' '):'';
  renderBoard(side);
  renderMoveControls(Boolean(outcome)&&(!travel||Boolean(replayFrame)));
  updateFinale(outcome,side,duel?.winner);
}
function displaySquares(side){
  const ranks=side==='w'?Array.from('87654321'):Array.from('12345678');
  const columns=side==='w'?Array.from(files):Array.from(files).reverse();
  return ranks.flatMap(rank=>columns.map(file=>file+rank));
}
function canReplayMove(){
  return game&&!showSetup&&!travel&&['player','guess'].includes(game.phase())&&
    game.lastMove()&&typeof Element.prototype.animate==='function';
}
function renderMoveControls(finished){
  const button=$('last-move');
  const controls=$('replay-controls'),previous=$('replay-previous'),next=$('replay-next');
  const move=replayFrame?replayFrame.move:game.lastMove();
  button.hidden=finished||Boolean(replayFrame);
  button.textContent=t('lastMove');
  button.disabled=!canReplayMove();
  button.dataset.playing=String(travel?.control===button);
  $('last-move-detail').textContent=move?move.from+' → '+move.to:'';
  controls.hidden=!replayFrame;
  if(!replayFrame)return;
  const {index,total}=replayFrame;
  controls.setAttribute('aria-label',t('reviewMoves'));
  for(const [control,key] of [[previous,'replayPrevious'],[next,'replayNext']]){
    control.setAttribute('aria-label',t(key));
    control.title=t(key);
    control.dataset.playing=String(travel?.control===control);
  }
  previous.disabled=Boolean(travel)||index===0;next.disabled=Boolean(travel)||index===total;
  const position=index+' / '+total+(move?' · '+move.san:'');
  if($('replay-position').textContent!==position)$('replay-position').textContent=position;
}
function clearFinale(){
  clearTimeout(finaleScene?.timer);
  finaleScene=null;
  finaleLayer.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
  finaleLayer.replaceChildren();
  delete finaleLayer.dataset.loser;
  delete gameRegion.dataset.collapseSide;
}
function dismissResult(){
  resultDialog.close();
  clearFinale();
  clearImpacts();
  clearPredictionCue();
  replayFrame=game.replayPosition();
  render();
  $('replay-previous').focus({preventScroll:true});
}
function stepReplay(offset){
  if(!replayFrame||showSetup||travel||resultDialog.open||rules.open)return;
  const frame=game.replayPosition(replayFrame.index+offset);
  if(!frame)return;
  const reverse=offset<0, previous=$('replay-previous'), next=$('replay-next');
  const control=reverse?previous:next;
  const wasFocused=document.activeElement===control;
  const move=reverse?replayFrame.move:frame.move;
  const restoreFocus=()=>{
    if(wasFocused&&(document.activeElement===document.body||document.activeElement===control)){
      (control.disabled?(reverse?next:previous):control).focus({preventScroll:true});
    }
  };
  clearImpacts();
  const animated=animateMove(move,game.settings().side,{slow:true,reverse,control,onDone:restoreFocus});
  replayFrame=frame;
  render();
  if(!animated)restoreFocus();
}
function finishWithoutMotionIfOff(){
  if(selectedEffects()!=='off'||!finaleScene||finaleScene.ready)return;
  clearFinale();
  finaleScene={ready:true};
}
function showCollapse(loser,side){
  const scene=finaleScene,start=performance.now(),animations=[];
  for(const {square,delay} of collapsePlan(game.board(),loser)){
    const piece=squareElement(square)?.querySelector('.piece');
    if(!piece)continue;
    const [x,y]=boardPoint(square,side),tile=el('div','move-flight finale-tile');
    tile.style.left=(x-.5)*12.5+'%';
    tile.style.top=(y-.5)*12.5+'%';
    tile.dataset.square=square;
    tile.dataset.side=piece.classList.contains('white-piece')?'w':'b';
    finaleLayer.append(tile);
    for(const [horizontal,tilt] of [[-21,-29],[24,33],[5,11]]){
      const part=el('span','capture-part');
      part.append(piece.cloneNode(true));
      tile.append(part);
      animations.push(part.animate([
        {transform:'translate(0,0)',opacity:1},
        {transform:'translate(0,4%) scale(1.02,.91)',opacity:1,offset:.21},
        {transform:'translate('+horizontal*.62+'%,18%) rotate('+tilt*.6+'deg)',opacity:1,offset:.54},
        {transform:'translate('+horizontal+'%,43%) rotate('+tilt+'deg) scale(.5)',opacity:0}
      ],{delay,duration:870,fill:'both',easing:'ease-in-out'}));
    }
    const rubble=el('span','finale-rubble');
    for(let i=0;i<5;i++)rubble.append(el('i',''));
    tile.append(rubble);
    animations.push(rubble.animate([{opacity:0,transform:'scale(.55)'},{opacity:1,transform:'scale(1)'}],
        {delay:delay+470,duration:440,fill:'both',easing:'ease-out'}));
  }
  finaleLayer.dataset.loser=loser;
  gameRegion.dataset.collapseSide=loser;
  void Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{
    if(finaleScene!==scene)return;
    scene.timer=setTimeout(()=>{
      if(finaleScene!==scene)return;
      scene.ready=true;
      render();
    },Math.max(0,FINALE_MS-(performance.now()-start)));
  });
}
function updateFinale(outcome,side,prediction){
  if(!outcome||travel||rules.open||replayFrame)return;
  const summary=resultSummary(outcome,side,prediction);
  $('result-title').textContent=t(summary.title);
  $('result-board').textContent=t(summary.board);
  $('result-bonus').hidden=!summary.predictions;
  $('result-predictions').textContent=summary.predictions?t(summary.predictions):'';
  resultDialog.dataset.outcome=summary.board;
  if(finaleSeen!==game){
    finaleSeen=game;
    const animate=summary.loser&&restoredFinished!==game&&selectedEffects()!=='off'&&typeof Element.prototype.animate==='function';
    finaleScene={ready:!animate};
    if(animate)showCollapse(summary.loser,side);
  }
  if(finaleScene?.ready&&!resultDialog.open)resultDialog.showModal();
}
$('result-dismiss').addEventListener('click',dismissResult);
resultDialog.addEventListener('cancel',event=>{event.preventDefault();dismissResult();});
function cancelTravel(){
  const old=travel;
  travel=null;
  old?.animations.forEach(animation=>animation.cancel());
  $('move-flights').replaceChildren();
}
const effectsEnabled=kind=>['both',kind].includes(selectedEffects());
function clearImpacts(){
  const layer=$('move-impacts');
  layer.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
  layer.replaceChildren();
}
function impactTile(square,side,kind){
  const [x,y]=boardPoint(square,side);
  const tile=el('div','move-flight '+kind);
  tile.style.left=(x-.5)*12.5+'%';
  tile.style.top=(y-.5)*12.5+'%';
  $('move-impacts').append(tile);
  return tile;
}
function removeFinished(node,animations){
  void Promise.allSettled(animations.map(a=>a.finished)).then(()=>node.remove());
}
function dustAt(square,side,piece,delay){
  const {weight,dust}=pieceLanding(piece);
  const tile=impactTile(square,side,'landing-dust');
  const spread=[-1,1,-.55,.65,-1.2,.95,.18,-.78];
  const animations=spread.slice(0,dust).map((direction,i)=>{
    const puff=el('span','dust-puff');
    tile.append(puff);
    const rise=82+(i%3)*26+weight*8;
    const drift=direction*(126+weight*16);
    return puff.animate([
      {transform:'translate(0,0) scale(.5)',opacity:0},
      {transform:'translate('+drift*.30+'%,-'+rise*.24+'%) scale(1.7)',opacity:.93,offset:.21},
      {transform:'translate('+drift+'%,-'+rise+'%) scale('+(2.4+weight*.14)+')',opacity:0}
    ],{delay:delay+(i%3)*15,duration:360+weight*11,fill:'both',easing:'ease-out'});
  });
  removeFinished(tile,animations);
}
function shatterAt(square,side,piece,delay,slow){
  const tile=impactTile(square,side,'capture-crush');
  tile.dataset.victim=piece.classList.contains('white-piece')?'light':'dark';
  const duration=slow?SLOW_MOVE_MS*.13:380;
  const animations=[];
  const splits=[[-37,-31,-28],[42,-24,36],[6,33,12]];
  for(const [x,y,angle] of splits){
    const part=el('span','capture-part');
    part.append(piece.cloneNode(true));
    tile.append(part);
    animations.push(part.animate([
      {transform:'translate(0,0) scale(1)',opacity:1},
      {transform:'translate(0,0) scale(1.05,.86)',opacity:1,offset:.12},
      {transform:'translate('+x*.64+'%,'+y*.62+'%) rotate('+angle*.55+'deg)',opacity:1,offset:.63},
      {transform:'translate('+x+'%,'+y+'%) rotate('+angle+'deg) scale(.67)',opacity:0}
    ],{delay,duration,fill:'both',easing:'cubic-bezier(.15,.55,.3,1)'}));
  }
  const wave=el('span','capture-wave');
  tile.append(wave);
  animations.push(wave.animate([
    {transform:'scale(.42)',opacity:0},
    {transform:'scale(.8)',opacity:.85,offset:.2},
    {transform:'scale(1.63)',opacity:0}
  ],{delay,duration:290,fill:'both',easing:'ease-out'}));
  const scatter=[[-41,-21],[-30,-39],[1,-44],[32,-38],[44,-11],[37,25],[-32,24]];
  for(const [i,[x,y]] of scatter.entries()){
    const chip=el('i','capture-chip');
    tile.append(chip);
    const edgeX=50+x,edgeY=54+y;
    animations.push(chip.animate([
      {left:'50%',top:'54%',transform:'scale(.42)',opacity:0},
      {left:50+x*.53+'%',top:54+y*.53+'%',transform:'rotate('+(i*32+24)+'deg) scale(1.1)',opacity:1,offset:.23},
      {left:50+x*.82+'%',top:54+y*.83+'%',transform:'rotate('+(i*38+46)+'deg) scale(.92)',opacity:.87,offset:.62},
      {left:edgeX+'%',top:edgeY+'%',transform:'rotate('+(i*45+60)+'deg) scale(.36)',opacity:0}
    ],{delay:delay+26+i*7,duration:390+i*9,fill:'both',easing:'cubic-bezier(.17,.61,.35,1)'}));
  }
  removeFinished(tile,animations);
}
function showImpacts(move,side,slow){
  const delay=slow?SLOW_MOVE_MS*.87:0;
  if(effectsEnabled('captures')&&move.captureSquare){
    const piece=squareElement(move.captureSquare)?.querySelector('.piece');
    if(piece)shatterAt(move.captureSquare,side,piece,delay,slow);
  }
  if(effectsEnabled('landing')){
    for(const {from,to} of moveTracks(move))dustAt(to,side,from===move.from?move.piece:'r',delay);
  }
}
function animateMove(move,side,{slow,reverse=false,control=null,beforeDone,onDone}){
  if(!move||showSetup||typeof Element.prototype.animate!=='function')return false;
  const overlay=$('move-flights');
  if(!reverse)showImpacts(move,side,slow);
  if(!slow)return false;
  const state={destinations:new Set(),animations:[],control};
  for(const track of moveTracks(move)){
    const {from,to}=reverse?{from:track.to,to:track.from}:track;
    const piece=squareElement(from)?.querySelector('.piece');
    if(!piece)continue;
    const [x1,y1]=boardPoint(from,side),[x2,y2]=boardPoint(to,side);
    const flight=el('div','move-flight');
    flight.style.left=(x1-.5)*12.5+'%';
    flight.style.top=(y1-.5)*12.5+'%';
    flight.append(piece.cloneNode(true));
    overlay.append(flight);
    const weightPiece=track.from===move.from?move.piece:'r';
    const frames=slowFrames(x2-x1,y2-y1,weightPiece,reverse||!effectsEnabled('landing'));
    flight.dataset.weight=String(pieceLanding(weightPiece).weight);
    state.animations.push(flight.animate(frames,{duration:SLOW_MOVE_MS,fill:'forwards'}));
    state.destinations.add(to);
  }
  if(!state.animations.length)return false;
  // A victim reappears when the undo lands; forward moves shatter it at impact.
  if(reverse&&move.captureSquare)state.destinations.add(move.captureSquare);
  travel=state;
  void Promise.allSettled(state.animations.map(animation=>animation.finished)).then(()=>{
    if(travel!==state)return;
    cancelTravel();
    beforeDone?.();
    render();
    onDone?.();
  });
  return true;
}
function animatePlayedMove(current){
  animateMove(current.lastMove(),current.settings().side,{slow:prefs.speed==='slow',
    beforeDone:()=>showPredictionCue(current),onDone:()=>void requestReply()});
}
function repeatLastMove(){
  if(!canReplayMove()||rules.open)return;
  const side=game.settings().side,control=$('last-move');
  const wasFocused=document.activeElement===control;
  clearImpacts();
  renderBoard(side,game.boardBeforeLastMove());
  animateMove(game.lastMove(),side,{slow:true,control,onDone:()=>{
    if(wasFocused&&document.activeElement===document.body)control.focus({preventScroll:true});
  }});
  render();
}
function settleNormalMove(current){
  if(showSetup||travel||prefs.speed!=='normal'||!effectsEnabled('landing'))return;
  const move=current.lastMove();
  if(!move)return;
  for(const {from,to} of moveTracks(move)){
    const piece=squareElement(to)?.querySelector('.piece');
    if(!piece?.animate)continue;
    const {compression,duration}=pieceLanding(from===move.from?move.piece:'r');
    piece.animate([{transform:'scale(1)'},{transform:'scale('+(1+compression*.55)+','+(1-compression)+')',offset:.38},
      {transform:'scale(1)'}],{duration,easing:'ease-out'});
  }
}
function renderBoard(side,position=replayFrame?.board??game.board()){
  const positions=displaySquares(side);
  if(!focusSquare)focusSquare=positions[0];
  const hadFocus=board.contains(document.activeElement);
  const pieces=new Map(position.flat().filter(Boolean).map(piece=>[piece.square,piece]));
  const targets=selected?new Set(game.legal(selected).map(m=>m.slice(2,4))):new Set();
  const interactive=!travel&&['player','guess'].includes(game.phase());
  const match=predictionCue;
  const hitSide=match?.by==='ai'?side:(side==='w'?'b':'w');
  const fragment=document.createDocumentFragment();
  positions.forEach((sq,index)=>{
    const piece=pieces.get(sq),button=el('button','square');
    button.type='button';button.dataset.square=sq;button.tabIndex=sq===focusSquare?0:-1;
    button.classList.toggle('dark',(files.indexOf(sq[0])+Number(sq[1]))%2===1);
    button.classList.toggle('selected',sq===selected);button.classList.toggle('target',targets.has(sq));
    button.classList.toggle('flight-target',travel?.destinations.has(sq)??false);
    const hit=match&&(sq===match.move.slice(0,2)||sq===match.move.slice(2,4));
    button.classList.toggle('prediction-hit',Boolean(hit));
    button.setAttribute('aria-pressed',String(sq===selected));
    if(!interactive)button.setAttribute('aria-disabled','true');
    button.setAttribute('aria-label',sq+': '+(piece?sideName(piece.color)+' '+t(piece.type):t('empty')));
    if(hit){
      button.dataset.hitSide=hitSide;
      const badge=el('span','board-hit','✓');badge.ariaHidden='true';button.append(badge);
      button.setAttribute('aria-label',button.getAttribute('aria-label')+'; '+t(match.by==='player'?'youHit':'aiHit'));
    }
    if(piece){
      if(prefs.style==='grimdark')button.append(createGrimPiece(piece.type,piece.color));
      else {const icon=el('span','piece '+(piece.color==='w'?'white-piece':'black-piece'),glyph[piece.type]);icon.ariaHidden='true';button.append(icon);}
    }
    if(index>=56){const node=el('span','file',sq[0]);node.ariaHidden='true';button.append(node);}
    if(index%8===0){const node=el('span','rank',sq[1]);node.ariaHidden='true';button.append(node);}
    fragment.append(button);
  });
  board.replaceChildren(fragment);
  if(hadFocus)squareElement(focusSquare)?.focus({preventScroll:true});
}
function persist(){
  issue=saveGame(storage,game)?null:'storageError';
}
function play(input){
  if(travel)return;
  const isGuess=game.phase()==='guess';
  if(isGuess?game.guess(input):game.move(input)){
    selected=null;persist();
    if(!isGuess){animatePlayedMove(game);if(!travel)showPredictionCue(game);}
    render();if(!isGuess)settleNormalMove(game);void requestReply();
  }
}
function select(square){
  if(!game||travel||showSetup||!['player','guess'].includes(game.phase()))return;
  focusSquare=square;
  if(selected===square){selected=null;render();return;}
  if(selected){
    const moves=game.legal(selected).filter(m=>m.slice(2,4)===square);
    if(moves.length>1){promotion=moves;dialog.showModal();return;}
    if(moves.length===1){play(moves[0]);return;}
  }
  selected=game.legal(square).length?square:null;render();
}
async function requestReply(){
  if(!prefs.rulesClosed||!game||travel||showSetup||!['engine','forecast'].includes(game.phase())||activeSearch||engineFailed)return;
  const phase=game.phase();
  const current=game,controller=new AbortController();activeSearch=controller;
  let played=false;
  try {
    const move=await findMove({difficulty:current.settings().difficulty,moves:current.engineMoves(),legalMoves:current.legal(),
      makeWorker:()=>new Worker(workerAsset),signal:controller.signal});
    if(game!==current||controller.signal.aborted)return;
    if(game.phase()!==phase||!(phase==='forecast'?game.forecast(move):game.reply(move)))throw new Error('Rejected illegal or stale engine output');
    persist();if(phase==='engine'){played=true;animatePlayedMove(game);if(!travel)showPredictionCue(current);}
  } catch {
    if(game===current&&!controller.signal.aborted)engineFailed=true;
  } finally{
    if(activeSearch===controller){activeSearch=null;render();if(played)settleNormalMove(current);void requestReply();}
  }
}
async function start(){
  if(flipping)return;
  const data=new FormData(setup);
  const side=data.get('side');
  let chosen=side;
  coin=null;
  if(side==='random'){
    flipping=true;render();
    const toss=new Uint8Array(1);crypto.getRandomValues(toss);
    await new Promise(resolve=>setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?200:750));
    chosen=toss[0]%2?'b':'w';coin=chosen;flipping=false;
  }
  activeSearch?.abort();activeSearch=null;cancelTravel();clearImpacts();clearFinale();clearPredictionCue();
  replayFrame=null;
  game=createGame({mode:data.get('mode'),side:chosen,difficulty:data.get('difficulty')});
  engineFailed=false;selected=null;focusSquare=null;showSetup=false;
  persist();render();$('phase').focus({preventScroll:true});void requestReply();
}
setup.addEventListener('submit',event=>{event.preventDefault();void start();});
$('new-game').addEventListener('click',()=>{selected=null;showSetup=true;cancelTravel();clearImpacts();clearFinale();render();setup.querySelector('input:checked')?.focus();});
$('back').addEventListener('click',()=>{showSetup=false;render();$('new-game').focus();void requestReply();});
$('retry').addEventListener('click',()=>{engineFailed=false;render();$('phase').focus({preventScroll:true});void requestReply();});
$('theme').addEventListener('click',()=>{
  const keys=Object.keys(PALETTE);prefs.color=keys[(keys.indexOf(prefs.color)+1)%keys.length];savePreferences(storage,prefs);render();
});
reducedMotion.addEventListener('change',()=>{
  if(selectedEffects()==='off')clearImpacts();
  finishWithoutMotionIfOff();
  render();
});
$('move-effects').addEventListener('click',()=>{
  prefs.effects=EFFECTS[(EFFECTS.indexOf(selectedEffects())+1)%EFFECTS.length];
  prefs.effectsOverride=true;
  clearImpacts();finishWithoutMotionIfOff();savePreferences(storage,prefs);render();
});
$('move-speed').addEventListener('click',()=>{prefs.speed=prefs.speed==='slow'?'normal':'slow';savePreferences(storage,prefs);render();});
$('last-move').addEventListener('click',repeatLastMove);
$('replay-previous').addEventListener('click',()=>stepReplay(-1));
$('replay-next').addEventListener('click',()=>stepReplay(1));
$('board-style').addEventListener('click',()=>{prefs.style=prefs.style==='grimdark'?'classic':'grimdark';savePreferences(storage,prefs);render();});
$('board-size').addEventListener('click',()=>{prefs.large=!prefs.large;savePreferences(storage,prefs);render();});
function setRules(closed){
  prefs.rulesClosed=closed;savePreferences(storage,prefs);render();
  if(closed){$('rules-toggle').focus({preventScroll:true});void requestReply();}
  else activeSearch?.abort();
}
$('rules-close').addEventListener('click',()=>setRules(true));
$('rules-toggle').addEventListener('click',()=>setRules(!prefs.rulesClosed));
rules.addEventListener('cancel',event=>{event.preventDefault();setRules(true);});
document.querySelectorAll('button.lang').forEach(button=>button.addEventListener('click',()=>{
  prefs.lang=button.dataset.lang;savePreferences(storage,prefs);render();
}));
board.addEventListener('click',event=>{const target=event.target.closest('button[data-square]');if(target)select(target.dataset.square);});
board.addEventListener('keydown',event=>{
  const target=event.target.closest('button[data-square]');if(!target)return;
  const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(!Object.hasOwn(offsets,event.key))return;
  event.preventDefault();
  const positions=displaySquares(game.settings().side),i=positions.indexOf(target.dataset.square);
  const [dx,dy]=offsets[event.key],col=(i%8)+dx,row=Math.floor(i/8)+dy;
  if(col<0||col>7||row<0||row>7)return;
  target.tabIndex=-1;focusSquare=positions[row*8+col];
  const next=squareElement(focusSquare);next.tabIndex=0;next.focus();
});
dialog.addEventListener('close',()=>{promotion=[];squareElement(focusSquare)?.focus();});
dialog.querySelectorAll('[data-promotion]').forEach(b=>b.addEventListener('click',()=>{
  const move=promotion.find(m=>m.endsWith(b.dataset.promotion));dialog.close();if(move)play(move);
}));
$('cancel-promotion').addEventListener('click',()=>dialog.close());
render();void requestReply();
