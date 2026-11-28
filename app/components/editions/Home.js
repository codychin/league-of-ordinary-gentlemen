import {currentHomeReelRelease, WeeklyHomeReels} from '../WeeklyHomeReels';
import EditionBureau from '../EditionBureau';
import StartSitOfWeek from '../StartSitOfWeek';
import AlsoShelf from '../AlsoShelf';
import {loogArticleVideos} from '../../../lib/article-videos';
import {LIVE_DESK_ENABLED} from '../../../lib/live-desk-state';
import Link from 'next/link';
import SharedEditorialFront from '../SharedEditorialFront';
import EditionLeagueSurfaces from '../EditionLeagueSurfaces';
import CultureDesk from '../CultureDesk';
import {getEditionData,getEditionArticles,getNflHeadshotsByYahooId} from '../../../lib/edition-data';
import SundayLiveDesk from '../SundayLiveDesk';

export const dynamic='force-dynamic';

export default async function Home({config}){
  const {root,name,slug,publicationName}=config;
  const [edition,localArticles,headshots]=await Promise.all([getEditionData(slug),getEditionArticles(slug),getNflHeadshotsByYahooId()]);
  if(!edition?.league) return <main><h1>{name} edition unavailable</h1></main>;
  const weeklyReels=currentHomeReelRelease(slug);
  return <>
    <header>
      <div className="utility"><span className="utilityMain">{name.toUpperCase()} EDITION <i>•</i> JOURNALISM WITHOUT PURPOSE</span></div>
      <div className="mast"><h1>{edition.tenant.publication_name}</h1><div className="dek">Fantasy football, personal grievances, forensic accounting and other matters of irrelevance.</div></div>
      <nav className="siteNav" aria-label="Primary navigation"><Link href={root+""}>HOME</Link>{LIVE_DESK_ENABLED&&<Link href={root+"#live-desk"}>LIVE DESK</Link>}<Link href={root+"#league"}>THE LEAGUE</Link><Link href={root+"/teams"}>FRANCHISES</Link><Link href={root+"#standings"}>STANDINGS</Link><Link href={root+"#transactions"}>THE WIRE</Link><Link href={root+"/archive"}>THE CRATES</Link><Link href={root+"#scores"}>SCORES</Link></nav>
    </header>
    <main data-weekly-media={weeklyReels?"present":"absent"}>
      <SundayLiveDesk editionSlug={slug} editionLabel={name.toUpperCase()} staffPath={root+"/newsroom"}/>
      <WeeklyHomeReels release={weeklyReels} label={name.toUpperCase()}/>
      <SharedEditorialFront root={root} archiveHref={root+"/archive"}/>
      <EditionBureau articles={localArticles} root={root} name={name}/>
      <EditionLeagueSurfaces edition={edition} headshots={headshots} config={config}/>
      <StartSitOfWeek edition={slug} headshots={headshots}/>
      <AlsoShelf videos={loogArticleVideos}/>
      <CultureDesk globalOnly root={root} extraSlugs={slug==='doge'?['conrad-white-coaches-lose-individually']:[]}/>
    </main>
    <footer><b>The Brief of Ordinary Gentleman</b><span>{name} bureau • shared newsroom, local grievances.</span></footer>
  </>;
}
