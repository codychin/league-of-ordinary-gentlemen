import SiteNav from './components/SiteNav';
import SharedEditorialFront from './components/SharedEditorialFront';
import CultureDesk from './components/CultureDesk';
import LegacyLeagueEntry from './components/LegacyLeagueEntry';
import {SITE_ORIGIN} from '../lib/public-sitemap.mjs';

const title='The Brief';
const publicationName='The Brief of Ordinary Gentleman';
const tagline='Sport, with a particular attention to the ostensibly incidental.';
const description='Sports, culture and investigations from The Brief. '+tagline;
const previewImage=SITE_ORIGIN+'/icons/ordinary-brief-v3-512.png';
export const metadata={
  title,description,alternates:{canonical:SITE_ORIGIN+'/'},
  openGraph:{type:'website',url:SITE_ORIGIN+'/',title,description,siteName:'The Brief',images:[{url:previewImage,width:512,height:512,alt:'The Brief logo'}]},
  twitter:{card:'summary',title,description,images:[previewImage]},
};

export default function Home(){
  return <>
    <LegacyLeagueEntry/>
    <header>
      <div className="utility"><span className="utilityMain">JOURNALISM WITHOUT PURPOSE <i>•</i> WRITTEN, MORE OR LESS, BY ROBOTS</span></div>
      <div className="mast"><h1>{title}<span className="mastheadPeriod" style={{color:'var(--red)'}}>.</span></h1><div className="dek">{tagline}</div></div>
      <SiteNav/>
    </header>
    <main aria-label="The Brief front page"><SharedEditorialFront/><CultureDesk globalOnly/></main>
    <footer><b>{publicationName}</b><span>Sports, culture and other matters of irrelevance.</span></footer>
  </>;
}
