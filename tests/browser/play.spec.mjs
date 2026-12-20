import {test,expect} from '@playwright/test';
const tap=(p,a,b)=>p.locator('[data-square='+a+']').click().then(()=>p.locator('[data-square='+b+']').click());
const saved=p=>p.evaluate(()=>localStorage.getItem('chess-predict:active:v1'));
test('real Normal engine, prediction resumption, separate stats, local language and colour',async({page})=>{
 const domain=new Set(), errors=[];
 page.on('request',req=>{if(/^https?:/.test(req.url()))domain.add(new URL(req.url()).origin)});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('/'); await page.getByRole('button',{name:'Start game'}).click();
 await expect(page.getByTestId('phase')).toHaveText('Your move.',{timeout:14000});await tap(page,'e2','e4');
 await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
 await page.reload();await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
 const workers=[];
 page.on('worker',worker=>workers.push(worker));
 await tap(page,'e7','e5');await expect(page.getByTestId('phase')).toHaveText(/Your move/, {timeout:14000});
 expect(workers).toHaveLength(1);
 expect(workers[0].url()).toMatch(/stockfish-19-lite-single\.js$/);
 expect(JSON.parse(await saved(page)).events.slice(-3).map(([kind])=>kind)).toEqual(['g','a','f']);
 await expect(page.getByTestId('score')).toContainText('/ 1');
 const before=await saved(page);await page.getByRole('button',{name:'LV',exact:true}).click();
 await page.locator('#theme').click();
 await expect(page.locator('html')).toHaveAttribute('lang','lv');
 expect(await saved(page)).toBe(before);
 await page.reload();await expect(page.locator('html')).toHaveAttribute('lang','lv');
 expect(await saved(page)).toBe(before);expect([...domain]).toEqual(['http://127.0.0.1:4173']);expect(errors).toEqual([]);
});
test('Hard engine opens as White and mobile reset requires starting a replacement',async({page})=>{
 await page.setViewportSize({width:360,height:700});
 await page.goto('/');
 await page.getByLabel('Classic chess').check();await page.getByLabel('Black').check();await page.getByLabel('Hard').check();
 await page.getByRole('button',{name:'Start game'}).click();
 await expect(page.getByTestId('phase')).toHaveText(/Your move/, {timeout:14000});
 await expect(page.getByTestId('score')).toBeHidden();
 await expect(page.locator('#board button').first()).toHaveAttribute('data-square','h1');
 const before=await saved(page);
 await page.getByRole('button',{name:'New game'}).click();
 expect(await saved(page)).toBe(before);
 await expect(page.getByRole('button',{name:'Replace saved game'})).toBeVisible();
 await page.getByRole('button',{name:'Back to game'}).click();
 expect(await saved(page)).toBe(before);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 expect(page.workers()).toHaveLength(1);
 await page.getByRole('button',{name:'New game'}).click();
 await page.getByLabel('White',{exact:true}).check();
 await page.getByRole('button',{name:'Replace saved game'}).click();
 await expect(page.getByTestId('phase')).toHaveText('Your move.');
 await expect.poll(()=>page.workers().length).toBe(0);
 expect(JSON.parse(await saved(page)).events).toEqual([]);
});
test('launch preferences and Random with reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#lang=lv&color=violet');
 await expect(page.locator('html')).toHaveAttribute('lang','lv');
 await expect(page.locator('html')).toHaveAttribute('data-color','violet');
 await page.getByRole('button',{name:'EN',exact:true}).click();
 await page.getByLabel('Random').check();
 await page.getByRole('button',{name:'Start game'}).click();
 await expect(page.getByTestId('coin-result')).toHaveText(/Coin flip: (White|Black)/);
 await expect(page.locator('#board button')).toHaveCount(64);
});
test('keyboard-only promotion and engine asset failure exposes Retry',async({page})=>{
 await page.route('**/engine/*.wasm',r=>r.abort());
 const events=[['p','a2a4'],['a','h7h5'],['p','a4a5'],['a','h5h4'],['p','a5a6'],['a','h4h3'],['p','a6b7'],['a','h3g2']];
 await page.addInitScript(events=>localStorage.setItem('chess-predict:active:v1',JSON.stringify({version:1,mode:'classic',side:'w',difficulty:'normal',events})),events);
 await page.goto('/');
 await page.locator('[data-square=b7]').focus();await page.keyboard.press('Enter');
 await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.getByRole('button',{name:'Knight',exact:true}).focus();await page.keyboard.press('Enter');
 await expect(page.locator('[data-square=a8]')).toHaveAccessibleName('a8: White Knight');
 await expect(page.getByRole('button',{name:'Retry AI'})).toBeVisible({timeout:14000});
 expect(JSON.parse(await saved(page)).events.at(-1)).toEqual(['p','b7a8n']);
});

