import test from 'node:test';
import assert from 'node:assert/strict';
import {getTransactionWire} from '../lib/transaction-wire.mjs';

const now = Date.parse('2026-11-28T18:00:00.000Z');
const transaction = {
  transaction_id: '470.l.1.tr.44', type: 'add', status: 'complete',
  timestamp: now - 60_000, date: '2026-11-28', team_ids: ['470.l.1.t.2'],
  players_added: [{name: 'Newest player', position:'WR'}], players_dropped: [],
};
const edition = (transactions, created_at = '2026-11-28T17:58:00.000Z') => ({
  league: { provider: 'yahoo', provider_league_key: '470.l.1' },
  snapshots: {
    rosters: {data:{data:[{teamKey:'470.l.1.t.2',teamName:'Our team'}]}},
    transactions: {created_at,data:{success:true,data:{platform:'yahoo',league_id:'470.l.1',transactions}}},
  },
});
test('wire sorts newest first and rejects failed, unrecognized and wrong-league rows', () => {
  const wire = getTransactionWire(edition([
    {...transaction, transaction_id:'470.l.1.tr.43', timestamp:now-90_000, faab_bid:11},
    transaction,
    transaction,
    {...transaction, transaction_id:'470.l.2.tr.44'},
    {...transaction, transaction_id:'470.l.1.tr.42', team_ids:['470.l.2.t.2']},
    {...transaction, status:'failed', transaction_id:'470.l.1.tr.41'},
    {...transaction, type:'trade_proposal', transaction_id:'470.l.1.tr.40'},
  ]), now);
  assert.equal(wire.fresh,true);
  assert.deepEqual(wire.transactions.map(({id,type,team})=>[id,type,team]), [
    ['470.l.1.tr.44','add','Our team'], ['470.l.1.tr.43','waiver','Our team'],
  ]);
});
test('wire flags stale, missing and wrong-edition data instead of presenting old transactions as live', () => {
  const stale = edition([transaction], '2026-10-14T10:00:00Z');
  const misrouted = edition([transaction]);
  misrouted.snapshots.transactions.data.data.league_id = '470.l.2';
  for (const e of [stale, {}, misrouted]) assert.deepEqual(getTransactionWire(e, now), {fresh:false,transactions:[]});
  assert.deepEqual(getTransactionWire(edition([]), now), {fresh:true,transactions:[]});
});
test('ESPN roster IDs join exclusively against the authenticated edition roster', () => {
  const e = edition([{...transaction, transaction_id:'espn-a',team_ids:['1']}]);
  e.league = {provider:'espn',provider_league_key:'310731'};
  e.snapshots.transactions.data.data.platform = 'espn';
  e.snapshots.transactions.data.data.league_id = '310731';
  e.snapshots.rosters.data.data = [{teamId:1,teamName:'Chosen Ones'}];
  assert.equal(getTransactionWire(e, now).transactions[0].team, 'Chosen Ones');
});

test('an unsuccessful provider observation cannot make embedded rows public', () => {
  const e = edition([transaction]);
  e.snapshots.transactions.data.success = false;
  assert.deepEqual(getTransactionWire(e, now), {fresh:false,transactions:[]});
  delete e.snapshots.transactions.data.success;
  assert.deepEqual(getTransactionWire(e, now), {fresh:false,transactions:[]});
});
test('recent observation keeps fresh moves, not old or future rows', () => {
  const old = {...transaction, transaction_id:'470.l.1.tr.old', date:'2026-10-14', timestamp:Date.parse('2026-10-14T09:00:00Z')};
  const future = {...transaction, transaction_id:'470.l.1.tr.future', date:'2026-11-29', timestamp:now+86_400_000};
  assert.deepEqual(getTransactionWire(edition([old,future]), now), {fresh:true,transactions:[]});
  assert.deepEqual(getTransactionWire(edition([old,transaction,future]),now).transactions.map(row=>row.id), [transaction.transaction_id]);
});
