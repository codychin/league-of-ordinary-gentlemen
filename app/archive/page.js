import styles from '../components/Crates.module.css';
import Link from 'next/link';
import {archive} from '../articles/data';
import SiteNav from '../components/SiteNav';
import Crates from '../components/Crates';
import {isGlobalArticle} from '../../lib/editorial-scope';
import {crateArticle} from '../../lib/crates.mjs';
import {SITE_ORIGIN} from '../../lib/public-sitemap.mjs';
export const metadata={alternates:{canonical:SITE_ORIGIN+'/archive'},title:'The Crates • The Brief',description:'Good stories. Long shelf life. Explore the stories, voices and obsessions of The Brief.'};
export default function Archive(){return <><header className={`articleHeader ${styles.header}`}><Link href="/" className="miniMast">The Brief of Ordinary Gentleman</Link><SiteNav/></header><Crates articles={archive.filter(a=>isGlobalArticle(a.slug)).map(a=>crateArticle(a))}/></>}