test('failed save storage keeps the current game playable and warns visibly',async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Quota exceeded','QuotaExceededError');};});
 await page.goto('/');await page.getByRole('button',{name:'Start game'}).click();
 await expect(page.getByTestId('phase')).toHaveText('Your move.',{timeout:14000});await tap(page,'e2','e4');
 await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
 await expect(page.locator('#notice')).toHaveText('Autosave is unavailable in this browser.');
});

test('Bigger board scales on desktop and survives a reload without touching the game',async({page})=>{
 await page.setViewportSize({width:1640,height:1040});
 await page.goto('/');await page.getByLabel('Classic chess').check();await page.getByRole('button',{name:'Start game'}).click();
 const savedBefore=await saved(page), old=(await page.locator('#board').boundingBox()).width;
 await page.getByRole('button',{name:'Bigger board'}).click();
 const bigger=(await page.locator('#board').boundingBox()).width;
 expect(bigger).toBeGreaterThan(old*1.35);
 expect(await saved(page)).toBe(savedBefore);
 await page.reload();await expect(page.getByRole('button',{name:'Smaller board'})).toHaveAttribute('aria-pressed','true');
 expect((await page.locator('#board').boundingBox()).width).toBe(bigger);
 await page.setViewportSize({width:360,height:720});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360);
});

test('both exact guesses score and visibly mark the move',async({page})=>{
 await page.route('**/engine/stockfish-19-lite-single.js',route=>route.fulfill({
   contentType:'text/javascript',
   body:`let moves=''; onmessage=({data})=>{
     if(data==='uci') postMessage('uciok');
     if(data==='isready') postMessage('readyok');
     if(data.startsWith('position')) moves=data;
     if(data.startsWith('go ')) postMessage('bestmove '+(!moves.includes('e2e4')?'e2e4':!moves.includes('e7e5')?'e7e5':'g1f3'));
   };`
 }));
 await page.goto('/');
 await page.getByRole('button',{name:'Start game'}).click();
 await expect(page.getByTestId('phase')).toHaveText('Your move.');
 await expect(page.getByTestId('score')).not.toContainText('e2e4');
 await tap(page,'e2','e4');
 await expect(page.getByTestId('score')).toContainText('AI guessed your move');
 await expect(page.locator('#board .prediction-hit')).toHaveCount(2);
 for(const sq of ['e2','e4']){
   const mark=page.locator('[data-square='+sq+']');
   await expect(mark).toHaveAttribute('data-hit-side','w');
   await expect(mark.locator('.board-hit')).toHaveCSS('background-color','rgb(244, 236, 214)');
 }
 await tap(page,'e7','e5');
 await expect(page.getByTestId('score')).toContainText('You guessed the AI’s move');
 await expect(page.getByTestId('score')).toContainText('You: 1 / 1');
 await expect(page.getByTestId('score')).toContainText('AI: 1 / 1');
 await expect(page.locator('#board .prediction-hit')).toHaveCount(2);
 for(const sq of ['e7','e5']){
   const mark=page.locator('[data-square='+sq+']');
   await expect(mark).toHaveAttribute('data-hit-side','b');
   await expect(mark.locator('.board-hit')).toHaveCSS('background-color','rgb(34, 31, 31)');
 }
 await page.reload();await expect(page.getByTestId('score')).toContainText('You: 1 / 1');
 await expect(page.getByTestId('score')).toContainText('AI: 1 / 1');
});

