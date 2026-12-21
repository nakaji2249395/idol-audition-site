import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { organizerPostSlot } from '../lib/organizerPostSchedule.ts';
const queue = JSON.parse(await readFile(new URL('../content/organizer-posts/2026-10-22.json', import.meta.url)));
assert.equal(queue.batches.length, 272);
assert.equal(new Set(queue.batches.flat()).size, 816);
assert.ok(queue.batches.every(b => b.length === 3 && b.every(s => s.length > 10 && s.length <= 140)));
for (const [utc, index] of [['00',0],['03',1],['09',2],['12',3]]) {
  assert.equal(organizerPostSlot(queue.startDate,new Date(`2026-10-22T${utc}:00:00Z`)).index,index);
}
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-10-21T12:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-10-22T23:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-10-28T12:00:00Z')).index,27);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-10-29T00:00:00Z')).index,28);
console.log('816 unique drafts; JST schedule and queue boundary checks passed');

assert.ok(queue.batches.slice(28).flat().every(s => s.length >= 40 && s.length <= 140));
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-03T00:00:00Z')).index,48);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-03T03:00:00Z')).index,49);
// Exercise idempotent delivery without contacting LINE or the database.
import ts from 'typescript';
import {randomUUID} from 'node:crypto';
const source=await readFile(new URL('../lib/organizerPostDelivery.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
const records=new Map();
const bucket={
  async download(path){return records.has(path)?{data:new Blob([records.get(path)]),error:null}:{data:null,error:{message:'Object not found'}};},
  async upload(path,body){if(records.has(path))return {error:{message:'exists'}};records.set(path,body);return {error:null};}
};
const fakeDb={storage:{from:()=>bucket,getBucket:async()=>({data:{public:false},error:null})}};
let requests=0;const keys=new Set();let accepted=0;
const fakeFetch=async(_url,init)=>{requests++;const key=init.headers['X-Line-Retry-Key'];if(keys.has(key))return new Response('',{status:409,headers:{'x-line-accepted-request-id':'test'}});keys.add(key);accepted++;return new Response('{}',{status:200});};
const deps={'node:crypto':{randomUUID},'@/lib/supabaseAdmin':{supabaseAdmin:fakeDb},'@/lib/organizerPostSchedule':{organizerPostSlot},'@/content/organizer-posts/2026-10-22.json':queue};
const module={exports:{}};
new Function('require','module','exports','fetch','process',compiled)(name=>{assert.ok(name in deps);return deps[name]},module,module.exports,fakeFetch,{env:{ADMIN_LINE_USER_ID:'test-recipient',LINE_CHANNEL_ACCESS_TOKEN:'test-token'}});
const deliver=module.exports.deliverOrganizerPosts;
await deliver(true,new Date('2026-10-22T00:00:00Z'));assert.equal(requests,0);
await deliver(false,new Date('2026-10-22T01:00:00Z'));assert.equal(requests,0);
await Promise.all([deliver(false,new Date('2026-10-22T00:00:00Z')),deliver(false,new Date('2026-10-22T00:00:00Z'))]);assert.equal(accepted,1);
await deliver(false,new Date('2026-10-22T00:10:00Z'));assert.equal(accepted,1);
await deliver(false,new Date('2026-12-29T00:00:00Z'));
await deliver(false,new Date('2026-12-29T12:00:00Z'));assert.equal(accepted,2);
console.log('Dry run, off-schedule, concurrent deduplication, and single exhaustion notice passed');

assert.ok(queue.batches[49]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-07T09:00:00Z')),null);
assert.ok(queue.batches[66]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-07T12:00:00Z')).index,67);
assert.ok(queue.batches[67]);

assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-08T00:00:00Z')).index,68);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-11T12:00:00Z')).index,83);
assert.ok(queue.batches[83]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-12T00:00:00Z')).index,84);
assert.ok(queue.batches[84]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-12T12:00:00Z')).index,87);
assert.ok(queue.batches[87]);

// All 24 hours: exactly half the former slots, with stable queue keys.
for(let h=0;h<24;h++){
 const date=`2026-11-08T${String(h).padStart(2,'0')}:00:00+09:00`;
 assert.equal(Boolean(organizerPostSlot(queue.startDate,new Date(date))),[9, 21].includes(h));
}

assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-16T12:00:00Z')).index,103);
assert.ok(queue.batches[103]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-17T00:00:00Z')).index,104);
assert.ok(queue.batches[104]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-21T00:00:00Z')).index,120);
assert.ok(queue.batches[120]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-21T12:00:00Z')).index,123);
assert.ok(queue.batches[123]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-25T12:00:00Z')).index,139);
assert.ok(queue.batches[139]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-25T15:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-26T00:00:00Z')).index,140);
assert.ok(queue.batches[140]);

assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-30T12:00:00Z')).index,159);
assert.ok(queue.batches[159]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-11-30T15:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-01T00:00:00Z')).index,160);
assert.ok(queue.batches[160]);

assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-04T15:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-05T00:00:00Z')).index,176);
assert.ok(queue.batches[176]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-05T03:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-05T12:00:00Z')).index,179);
assert.ok(queue.batches[179]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-09T12:00:00Z')).index,195);
assert.ok(queue.batches[195]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-09T15:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-10T00:00:00Z')).index,196);
assert.ok(queue.batches[196]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-14T15:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-15T00:00:00Z')).index,216);
assert.ok(queue.batches[216]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-15T03:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-15T12:00:00Z')).index,219);
assert.ok(queue.batches[219]);

assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-19T12:00:00Z')).index,235);
assert.ok(queue.batches[235]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-19T15:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-20T00:00:00Z')).index,236);
assert.ok(queue.batches[236]);
assert.ok(queue.batches.slice(217).every(b=>b.length===3&&b.every(s=>s.length>=40&&s.length<=140)));

assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-23T15:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-24T00:00:00Z')).index,252);
assert.ok(queue.batches[252]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-24T03:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-24T12:00:00Z')).index,255);
assert.ok(queue.batches[255]);
assert.ok(queue.batches.slice(236).every(b=>b.length===3&&b.every(s=>s.length>=40&&s.length<=140)));

assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-28T12:00:00Z')).index,271);
assert.ok(queue.batches[271]);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-28T15:00:00Z')),null);
assert.equal(organizerPostSlot(queue.startDate,new Date('2026-12-29T00:00:00Z')).index,272);
assert.equal(queue.batches[272],undefined);
assert.ok(queue.batches.slice(253).every(b=>b.length===3&&b.every(s=>s.length>=40&&s.length<=140)));
