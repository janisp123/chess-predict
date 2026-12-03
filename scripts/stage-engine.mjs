import {mkdir,copyFile,readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const pkg=JSON.parse(await readFile(new URL('node_modules/stockfish/package.json',root),'utf8'));
if(pkg.version!=='19.0.1') throw Error('Review engine provenance before upgrading');
await mkdir(new URL('public/engine/',root),{recursive:true});
await mkdir(new URL("public/notices/",root),{recursive:true});
for(const ext of ['js','wasm']){
 const f='stockfish-19-lite-single.'+ext;
 await copyFile(new URL('node_modules/stockfish/bin/'+f,root),new URL('public/engine/'+f,root));
}
await copyFile(new URL('node_modules/stockfish/Copying.txt',root),new URL('public/engine/COPYING.txt',root));
await copyFile(new URL('docs/THIRD_PARTY.md',root),new URL('public/engine/SOURCE.md',root));
await copyFile(new URL('node_modules/chess.js/LICENSE',root),new URL('public/notices/chess.js-LICENSE.txt',root));
