export const LOOG_HOME='/loog';
const leagueHashes=new Map([
  ['#league','#league'],['#standings','#standings'],['#scores','#scores'],
  ['#current-scores','#scores'],['#week4','#scores'],
  ['#transactions','#transactions'],['#live-desk','#live-desk'],
]);

export function legacyLoogDestination({pathname,search='',hash=''}) {
  if(pathname!=='/') return null;
  const query=new URLSearchParams(search);
  const oldScores=!hash&&query.get('tab')==='scores';
  const anchor=oldScores?'#scores':leagueHashes.get(hash)||(/^#scores-week(?:[3-9]|1[0-8])$/.test(hash)?hash:null);
  if(!anchor) return null;
  if(query.get('tab')==='scores') query.delete('tab');
  const suffix=query.toString();
  return LOOG_HOME+(suffix?'?'+suffix:'')+anchor;
}

export function isLoogSurface(pathname='') {
  return [LOOG_HOME,'/teams','/matchups'].some(root=>pathname===root||pathname.startsWith(root+'/'));
}
