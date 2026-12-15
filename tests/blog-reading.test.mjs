import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {researchArticles} from '../src/research.js';

const read=path=>readFileSync(new URL(`../dist/${path}`,import.meta.url),'utf8');
const listing=read('blogs/index.html');
const manifest=JSON.parse(listing.match(/id="page-manifest">([\s\S]*?)<\/script>/)[1]);

test('every blog has a visible reading link and a complete article destination',()=>{
  for(const article of researchArticles){
    const route=`/blogs/${article.slug}/`;
    assert.ok(listing.includes(`class="research-read-link" href="${route}"`));
    const html=read(`${route.slice(1)}index.html`);
    const fragment=JSON.parse(read(manifest[route].slice(1))).html;
    for(const page of [html,fragment]){
      assert.match(page,/<article class="research-article/);
      assert.ok(page.includes(article.title));
      assert.equal((page.match(/<section id="reading-\d+">/g)||[]).length,article.sections.length);
      assert.ok(page.includes(article.source));
      assert.match(page,/aria-label="Article author"/);
      assert.match(page,/All research articles/);
      const text=page.replace(/<[^>]*>/g,'').replaceAll('&#39;',"'").replaceAll('&quot;','\"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
      for(const [,paragraph] of article.sections)assert.ok(text.includes(paragraph),'full article paragraphs must be present');
    }
  }
});
