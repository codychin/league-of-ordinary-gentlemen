import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {isLoogSurface,legacyLoogDestination} from '../lib/public-front-routing.mjs';
const read=file=>readFileSync(file,'utf8');

test('legacy fantasy anchors move to LOOG without moving normal or editorial visits',()=>{
 for (const hash of ['#league','#scores','#standings','#transactions','#scores-week3','#scores-week12','#live-desk']) {
   assert.equal(legacyLoogDestination({pathname:'/',hash}),'/loog'+hash);
 }
 for(const hash of ['#current-scores','#week4'])assert.equal(legacyLoogDestination({pathname:'/',hash}),'/loog#scores');
 assert.equal(legacyLoogDestination({pathname:'/',search:'?tab=scores&app-preview=1'}),'/loog?app-preview=1#scores');
 for(const hash of ['', '#culture','#unrecognized','#scores-week123','#//elsewhere.example'])assert.equal(legacyLoogDestination({pathname:'/',hash}),null);
 for(const pathname of ['/loog','/sunday-crew','/doge','/articles/any-story','/matchups/one/two'])assert.equal(legacyLoogDestination({pathname,hash:'#scores'}),null);
});

test('published reader and rooted fantasy view remain separate in app navigation',()=>{
 for(const path of ['/loog','/teams','/teams/skatt','/matchups/foo/bar'])assert.equal(isLoogSurface(path),true);
 for(const path of ['/','/fantasy','/archive','/staff','/sunday-crew/matchups/1/2','/doge','/loogfake','/teamsters'])assert.equal(isLoogSurface(path),false);
 const home=read('app/page.js');
 assert.match(home,/<SharedEditorialFront\/>/);
 assert.match(home,/<CultureDesk globalOnly\/>/);
 assert.doesNotMatch(home,/Supabase|fetch\(|LiveWeek3Surfaces|TransactionFeed|StartSitOfWeek|Standings|ReelsShelf|leagueSnapshot/i);
 const loog=read('app/loog/page.js');
 assert.match(loog,/<LiveWeek3Surfaces/);
 assert.match(loog,/<TransactionFeed/);
 assert.match(loog,/robots:\{index:false,follow:true\}/);
 const manifest=read('app/manifest.js');
 for (const property of ['id','start_url','scope'])assert.match(manifest,new RegExp(property+": '/'"));
});
