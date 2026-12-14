import {createHash} from 'node:crypto';
import {researchArticles,researchIndex,researchArticle} from './src/research.js';
import {build,transform} from 'esbuild';
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {pages,cover} from './src/interior-pages.js';
import {clinicGallery,serviceOverview,googleFeedbackLink} from './src/presentation.js';
import {assertClinicLocation} from './src/clinic-location.js';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
// Preserve article dates across rebuilds. Only an editorial change updates the date.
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
const css=await transform((await readFile('src/styles.css','utf8'))+'\n'+(await readFile('src/experience.css','utf8'))+'\n'+(await readFile('src/presentation.css','utf8')),{loader:'css',minify:true});
let html=await readFile('src/index.html','utf8');
const menuLinks=html.match(/<nav class="site-menu-links"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
if(!menuLinks)throw new Error('Missing shared navigation links');
html=html.replace('<!-- DESKTOP_NAV -->',`<div class="desktop-links" role="group" aria-label="Website pages">${menuLinks}</div>`);

const pageSections=await readFile('src/page-sections.html','utf8');
const closing=pageSections.match(/<section class="closing[^"]*"[\s\S]*?<\/section>/)?.[0];
if(!closing)throw new Error('Missing shared appointment section');
html=html.replace('<!-- CLINIC_GALLERY -->',clinicGallery()).replace('<!-- SERVICE_OVERVIEW -->',serviceOverview({home:true})).replace('<!-- GOOGLE_FEEDBACK -->',googleFeedbackLink()).replace('<!-- APPOINTMENT_CTA -->',closing);
const rawHtml=html;
assertClinicLocation(rawHtml,{requireMap:true});
const sectionSource=rawHtml+'\n'+pageSections;
const embeddedAssets=new Map();
for(const match of html.matchAll(/asset:([a-z-]+)/g)) {
  if(!embeddedAssets.has(match[1])) {
    const ext=['brand-mark','brand-wordmark','brand-tagline'].includes(match[1])?'png':'webp';
    embeddedAssets.set(match[1],`data:image/${ext};base64,`+(await readFile(`assets/${match[1]}.${ext}`)).toString('base64'));
  }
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

// Dedicated pages keep the established visual language and factual content.
const interiorScript=js.outputFiles[0].text.replaceAll('</script','<\\/script');
// Doctors are part of the homepage rather than a separate generated page.
for(const dir of ['dist','public'])await rm(`${dir}/doctors`,{recursive:true,force:true});
const prelude=rawHtml.slice(rawHtml.indexOf('<a class="skip"'),rawHtml.indexOf('<main id="main">'));
const footer=rawHtml.match(/<footer>[\s\S]*?<\/footer>/)?.[0];
const contact=rawHtml.match(/<dialog id="contact-dialog"[\s\S]*?<\/dialog>/)?.[0];
const dock=rawHtml.match(/<nav class="contact-dock"[\s\S]*?<\/nav>/)?.[0] || '';
const photoDialog=rawHtml.match(/<dialog id="photo-dialog"[\s\S]*?<\/dialog>/)?.[0] || '';
const galleryData=rawHtml.match(/<script type="application\/json" id="gallery-data">[\s\S]*?<\/script>/)?.[0] || '';
function section(id){const found=sectionSource.match(new RegExp(`<section class="[^"]*" id="${id}"[\\s\\S]*?<\\/section>`));if(!found)throw new Error('Missing section '+id);return found[0];}
for(const [slug,page] of Object.entries(pages)){
  const title=`${page.label} — Skylight Dental Centre, Pune`;
  let head=rawHtml.slice(0,rawHtml.indexOf('</head>')+7)
    .replace(/<title>[\s\S]*?<\/title>/,`<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${page.description}">`);
  const canonical=`https://www.skylightdentalcentre.com/${slug}/`;
  const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');
  head=head.replace('</head>',`<link rel="canonical" href="${canonical}"><meta property="og:title" content="${title.replaceAll('&','&amp;').replaceAll('"','&quot;')}"><meta property="og:description" content="${page.description.replaceAll('&','&amp;').replaceAll('"','&quot;')}"><meta property="og:url" content="${canonical}"></head>`);
  if(page.article){const a=page.article;head=head.replace('</head>',`<script type="application/ld+json" data-page-schema>${json({'@context':'https://schema.org','@type':'BlogPosting',headline:a.title,description:a.description,mainEntityOfPage:canonical,publisher:{'@type':'Organization',name:'Skylight Dental Centre'},citation:a.citation,url:canonical,datePublished:a.published,dateModified:a.updated||a.published,creativeWorkStatus:'Draft for clinical review'})}</script></head>`);}
  const main=`<main id="main" class="page-main">${page.main||`${cover(page.number,page.label,page.title,page.description,page.image,page.imageNote)}${page.before||''}${page.sections.map(section).join('')}${page.extra}`}${closing}</main>`;
  let pageHtml=head+`<body data-page="${slug}">`+prelude+main+footer+contact+photoDialog+galleryData+dock+`<script>${interiorScript}</script></body></html>`;
  assertClinicLocation(pageHtml,{requireMap:page.sections.includes('visit')});
  pageHtml=pageHtml.replace(/asset:([a-z-]+)/g,(_,name)=>{const asset=embeddedAssets.get(name);if(!asset)throw new Error('Missing asset '+name);return asset;});
  pageHtml=pageHtml.replace('/* INLINE_FONTS */',()=>fontCSS).replace('/* INLINE_STYLES */',()=>css.code);
  for(const dir of ['dist','public']){await mkdir(`${dir}/${slug}`,{recursive:true});await writeFile(`${dir}/${slug}/index.html`,pageHtml);}
}
console.log(`Built ${Object.keys(pages).length+1} pages with shared branding and responsive layouts.`);

const sitemap='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...Object.keys(pages)].map(s=>`<url><loc>https://www.skylightdentalcentre.com/${s?s+'/':''}</loc></url>`).join('')+'</urlset>';
for(const dir of ['dist','public']){await writeFile(`${dir}/sitemap.xml`,sitemap);await writeFile(`${dir}/robots.txt`,'User-agent: *\nAllow: /\nSitemap: https://www.skylightdentalcentre.com/sitemap.xml\n');}
