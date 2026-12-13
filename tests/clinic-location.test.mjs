import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assertClinicLocation} from '../src/clinic-location.js';

const source=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');
const frame=/<iframe class="live-map"[\s\S]*?<\/iframe>/;

test('the clinic map and business metadata identify Skylight',()=>{
  assert.doesNotThrow(()=>assertClinicLocation(source,{requireMap:true}));
});
test('the previous nearby-business identifier is rejected',()=>{
  const wrong=source.replaceAll('0xabebfdf4e8ada9cf','0x10b9c4fa2b05af6e');
  assert.throws(()=>assertClinicLocation(wrong,{requireMap:true}),/verified Skylight business ID/);
});
test('an ambiguous address-search embed is rejected',()=>{
  const wrong=source.replace(frame,'<iframe class="live-map" src="https://maps.google.com/maps?q=Skylight+Dental+Centre+90+Madhukunj+Pune&amp;output=embed"></iframe>');
  assert.throws(()=>assertClinicLocation(wrong,{requireMap:true}),/verified Skylight business ID/);
});
test('accidentally removing the required clinic map fails validation',()=>{
  assert.throws(()=>assertClinicLocation(source.replace(frame,''),{requireMap:true}),/Expected one verified/);
});
test('a conflicting listing in business metadata is rejected',()=>{
  assert.throws(()=>assertClinicLocation(source.replace('cid=12388274428330224079','cid=1205210954040979310'),{requireMap:true}),/metadata/);
});
