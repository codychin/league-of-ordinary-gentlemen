import Link from 'next/link';
import SiteNav from '../components/SiteNav';
import InterestForm from './InterestForm';
import FantasyReels from './FantasyReels';
import {fantasySamples} from '../../lib/fantasy-samples.mjs';
import styles from './fantasy.module.css';

export const metadata={
 title:'The Brief Fantasy | Early access',
 description:'Matchup writeups, video coverage, waivers, scores and weekly analysis for your fantasy league. Get early access to The Brief Fantasy.',
 robots:{index:false,follow:true},
};

const editions=[
 ['/loog','League of Ordinary Gentlemen'],
 ['/sunday-crew','Sunday Crew'],
 ['/doge','DOGE4'],
];
const matchup='/matchups/skatt/shake-baker?week=10';
const scores=[['I’m a Skatt man','160.75'],['Shake ’N Baker','159.56']];

export default function Fantasy(){
 return <>
  <header className="articleHeader"><Link href="/" className="miniMast">The Brief of Ordinary Gentleman</Link><SiteNav/></header>
  <main className={styles.page}>
   <section className={styles.hero} aria-labelledby="fantasy-title" id="early-access">
    <div className={styles.heroIntro}>
     <p className={styles.eyebrow}>THE BRIEF FANTASY <span> / </span> COMING SOON</p>
     <h1 id="fantasy-title">Your league deserves <span>beat reporters.</span></h1>
    </div>
    <FantasyReels clips={fantasySamples} score={<Link className={styles.ticket} href={matchup} prefetch={false} aria-label="Read the written matchup: I’m a Skatt man 160.75, Shake ’N Baker 159.56">
     <span className={styles.eyebrow}>FINAL / LOOG WEEK 10</span>
     {scores.map(([team,pts])=><span className={styles.ticketRow} key={team}><span>{team}</span><strong>{pts}</strong></span>)}
    </Link>}/>
    <div className={styles.heroPitch}>
     <p className={styles.dek}>Matchups, waivers, and lineup decisions.<br className={styles.desktopBreak}/> Covered like somebody sent a reporter.</p>
     <InterestForm preview={process.env.VERCEL_ENV!=='production'}/>
    </div>
   </section>
   <section className={styles.coverage} aria-labelledby="coverage-title">
    <h2 id="coverage-title" className={styles.eyebrow}>A week in your league</h2>
    <div className={styles.coverageGrid}>
     <article className={styles.coverageCard}>
      <p className={styles.eyebrow}>THE MATCHUP DESK</p>
      <div className={styles.board}>
       <p className={styles.artKick}>LOOG / WEEK 10 FINAL</p>
       <dl className={styles.boardScores}>{scores.map(([team,pts])=><div key={team}><dt>{team}</dt><dd>{pts}</dd></div>)}</dl>
       <p className={styles.boardMargin}>MARGIN: 1.19</p>
      </div>
      <h3>The game came down to 1.19.</h3>
      <Link href={matchup} prefetch={false}>Read the matchup <span aria-hidden="true">→</span></Link>
     </article>
     <article className={styles.coverageCard}>
      <p className={styles.eyebrow}>THE WAIVER WIRE</p>
      <div className={styles.receiptWrap}><div className={styles.receipt}>
       <p className={styles.artKick}>WAIVER RECEIPT / OCT. 14</p>
       <strong>The Route 22 Clubhouse</strong>
       <dl><div><dt>ADD</dt><dd><b>Quentin Johnston</b></dd></div><div><dt>DROP</dt><dd>Isaac TeSlaa</dd></div></dl>
       <p className={styles.receiptTotal}><span>CLEARED</span><b>$2 FAAB</b></p>
      </div></div>
      <h3>A $2 claim, on the record.</h3>
      <Link href="/loog#transactions" prefetch={false}>See the Wire <span aria-hidden="true">→</span></Link>
     </article>
     <article className={styles.coverageCard}>
      <p className={styles.eyebrow}>START / SIT + THE AUTOPSY</p>
      <figure className={styles.lineup}>
       <p className={styles.artKick}>THE LINEUP CALL / WEEK 10</p>
       <dl className={styles.comparison}>
        <div><dt>Ravens D/ST</dt><dd className={styles.positive}><i aria-hidden="true"/><b>3.0</b></dd></div>
        <div><dt>Patriots D/ST</dt><dd className={styles.negative}><i aria-hidden="true"/><b>−1.5</b></dd></div>
       </dl>
       <figcaption>4.5-point swing in a 1.19-point game</figcaption>
      </figure>
      <h3>Three points were enough.</h3>
      <Link href="/loog#standings" prefetch={false}>See league standings <span aria-hidden="true">→</span></Link>
     </article>
    </div>
   </section>
   <section className={styles.leagues} aria-labelledby="fantasy-editions">
    <h2 id="fantasy-editions">Find your league</h2>
    <ul>{editions.map(([href,name])=><li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul>
   </section>
  </main>
 </>;
}
