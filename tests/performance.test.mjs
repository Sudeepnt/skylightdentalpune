import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const home=readFileSync(path.join(root,'index.html'),'utf8');
const manifest=JSON.parse(home.match(/id="page-manifest">([\s\S]*?)<\/script>/)[1]);
const file=url=>path.join(root,url.replace(/^\//,''));

test('all public routes retain complete searchable HTML within the page budget',()=>{
  assert.equal(Object.keys(manifest).length,16);
  for(const route of Object.keys(manifest)){
    const html=readFileSync(file(`${route}index.html`),'utf8');
    assert.ok(Buffer.byteLength(html)<50_000,`${route} exceeded 50 KB HTML`);
    assert.match(html,/<main id="main"[\s\S]*?<h1\b/);
    assert.match(html,/<meta name="description" content="[^"]+"/);
    assert.doesNotMatch(html,/data:(?:image\/[^;]+|font\/[^;]+);base64/);
    for(const [,url] of html.matchAll(/(?:src|href)="(\/static\/[^"]+)"/g))assert.ok(existsSync(file(url)),url);
  }
});

test('page transitions transfer content rather than the shell or bundled resources',()=>{
  for(const [route,url] of Object.entries(manifest)){
    const payload=readFileSync(file(url),'utf8');
    assert.ok(Buffer.byteLength(payload)<22_000,`${route} exceeded 22 KB navigation budget`);
    const {html}=JSON.parse(payload);
    assert.match(html,/<main id="main"/);
    assert.match(html,/<title>.+?<\/title>/);
    assert.doesNotMatch(html,/<footer|id="contact-dialog"|id="nav-links"|rel="stylesheet"|type="module"/);
  }
});

test('shared runtime stays small and 3D is a separate optional download',()=>{
  const runtime=home.match(/<script type="module" src="([^"]+)"/)[1];
  const code=readFileSync(file(runtime),'utf8');
  assert.ok(Buffer.byteLength(code)<25_000);
  assert.match(code,/import\("\.\/tooth-[^"]+\.js"\)/);
  assert.doesNotMatch(code,/WebGLRenderer|MarchingCubes/);
  assert.doesNotMatch(home,/<img[^>]+id="lightbox-image"[^>]+src=/);
});

test('baked molar has finite geometry and valid triangle indices',()=>{
  const runtime=readFileSync(file(home.match(/type="module" src="([^"]+)"/)[1]),'utf8');
  const toothURL=runtime.match(/import\("\.\/(tooth-[^"]+\.js)"\)/)[1];
  const tooth=readFileSync(file(`/static/${toothURL}`),'utf8');
  const geometryURL=tooth.match(/\/static\/molar-[a-f0-9]+\.bin/)[0];
  const binary=readFileSync(file(geometryURL));
  const vertices=binary.readUInt32LE(0),indices=binary.readUInt32LE(4);
  assert.ok(vertices>1000);assert.ok(indices>3000);assert.equal(indices%3,0);
  assert.equal(binary.length,8+vertices*24+indices*4);
  for(let offset=8;offset<8+vertices*24;offset+=4)assert.ok(Number.isFinite(binary.readFloatLE(offset)));
  for(let offset=8+vertices*24;offset<binary.length;offset+=4)assert.ok(binary.readUInt32LE(offset)<vertices);
  const heights=Array.from({length:vertices},(_,i)=>binary.readFloatLE(12+i*12));
  assert.ok(Math.min(...heights)<-1.7&&Math.max(...heights)>1.3,'preserve the original sculpted tooth scale');
});