test('prediction marks last five seconds without resetting on re-render or clearing the score',async({page})=>{
 await page.clock.install();
 await page.route('**/engine/stockfish-19-lite-single.js',route=>route.fulfill({
  contentType:'text/javascript',
  body:`onmessage=({data})=>{
    if(data==='uci') postMessage('uciok');
    if(data==='isready') postMessage('readyok');
    if(data.startsWith('go ')) postMessage('bestmove e2e4');
  };`
 }));
 await page.goto('/');await page.locator('#start').click();
 await expect(page.getByTestId('phase')).toHaveText('Your move.');
 await tap(page,'e2','e4');
 const hit=page.locator('#board .prediction-hit');
 await expect(hit).toHaveCount(2);
 await page.clock.fastForward(3400);
 await page.locator('#board-style').click();
 await page.clock.fastForward(900);
 await expect(hit).toHaveCount(2);
 await page.clock.fastForward(900);
 await expect(hit).toHaveCount(0);
 await expect(page.getByTestId('score')).toContainText('AI: 1 / 1');
 await page.reload();
 await expect(hit).toHaveCount(0);
 await expect(page.getByTestId('score')).toContainText('AI: 1 / 1');
});

test('rules explain Predict, translate, and can be dismissed on a small screen',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 await page.goto('/');
 const rules=page.getByRole('dialog',{name:'How to play Predict'});
 await page.getByRole('button',{name:'Rules',exact:true}).click();
 await expect(rules).toContainText('select the AI’s piece');
 await expect(rules).toContainText('Sword');
 await expect(rules).toContainText('Question mark');
 await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'LV',exact:true}).click();
 await page.locator('#rules-toggle').click();
 await expect(page.getByRole('dialog')).toContainText('izvēlies tā figūru');
 await page.getByRole('button',{name:'Aizvērt',exact:true}).click();
 await expect(page.getByRole('dialog')).toBeHidden();
 await page.reload();await expect(page.getByRole('dialog')).toBeHidden();
 await page.getByRole('button',{name:'Noteikumi',exact:true}).click();
 await expect(page.getByRole('dialog')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('masthead matches the homepage destinations and uses the selected locale',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 const back=page.getByRole('link',{name:'Back to paegle.dev'});
 await expect(back).toHaveAttribute('href','https://paegle.dev/');
 await expect(page.getByRole('link',{name:'GitHub'})).toHaveCount(0);
 await expect(page.locator('footer').getByRole('link',{name:'paegle.dev',exact:true})).toHaveAttribute('href','https://paegle.dev/');
 await expect(page.getByRole('link',{name:'Email'})).toHaveAttribute('href','mailto:janis@paegle.dev');
 await page.getByRole('button',{name:'RU',exact:true}).click();
 await expect(page.locator('#back-main')).toHaveAttribute('href','https://paegle.dev/ru/');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('grimdark pieces are distinct and style switches mid-game on a phone',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByLabel('Classic chess').check();await page.getByRole('button',{name:'Start game'}).click();
 const board=page.locator('#board'), old=await saved(page);
 await expect(board.locator('svg.relic')).toHaveCount(32);
 const types=await board.locator('svg.relic').evaluateAll(nodes=>[...new Set(nodes.map(x=>x.dataset.piece))].sort());
 expect(types).toEqual(['b','k','n','p','q','r']);
 expect(await board.locator('svg.relic .relic-shell').evaluateAll(nodes=>new Set(nodes.map(x=>x.getAttribute('d'))).size)).toBe(6);
 await page.getByRole('button',{name:'Style: Dark'}).click();
 await expect(board.locator('svg.relic')).toHaveCount(0);await expect(board.locator('span.piece')).toHaveCount(32);
 expect(await saved(page)).toBe(old);
 await page.reload();await expect(page.getByRole('button',{name:'Style: Light'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('prediction rain appears after a hit without taking input, and honors reduced motion',async({page})=>{
 const events=[['f','e2e4'],['p','e2e4'],['g','e7e5'],['a','e7e5']];
 await page.addInitScript(events=>localStorage.setItem('chess-predict:active:v1',JSON.stringify({version:2,mode:'predict',side:'w',difficulty:'normal',events})),events);
 await page.goto('/');
 const canvas=page.locator('#prediction-rain');
 await expect(canvas).toHaveAttribute('data-rain-level','1');
 await expect(canvas).toBeVisible();
 expect(await canvas.evaluate(c=>getComputedStyle(c).pointerEvents)).toBe('none');
 await expect.poll(()=>canvas.evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x!==0))).toBe(true);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(canvas).toBeHidden();
 await page.emulateMedia({reducedMotion:'no-preference'});await expect(canvas).toBeVisible();
});

test('three persisted misses turn rain off even after a prior successful guess',async({page})=>{
 const events=[['f','e2e4'],['p','e2e4'],['g','e7e5'],['a','e7e5'],
 ['f','g1f3'],['p','g1f3'],['g','g8f6'],['a','b8c6'],
 ['f','f1c4'],['p','f1c4'],['g','d7d6'],['a','g8f6'],
 ['f','d2d3'],['p','d2d3'],['g','a7a6'],['a','f8c5']];
 await page.addInitScript(events=>localStorage.setItem('chess-predict:active:v1',JSON.stringify({version:2,mode:'predict',side:'w',difficulty:'normal',events})),events);
 await page.goto('/');
 const canvas=page.locator('#prediction-rain');
 await expect(canvas).toHaveAttribute('data-rain-level','0');
 await expect(canvas).toBeHidden();
 await expect(page.getByTestId('score')).toContainText('You: 1 / 4');
});

test('a sword marks Move and a question mark marks Predict without taking board space on mobile',async({page})=>{
 await page.setViewportSize({width:1550,height:950});
 await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify({version:1,mode:'predict',side:'w',difficulty:'normal',events:[]})));
 await page.goto('/');
 const token=page.locator('#phase-token'), board=page.locator('#board');
 await expect(token).toHaveAttribute('data-kind','move');
 await expect(token.locator('.phase-sword')).toBeVisible();
 await expect(page.getByTestId('phase')).toHaveCSS('clip-path','inset(50%)');
 await expect(token.locator('.phase-question')).toBeHidden();
 const b=await board.boundingBox(), move=await token.boundingBox();
 expect(move.x).toBeGreaterThanOrEqual(b.x+b.width-1);
 expect(move.y).toBeGreaterThan(b.y+b.height/2);
 await tap(page,'e2','e4');
 await expect(token).toHaveAttribute('data-kind','predict');
 await expect(token.locator('.phase-question')).toBeVisible();
 await expect(page.getByTestId('phase')).toHaveCSS('clip-path','inset(50%)');
 await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
 const guess=await token.boundingBox();
 expect(guess.y).toBeLessThan(b.y+b.height/2);
 await page.setViewportSize({width:320,height:680});
 await expect(token).toBeVisible();
 const narrowToken=await token.boundingBox(), narrowBoard=await board.boundingBox();
 expect(narrowToken.y).toBeLessThan(narrowBoard.y);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('slow mode animates both moves for 2s and only then gives control back',async({page})=>{
 await page.route('**/engine/stockfish-19-lite-single.js',route=>route.fulfill({
  contentType:'text/javascript',body:`onmessage=({data})=>{
    if(data==='uci')postMessage('uciok');if(data==='isready')postMessage('readyok');
    if(data.startsWith('go '))postMessage('bestmove e7e5');
  };`
 }));
 await page.goto('/');
 await page.getByLabel('Classic chess').check();
 await page.getByRole('button',{name:'Speed: Normal'}).click();
 await page.getByRole('button',{name:'Start game'}).click();
 await tap(page,'e2','e4');
 const flights=page.locator('#move-flights .move-flight');
 await expect(flights).toHaveCount(1);
 expect(await flights.evaluate(x=>x.getAnimations()[0].effect.getTiming().duration)).toBe(2000);
 await expect(page.getByTestId('phase')).toHaveText('Move in progress…');
 await page.locator('[data-square=d2]').dispatchEvent('click');await page.locator('[data-square=d4]').dispatchEvent('click');
 expect(JSON.parse(await saved(page)).events).toEqual([['p','e2e4']]);
 await expect.poll(async()=>JSON.parse(await saved(page)).events.length).toBe(2);
 await expect(flights).toHaveCount(1);
 expect(await flights.evaluate(x=>x.getAnimations()[0].effect.getTiming().duration)).toBe(2000);
 await expect(page.getByTestId('phase')).toHaveText('Your move.',{timeout:5500});
 await expect(flights).toHaveCount(0);
 await page.getByRole('button',{name:'Last move',exact:true}).click();
 await expect(flights).toHaveCount(1);
 expect(await flights.evaluate(node=>node.style.top)).toBe('12.5%');
 await page.reload();await expect(page.getByRole('button',{name:'Speed: Slow'})).toBeVisible();
 await expect(flights).toHaveCount(0);
});

test('explicit Slow glides with reduced motion and Last Move follows Black side orientation',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify({version:1,mode:'classic',side:'b',difficulty:'normal',events:[['a','e2e4']]})));
 await page.goto('/');await page.getByRole('button',{name:'Speed: Normal'}).click();
 await page.getByRole('button',{name:'Last move',exact:true}).click();
 const repeated=page.locator('#move-flights .move-flight');
 expect(await repeated.evaluate(node=>[node.style.left,node.style.top])).toEqual(['37.5%','12.5%']);
 await expect(repeated).toHaveCount(0,{timeout:3500});
 await tap(page,'e7','e5');await expect(page.locator('#move-flights .move-flight')).toHaveCount(1);
 expect(await page.locator('#move-flights .move-flight').evaluate(x=>x.getAnimations()[0].effect.getTiming().duration)).toBe(2000);
 expect(JSON.parse(await saved(page)).events).toContainEqual(['p','e7e5']);
});

test('Predict waits for player animation and a guess before playing the reply',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify({version:1,mode:'predict',side:'w',difficulty:'normal',events:[]})));
 await page.goto('/');await page.getByRole('button',{name:'Speed: Normal'}).click();
 await tap(page,'e2','e4');
 await expect(page.getByTestId('phase')).toHaveText('Move in progress…');
 await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.',{timeout:5500});
 await expect(page.locator('#phase-token')).toHaveAttribute('data-kind','predict');
 expect(JSON.parse(await saved(page)).events).toEqual([['p','e2e4']]);
 await page.getByRole('button',{name:'Last move',exact:true}).click();
 const repeated=page.locator('#move-flights .move-flight');
 expect(await repeated.evaluate(node=>node.style.top)).toBe('75%');
 await expect(repeated).toHaveCount(0,{timeout:3500});
 await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
});

