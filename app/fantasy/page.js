import Link from 'next/link';
import SiteNav from '../components/SiteNav';
import InterestForm from './InterestForm';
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

export default function Fantasy(){
 return <>
  <header className="articleHeader"><Link href="/" className="miniMast">The Brief of Ordinary Gentleman</Link><SiteNav/></header>
  <main className={styles.page}>
   <section className={styles.hero} aria-labelledby="fantasy-title" id="early-access">
    <div><p className={styles.eyebrow}>THE BRIEF FANTASY <span> / </span> COMING SOON</p>
     <h1 id="fantasy-title">Your league deserves a beat reporter.</h1>
     <p className={styles.dek}>We give fantasy leagues their own sports page: matchup previews, recaps, and a transaction wire for moves that do not warrant this level of scrutiny.</p>
    </div>
    <InterestForm preview={process.env.VERCEL_ENV!=='production'} />
   </section>
   <section className={styles.coverage} aria-labelledby="coverage-title">
    <div className={styles.sectionHead}>
     <p className={styles.eyebrow}>A WEEK INSIDE THE BRIEF</p>
     <h2 id="coverage-title">The score is only the first sentence.</h2>
     <p>There’s a page for every matchup, a desk for every waiver claim, and someone willing to look at your bench after it’s too late.</p>
    </div>
    <div className={styles.coverageGrid}>
     <article className={styles.coverageCard}>
      <p className={styles.eyebrow}>01 / THE MATCHUP DESK</p>
      <h3>Every game gets a writeup.</h3>
      <p>What to watch before kickoff, then a written account of what actually happened. The rivalry remembers longer than the app does.</p>
      <div className={styles.coverageExample}>
       <div className={styles.exampleMeta}>LOOG · WEEK 10 FINAL</div>
       <dl className={styles.scoreSample}>
        <div><dt>I’m a Skatt man</dt><dd>160.75</dd></div>
        <div><dt>Shake ’N Baker</dt><dd>159.56</dd></div>
       </dl>
       <blockquote>“Jakobi Meyers scored 7.5, an entirely respectable amount to contribute to someone else’s impressive afternoon.”</blockquote>
       <Link href="/matchups/skatt/shake-baker?week=10" prefetch={false}>Read Marnie’s matchup recap <span aria-hidden="true">→</span></Link>
      </div>
     </article>
     <article className={styles.coverageCard}>
      <p className={styles.eyebrow}>02 / THE WAIVER WIRE</p>
      <h3>Your $2 claim is on the record.</h3>
      <p>See who cleared waivers, what they cost, and who made room. Completed moves, not a scroll of bids that went nowhere.</p>
      <div className={styles.coverageExample}>
       <div className={styles.exampleMeta}>LOOG · OCT. 14 · VERIFIED WAIVER</div>
       <strong>The Route 22 Clubhouse · $2</strong>
       <dl className={styles.wireSample}>
        <div><dt>Added</dt><dd>Quentin Johnston</dd></div>
        <div><dt>Dropped</dt><dd>Isaac TeSlaa</dd></div>
       </dl>
       <Link href="/loog#transactions" prefetch={false}>See the Wire <span aria-hidden="true">→</span></Link>
      </div>
     </article>
     <article className={styles.coverageCard}>
      <p className={styles.eyebrow}>03 / THE DECISION DESK</p>
      <h3>Start / Sit of the Week</h3>
      <p>After the games, we compare what you started with what you left on the bench. Sometimes three points is a masterstroke.</p>
      <div className={styles.coverageExample}>
       <div className={styles.exampleMeta}>LOOG · WEEK 10 · START OF THE WEEK</div>
       <strong>Ravens D/ST, I’m a Skatt man</strong>
       <p>Three points against the benched Patriots’ minus 1.5. That 4.5-point swing held up in a matchup decided by 1.19.</p>
      </div>
     </article>
     <article className={styles.coverageCard}>
      <p className={styles.eyebrow}>04 / THE AUTOPSY</p>
      <h3>The standings don’t tell you why.</h3>
      <p>The weekly league column looks across the scoreboard for the result that doesn’t make sense, then checks the math.</p>
      <div className={styles.coverageExample}>
       <div className={styles.exampleMeta}>LOOG · WEEK 10 · LEAGUE AUTOPSY</div>
       <strong>Two-thirds of a point. Two wins.</strong>
       <p>Skatt and Baker were separated by 0.67 season points after ten games. One was 6–4. The other was 4–6.</p>
       <Link href="/loog#standings" prefetch={false}>See the standings <span aria-hidden="true">→</span></Link>
      </div>
     </article>
    </div>
   </section>
   <section className={styles.samples} aria-labelledby="sample-title">
    <div className={styles.sectionHead}><p className={styles.eyebrow}>FROM THE LEAGUE DESK</p><h2 id="sample-title">See it in action.</h2><p>Marnie Kells before kickoff. Maude Gannon after the damage. Two real reports from LOOG.</p></div>
    <div className={styles.sampleGrid}>{fantasySamples.map(sample=><article className={styles.sample} key={sample.id}>
     <video controls playsInline preload="none" width="180" height="320" poster={'/reels-hls/'+sample.id+'/poster.jpg'} src={'/reels/'+sample.id+'.mp4'} aria-label={sample.kind+': '+sample.title}/>
     <div className={styles.sampleCopy}><p className={styles.eyebrow}>{sample.kind} · WEEK 10</p><h3>{sample.title}</h3><p>{sample.matchup}</p><p className={styles.byline}>{sample.reporter}</p>{sample.story&&<p><Link href={sample.story} prefetch={false}>Read the written recap</Link></p>}</div>
    </article>)}</div>
   </section>
   <aside className={styles.bottomPitch} aria-label="Fantasy early access reminder">
    <p><strong>Want this for your league?</strong> Tell us where to find you when early access opens.</p>
    <a href="#early-access">Get early access <span aria-hidden="true">↑</span></a>
   </aside>
   <section className={styles.leagues} aria-labelledby="fantasy-editions">
    <h2 id="fantasy-editions">Find your league</h2>
    <p>Already in a Brief league? Your edition is right here.</p>
    <ul>{editions.map(([href,name])=><li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul>
   </section>
  </main>
 </>;
}
