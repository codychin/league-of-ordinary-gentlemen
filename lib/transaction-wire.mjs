const publishedKinds = new Set(['add', 'drop', 'waiver', 'trade']);
const staleAfter = 8 * 24 * 60 * 60 * 1000;

export function getTransactionWire(edition, now = Date.now()) {
  const snapshots = edition?.snapshots;
  const snapshot = snapshots?.transactions;
  const providerRead = snapshot?.data;
  const envelope = providerRead?.data;
  const league = edition?.league;
  const rows = envelope?.transactions;
  const observedAt = Date.parse(snapshot?.created_at ?? '');
  if (providerRead?.success !== true || !league || envelope?.league_id !== league.provider_league_key ||
      envelope?.platform !== league.provider || !Array.isArray(rows) || !Number.isFinite(observedAt) ||
      now < observedAt || now - observedAt > staleAfter) {
    return { fresh: false, transactions: [] };
  }
  const rosters = snapshots?.rosters?.data?.data;
  const names = new Map((Array.isArray(rosters) ? rosters : []).map(r => [
    String(r.teamKey ?? r.teamId), r.teamName,
  ]));
  const validTeam = id => (league?.provider === 'yahoo'
    ? id.startsWith(league.provider_league_key + '.t.')
    : league?.provider === 'espn' && /^\d+$/.test(id));
  const byId = new Map();
  for (const tx of rows) {
    if (tx.status !== 'complete' || !publishedKinds.has(tx.type) ||
        typeof tx.transaction_id !== 'string' || !Number.isFinite(tx.timestamp) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(tx.date ?? '')) continue;
    // A new database observation does not make an old transaction recent.
    // Use the provider's millisecond event time, not the row's insertion time.
    if (tx.timestamp > now || now - tx.timestamp > staleAfter) continue;
    if (league?.provider === 'yahoo' &&
        !tx.transaction_id.startsWith(league.provider_league_key + '.tr.')) continue;
    const teamIds = (tx.team_ids ?? []).map(String);
    if (!teamIds.length || teamIds.some(id => !validTeam(id) || !names.has(id))) continue;
    const added = tx.players_added?.[0];
    const dropped = tx.players_dropped?.[0];
    if (!added?.name && !dropped?.name) continue;
    byId.set(tx.transaction_id, {
      id: tx.transaction_id,
      date: tx.date,
      timestamp: tx.timestamp,
      type: tx.type === 'add' && tx.faab_bid > 0 ? 'waiver' : tx.type,
      status: 'complete',
      team: teamIds.map(id => names.get(id)).join(' and '),
      add: added?.name ?? '',
      addPosition: added?.position ?? '',
      drop: dropped?.name ?? '',
      dropPosition: dropped?.position ?? '',
      faab: tx.faab_bid ?? 0,
    });
  }
  return { fresh: true, transactions: [...byId.values()].sort((a, b) => b.timestamp - a.timestamp) };
}