test('New Game shares the speed toolbar and opening Rules does not shift the board',async({page})=>{
 await page.setViewportSize({width:1328,height:870});
 await page.goto('/');await page.getByRole('button',{name:'RU',exact:true}).click();
 await page.locator('input[value=classic]').check();await page.locator('#start').click();
 const board=page.locator('#board'), old=await board.boundingBox();
 const [speed,reset,lang]=await Promise.all(['#move-speed','#new-game','[data-lang=ru]'].map(sel=>page.locator(sel).boundingBox()));
 expect(Math.abs(speed.y-reset.y)).toBeLessThan(3);expect(Math.abs(speed.y-lang.y)).toBeLessThan(3);
 await expect(page.locator('#rules-panel')).toBeHidden();
 await page.locator('#rules-toggle').click();await expect(page.locator('#rules-panel')).toBeVisible();
 expect(await board.boundingBox()).toEqual(old);
 expect(await page.locator('#rules-panel').evaluate(d=>d.matches(':modal'))).toBe(true);
 const popup=await page.locator('#rules-panel').boundingBox();
 expect(Math.abs(popup.x+popup.width/2-old.x-old.width/2)).toBeLessThan(12);
 await page.keyboard.press('Escape');
 await expect(page.locator('#rules-panel')).toBeHidden();
 expect(await board.boundingBox()).toEqual(old);
});

