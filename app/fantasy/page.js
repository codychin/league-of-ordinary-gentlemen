import Link from 'next/link';
import SiteNav from '../components/SiteNav';

export const metadata={title:'Fantasy editions | The Brief',robots:{index:false,follow:true}};

const editions=[
  {href:'/loog',name:'League of Ordinary Gentlemen'},
  {href:'/sunday-crew',name:'Sunday Crew'},
  {href:'/doge',name:'DOGE4'},
];

export default function Fantasy(){
  return <>
    <header className="articleHeader"><Link href="/" className="miniMast">The Brief of Ordinary Gentleman</Link><SiteNav/></header>
    <main>
      <section className="section" aria-labelledby="fantasy-editions">
        <div className="sectionhead"><div><small className="deskLabel">THE BRIEF</small><h1 id="fantasy-editions">Fantasy editions</h1></div></div>
        <p>Scores, matchup coverage, standings and the Wire for each league.</p>
        <ul>{editions.map(({href,name})=><li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul>
      </section>
    </main>
  </>;
}
