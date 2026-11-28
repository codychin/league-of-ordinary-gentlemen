import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=p=>JSON.parse(readFileSync(p,'utf8'));
const doc=readFileSync('app/teams/league-data.js','utf8');
const snapshot=JSON.parse(doc.slice(doc.indexOf('{'),doc.lastIndexOf('}')+1));
const evidence=load('data/week11-loog-final-evidence.json');
const completed=load('data/completed-loog-scores.json');
const rosters=load('data/week11-loog-rosters.json');
const round=x=>Number(x.toFixed(2));
test('Week 11 standings, six finals and 120 starters reconcile to corrected provider evidence',()=>{
 assert.equal(snapshot.week,11); assert.equal(completed.week,11); assert.equal(rosters.week,11);
 assert.deepEqual(completed,load('data/latest-loog-scores.json'));
 assert.equal(Object.values(snapshot.teams).length,12); assert.equal(evidence.standings.length,12); assert.equal(completed.matchups.length,6);
 for(const t of Object.values(snapshot.teams)){
  const e=evidence.standings.find(s=>s.teamId===t.teamId);
  const games=t.season.weekly;
  assert.equal(games.length,11);assert.equal(new Set(games.map(w=>w.week)).size,11);
  assert.equal(t.record,[e.wins,e.losses,...(e.ties?[e.ties]:[])].join('-'));
  assert.equal(t.seed,e.rank);assert.equal(t.pointsFor,round(e.pointsFor));assert.equal(t.pointsAgainst,round(e.pointsAgainst));
  assert.equal(round(games.reduce((n,w)=>n+w.score,0)),t.pointsFor);
  assert.equal(round(games.reduce((n,w)=>n+w.opponentScore,0)),t.pointsAgainst);
  assert.equal(round(Object.values(t.season.positionTotals).reduce((n,v)=>n+v,0)),t.pointsFor);
  for(const game of games){
   const other=snapshot.teams[game.opponentSlug].season.weekly.find(w=>w.week===game.week);
   assert.equal(other.score,game.opponentScore);assert.equal(other.opponentScore,game.score);
  }
 }
 for(const pair of completed.matchups){
  assert.equal(pair.status,'FINAL');assert.notEqual(pair.winner,'UNDECIDED');
  for(const side of [pair.home,pair.away]){
   const p=rosters.teams[side.id].weeklyPlayers.filter(p=>p.started);
   assert.equal(p.length,10);assert.equal(round(p.reduce((a,b)=>a+b.points,0)),side.score);
  }
 }
 const corrected=completed.matchups.find(x=>x.home.id===11&&x.away.id===5);
 assert.deepEqual([corrected.home.score,corrected.away.score,corrected.winner],[95.94,96.76,'AWAY']);
 assert.equal(rosters.teams[5].weeklyPlayers.find(p=>p.playerId==='4567104').points,4);
});