test('checkmate is prominent and uses the selected page accent',async({page})=>{
 const events=[['p','f2f3'],['a','e7e5'],['p','g2g4'],['a','d8h4']];
 await page.addInitScript(events=>localStorage.setItem('chess-predict:active:v1',JSON.stringify({version:1,mode:'classic',side:'w',difficulty:'normal',events})),events);
 await page.goto('/#lang=en&color=blue');
 await expect(page.locator('#phase')).toHaveText('Checkmate. The AI wins.');
 await expect(page.locator('#phase')).toHaveAttribute('data-importance','mate');
 await expect(page.locator('#phase')).toHaveCSS('clip-path','none');
 const actual=await page.locator('#phase').evaluate(el=>({color:getComputedStyle(el).color,size:parseFloat(getComputedStyle(el).fontSize)}));
 expect(actual.color).toBe('rgb(101, 201, 243)');
 expect(actual.size).toBeGreaterThan(20);
});

test('homepage links leave an active game in its tab',async({page,context})=>{
 await context.route('https://paegle.dev/**',r=>r.fulfill({body:'Homepage destination'}));
 await page.goto('/');await page.getByLabel('Classic chess').check();await page.getByRole('button',{name:'Start game'}).click();
 const start=page.url(),snapshot=await saved(page);
 const links=[
  page.getByRole('link',{name:'Back to paegle.dev',exact:true}),
  page.locator('footer').getByRole('link',{name:'paegle.dev',exact:true}),
 ];
 for(const link of links){
  const [popup]=await Promise.all([page.waitForEvent('popup'),link.click()]);
  await popup.waitForURL('https://paegle.dev/',{waitUntil:'domcontentloaded'});
  expect(await popup.evaluate(()=>window.opener === null)).toBe(true);
  await popup.close();
  expect(page.url()).toBe(start);expect(await saved(page)).toBe(snapshot);
 }
 await expect(page.getByRole('link',{name:'Email'})).toHaveAttribute('target','_blank');
});

