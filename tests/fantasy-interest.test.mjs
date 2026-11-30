import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {handleFantasyInterest,fantasyInterestMode} from '../lib/fantasy-interest.mjs';
import {fantasySamples} from '../lib/fantasy-samples.mjs';

const origin='https://www.ordinarybrief.com';
const live={VERCEL_ENV:'production',BRIEF_FANTASY_INTEREST_ENABLED:'1',SUPABASE_SERVICE_ROLE_KEY:'test-only',SUPABASE_URL:'https://example.test'};
const preview={VERCEL_ENV:'preview',NODE_ENV:'production',SUPABASE_SERVICE_ROLE_KEY:'must-not-be-used'};
const signup={action:'signup',email:' League.Owner@example.com '};
const req=(body,headers={})=>new Request(origin+'/api/fantasy-interest',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Vercel-Forwarded-For':'192.0.2.35',...headers},body:JSON.stringify(body)});
const noWrite=()=>{throw Error('must not write');};
test('preview accepts example.com only and never uses durable credentials',async()=>{
 const inbound=new Request('http://localhost:3713/api/fantasy-interest',{method:'POST',headers:{host:'127.0.0.1:3713',origin:'http://127.0.0.1:3713','Content-Type':'application/json'},body:JSON.stringify(signup)});
 const r=await handleFantasyInterest(inbound,preview,noWrite);
 assert.equal(r.status,200);const {token}=await r.json();assert.match(token,/^[a-zA-Z0-9_-]{43}$/);
 assert.deepEqual(await (await handleFantasyInterest(req({action:'answer',token,commissioner:true}),preview,noWrite)).json(),{saved:false});
 assert.equal((await handleFantasyInterest(req({...signup,email:'someone@example.org'}),preview,noWrite)).status,400);
 assert.equal(fantasyInterestMode({VERCEL_ENV:'production',BRIEF_FANTASY_INTEREST_DEMO:'1'}),'disabled');
});
test('server rejects wrong origin, malformed or oversized bodies and the trap field',async()=>{
 assert.equal((await handleFantasyInterest(req(signup,{Origin:'https://elsewhere.example'}),preview,noWrite)).status,403);
 for(const body of [{...signup,email:'a..b@example.com'},{...signup,website:'spam'},{...signup,junk:'x'.repeat(2100)},{action:'answer',token:'bad',commissioner:true}]){
  assert.equal((await handleFantasyInterest(req(body),preview,noWrite)).status,400);
 }
 assert.equal((await handleFantasyInterest(req(signup,{'Content-Type':'text/plain'}),preview,noWrite)).status,415);
});
test('live mode fails closed and only confirms a successful private RPC',async()=>{
 assert.equal((await handleFantasyInterest(req(signup),{VERCEL_ENV:'production'},noWrite)).status,503);
 const calls=[];
 const fake=async(url,options)=>{calls.push([String(url),JSON.parse(options.body)]);return Response.json('ok');};
 const r=await handleFantasyInterest(req(signup),live,fake);assert.equal(r.status,200);
 const {token}=await r.json();
 const a=await handleFantasyInterest(req({action:'answer',token,commissioner:false}),live,fake);
 assert.deepEqual(await a.json(),{saved:true});
 assert.equal(calls[0][0],'https://example.test/rest/v1/rpc/brief_fantasy_interest');
 assert.equal(calls[0][1].p_email,'league.owner@example.com');assert.equal(calls[1][1].p_email,null);
 assert.equal(calls[1][1].p_token_hash,calls[0][1].p_token_hash);
 assert.notEqual(calls[0][1].p_token_hash,token);assert.equal(calls[1][1].p_commissioner,false);
 assert.equal((await handleFantasyInterest(req(signup),live,async()=>Response.json('limited'))).status,429);
 assert.equal((await handleFantasyInterest(req(signup),live,async()=>Response.json('failure',{status:404}))).status,503);
});
test('videos match already approved published league coverage, one preview and one recap',()=>{
 const files=['week10-approved-homepage-media','week10-recap-approved-homepage-media'];
 for(const [i,{id}] of fantasySamples.entries()){
  const registry=JSON.parse(readFileSync(new URL('../data/'+files[i]+'.json',import.meta.url),'utf8'));
  assert.ok(registry.some(row=>row.id===id&&row.edition==='loog'&&row.publicationApproved===true));
 }
});
