import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('page contains all keyboard and settings entry points',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 for(const id of ['theme','setup','game','board','promotion','phase','stats','new-game']) assert.ok(html.includes('id="'+id+'"'),id);
});

test('all UI keys are translated in all offered languages',async()=>{
 const {STRINGS}=await import('../src/i18n.mjs');
 for(const lang of ['en','lv','ru']){
   assert.deepEqual(Object.keys(STRINGS[lang]).sort(),Object.keys(STRINGS.en).sort());
   assert.ok(Object.values(STRINGS[lang]).every(x=>x.trim().length));
 }
});

test('large-board and rules controls appear in the opening layout',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 for(const id of ['board-size','rules-toggle','rules-panel','rules-close']) assert.ok(html.includes('id="'+id+'"'),id);
});

test('style toggle and non-interactive prediction rain entry points exist',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/<canvas id="prediction-rain" aria-hidden="true"/);
 assert.match(html,/<button[^>]+id="board-style"/);
});

test('phase token is decorative, independent of the live status text',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/<div id="phase-token"[^>]+aria-hidden="true"[^>]+hidden/);
 assert.match(html,/<p id="phase"[^>]*role="status"/);
});

test('all game header links open in a separate context',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const masthead=html.match(/<div class="brand-bar"[^>]*>([\s\S]*?)<\/div>/)?.[1];
 assert.ok(masthead);
 const links=[...masthead.matchAll(/<a\b[^>]*>/g)].map(m=>m[0]);
 assert.equal(links.length,4);
 assert.doesNotMatch(masthead,/github\.com/);
 assert.match(html,/<footer class="project-credit"><a href="https:\/\/paegle\.dev\/"[^>]*>paegle\.dev<\/a> · 2026<\/footer>/);
 for(const link of links){
  assert.match(link,/target="_blank"/);
  assert.match(link,/rel="noopener noreferrer"/);
 }
});
