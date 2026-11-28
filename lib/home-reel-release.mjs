// The archive is never a fallback for current Home placement.
// Only explicitly home-approved, exact-edition cohorts may supply this registry.
export const HOME_REEL_RELEASES=Object.freeze([]);
const editions=new Set(['loog','sunday-crew','doge']);
const WEEK_MS=7*24*60*60*1000;
const RELEASE=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const INSTANT=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
function instant(value){
 if(typeof value!=='string'||!INSTANT.test(value))return NaN;
 const t=Date.parse(value);
 return Number.isFinite(t)&&new Date(t).toISOString()===value.replace('Z','.000Z')?t:NaN;
}
export function selectHomeReelRelease(releases,edition,now=Date.now()){
 if(!Array.isArray(releases)||!editions.has(edition)||!Number.isFinite(now))return null;
 const matching=releases.filter(row=>{
  if(!row||row.edition!==edition||row.publicationApproved!==true||!['preview','recap'].includes(row.kind)||
     !Number.isInteger(row.season)||row.season<2020||!Number.isInteger(row.week)||row.week<1||row.week>18||
     typeof row.releaseId!=='string'||!RELEASE.test(row.releaseId)||
     !Array.isArray(row.reels)||row.reels.length!==6||
     row.reels.some(r=>!r||typeof r.id!=='string'||!RELEASE.test(r.id))||new Set(row.reels.map(r=>r.id)).size!==6)return false;
  const from=instant(row.showFrom),until=instant(row.showUntil);
  return from<=now&&now<until&&until-from>0&&until-from<=WEEK_MS;
 });
 // Overlapping windows are a release configuration error, not a chronology guess.
 return matching.length===1?matching[0]:null;
}
