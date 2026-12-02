import {build,transform} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
await mkdir('dist',{recursive:true});
await mkdir('fonts',{recursive:true});
let fontCSS;
try {fontCSS=await readFile('fonts/embedded.css','utf8');}
catch {
  const fontURL='https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Fraunces:ital,wght@0,400;1,400&display=swap';
  const response=await fetch(fontURL);if(!response.ok)throw new Error('Font stylesheet failed');
  fontCSS=await response.text();
  for(const url of [...new Set([...fontCSS.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]))]) {
    const response=await fetch(url);if(!response.ok)throw new Error('Font download failed');
    const data=Buffer.from(await response.arrayBuffer()).toString('base64');
    fontCSS=fontCSS.replaceAll(url,`data:font/${url.endsWith('.woff2')?'woff2':'ttf'};base64,${data}`);
  }
  await writeFile('fonts/embedded.css',fontCSS);
}
const js=await build({absWorkingDir:process.cwd(),entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:['es2020'],legalComments:'inline'});
const css=await transform((await readFile('src/styles.css','utf8'))+'\n'+(await readFile('src/experience.css','utf8')),{loader:'css',minify:true});
let html=await readFile('src/index.html','utf8');
const embeddedAssets=new Map();
for(const match of html.matchAll(/asset:([a-z-]+)/g)) {
  if(!embeddedAssets.has(match[1])) embeddedAssets.set(match[1],'data:image/webp;base64,'+(await readFile('assets/'+match[1]+'.webp')).toString('base64'));
}
html=html.replace(/asset:([a-z-]+)/g,(_,name)=>embeddedAssets.get(name));
html=html.replace('/* INLINE_FONTS */',()=>fontCSS).replace('/* INLINE_STYLES */',()=>css.code).replace('/* INLINE_SCRIPT */',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script'));
const notices=await readFile('THIRD-PARTY-LICENSES.txt','utf8');
html=html.replace('</body>',()=>'<script type="application/json" id="third-party-licenses">'+JSON.stringify(notices).replaceAll('<','\\u003c')+'</script></body>');
await writeFile('dist/index.html',html);
// Vercel's default Other preset expects public/ unless output settings are changed.
await mkdir('public',{recursive:true});
await writeFile('public/index.html',html);
console.log(`Built single-file website: ${Math.round(Buffer.byteLength(html)/1024)} KiB. Fonts, Three.js, graphics and styles are embedded.`);
