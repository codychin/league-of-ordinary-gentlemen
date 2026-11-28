import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectHomeCloseout} from '../lib/select-home-closeout.mjs';
const release=JSON.parse(readFileSync(new URL('../data/week11-home-closeout.json',import.meta.url)));
const now=Date.parse('2026-11-28T22:32:00Z');
test('Week 11 picks and autopsy are present once and scoped to their exact edition',()=>{
 const actual={
  loog:[['Jakobi Meyers',12,6],['49ers D/ST',16.5,18]],
  'sunday-crew':[['Jonah Coleman',34.9,20.2],['Brian Thomas Jr.',8.3,5.5]],
  doge:[['Jonah Coleman',34.9,16.2],['Geno Smith',19.44,6.94]]
 };
 for (const [edition, expected] of Object.entries(actual)) {
  const section=selectHomeCloseout(release,edition,now);
  assert.equal(section.autopsy.edition,edition);
  assert.equal(section.autopsy.week,11);
  assert.equal(section.decision.week,11);
  assert.deepEqual(section.decision.picks.map(p=>[p.player,p.points,p.gap]),expected);
 }
});
test('draft, mismatched edition, unknown edition, or expired week never appears as current',()=>{
 assert.equal(selectHomeCloseout({...release,status:'DRAFT'},'loog',now),null);
 assert.equal(selectHomeCloseout(release,'toString',now),null);
 assert.equal(selectHomeCloseout({...release,editions:{loog:release.editions.doge}},'loog',now),null);
 assert.equal(selectHomeCloseout(release,'loog',Date.parse(release.startsAt)-1),null);
 assert.equal(selectHomeCloseout(release,'loog',Date.parse(release.endsAt)),null);
 assert.equal(selectHomeCloseout({...release,endsAt:'2026-12-31T00:00:00Z'},'loog',now),null);
});
