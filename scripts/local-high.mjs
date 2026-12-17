import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
const read=p=>fs.readFileSync(p,'utf8')
const asset=f=>{
 const type=({'.svg':'image/svg+xml','.png':'image/png','.wav':'audio/wav','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'})[path.extname(f)]
 if(!type)throw Error('Missing asset '+f)
 return 'data:'+type+';base64,'+fs.readFileSync(f).toString('base64')
}
function styles(cssFile){
 return read(cssFile).replace(/url\(['"]?([^'")]+)['"]?\)/g,(_,name)=>'url('+asset(path.resolve(path.dirname(cssFile),name))+')')
}
const music=read('music.mjs')
 .replace("fetch(new URL('./assets/music/credits.json',import.meta.url)).then(r=>r.json())","Promise.resolve("+read('assets/music/credits.json')+")")
 .replace("new URL('./assets/music/'+mode+'.wav',import.meta.url).href",JSON.stringify({focus:asset('assets/music/focus.wav'),energy:asset('assets/music/energy.wav')})+'[mode]')
 .replace("new URL('.',import.meta.url).pathname","'logic-link:high:local'")
const dest=path.resolve(process.argv[2]||'dist/logic-link-high.html')
const out=path.dirname(dest)
fs.mkdirSync(out,{recursive:true})
for(const [dir,name] of [['.', 'logic-link-middle.html'],['assessment','logic-link-assessment.html'],['high',path.basename(dest)]]){
 const musicCode=dir==='assessment'?'':music.replace('logic-link:high:local','logic-link:'+dir+':local')
 const entry=dir==='.'?'./app.mjs':'./'+dir+'/app.mjs'
 const bundle=await build({stdin:{contents:'import '+JSON.stringify(entry)+';\n'+musicCode,resolveDir:root},bundle:true,minify:true,write:false,format:'iife',define:{'process.env.NODE_ENV':'"production"'}})
 const js=bundle.outputFiles[0].text
  .replaceAll('assets/reward.png',()=>asset('assets/reward.png'))
  .replaceAll('</script','<\\/script')
 const html=read(path.resolve(dir,'index.html'))
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,href)=>'<style>'+styles(path.resolve(dir,href))+'</style>')
  .replaceAll(/"(?:\.\.\/)?(assets\/[^"]+)"/g,(_,file)=>'"'+asset(file)+'"')
  .replace(/href="\.\.\/(?:\?tutorial=off)?"/,'href="logic-link-middle.html"')
  .replace('href="/high/"',()=> 'href="'+path.basename(dest)+'"')
  .replace('href="assessment/"','href="logic-link-assessment.html"')
  .replace(/<script type="module"[\s\S]*?<\/body>/,()=>'<script>'+js+'</script></body>')
 fs.writeFileSync(path.join(out,name),html)
 console.log(name,Math.round(html.length/1024)+' KB')
}
