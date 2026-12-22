import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {AUTH_HEADER,verifiedOrigin,scopedHeaders,assertNoRedirect,validatedRows,activeRelease} from '../scripts/operations/verify-hosted-week9-media.mjs';
const origin='https://ordinary-brief-exact-candidate.vercel.app',token='fixture-not-a-real-token-value';
test('hosted verifier requires exact secure verified origin and rejects ambiguous URL input',()=>{
 assert.equal(verifiedOrigin(origin,origin+'/'),origin);
 for(const bad of ['http://ordinary-brief-exact-candidate.vercel.app','https://user:pass@ordinary-brief-exact-candidate.vercel.app',origin+'/foo',origin+'?token=x',origin+'#x',origin+':8443','https://evil.example','https://vercel.app.evil.example'])assert.throws(()=>verifiedOrigin(bad,origin));
 assert.throws(()=>verifiedOrigin(origin,'https://other.vercel.app'),/MISMATCH/);
});
test('OIDC header is origin scoped and stripped case-insensitively on every external request',()=>{
 assert.equal(scopedHeaders(origin+'/reels/a',origin,{},token)[AUTH_HEADER],token);
 for(const url of ['https://cdn.example/a','https://other.vercel.app/a','http://ordinary-brief-exact-candidate.vercel.app/a']){
  const h=scopedHeaders(url,origin,{'X-Vercel-Trusted-Oidc-Idp-Token':token,[AUTH_HEADER]:token,accept:'video/mp4'},token);
  assert.deepEqual(h,{accept:'video/mp4'});
 }
 assert.throws(()=>scopedHeaders(origin,origin,{},'bad\ntoken'),/INVALID/);
});
test('authenticated redirects fail closed instead of propagating credential headers',()=>{
 for(const code of [300,301,302,303,307,308])assert.throws(()=>assertNoRedirect(code),/REDIRECT/);
 assert.doesNotThrow(()=>assertNoRedirect(200));
 const src=fs.readFileSync('scripts/operations/verify-hosted-week9-media.mjs','utf8');
 assert.match(src,/route.fetch\(\{headers,maxRedirects:0/);assert.doesNotMatch(src,/extraHTTPHeaders|tracing\.start|screenshot\(/);
});
test('hosted verification never skips absent or incomplete Week9 release evidence',()=>{
 const rows=JSON.parse(fs.readFileSync('data/week9-approved-homepage-media.json'));const authority=JSON.parse(fs.readFileSync('qa/week9-owner-playback-waiver.json'));
 assert.equal(validatedRows(rows,authority).length,18);
 for(const bad of [undefined,[],rows.slice(1)])assert.throws(()=>validatedRows(bad,authority),/COHORT/);
});

test('trusted promotion keeps exact-main gates and requires scoped browser verification before promotion',async()=>{
 const {readFileSync}=await import('node:fs');
 const workflow=readFileSync('.github/workflows/promote-verified-production.yml','utf8');
 const promoter=readFileSync('scripts/operations/promote-verified-release.mjs','utf8');
 assert.match(workflow,/head_branch == 'main'/);assert.match(workflow,/workflow_run.event == 'push'/);
 assert.match(workflow,/environment: production/);assert.match(workflow,/id-token: write/);
 assert.match(workflow,/mcr\.microsoft\.com\/playwright:v1\.64\.1-noble@sha256:[a-f0-9]{64}/);
 assert.match(workflow,/npm ci --ignore-scripts/);assert.match(workflow,/hosted-media-receipt\.json/);
 assert.ok(promoter.indexOf("assert.equal(media.status,0")<promoter.indexOf("'/promote/'+id"));
 assert.ok(!workflow.includes('continue-on-error'));
});

test('active hosted gate follows approved Week10 but retains mandatory Week9 history',()=>{
 const read=p=>JSON.parse(fs.readFileSync(p));
 const old={week9Manifest:read('data/week9-approved-homepage-media.json'),week9Authority:read('qa/week9-owner-playback-waiver.json')};
 assert.equal(activeRelease(old).week,9);
 const current={...old,week10Manifest:read('data/week10-approved-homepage-media.json'),week10Authority:read('qa/week10-publication-authority.json')};
 const result=activeRelease(current);assert.equal(result.week,10);assert.equal(result.rows.length,18);assert.equal(result.historicalRows.length,18);
 for(const change of [{week10Manifest:[]},{week10Authority:{}},{week10Manifest:undefined},{week10Authority:undefined},{week9Manifest:[]}])assert.throws(()=>activeRelease({...current,...change}));
 const src=fs.readFileSync('scripts/operations/verify-hosted-week9-media.mjs','utf8');
 assert.ok(src.includes('Week ${week}, the ${kind}s. videos'));assert.match(src,/HISTORICAL_WATCH_ID_MISMATCH/);
 const workflow=fs.readFileSync('.github/workflows/promote-verified-production.yml','utf8');
 for(const path of ['/lib/week10-preview-cohort.mjs','/data/week10-approved-homepage-media.json','/qa/week10-publication-authority.json'])assert.ok(workflow.includes(path));
});

test('hosted failure diagnostics emit only bounded fixed stage fields, not raw browser errors',()=>{
 const verifier=fs.readFileSync('scripts/operations/verify-hosted-week9-media.mjs','utf8');
 const promoter=fs.readFileSync('scripts/operations/promote-verified-release.mjs','utf8');
 assert.match(verifier,/HOSTED_MEDIA_FAILURE/);assert.match(verifier,/BROWSER_TIMEOUT/);
 assert.match(promoter,/\['stage','browser','edition','code'\]/);assert.ok(promoter.includes('{1,80}'));
 assert.doesNotMatch(promoter,/console\.error\(media\.stderr/);
});

test('diagnostics reject arbitrary uppercase messages',async()=>{const {safeDiagnosticCode}=await import('../scripts/operations/verify-hosted-week9-media.mjs');for(const message of ['SECRET_TOKEN','A'.repeat(500),'https://secret.example'])assert.equal(safeDiagnosticCode({message}),'VERIFICATION_ERROR');assert.equal(safeDiagnosticCode({message:'HOME_HTTP_FAILED'}),'HOME_HTTP_FAILED');assert.equal(safeDiagnosticCode({name:'TimeoutError'}),'BROWSER_TIMEOUT');});

test('historical archive selects the labeled Week combobox like proven UI verification',()=>{const src=fs.readFileSync('scripts/operations/verify-hosted-week9-media.mjs','utf8');assert.ok(src.includes("games.getByRole('combobox',{name:/^Week/}).selectOption('9')"));assert.ok(!src.includes("getByLabel('Week',{exact:true})"));assert.match(src,/HISTORICAL_WATCH_COUNT_MISMATCH/);assert.match(src,/HISTORICAL_WATCH_ID_MISMATCH/);});

 test('active hosted gate binds all eighteen current recaps and retains same-week previews',()=>{
 const read=p=>JSON.parse(fs.readFileSync(p));
 const input={week9Manifest:read('data/week9-approved-homepage-media.json'),week9Authority:read('qa/week9-owner-playback-waiver.json'),week10Manifest:read('data/week10-approved-homepage-media.json'),week10Authority:read('qa/week10-publication-authority.json'),week10RecapManifest:read('data/week10-recap-approved-homepage-media.json'),week10RecapAuthority:read('qa/week10-recap-owner-playback-waiver.json')};
 const result=activeRelease(input);assert.equal(result.kind,'recap');assert.equal(result.rows.length,18);assert.equal(result.priorPreviewRows.length,18);assert.equal(result.historicalRows.length,18);
 for(const change of [{week10RecapManifest:[]},{week10RecapAuthority:{}},{week10RecapManifest:undefined},{week10RecapAuthority:undefined},{week10Manifest:[]}])assert.throws(()=>activeRelease({...input,...change}));
 });

test('hosted gate requires six unique Week 15 quarterfinal reels across all leagues',async()=>{
 const {validatedQuarterfinals}=await import('../scripts/operations/verify-hosted-week9-media.mjs');
 const reels=JSON.parse(fs.readFileSync('data/week15-quarterfinal-reels.json','utf8'));
 assert.deepEqual(validatedQuarterfinals(undefined),[]);
 assert.deepEqual(validatedQuarterfinals(reels),reels);
 assert.throws(()=>validatedQuarterfinals(reels.slice(1)),/WEEK15_COHORT_INVALID/);
 assert.throws(()=>validatedQuarterfinals([reels[1],...reels.slice(1)]),/WEEK15_COHORT_INVALID/);
 assert.throws(()=>validatedQuarterfinals([{...reels[0],week:10},...reels.slice(1)]),/WEEK15_COHORT_INVALID/);
});


test('matchup format rejects missing, swapped, duplicate and generic artwork',async()=>{
 const {matchupThumbnail}=await import('../lib/matchup-thumbnail-contract.mjs');
 const {validatedQuarterfinals}=await import('../scripts/operations/verify-hosted-week9-media.mjs');
 const rows=JSON.parse(fs.readFileSync('data/week15-quarterfinal-reels.json','utf8'));
 const row=rows[0], art=row.thumbnail;
 assert.equal(matchupThumbnail(row).left.player,art.left.player);
 for(const thumbnail of [undefined,{...art,left:undefined},{...art,left:art.right,right:art.left},{...art,right:{...art.right,espnId:art.left.espnId}},{format:'poster',src:'/video/poster.jpg'}]){
  assert.throws(()=>validatedQuarterfinals([{...row,thumbnail},...rows.slice(1)]),/MATCHUP_PORTRAITS_INVALID/);
 }
 const check=fs.readFileSync('scripts/operations/verify-hosted-week9-media.mjs','utf8');
 assert.ok(check.indexOf("stage('quarterfinal-thumbnail')")<check.indexOf('await card.click()'));
 assert.match(check,/portraits\.map\(\(\[img\]\)=>img\)/);
 assert.match(check,/img\.currentSrc===s\.src/);
 assert.match(check,/MATCHUP_PAIR_NOT_RENDERED/);
});
