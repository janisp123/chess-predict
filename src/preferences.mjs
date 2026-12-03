import {restoreGame} from './game.mjs';
export const PALETTE=Object.freeze({green:'#61f5a0',blue:'#65c9f3',amber:'#e9b875',violet:'#d1a2ed'});
export const EFFECTS=Object.freeze(['both','off','landing','captures']);
const validEffects=value=>EFFECTS.includes(value)?value:'both';
export const LANGS=Object.freeze(['en','lv','ru']);
const PREF='chess-predict:preferences:v1', GAME='chess-predict:active:v1';
const isLang=l=>LANGS.includes(l), isColor=c=>typeof c==='string'&&Object.hasOwn(PALETTE,c);
export function loadPreferences(storage,fragment='') {
  let prefs;
  try {
    const raw=storage.getItem(PREF);
    if(raw?.length<1024) prefs=JSON.parse(raw);
  } catch { /* optional preferences */ }
  const link=new URLSearchParams(fragment.length<=100?fragment.replace(/^#/,''):'');
  const lang=link.get('lang'),color=link.get('color');
  return {lang:isLang(lang)?lang:isLang(prefs?.lang)?prefs.lang:'en',
    color:isColor(color)?color:isColor(prefs?.color)?prefs.color:'green',
    large:prefs?.large===true,rulesClosed:prefs?.rulesClosed!==false,style:prefs?.style==='classic'?'classic':'grimdark',speed:prefs?.speed==='slow'?'slow':'normal',effects:validEffects(prefs?.effects),effectsOverride:prefs?.effectsOverride===true};
}
export function savePreferences(storage,prefs) {
  if(!isLang(prefs.lang)||!isColor(prefs.color)) return false;
  try {storage.setItem(PREF,JSON.stringify({lang:prefs.lang,color:prefs.color,large:prefs.large===true,rulesClosed:prefs.rulesClosed!==false,style:prefs.style==='classic'?'classic':'grimdark',speed:prefs.speed==='slow'?'slow':'normal',effects:validEffects(prefs.effects),effectsOverride:prefs.effectsOverride===true}));return true;} catch {return false;}
}
export function loadGame(storage) {
  let raw;
  try {raw=storage.getItem(GAME);} catch {return {status:'unavailable'};}
  if(raw===null) return {status:'empty'};
  try {
    const game=typeof raw==='string'&&raw.length<=600000&&restoreGame(JSON.parse(raw));
    if(game) return {status:'restored',game};
  } catch { /* corrupt or oversized data is not playable */ }
  return {status:'invalid'};
}
export function saveGame(storage,game) {
  try {storage.setItem(GAME,JSON.stringify(game.snapshot()));return true;} catch {return false;}
}
