import ReelsShelf from './ReelsShelf';
import {HOME_REEL_RELEASES,selectHomeReelRelease} from '../../lib/home-reel-release.mjs';

export function currentHomeReelRelease(edition){
 return selectHomeReelRelease(HOME_REEL_RELEASES,edition);
}
export function WeeklyHomeReels({release,label}){
 if(!release)return null;
 const {edition,week,kind,releaseId,reels}=release;
 const item=kind==='recap'?'Recaps':'Previews';
 return <ReelsShelf reels={reels} releaseId={releaseId}
   storageKey={`brief-${edition}-${releaseId}-viewed`} weekLabel={`${label} • WEEK ${week}`}
   title={`Week ${week}, the ${item.toLowerCase()}.`} modeLabel={`WEEK ${week} • ${item.toUpperCase()}`}
   mediaKind={kind} autoOpenFromQuery={false}/>;
}
