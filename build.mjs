import {build} from 'esbuild';
await build({entryPoints:['math-text-source.mjs'],bundle:true,format:'esm',outfile:'math-text.mjs',minify:true});
await build({external:['./math-text.mjs'],entryPoints:['dnd-board.jsx'],bundle:true,format:'esm',outfile:'dnd-board.mjs',minify:true,define:{'process.env.NODE_ENV':'"production"'}});
import {mkdir,copyFile,cp,writeFile} from 'node:fs/promises';import {execFileSync} from 'node:child_process';await mkdir('vendor/katex',{recursive:true});await copyFile('node_modules/katex/dist/katex.min.css','vendor/katex/katex.min.css');await cp('node_modules/katex/dist/fonts','vendor/katex/fonts',{recursive:true});await copyFile('node_modules/katex/LICENSE','vendor/katex/LICENSE');await mkdir('dist',{recursive:true});for(const f of ['math-text.mjs','dnd-board.mjs','index.html','style.css','app.mjs','engine.mjs','levels.mjs','tutorial.mjs','tutorial-state.mjs','tutorial.css','sound.mjs','figures.mjs'])await copyFile(f,'dist/'+f);for(const d of ['assets','theme','assessment','vendor'])await cp(d,'dist/'+d,{recursive:true});let commit=process.env.VERCEL_GIT_COMMIT_SHA||null;if(!commit)try{commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{}await writeFile('dist/build-info.json',JSON.stringify({id:'logic-link',commit}));console.log('Standalone build complete');
await copyFile('problem-layout.mjs','dist/problem-layout.mjs');

await copyFile('music.mjs','dist/music.mjs');

for(const f of ['music.mjs','music.css'])await copyFile(f,'dist/'+f);

await cp('high','dist/high',{recursive:true});
