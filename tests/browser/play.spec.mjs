import {test,expect} from '@playwright/test';
const tap=(p,a,b)=>p.locator('[data-square='+a+']').click().then(()=>p.locator('[data-square='+b+']').click());
const saved=p=>p.evaluate(()=>localStorage.getItem('chess-predict:active:v1'));
test('real Normal engine, prediction resumption, separate stats, local language and colour',async({page})=>{
 const domain=new Set(), errors=[];
 page.on('request',req=>{if(/^https?:/.test(req.url()))domain.add(new URL(req.url()).origin)});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('/'); await page.getByRole('button',{name:'Start game'}).click();await tap(page,'e2','e4');
 await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
 await page.reload();await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
 await tap(page,'e7','e5');await expect(page.getByTestId('phase')).toHaveText(/Your move/, {timeout:14000});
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
 await page.goto('/');await page.getByRole('button',{name:'Start game'}).click();await tap(page,'e2','e4');
 await expect(page.getByTestId('phase')).toHaveText('Predict the AI’s next move.');
 await expect(page.locator('#notice')).toHaveText('Autosave is unavailable in this browser.');
});
