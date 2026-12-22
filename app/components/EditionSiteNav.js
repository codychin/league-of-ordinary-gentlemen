import Link from 'next/link';
import {LIVE_DESK_ENABLED} from '../../lib/live-desk-state';

export default function EditionSiteNav({root='/'}){
  return <nav className="siteNav" aria-label="Primary navigation">
    <Link href={root}>HOME</Link>
    {LIVE_DESK_ENABLED&&<Link href={root+'#live-desk'}>LIVE DESK</Link>}
    <Link href={root+'#league'}>THE LEAGUE</Link>
    <Link href={root+'/teams'}>FRANCHISES</Link>
    <Link href={root+'#standings'}>STANDINGS</Link>
    <Link href={root+'#transactions'}>THE WIRE</Link>
    <Link href={root+'/archive'}>THE CRATES</Link>
    <Link href={root+'#scores'}>SCORES</Link>
    <details className="navMore"><summary>MORE</summary><div><Link href={root+"/newsroom"}>MASTHEAD</Link></div></details>
  </nav>;
}