test('Easy persists and a Slow capture shatters the captured piece on impact',async({page})=>{
 // Use a legal deterministic queen recapture while the first impact is finishing.
 // Skip Easy’s intentional random-move branch in this animation-only test.
 await page.addInitScript(()=>{Math.random=()=>.9;});
 await page.route('**/engine/stockfish-19-lite-single.js',route=>route.fulfill({
  contentType:'text/javascript',
  body:`onmessage=({data})=>{
    if(data==='uci') postMessage('uciok');
    if(data==='isready') postMessage('readyok');
    if(data.startsWith('go ')) postMessage('bestmove d8d5');
  };`
 }));
 await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify(
  {version:1,mode:'classic',side:'w',difficulty:'easy',events:[['p','e2e4'],['a','d7d5']]})));
 await page.goto('/');
 await expect(page.locator('#match')).toContainText('Easy');
 await page.locator('#move-speed').click();
 await page.locator('#rules-toggle').click();
 const before=await saved(page);
 await page.keyboard.press('Escape');
 expect(await saved(page)).toBe(before);
 await tap(page,'e4','d5');
 const crush=page.locator('.capture-crush[data-victim=dark]');
 const counter=page.locator('.capture-crush[data-victim=light]');
 await expect(crush).toHaveCount(1);
 await expect(crush.locator('.capture-part')).toHaveCount(3);
 await expect(crush.locator('.capture-chip')).toHaveCount(7);
 await expect(crush.locator('.capture-wave')).toHaveCount(1);
 const timing=await crush.locator('.capture-part').first().evaluate(node=>node.getAnimations()[0].effect.getTiming());
 expect(timing.delay).toBeGreaterThan(1500);
 expect(timing.delay+timing.duration).toBeLessThanOrEqual(2000);
 // The AI's overlapping impact must not be mistaken for the player's.
 await expect(counter).toHaveCount(1,{timeout:3500});
 await expect(crush).toHaveCount(0,{timeout:1500});
 await expect(counter.locator('.capture-part')).toHaveCount(3);
 await expect(counter).toHaveCount(0,{timeout:3500});
 expect(JSON.parse(await saved(page)).events.slice(2)).toEqual([['p','e4d5'],['a','d8d5']]);
});

