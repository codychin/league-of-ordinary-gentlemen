import Link from 'next/link';
import SiteNav from '../components/SiteNav';
import InterestForm from './InterestForm';
import {fantasySamples} from '../../lib/fantasy-samples.mjs';
import styles from './fantasy.module.css';

export const metadata={
 title:'The Brief Fantasy | Early access',
 description:'Matchup previews, recaps and a transaction wire for your fantasy league. Get early access to The Brief Fantasy.',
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
   <section className={styles.hero} aria-labelledby="fantasy-title">
    <div><p className={styles.eyebrow}>THE BRIEF FANTASY <span> / </span> COMING SOON</p>
     <h1 id="fantasy-title">Your league deserves a beat reporter.</h1>
     <p className={styles.dek}>We give fantasy leagues their own sports page: matchup previews, recaps, and a transaction wire for moves that do not warrant this level of scrutiny.</p>
    </div>
    <InterestForm preview={process.env.VERCEL_ENV!=='production'} />
   </section>
   <section className={styles.samples} aria-labelledby="sample-title">
    <div className={styles.sectionHead}><p className={styles.eyebrow}>FROM THE LEAGUE DESK</p><h2 id="sample-title">See it in action.</h2><p>One LOOG matchup, covered by Marnie Kells before kickoff and after the damage.</p></div>
    <div className={styles.sampleGrid}>{fantasySamples.map(sample=><article className={styles.sample} key={sample.id}>
     <video controls playsInline preload="none" width="180" height="320" poster={'/reels-hls/'+sample.id+'/poster.jpg'} src={'/reels/'+sample.id+'.mp4'} aria-label={sample.kind+': '+sample.title}/>
     <div className={styles.sampleCopy}><p className={styles.eyebrow}>{sample.kind} · WEEK 10</p><h3>{sample.title}</h3><p>{sample.matchup}</p><p className={styles.byline}>{sample.reporter}</p>{sample.story&&<p><Link href={sample.story} prefetch={false}>Read the written recap</Link></p>}</div>
    </article>)}</div>
   </section>
   <section className={styles.leagues} aria-labelledby="fantasy-editions">
    <h2 id="fantasy-editions">Find your league</h2>
    <p>Already in a Brief league? Your edition is right here.</p>
    <ul>{editions.map(([href,name])=><li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul>
   </section>
  </main>
 </>;
}
