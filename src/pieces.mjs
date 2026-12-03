const NS='http://www.w3.org/2000/svg';
// Original plated relics. The silhouettes retain recognizable chess identities.
const shapes=Object.freeze({
 p:['M20 30V20l4-7h16l4 7v10l-6 7H26z','M23 37h18l5 8v5H18v-5z','M26 23h12v5H26z'],
 r:['M13 14h10v7h5v-7h8v7h5v-7h10v14l-7 6 3 12 3 5H14l3-5 3-12-7-6z','M22 30h20M23 43h18','M28 34h8v9h-8z'],
 n:['M15 46l5-12-3-7 7-7 2-10 8 6 8 2 7 11 2 11-7 6 4 5H15z','M22 27l9 1 7-5M21 39l11-6 10 5','M35 21h5v4h-5z'],
 b:['M32 9l13 16v9l-7 6h-3l11 9v3H18v-3l11-9h-3l-7-6v-9z','M34 14l-9 13M27 29h15M23 47h18','M30 33h4v5h-4z'],
 q:['M10 15l12 9 2-13 8 10 8-10 2 13 12-9-5 19-9 5 9 10v3H15v-3l9-10-9-5z','M19 30l13 5 13-5M24 43h16','M30 24h4v6h-4z'],
 k:['M29 8h6v6h6v6h-6v5l13 3-5 9-6 3 10 9v3H17v-3l10-9-6-3-5-9 13-3v-5h-6v-6h6z','M21 32l11 5 11-5M23 47h18','M29 27h6v6h-6z'],
});
export function createGrimPiece(type,side) {
 const paths=shapes[type];
 const svg=document.createElementNS(NS,'svg');
 svg.setAttribute('viewBox','0 0 64 64');
 svg.setAttribute('class','piece relic '+(side==='w'?'white-piece':'black-piece'));
 svg.setAttribute('data-piece',type);
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');
 for(const [index,d] of paths.entries()){
   const path=document.createElementNS(NS,'path');
   path.setAttribute('d',d);
   path.setAttribute('class',['relic-shell','relic-panel','relic-light'][index]);
   svg.append(path);
 }
 return svg;
}
