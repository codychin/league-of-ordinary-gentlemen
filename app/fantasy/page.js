import Link from 'next/link';
import SiteNav from '../components/SiteNav';
import InterestForm from './InterestForm';
import FantasyReels from './FantasyReels';
import {fantasySamples} from '../../lib/fantasy-samples.mjs';
import {fantasyInterestMode} from '../../lib/fantasy-interest.mjs';
import {fantasyReporting, fantasyNewsroom} from '../../lib/fantasy-reporting.mjs';
import {writers} from '../articles/writers';
import styles from './fantasy.module.css';

export const metadata={
 title:'The Brief Fantasy | Early access',
 description:'Written matchup recaps, weekly league Autopsies, and video reports from The Brief’s newsroom. Get early access for your fantasy league.',
 robots:{index:false,follow:true},
};

const editions=[
 ['/loog','Original league'],
 ['/sunday-crew','Sunday Crew'],
 ['/doge','DOGE4'],
];
const matchup='/matchups/skatt/shake-baker?week=10';
const scores=[['I’m a Skatt man','160.75'],['Shake ’N Baker','159.56']];

export default function Fantasy(){
 const interestMode=fantasyInterestMode(process.env);
 return <>
  <header className="articleHeader"><Link href="/" className="miniMast">The Brief of Ordinary Gentleman</Link><SiteNav/></header>
  <main className={styles.page}>
   <section className={styles.hero} aria-labelledby="fantasy-title" id="early-access">
    <div className={styles.heroIntro}>
     <p className={styles.eyebrow}>THE BRIEF FANTASY <span> / </span> COMING SOON</p>
     <h1 id="fantasy-title">Your league deserves <span>beat reporters.</span></h1>
    </div>
    <FantasyReels clips={fantasySamples} score={<Link className={styles.ticket} href={matchup} prefetch={false} aria-label="Read the written matchup: I’m a Skatt man 160.75, Shake ’N Baker 159.56">
     <span className={styles.eyebrow}>WEEK 10 / FINAL</span>
     {scores.map(([team,pts])=><span className={styles.ticketRow} key={team}><span>{team}</span><strong>{pts}</strong></span>)}
    </Link>}/>
    <div className={styles.heroPitch}>
     <p className={styles.dek}>Written recaps, video reports, and a weekly Autopsy about your league, by people who know the standings and the group chat.</p>
     {process.env.VERCEL_ENV==='production'&&interestMode!=='live'
      ?<div className={styles.signup}><h2>Early access is coming soon</h2></div>
      :<InterestForm preview={interestMode!=='live'}/>}
    </div>
   </section>
   <section className={styles.coverage} aria-labelledby="coverage-title">
    <div className={styles.coverageHeader} data-coverage-intro>
     <p className={styles.eyebrow}>FROM THE NEWSROOM</p>
     <h2 id="coverage-title">Your league has lore. Give it a newsroom.</h2>
     <p className={styles.coverageIntro}>Previews and recaps for the people who still remember who vetoed the trade.</p>
    </div>
    <div className={styles.coverageGrid}>
     {fantasyReporting.map((sample,index)=>{
      const writer=writers[sample.writer];
      return <article className={styles.coverageCard} key={sample.kind}>
       <div className={styles.beatCopy}>
        <p className={styles.eyebrow}><span aria-hidden="true">0{index+1} / </span>{sample.kind}</p>
        <h3>{sample.context}</h3>
        <p>{sample.description}</p>
        {sample.href&&<Link href={sample.href} prefetch={false}>{sample.link} <span aria-hidden="true">→</span></Link>}
       </div>
       <div className={styles.clippingFrame} data-beat={sample.writer}>
        <div className={styles.clipping}>
         <div className={styles.clippingMast}><span>The Brief</span><span>{sample.edition}</span></div>
         <p className={styles.clippingHeadline}>{sample.title}</p>
         <Link href={'/staff#'+writer.slug} prefetch={false} className={styles.clippingByline}>
          <img src={writer.image} width="33" height="33" loading="lazy" decoding="async" alt=""/>
          <span>By {writer.name}</span>
         </Link>
         {sample.receipt&&<ul className={styles.clippingReceipt} aria-label="Numbers from the story">{sample.receipt.map(item=><li key={item}>{item}</li>)}</ul>}
         <blockquote><p>{sample.excerpt}</p></blockquote>
         {sample.fullExcerpt&&<details className={styles.clippingDetails}>
          <summary>{sample.link}</summary><blockquote><p>{sample.fullExcerpt}</p></blockquote>
         </details>}
        </div>
       </div>
      </article>
     })}
    </div>
   </section>
   <section className={styles.newsroom} aria-labelledby="fantasy-newsroom">
    <div className={styles.newsroomIntro}>
     <div><p className={styles.eyebrow}>THE MASTHEAD</p><h2 id="fantasy-newsroom">Meet the beat reporters</h2></div>
     <Link href="/staff" prefetch={false}>Meet the full newsroom <span aria-hidden="true">→</span></Link>
    </div>
    <ul>{fantasyNewsroom.map(([writerKey,beat])=>{
     const writer=writers[writerKey];
     return <li key={writer.slug}><Link href={'/staff#'+writer.slug} prefetch={false}>
      <img src={writer.image} width="180" height="160" loading="lazy" decoding="async" alt=""/>
      <span><strong>{writer.name}</strong><small>{beat}</small></span>
     </Link></li>
    })}</ul>
   </section>
   <section className={styles.leagues} aria-labelledby="fantasy-editions">
    <h2 id="fantasy-editions">Find your league</h2>
    <ul>{editions.map(([href,name])=><li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul>
   </section>
  </main>
 </>;
}
