import {test,expect} from '@playwright/test';

const record=(page,side,moves)=>page.addInitScript(({side,moves})=>{
  const events=moves.map((move,i)=>[(i%2===0)===(side==='w')?'p':'a',move]);
  localStorage.setItem('chess-predict:active:v1',JSON.stringify({version:1,mode:'classic',side,difficulty:'normal',events}));
},{side,moves});

test('Last Move slowly repeats a capture with effects at Normal speed and changes no save',async({page})=>{
  await record(page,'w',['e2e4','d7d5','e4e5','d5d4','c2c3','d4c3']);
  await page.goto('/');
  const save=()=>page.evaluate(()=>localStorage.getItem('chess-predict:active:v1'));
  const before=await save();
  const flights=page.locator('#move-flights .move-flight');
  await expect(page.locator('#move-speed')).toHaveText('Speed: Normal');
  await page.getByRole('button',{name:'Last move',exact:true}).click();
  await expect(flights).toHaveCount(1);
  expect(await flights.evaluate(node=>node.getAnimations()[0].effect.getTiming().duration)).toBe(2000);
  await expect(page.locator('#move-impacts .capture-crush .capture-part')).toHaveCount(3);
  await expect(page.locator('#last-move-arrow')).toBeHidden();
  await expect(flights).toHaveCount(0,{timeout:3500});
  await expect(page.locator('[data-square=c3]')).toHaveAccessibleName('c3: Black Pawn');
  expect(await save()).toBe(before);
});

test('a live draw crumbles both armies before results and restores the board for review',async({page})=>{
  await record(page,'b',['g1f3','g8f6','f3g1','f6g8','g1f3','g8f6','f3g1']);
  await page.goto('/');
  await page.locator('[data-square=f6]').click();
  await page.locator('[data-square=g8]').click();
  const layer=page.locator('#finale-layer');
  await expect(layer).toHaveAttribute('data-loser','both');
  await expect(layer.locator('.finale-tile[data-side=w]')).toHaveCount(16);
  await expect(layer.locator('.finale-tile[data-side=b]')).toHaveCount(16);
  await expect(page.locator('#result-dialog')).toBeHidden();
  await expect(page.getByRole('dialog',{name:'Board Draw'})).toBeVisible({timeout:5000});
  await expect(page.locator('#result-board')).toHaveText('Draw (counts as a loss)');
  await page.getByRole('button',{name:'Review moves'}).click();
  await expect(layer.locator('.finale-tile')).toHaveCount(0);
  await expect(page.locator('[data-square=e8] .piece')).toBeVisible();
  await expect(page.locator('[data-square=e1] .piece')).toBeVisible();
});

test('review arrows rewind a capture and then replay the crush',async({page})=>{
  await record(page,'w',['e2e4','e7e5','f1c4','b8c6','d1h5','g8f6','h5f7']);
  await page.goto('/');
  await page.getByRole('button',{name:'Review moves'}).click();
  const previous=page.getByRole('button',{name:'Previous move'});
  const next=page.getByRole('button',{name:'Next move'});
  const flight=page.locator('#move-flights .move-flight');
  const finish=()=>flight.evaluate(node=>node.getAnimations()[0].finish());
  await previous.click();
  await expect(previous).toHaveAttribute('data-playing','true');
  await expect(page.locator('[data-square=f7] .piece')).toBeHidden();
  await finish();
  await expect(page.locator('[data-square=f7]')).toHaveAccessibleName('f7: Black Pawn');
  await expect(page.locator('[data-square=f7] .piece')).toBeVisible();
  await next.click();
  await expect(next).toHaveAttribute('data-playing','true');
  await expect(page.locator('#move-impacts .capture-crush .capture-part')).toHaveCount(3);
  await expect(page.locator('#last-move-arrow')).toBeHidden();
  await finish();
  await expect(page.locator('[data-square=f7]')).toHaveAccessibleName('f7: White Queen');
  await expect(page.locator('[data-square=f7] .piece')).toBeVisible();
  await expect(next).toBeDisabled();
});
