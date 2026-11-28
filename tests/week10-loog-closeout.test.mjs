import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=p=>JSON.parse(fs.readFileSync('data/'+p,'utf8'));
const source=read('week10-loog-final-evidence.json'), rosters=read('week10-loog-rosters.json');
const round=n=>Math.round((n+1e-8)*100)/100;
test('preserved Week 10 provider finals and lineups still reconcile',()=>{
 assert.equal(source.week,10);assert.equal(rosters.week,10);assert.equal(source.matchups.length,6);assert.equal(rosters.teams.length,12);
 assert.equal(source.standings.length,12);assert.equal(source.leagueId,'310731');
 for(const row of source.standings)assert.equal(row.wins+row.losses+row.ties,10);
 for(const side of source.playerMatchups.flatMap(m=>[m.home,m.away])){
  const archived=rosters.teams.find(t=>t.teamId===side.teamId);
  assert.deepEqual(archived.weeklyPlayers,side.players);
  assert.equal(side.players.filter(p=>p.started).length,10);
  assert.equal(round(side.players.filter(p=>p.started).reduce((acc,p)=>acc+p.points,0)),side.totalPoints);
 }
});

test('team pages derive their current data from the same snapshot and final lineup fallback shows its actual timestamp',()=>{
 const teamData=fs.readFileSync('app/teams/data.js','utf8');assert.match(teamData,/const ops=leagueSnapshot\.teams\[t.id\]/);assert.match(teamData,/record:ops.record,pf:ops.pointsFor.toFixed\(2\),pa:ops.pointsAgainst.toFixed\(2\)/);
 const page=fs.readFileSync('app/matchups/[a]/[b]/page.js','utf8');assert.match(page,/week10Rosters.updatedAt\|\|week10Rosters.retrievedDateUTC/);assert.match(page,/PROVIDER-VERIFIED FINAL/);
});