test('Effects cycles independently of speed and remembers the selection',async({page})=>{
 await page.goto('/');
 const button=page.locator('#move-effects');
 for(const option of ['Off','Landing','Captures','Both','Off','Landing']){
   await button.click();
   await expect(button).toHaveText('Effects: '+option);
 }
 await page.reload();
 await expect(button).toHaveText('Effects: Landing');
 await expect(page.locator('#move-speed')).toHaveText('Speed: Normal');
});

for(const mode of ['Both','Off','Landing','Captures']){
 test('Normal-speed capture obeys Effects: '+mode,async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify(
   {version:1,mode:'predict',side:'w',difficulty:'normal',events:[['p','e2e4'],['g','d7d5'],['a','d7d5']]})));
  await page.goto('/');
  const button=page.locator('#move-effects');
  for(const name of ['Both','Off','Landing','Captures']){
    if(name===mode)break;
    await button.click();
  }
  await expect(button).toHaveText('Effects: '+mode);
  // Observe the board layer synchronously at the end of the move's click event.
  await page.evaluate(()=>{
    document.querySelector('#board').addEventListener('click',e=>{
      if(e.target.closest('[data-square=d5]')){
        window.observedImpact={
          dust:document.querySelectorAll('.landing-dust').length,
          crush:document.querySelectorAll('.capture-crush').length,
          flights:document.querySelectorAll('#move-flights .move-flight').length
        };
      }
    });
  });
  await tap(page,'e4','d5');
  expect(await page.evaluate(()=>window.observedImpact)).toEqual({
    dust:['Both','Landing'].includes(mode)?1:0,crush:['Both','Captures'].includes(mode)?1:0,flights:0
  });
  await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
  await expect(page.locator('.landing-dust,.capture-crush')).toHaveCount(0,{timeout:1500});
 });
}

test('Effects starts Off with reduced motion but can be deliberately enabled',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify(
  {version:1,mode:'predict',side:'w',difficulty:'normal',events:[['p','e2e4'],['g','d7d5'],['a','d7d5']]})));
 await page.goto('/');
 const settings=page.locator('#move-effects');
 await expect(settings).toHaveText('Effects: Off');
 await expect(settings).toHaveAttribute('data-active','false');
 await settings.click();
 await expect(settings).toHaveText('Effects: Landing');
 await expect(settings).toHaveAttribute('data-active','true');
 await page.reload();
 await expect(settings).toHaveText('Effects: Landing');
 await expect(settings).toHaveAttribute('data-active','true');
 await tap(page,'e4','d5');
 await expect(page.locator('.landing-dust')).toHaveCount(1);
 await expect(page.locator('.capture-crush')).toHaveCount(0);
});

test('the homepage P favicon follows the launch colour and saved colour',async({page})=>{
 await page.goto('/#color=violet');
 const icon=page.locator('link[rel=icon]');
 await expect(icon).toHaveAttribute('href',/favicon-violet-[\w-]+\.svg$/);
 const violet=await page.request.get(await icon.getAttribute('href'));
 expect(violet.ok()).toBe(true);
 expect(await violet.text()).toContain('fill="#d1a2ed"');
 await page.locator('#theme').click();
 await expect(icon).toHaveAttribute('href',/favicon-green-[\w-]+\.svg$/);
 await page.reload();
 await expect(icon).toHaveAttribute('href',/favicon-green-[\w-]+\.svg$/);
});

