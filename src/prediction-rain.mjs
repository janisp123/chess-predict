import {RAIN_CAP} from './rain-state.mjs';

const GLYPHS='01アイウエオカキクケコサシスセソﾊﾐﾋ¥Σ';
export function createPredictionRain(canvas) {
  let ctx;
  try {ctx=canvas.getContext('2d');} catch { /* decorative only */ }
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let level=0,accent='#61f5a0',frame=null,last=0,width=0,height=0,lanes=[];
  const char=()=>GLYPHS[Math.floor(Math.random()*GLYPHS.length)];
  const active=()=>Boolean(ctx)&&level>0&&!document.hidden&&!motion.matches;
  function geometry(){
    const w=Math.min(1920,Math.max(1,window.innerWidth));
    const h=Math.min(1080,Math.max(1,window.innerHeight));
    if(w===width&&h===height)return;
    width=w;height=h;canvas.width=w;canvas.height=h;
    lanes=Array.from({length:Math.min(96,Math.floor(w/18))},(_,i)=>({
      x:((i+.5)*w)/Math.min(96,Math.floor(w/18)), y:-Math.random()*h,
      rate:12+Math.random()*25, symbols:Array.from({length:13},char)
    }));
    // Start near the visible area so the first correct guess is visibly rewarded.
    if(lanes.length)lanes[0].y=30;
    if(lanes.length>2)lanes[Math.floor(lanes.length/2)].y=h*.22;
  }
  function draw(now){
    frame=null;
    if(!active())return;
    if(last && now-last<41){frame=requestAnimationFrame(draw);return;}
    const elapsed=last?Math.min(.1,(now-last)/1000):0;
    last=now;ctx.clearRect(0,0,width,height);
    const proportion=level/RAIN_CAP,count=Math.max(2,Math.ceil(lanes.length*(.08+.92*proportion)));
    ctx.font='15px ui-monospace, monospace';ctx.fillStyle=accent;
    for(let i=0;i<count&&lanes.length;i++){
      const lane=lanes[Math.floor(i*lanes.length/count)];
      lane.y+=lane.rate*elapsed*(.62+proportion*.5);
      if(lane.y>height+250){lane.y=-30-Math.random()*height*.35;lane.symbols=Array.from({length:13},char);}
      const length=3+Math.floor(10*proportion);
      for(let j=0;j<length;j++){
        ctx.globalAlpha=(.19+.45*proportion)*(1-j/length)**1.5;
        ctx.fillText(lane.symbols[j],lane.x,lane.y-j*17);
      }
    }
    ctx.globalAlpha=1;
    frame=requestAnimationFrame(draw);
  }
  function refresh(){
    canvas.hidden=!active();
    if(active()){
      geometry();
      if(frame===null){last=0;frame=requestAnimationFrame(draw);}
    }else{
      if(frame!==null)cancelAnimationFrame(frame);
      frame=null;last=0;ctx?.clearRect(0,0,width,height);
    }
  }
  window.addEventListener('resize',()=>{if(active())geometry();},{passive:true});
  document.addEventListener('visibilitychange',refresh);
  motion.addEventListener?.('change',refresh);
  return {update(amount,color){
    level=Number.isFinite(amount)?Math.max(0,Math.min(RAIN_CAP,amount)):0;
    accent=/^#[0-9a-f]{6}$/i.test(color)?color:'#61f5a0';
    canvas.dataset.rainLevel=String(Math.round(level*100)/100);
    refresh();
  }};
}
