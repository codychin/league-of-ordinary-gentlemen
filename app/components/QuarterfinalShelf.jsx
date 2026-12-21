import ReelsShelf from './ReelsShelf';
import {week15QuarterfinalReels} from '../../lib/week15-quarterfinal-reels';

export default function QuarterfinalShelf({edition}){
 const reels=week15QuarterfinalReels(edition);
 if(!reels.length)return null;
 return <section data-quarterfinals="week-15">
  <ReelsShelf reels={reels} releaseId={edition+'-week15-quarterfinal-v2'} storageKey={'brief-'+edition+'-week15-quarterfinal-v2-viewed'} weekLabel="WEEK 15 • QUARTERFINALS • BEFORE MONDAY KICKOFF" title="A semifinal on the line." modeLabel="Recorded before Monday kickoff" mediaKind="recap" autoOpenFromQuery={false}/>
 </section>;
}
