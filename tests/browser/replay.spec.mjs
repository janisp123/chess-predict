import {test,expect} from '@playwright/test';

test.use({viewport:{width:360,height:800},hasTouch:true,reducedMotion:'reduce'});
const moves=['f2f3','e7e5','g2g4','d8h4'];

for(const [side,result] of [['w','Board Defeat'],['b','Total Victory']]){
  test('review both sides after '+result,async({page})=>{
    const classic=moves.map((move,i)=>[(i%2===0)===(side==='w')?'p':'a',move]);
    const duel=[['g',moves[0]],['a',moves[0]],['f','d7d5'],['p',moves[1]],['g',moves[2]],['a',moves[2]],['f','h7h6']];
    await page.addInitScript(({side,events})=>{
      const key='chess-predict:active:v1';
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:side==='w'?1:2,mode:side==='w'?'classic':'predict',difficulty:'normal',side,events}));
    },{side,events:side==='w'?classic:duel});
    await page.goto('/');
    const previous=page.getByRole('button',{name:'Previous move'});
    const next=page.getByRole('button',{name:'Next move'});
    const piece=sq=>page.locator('[data-square='+sq+'] .piece');
    if(side==='b'){
      await expect(page.getByRole('button',{name:'Last move',exact:true})).toBeVisible();
      await expect(previous).toBeHidden();
      await page.locator('[data-square=d8]').tap();
      await page.locator('[data-square=h4]').tap();
    }
    await expect(page.getByRole('dialog',{name:result})).toBeVisible();
    await page.getByRole('button',{name:'Review moves'}).tap();
    await expect(page.getByRole('button',{name:'Last move',exact:true})).toBeHidden();
    await expect(piece('h4')).toBeVisible();
    await expect(next).toBeDisabled();
    const before=await page.evaluate(()=>localStorage.getItem('chess-predict:active:v1'));
    const status=page.locator('#replay-position');
    const flights=page.locator('#move-flights .move-flight');
    const step=async control=>{
      await control.tap();
      await expect(control).toHaveAttribute('data-playing','true');
      await expect(control).toHaveCSS('background-color','rgb(97, 245, 160)');
      await expect(flights).toHaveCount(1);
      expect(await flights.evaluate(node=>node.getAnimations()[0].effect.getTiming().duration)).toBe(2000);
      await flights.evaluateAll(nodes=>nodes.forEach(node=>node.getAnimations().forEach(animation=>animation.finish())));
      await expect(control).toHaveAttribute('data-playing','false');
    };
    await expect(status).toHaveText('4 / 4 · Qh4#');
    await step(previous);
    await expect(status).toHaveText('3 / 4 · g4');
    await expect(piece('d8')).toBeVisible();
    await expect(piece('h4')).toHaveCount(0);
    await expect(page.locator('#last-move-detail')).toHaveText('g2 → g4');
    await step(previous);
    await expect(piece('g2')).toBeVisible();
    await expect(page.locator('#last-move-detail')).toHaveText('e7 → e5');
    await step(previous);
    await step(previous);
    await expect(previous).toBeDisabled();
    await expect(page.locator('#last-move-arrow')).toBeHidden();
    await expect(piece('f2')).toBeVisible();
    const originalSquare=page.locator('[data-square=f2]');
    await expect(originalSquare).toBeDisabled();
    const box=await originalSquare.boundingBox();
    await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    await expect(piece('f2')).toBeVisible();
    await step(next);
    await expect(piece('f3')).toBeVisible();
    for(let i=0;i<3;i++)await step(next);
    await expect(piece('h4')).toBeVisible();
    await expect(next).toBeDisabled();
    await expect(page.locator('#result-dialog')).toBeHidden();
    expect(await page.evaluate(()=>localStorage.getItem('chess-predict:active:v1'))).toBe(before);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360);
    await page.reload();
    await page.getByRole('button',{name:'Review moves'}).tap();
    await expect(piece('h4')).toBeVisible();
    await expect(next).toBeDisabled();
  });
}
