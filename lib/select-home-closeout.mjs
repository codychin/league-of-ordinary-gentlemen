// A weekly section must be an exact finished-week package for the requested
// edition, within its front-page window. Old issues stay in source/archives.
export function selectHomeCloseout(release, edition, now = Date.now()) {
  if (!release || release.status !== 'FINAL' || !Number.isInteger(release.season) ||
      !Number.isInteger(release.week) || release.week < 1 || release.week > 18) return null;
  const start = Date.parse(release.startsAt);
  const end = Date.parse(release.endsAt);
  if (!Number.isFinite(now) || !(end > start && end - start <= 8 * 24 * 60 * 60 * 1000) ||
      now < start || now >= end || !Object.hasOwn(release.editions ?? {}, edition)) return null;
  const data = release.editions[edition];
  if (data?.autopsy?.edition !== edition || !data.autopsy.findings?.length ||
      data.picks?.length !== 2 || data.picks[0]?.type !== 'start' || data.picks[1]?.type !== 'sit') return null;
  const header = { season: release.season, week: release.week, status: release.status };
  return { decision: { ...header, picks: data.picks }, autopsy: { ...header, ...data.autopsy } };
}

