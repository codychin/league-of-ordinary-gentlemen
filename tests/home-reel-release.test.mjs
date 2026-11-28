import test from 'node:test';
import assert from 'node:assert/strict';
import {HOME_REEL_RELEASES,selectHomeReelRelease} from '../lib/home-reel-release.mjs';
const release={edition:'loog',season:2026,week:12,kind:'preview',releaseId:'loog-week12-preview-v1',publicationApproved:true,
 showFrom:'2026-11-25T15:00:00Z',showUntil:'2026-11-30T05:00:00Z',reels:Array.from({length:6},(_,n)=>({id:'clip-'+n}))};
const pick=(entries= [release],edition='loog',at='2026-11-28T17:00:00Z')=>selectHomeReelRelease(entries,edition,Date.parse(at));
test('current approved exact cohort is shown only within its window',()=>{
 assert.equal(pick(),release);
 assert.equal(pick([release],'loog','2026-11-25T14:59:59Z'),null);
 assert.equal(pick([release],'loog',release.showFrom),release);
 assert.equal(pick([release],'loog',release.showUntil),null);
 assert.equal(pick([release],'doge'),null);
});
test('ambiguous, partial, duplicate, invalid and unapproved releases fail closed',()=>{
 for(const patch of [{publicationApproved:false},{showUntil:'2026-12-28T00:00:00Z'},{week:'12'},{kind:'old'},
  {showFrom:'2026-11-25'},{reels:release.reels.slice(1)},{reels:Array(6).fill(release.reels[0])}]){
  assert.equal(pick([{...release,...patch}]),null);
 }
 assert.equal(pick([release,{...release,releaseId:'alternative'}]),null);
});
test('an expired archive cohort is never substituted on Home',()=>{
 const old={...release,week:10,showFrom:'2026-11-17T13:00:00Z',showUntil:'2026-11-19T13:00:00Z'};
 assert.equal(pick([old]),null);
 assert.equal(pick([old,release]),release);
 assert.equal(pick(HOME_REEL_RELEASES),null);
});
