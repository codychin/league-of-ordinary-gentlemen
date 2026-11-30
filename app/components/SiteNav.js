import Link from 'next/link';

export default function SiteNav({variant}={}){
  const loog=variant==='loog';
  return <nav className="siteNav" aria-label="Primary navigation">
    <Link href={loog?'/loog':'/'}>HOME</Link>
    {loog&&<><Link href="/loog#league">THE LEAGUE</Link><Link href="/teams">FRANCHISES</Link><Link href="/loog#scores">SCORES</Link></>}
    <Link href="/archive">THE CRATES</Link>
    <Link href={loog?'/':'/fantasy'} prefetch={false}>{loog?'THE BRIEF':'FANTASY'}</Link>
    <details className="navMore"><summary>MORE</summary><div>
      <Link href="/staff">MASTHEAD</Link><Link href="/corrections">CORRECTIONS</Link>
      {loog&&<Link href="/fantasy" prefetch={false}>OTHER LEAGUES</Link>}
    </div></details>
  </nav>;
}