test('a live board loss crumbles your pieces first at the king, then opens Board Defeat',async({page})=>{
 await page.route('**/engine/stockfish-19-lite-single.js',route=>route.fulfill({
  contentType:'text/javascript',
  body:`onmessage=({data})=>{
    if(data==='uci') postMessage('uciok');
    if(data==='isready') postMessage('readyok');
    if(data.startsWith('go ')) postMessage('bestmove d8h4');
  };`
 }));
 await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify(
  {version:2,mode:'predict',side:'w',difficulty:'normal',events:[['f','d2d4'],['p','f2f3'],['g','e7e5'],['a','e7e5'],['f','b1c3'],['p','g2g4'],['g','d8h4']]})));
 await page.goto('/');
 const layer=page.locator('#finale-layer');
 await expect(layer).toHaveAttribute('data-loser','w');
 await expect(layer.locator('.finale-tile').first()).toHaveAttribute('data-square','e1');
 await expect(layer.locator('.finale-tile')).toHaveCount(16);
 await expect(page.locator('#result-dialog')).toBeHidden();
 await expect(page.getByRole('dialog',{name:'Board Defeat'})).toBeVisible({timeout:5000});
 await expect(page.locator('#result-board')).toHaveText('You lose');
 await expect(page.locator('#result-predictions')).toHaveText('You win');
 await expect(layer.locator('.finale-rubble').first()).toHaveCSS('opacity','1');
 await page.getByRole('button',{name:'Review moves'}).click();
 await expect(layer.locator('.finale-tile')).toHaveCount(0);
 await expect(page.locator('[data-square=e1] .piece')).toBeVisible();
});

test('Black can win with the Light theme; reduced motion skips the collapse',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  localStorage.setItem('chess-predict:preferences:v1',JSON.stringify({style:'classic'}));
  localStorage.setItem('chess-predict:active:v1',JSON.stringify(
   {version:1,mode:'classic',side:'b',difficulty:'normal',events:[['a','f2f3'],['p','e7e5'],['a','g2g4']]}));
 });
 await page.goto('/');
 await expect(page.locator('#board-style')).toHaveText('Style: Light');
 await tap(page,'d8','h4');
 await expect(page.getByRole('dialog',{name:'Board Victory'})).toBeVisible();
 await expect(page.locator('#result-board')).toHaveText('You win');
 await expect(page.locator('#finale-layer .finale-tile')).toHaveCount(0);
});

test('a saved total victory reports both wins without replaying the collapse',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify(
  {version:2,mode:'predict',side:'b',difficulty:'normal',
   events:[['g','f2f3'],['a','f2f3'],['f','d7d5'],['p','e7e5'],['g','g2g4'],['a','g2g4'],['f','h7h6'],['p','d8h4']]})));
 await page.goto('/');
 await expect(page.getByRole('dialog',{name:'Total Victory'})).toBeVisible();
 await expect(page.locator('#result-board')).toHaveText('You win');
 await expect(page.locator('#result-predictions')).toHaveText('You win');
 await expect(page.locator('#finale-layer .finale-tile')).toHaveCount(0);
});

test('explicit Effects enables the finale with reduced motion and the result waits for the actual collapse',async({page})=>{
 await page.clock.install();
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>localStorage.setItem('chess-predict:active:v1',JSON.stringify(
  {version:1,mode:'classic',side:'b',difficulty:'normal',events:[['a','f2f3'],['p','e7e5'],['a','g2g4']]})));
 await page.goto('/');
 const settings=page.locator('#move-effects');
 await expect(settings).toHaveText('Effects: Off');
 await settings.click();
 await settings.click();
 await settings.click();
 await expect(settings).toHaveText('Effects: Both');
 await tap(page,'d8','h4');
 const layer=page.locator('#finale-layer');
 await expect(layer).toHaveAttribute('data-loser','w');
 await layer.evaluate(node=>node.getAnimations({subtree:true}).forEach(a=>a.pause()));
 await page.clock.fastForward(3100);
 await expect(page.locator('#result-dialog')).toBeHidden();
 await layer.evaluate(node=>node.getAnimations({subtree:true}).forEach(a=>a.finish()));
 await expect(page.getByRole('dialog',{name:'Board Victory'})).toBeVisible();
});
