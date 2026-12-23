import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { organizerReplySlot } from '../lib/organizerReplySchedule.ts';
const queue = JSON.parse(await readFile(new URL('../content/organizer-posts/replies-2026-10-24.json', import.meta.url)));
const previous = JSON.parse(await readFile(new URL('../content/organizer-posts/replies-2026-10-23.json', import.meta.url)));
assert.equal(queue.batches.length, 513);
assert.equal(new Set(queue.sources.map(s => s.postId)).size, 513);
assert.equal(new Set(queue.sources.map(s => s.account)).size, 513);
assert.ok(!queue.sources.some(s => s.account === 'Mirai_FandL' || previous.sources.some(p => p.postId === s.postId)));
queue.batches.forEach((b, i) => {
 const source = queue.sources[i];
 assert.equal(b.length, 2);
 assert.equal(b[0], `@${source.account}\nhttps://x.com/${source.account}/status/${source.postId}`);
 assert.ok(b[1].length > 10 && b[1].length <= 140 && !b[1].includes('\n\n'));
});
const slot = date => organizerReplySlot(queue.startDate, new Date(date), queue.startHour);
assert.equal(slot('2026-10-23T22:00:00+09:00'), null);
assert.equal(slot('2026-10-24T00:00:00+09:00'), null);
assert.equal(slot('2026-10-24T08:00:00+09:00'), null);
assert.equal(slot('2026-10-24T09:00:00+09:00').index, 0);
assert.equal(slot('2026-10-24T22:00:00+09:00').index, 6);
assert.equal(slot('2026-10-25T00:00:00+09:00').index, 7);
assert.equal(slot('2026-10-26T22:00:00+09:00').index, 22);
assert.equal(slot('2026-10-27T00:00:00+09:00').index, 23);
assert.equal(slot('2026-10-28T00:00:00+09:00').index, 31);
assert.equal(slot('2026-10-28T09:00:00+09:00').index, 32);
assert.equal(slot('2026-10-28T12:00:00+09:00').index, 33);
assert.equal(slot('2026-10-29T22:00:00+09:00').index,46);
assert.equal(slot('2026-10-30T00:00:00+09:00').index,47);
assert.equal(slot('2026-10-30T09:00:00+09:00').index,48);
assert.equal(queue.sources.length, queue.batches.length);
assert.equal(new Set(queue.batches.map(b => b[1])).size, 513);
assert.ok(queue.sources.slice(23).every(s => Number.isFinite(Date.parse(s.postedAt)) && Number.isFinite(Date.parse(s.verifiedAt))));
console.log('513 unique targets; initial skipped midnight, JST rollover and queue end passed');
// Exercise idempotent delivery without contacting LINE or the database.
import ts from 'typescript';
import {randomUUID} from 'node:crypto';
const source=await readFile(new URL('../lib/organizerReplyDelivery.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
const records=new Map();
const bucket={
  async download(path){return records.has(path)?{data:new Blob([records.get(path)]),error:null}:{data:null,error:{message:'Object not found'}};},
  async upload(path,body){if(records.has(path))return {error:{message:'exists'}};records.set(path,body);return {error:null};}
};
const fakeDb={storage:{from:()=>bucket,getBucket:async()=>({data:{public:false},error:null})}};
let requests=0;const keys=new Set();let accepted=0;
const fakeFetch=async(_url,init)=>{requests++;const body=JSON.parse(init.body);assert.equal(body.to,'test-recipient');assert.ok(body.messages.length<=2);const key=init.headers['X-Line-Retry-Key'];if(keys.has(key))return new Response('',{status:409,headers:{'x-line-accepted-request-id':'test'}});keys.add(key);accepted++;return new Response('{}',{status:200});};
const deps={'node:crypto':{randomUUID},'@/lib/supabaseAdmin':{supabaseAdmin:fakeDb},'@/lib/organizerReplySchedule':{organizerReplySlot},'@/content/organizer-posts/replies-2026-10-24.json':queue};
const module={exports:{}};
new Function('require','module','exports','fetch','process',compiled)(name=>{assert.ok(name in deps);return deps[name]},module,module.exports,fakeFetch,{env:{ADMIN_LINE_USER_ID:'test-recipient',LINE_CHANNEL_ACCESS_TOKEN:'test-token'}});
const deliver=module.exports.deliverOrganizerReplies;
const preview = await deliver(true,new Date('2026-10-23T18:00:00Z'));
assert.equal(preview.index,0);assert.equal(preview.exhausted,false);assert.equal(requests,0);
await deliver(false,new Date('2026-10-23T15:00:00Z'));assert.equal(requests,0);
await Promise.all([deliver(false,new Date('2026-10-24T00:00:00Z')),deliver(false,new Date('2026-10-24T00:00:00Z'))]);assert.equal(accepted,1);
await deliver(false,new Date('2026-10-24T00:10:00Z'));assert.equal(accepted,1);
await deliver(false,new Date('2026-12-27T05:00:00Z'));
await deliver(false,new Date('2026-12-27T09:00:00Z'));assert.equal(accepted,2);
console.log('Dry run, off-schedule, concurrent deduplication, and single exhaustion notice passed');

assert.equal(slot('2026-10-31T09:00:00+09:00').index,56);
assert.equal(slot('2026-10-31T12:00:00+09:00').index,57);
assert.ok(queue.batches.slice(48).every(b => b[1].length >= 40));

assert.equal(slot('2026-11-01T22:00:00+09:00').index,70);
assert.equal(slot('2026-11-02T00:00:00+09:00').index,71);
assert.ok(queue.batches[70]);
assert.ok(queue.batches[71]);
assert.equal(slot('2026-11-03T00:00:00+09:00').index,79);
assert.equal(slot('2026-11-03T14:00:00+09:00').index,82);
assert.ok(queue.batches[82]);
assert.equal(slot('2026-11-03T16:00:00+09:00').index,83);
assert.ok(queue.batches[83]);
assert.equal(slot('2026-11-04T00:00:00+09:00').index,87);
assert.equal(slot('2026-11-04T22:00:00+09:00').index,94);
assert.ok(queue.batches[94]);
assert.equal(slot('2026-11-05T00:00:00+09:00').index,95);
assert.ok(queue.batches[95]);

assert.equal(slot('2026-11-06T00:00:00+09:00').index,103);
assert.equal(slot('2026-11-06T09:00:00+09:00').index,104);
assert.ok(queue.batches[104]);
assert.equal(slot('2026-11-06T12:00:00+09:00').index,105);
assert.ok(queue.batches[105]);

assert.equal(slot('2026-11-07T00:00:00+09:00'),null);
assert.equal(slot('2026-11-07T22:00:00+09:00').index,118);
assert.ok(queue.batches[118]);
assert.equal(slot('2026-11-08T00:00:00+09:00'),null);
assert.ok(queue.batches[119]);
assert.equal(slot('2026-11-09T00:00:00+09:00'),null);
assert.ok(queue.batches[127]);
assert.equal(slot('2026-11-09T22:00:00+09:00').index,134);
assert.ok(queue.batches[134]);
assert.equal(slot('2026-11-10T00:00:00+09:00'),null);
assert.ok(queue.batches[135]);

// All 24 hours: exactly half the former slots, with stable queue keys.
for(let h=0;h<24;h++){
 const date=`2026-11-08T${String(h).padStart(2,'0')}:00:00+09:00`;
 assert.equal(Boolean(slot(date)),[9, 14, 18, 22].includes(h));
}

assert.equal(slot('2026-11-10T09:00:00+09:00').index,136);
assert.ok(queue.batches[136]);
assert.equal(slot('2026-11-11T09:00:00+09:00').index,144);
assert.equal(slot('2026-11-11T18:00:00+09:00').index,148);
assert.ok(queue.batches[148]);
assert.equal(slot('2026-11-11T22:00:00+09:00').index,150);
assert.ok(queue.batches[150]);

assert.equal(slot('2026-11-12T22:00:00+09:00').index,158);
assert.ok(queue.batches[158]);
assert.equal(slot('2026-11-13T09:00:00+09:00').index,160);
assert.ok(queue.batches[160]);

assert.equal(slot('2026-11-14T09:00:00+09:00').index,168);
assert.ok(queue.batches[168]);
assert.equal(slot('2026-11-14T14:00:00+09:00').index,170);
assert.ok(queue.batches[170]);
assert.equal(slot('2026-11-15T00:00:00+09:00'),null);
assert.equal(slot('2026-11-15T22:00:00+09:00').index,182);
assert.ok(queue.batches[182]);
assert.equal(slot('2026-11-16T09:00:00+09:00').index,184);
assert.ok(queue.batches[184]);
assert.equal(slot('2026-11-17T00:00:00+09:00'),null);
assert.equal(slot('2026-11-17T09:00:00+09:00').index,192);
assert.ok(queue.batches[192]);
assert.equal(slot('2026-11-17T14:00:00+09:00').index,194);
assert.ok(queue.batches[194]);
assert.equal(slot('2026-11-18T00:00:00+09:00'),null);
assert.equal(slot('2026-11-18T18:00:00+09:00').index,204);
assert.ok(queue.batches[204]);
assert.equal(slot('2026-11-18T22:00:00+09:00').index,206);
assert.ok(queue.batches[206]);
assert.equal(slot('2026-11-19T00:00:00+09:00'),null);
assert.equal(slot('2026-11-19T22:00:00+09:00').index,214);
assert.ok(queue.batches[214]);
assert.equal(slot('2026-11-20T09:00:00+09:00').index,216);
assert.ok(queue.batches[216]);
assert.equal(slot('2026-11-21T00:00:00+09:00'),null);
assert.equal(slot('2026-11-21T09:00:00+09:00').index,224);
assert.ok(queue.batches[224]);
assert.equal(slot('2026-11-21T14:00:00+09:00').index,226);
assert.ok(queue.batches[226]);
assert.equal(slot('2026-11-22T00:00:00+09:00'),null);
assert.equal(slot('2026-11-22T18:00:00+09:00').index,236);
assert.ok(queue.batches[236]);
assert.equal(slot('2026-11-22T22:00:00+09:00').index,238);
assert.ok(queue.batches[238]);

assert.equal(slot('2026-11-23T00:00:00+09:00'),null);
assert.equal(slot('2026-11-23T22:00:00+09:00').index,246);
assert.ok(queue.batches[246]);
assert.equal(slot('2026-11-24T09:00:00+09:00').index,248);
assert.ok(queue.batches[248]);

assert.equal(slot('2026-11-25T00:00:00+09:00'),null);
assert.equal(slot('2026-11-25T09:00:00+09:00').index,256);
assert.ok(queue.batches[256]);
assert.equal(slot('2026-11-25T14:00:00+09:00').index,258);
assert.ok(queue.batches[258]);

assert.equal(slot('2026-11-26T00:00:00+09:00'),null);
assert.equal(slot('2026-11-26T14:00:00+09:00').index,266);
assert.ok(queue.batches[266]);
assert.equal(slot('2026-11-26T18:00:00+09:00').index,268);
assert.ok(queue.batches[268]);

assert.equal(slot('2026-11-27T00:00:00+09:00'),null);
assert.equal(slot('2026-11-27T18:00:00+09:00').index,276);
assert.ok(queue.batches[276]);
assert.equal(slot('2026-11-27T22:00:00+09:00').index,278);
assert.ok(queue.batches[278]);

assert.equal(slot('2026-11-28T00:00:00+09:00'),null);
assert.equal(slot('2026-11-28T22:00:00+09:00').index,286);
assert.ok(queue.batches[286]);
assert.equal(slot('2026-11-29T00:00:00+09:00'),null);
assert.equal(slot('2026-11-29T09:00:00+09:00').index,288);
assert.ok(queue.batches[288]);

assert.equal(slot('2026-11-30T00:00:00+09:00'),null);
assert.equal(slot('2026-11-30T09:00:00+09:00').index,296);
assert.ok(queue.batches[296]);
assert.equal(slot('2026-11-30T14:00:00+09:00').index,298);
assert.ok(queue.batches[298]);

assert.equal(slot('2026-12-01T14:00:00+09:00').index,306);
assert.ok(queue.batches[306]);
assert.ok(queue.batches[308]);

assert.equal(slot('2026-12-03T00:00:00+09:00'),null);
assert.equal(slot('2026-12-03T09:00:00+09:00').index,320);
assert.ok(queue.batches[320]);
assert.equal(slot('2026-12-03T14:00:00+09:00').index,322);
assert.ok(queue.batches[322]);
assert.equal(slot('2026-12-05T00:00:00+09:00'),null);
assert.equal(slot('2026-12-05T09:00:00+09:00').index,336);
assert.ok(queue.batches[336]);
assert.equal(slot('2026-12-05T14:00:00+09:00').index,338);
assert.ok(queue.batches[338]);

assert.equal(slot('2026-12-07T00:00:00+09:00'),null);
assert.equal(slot('2026-12-07T18:00:00+09:00').index,356);
assert.ok(queue.batches[356]);
assert.equal(slot('2026-12-07T22:00:00+09:00').index,358);
assert.ok(queue.batches[358]);

assert.equal(slot('2026-12-08T00:00:00+09:00'),null);
assert.equal(slot('2026-12-08T22:00:00+09:00').index,366);
assert.ok(queue.batches[366]);
assert.equal(slot('2026-12-09T09:00:00+09:00').index,368);
assert.ok(queue.batches[368]);
assert.equal(slot('2026-12-11T00:00:00+09:00'),null);
assert.equal(slot('2026-12-11T09:00:00+09:00').index,384);
assert.ok(queue.batches[384]);
assert.equal(slot('2026-12-11T12:00:00+09:00'),null);
assert.equal(slot('2026-12-11T14:00:00+09:00').index,386);
assert.ok(queue.batches[386]);
assert.equal(slot('2026-12-13T00:00:00+09:00'),null);
assert.equal(slot('2026-12-13T09:00:00+09:00').index,400);
assert.ok(queue.batches[400]);
assert.equal(slot('2026-12-13T12:00:00+09:00'),null);
assert.equal(slot('2026-12-13T14:00:00+09:00').index,402);
assert.ok(queue.batches[402]);
assert.equal(slot('2026-12-14T22:00:00+09:00').index,414);
assert.ok(queue.batches[414]);
assert.equal(slot('2026-12-15T00:00:00+09:00'),null);
assert.equal(slot('2026-12-15T09:00:00+09:00').index,416);
assert.ok(queue.batches[416]);

assert.equal(slot('2026-12-16T00:00:00+09:00'),null);
assert.equal(slot('2026-12-16T14:00:00+09:00').index,426);
assert.ok(queue.batches[426]);
assert.equal(slot('2026-12-16T16:00:00+09:00'),null);
assert.equal(slot('2026-12-16T18:00:00+09:00').index,428);
assert.ok(queue.batches[428]);

assert.equal(slot('2026-12-17T22:00:00+09:00').index,438);
assert.ok(queue.batches[438]);
assert.equal(slot('2026-12-18T00:00:00+09:00'),null);
assert.equal(slot('2026-12-18T09:00:00+09:00').index,440);
assert.ok(queue.batches[440]);

assert.equal(slot('2026-12-19T00:00:00+09:00'),null);
assert.equal(slot('2026-12-19T18:00:00+09:00').index,452);
assert.ok(queue.batches[452]);
assert.equal(slot('2026-12-19T20:00:00+09:00'),null);
assert.equal(slot('2026-12-19T22:00:00+09:00').index,454);
assert.ok(queue.batches[454]);
assert.ok(queue.batches.slice(439).every(b=>b[1].length>=40&&b[1].length<=140));

assert.equal(slot('2026-12-20T00:00:00+09:00'),null);
assert.equal(slot('2026-12-20T22:00:00+09:00').index,462);
assert.ok(queue.batches[462]);
assert.equal(slot('2026-12-21T00:00:00+09:00'),null);
assert.equal(slot('2026-12-21T09:00:00+09:00').index,464);
assert.ok(queue.batches[464]);
assert.ok(queue.batches.slice(453).every(b=>b[1].length>=40&&b[1].length<=140));

assert.equal(slot('2026-12-22T00:00:00+09:00'),null);
assert.equal(slot('2026-12-22T09:00:00+09:00').index,472);
assert.ok(queue.batches[472]);
assert.equal(slot('2026-12-22T12:00:00+09:00'),null);
assert.equal(slot('2026-12-22T14:00:00+09:00').index,474);
assert.ok(queue.batches[474]);
assert.ok(queue.batches.slice(463).every(b=>b[1].length>=40&&b[1].length<=140));

assert.equal(slot('2026-12-23T00:00:00+09:00'),null);
assert.equal(slot('2026-12-23T14:00:00+09:00').index,482);
assert.ok(queue.batches[482]);
assert.equal(slot('2026-12-23T16:00:00+09:00'),null);
assert.equal(slot('2026-12-23T18:00:00+09:00').index,484);
assert.ok(queue.batches[484]);
assert.ok(queue.batches.slice(473).every(b=>b[1].length>=40&&b[1].length<=140));

assert.equal(slot('2026-12-25T22:00:00+09:00').index,502);
assert.ok(queue.batches[502]);
assert.equal(slot('2026-12-26T00:00:00+09:00'),null);
assert.equal(slot('2026-12-26T09:00:00+09:00').index,504);
assert.ok(queue.batches[504]);
assert.ok(queue.batches.slice(483).every(b=>b[1].length>=40&&b[1].length<=140));

assert.equal(slot('2026-12-27T00:00:00+09:00'),null);
assert.equal(slot('2026-12-27T09:00:00+09:00').index,512);
assert.ok(queue.batches[512]);
assert.equal(slot('2026-12-27T12:00:00+09:00'),null);
assert.equal(slot('2026-12-27T14:00:00+09:00').index,514);
assert.equal(queue.batches[514],undefined);
assert.ok(queue.batches.slice(503).every(b=>b[1].length>=40&&b[1].length<=140));
