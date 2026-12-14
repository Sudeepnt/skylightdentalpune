import {createHash} from 'node:crypto';
import {researchArticles,researchIndex,researchArticle} from './src/research.js';
import {build,transform} from 'esbuild';
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {createMolar} from './src/tooth-geometry.js';
import {pages,cover} from './src/interior-pages.js';
import {clinicGallery,serviceOverview,googleFeedbackLink} from './src/presentation.js';
import {assertClinicLocation} from './src/clinic-location.js';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const roots=['dist','public'];
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12);
for(const root of roots){await mkdir(root,{recursive:true});await rm(`${root}/static`,{recursive:true,force:true});await mkdir(`${root}/static`);await rm(`${root}/doctors`,{recursive:true,force:true});}
const emit=async(name,bytes,ext)=>{
 const url=`/static/${name}-${digest(bytes)}.${ext}`;
 for(const root of roots)await writeFile(root+url,bytes);
 return url;
};

// Keep original article dates stable; stylesheet and runtime edits do not redate articles.
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let articleDates={};
try{articleDates=JSON.parse(await readFile('src/research-dates.json','utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
for(const a of researchArticles){
 const hash=createHash('sha256').update(JSON.stringify(a)).digest('hex');
 const prior=articleDates[a.slug];
 const meta=prior?{...prior,hash,...(prior.hash!==hash?{updated:today}:{})}:{published:today,hash};
 articleDates[a.slug]=meta;Object.assign(a,{published:meta.published,updated:meta.updated});
 pages[`blogs/${a.slug}`].main=researchArticle(a);
}
pages.blogs.main=researchIndex();
await writeFile('src/research-dates.json',JSON.stringify(articleDates,null,2)+'\n');

// Decode the supplied cached fonts once. All pages share the same font files.
let fontCSS=await readFile('fonts/embedded.css','utf8');
const fontURLs=[];
for(const [i,url] of [...new Set([...fontCSS.matchAll(/url\((data:[^)]+)\)/g)].map(m=>m[1]))].entries()){
 const [,type,data]=url.match(/^data:font\/([^;]+);base64,(.+)$/);
 const asset=await emit(`font-${i+1}`,Buffer.from(data,'base64'),type==='woff2'?'woff2':'ttf');
 fontURLs.push(asset);fontCSS=fontCSS.replaceAll(url,asset);
}
const styles=await transform(fontCSS+'\n'+(await readFile('src/styles.css','utf8'))+'\n'+(await readFile('src/experience.css','utf8'))+'\n'+(await readFile('src/presentation.css','utf8')),{loader:'css',minify:true});
const stylesheet=await emit('site',styles.code,'css');

// Bake the exact sculpted tooth once. Visitors download indexed geometry instead
// of evaluating 681,472 field samples on the main thread at first paint.
const molar=createMolar(new THREE.MeshBasicMaterial());
const count=molar.geometry.drawRange.count;
const trimmed=new THREE.BufferGeometry();
for(const key of ['position','normal'])trimmed.setAttribute(key,new THREE.BufferAttribute(molar.geometry.getAttribute(key).array.slice(0,count*3),3));
molar.updateMatrix();trimmed.applyMatrix4(molar.matrix);
const indexed=mergeVertices(trimmed,1e-6);
const position=indexed.getAttribute('position').array,normal=indexed.getAttribute('normal').array,indices=new Uint32Array(indexed.index.array);
const geometry=Buffer.concat([Buffer.from(new Uint32Array([position.length/3,indices.length]).buffer),Buffer.from(position.buffer,position.byteOffset,position.byteLength),Buffer.from(normal.buffer,normal.byteOffset,normal.byteLength),Buffer.from(indices.buffer)]);
const geometryURL=await emit('molar',geometry,'bin');
molar.geometry.dispose();molar.material.dispose();trimmed.dispose();indexed.dispose();
const js=await build({absWorkingDir:process.cwd(),entryPoints:['src/main.js'],bundle:true,splitting:true,minify:true,write:false,outdir:'dist/static',entryNames:'[name]-[hash]',chunkNames:'[name]-[hash]',format:'esm',target:['es2020'],legalComments:'inline',metafile:true,define:{__TOOTH_GEOMETRY_URL__:JSON.stringify(geometryURL)}});
let entry;
for(const file of js.outputFiles){const name=path.basename(file.path);for(const root of roots)await writeFile(`${root}/static/${name}`,file.contents);if(/^main-/.test(name)&&name.endsWith('.js'))entry=`/static/${name}`;}
if(!entry)throw new Error('Missing shared browser runtime');
const licenseURL=await emit('licenses',await readFile('THIRD-PARTY-LICENSES.txt'),'txt');
const assets=new Map();
const externalize=async html=>{
 for(const [,name] of html.matchAll(/asset:([a-z-]+)/g))if(!assets.has(name)){
  const ext=['brand-mark','brand-wordmark','brand-tagline'].includes(name)?'png':'webp';
  assets.set(name,await emit(name,await readFile(`assets/${name}.${ext}`),ext));
 }
 return html.replace(/asset:([a-z-]+)/g,(_,name)=>assets.get(name)).replace(/<img\b(?![^>]*\bdecoding=)/g,'<img decoding="async"');
};
let raw=await readFile('src/index.html','utf8');
const links=raw.match(/<nav class="site-menu-links"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
if(!links)throw new Error('Missing shared navigation links');
raw=raw.replace('<!-- DESKTOP_NAV -->',`<div class="desktop-links" role="group" aria-label="Website pages">${links}</div>`);
const sections=await readFile('src/page-sections.html','utf8');
const closing=sections.match(/<section class="closing[^"]*"[\s\S]*?<\/section>/)?.[0];
if(!closing)throw new Error('Missing appointment section');
raw=raw.replace('<!-- CLINIC_GALLERY -->',clinicGallery()).replace('<!-- SERVICE_OVERVIEW -->',serviceOverview({home:true})).replace('<!-- GOOGLE_FEEDBACK -->',googleFeedbackLink()).replace('<!-- APPOINTMENT_CTA -->',closing);
assertClinicLocation(raw,{requireMap:true});
const sectionSource=raw+'\n'+sections;
const section=id=>{const found=sectionSource.match(new RegExp(`<section class="[^"]*" id="${id}"[\\s\\S]*?<\\/section>`));if(!found)throw new Error('Missing section '+id);return found[0];};
const prelude=raw.slice(raw.indexOf('<a class="skip"'),raw.indexOf('<main id="main">'));
const footer=raw.match(/<footer>[\s\S]*?<\/footer>/)[0];
const contact=raw.match(/<dialog id="contact-dialog"[\s\S]*?<\/dialog>/)[0];
const dock=raw.match(/<nav class="contact-dock"[\s\S]*?<\/nav>/)?.[0]||'';
const photoDialog=raw.match(/<dialog id="photo-dialog"[\s\S]*?<\/dialog>/)?.[0]||'';
const galleryData=raw.match(/<script type="application\/json" id="gallery-data">[\s\S]*?<\/script>/)?.[0]||'';
const documents=new Map([['/',raw]]);
for(const [slug,page] of Object.entries(pages)){
 const title=`${page.label} — Skylight Dental Centre, Pune`,canonical=`https://www.skylightdentalcentre.com/${slug}/`;
 let head=raw.slice(0,raw.indexOf('</head>')+7).replace(/<title>[\s\S]*?<\/title>/,`<title>${escape(title)}</title>`).replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${escape(page.description)}">`);
 head=head.replace('</head>',`<link rel="canonical" href="${canonical}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(page.description)}"><meta property="og:url" content="${canonical}"></head>`);
 if(page.article){const a=page.article;head=head.replace('</head>',`<script type="application/ld+json" data-page-schema>${json({'@context':'https://schema.org','@type':'BlogPosting',headline:a.title,description:a.description,mainEntityOfPage:canonical,publisher:{'@type':'Organization',name:'Skylight Dental Centre'},citation:a.citation,url:canonical,datePublished:a.published,dateModified:a.updated||a.published,creativeWorkStatus:'Draft for clinical review'})}</script></head>`);}
 const main=`<main id="main" class="page-main">${page.main||`${cover(page.number,page.label,page.title,page.description,page.image,page.imageNote)}${page.before||''}${page.sections.map(section).join('')}${page.extra}`}${closing}</main>`;
 documents.set(`/${slug}/`,head+`<body data-page="${slug}">`+prelude+main+footer+contact+photoDialog+galleryData+dock+`<script>/* INLINE_SCRIPT */</script></body></html>`);
}
// Only main content + page metadata are transferred during navigation.
const manifest={};
for(const [route,source] of documents){
 assertClinicLocation(source,{requireMap:route==='/'||route==='/contact-us/'});
 const html=await externalize(source);
 const head=html.match(/<head>([\s\S]*?)<\/head>/)[1];
 const metadata=[...head.matchAll(/<title>[\s\S]*?<\/title>|<meta name="description"[^>]*>|<link rel="canonical"[^>]*>|<meta property="og:[^"]*"[^>]*>|<script type="application\/ld\+json" data-page-schema>[\s\S]*?<\/script>/g)].map(m=>m[0]).join('');
 const bodyPage=html.match(/<body\b[^>]*>/)[0];
 const main=html.slice(html.indexOf('<main id="main"'),html.indexOf('</main>')+7);
 manifest[route]=await emit('page',JSON.stringify({html:`<!doctype html><html><head>${metadata}</head>${bodyPage}${main}</body></html>`}),'json');
 documents.set(route,html);
}
for(const [route,source] of documents){
 let html=source.replace('<style>/* INLINE_FONTS */</style>',`<link rel="preload" href="${fontURLs[0]}" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="${stylesheet}"><link rel="license" href="${licenseURL}">`).replace('<style>/* INLINE_STYLES */</style>','').replace('<script>/* INLINE_SCRIPT */</script>',`<script type="module" src="${entry}"></script>`);
 html=html.replace(/^[\t ]+$/gm,'').replace('</head>',`<script type="application/json" id="page-manifest">${json(manifest)}</script></head>`);
 for(const root of roots){const dir=root+(route==='/'?'':route.slice(0,-1));await mkdir(dir,{recursive:true});await writeFile(`${dir}/index.html`,html);}
 console.log(`${route.padEnd(53)} ${String(Buffer.byteLength(html)).padStart(6)} bytes HTML`);
}
const sitemap='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...Object.keys(pages)].map(s=>`<url><loc>https://www.skylightdentalcentre.com/${s?s+'/':''}</loc></url>`).join('')+'</urlset>';
for(const root of roots){await writeFile(`${root}/sitemap.xml`,sitemap);await writeFile(`${root}/robots.txt`,'User-agent: *\nAllow: /\nSitemap: https://www.skylightdentalcentre.com/sitemap.xml\n');}
console.log(`Built ${documents.size} pages, shared cached assets, content fragments and a separate homepage 3D module.`);
