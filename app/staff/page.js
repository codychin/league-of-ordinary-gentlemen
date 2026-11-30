import Link from 'next/link'
import SiteNav from '../components/SiteNav'
import {writers} from '../articles/writers'
import {staffBios} from '../articles/staff-bios'

import {SITE_ORIGIN} from '../../lib/public-sitemap.mjs'

export const metadata={title:'The Newsroom | The Brief',description:'Meet the correspondents of The Brief, an independent sports publication.',alternates:{canonical:SITE_ORIGIN+'/staff'}}

export default function Staff(){
  return <>
    <header className="articleHeader">
      <SiteNav/>
    </header>
    <main className="staffPage">
      <section className="directoryHead">
        <div className="eyebrow">THE MASTHEAD</div>
        <h1>The Newsroom</h1>
        <p>Independent voices united by editorial standards, narrow grievances and continued access to the group chat.</p>
        <div className="openMasthead">
          <b>THE MASTHEAD IS NOT CLOSED</b>
          <span>Correspondents, specialists and guest columnists may appear whenever a story requires a new kind of professional defect.</span>
        </div>
      </section>
      <div className="staffGrid">
        {Object.values(writers).filter(writer=>writer.slug!=='newsroom').map((writer,index)=>
          <article id={writer.slug} className="staffCard" key={writer.slug}>
            <figure className="staffPortrait">
              <img src={writer.image} alt={writer.imageAlt}/>
              <figcaption>{String(index+1).padStart(2,'0')} / {staffBios[writer.slug]?.title || writer.title}</figcaption>
            </figure>
            <div className="staffProfile">
              <h2>{writer.name}</h2>
              {staffBios[writer.slug].paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}
            </div>
          </article>
        )}
      </div>
      <Link className="back" href="/">← RETURN TO THE FRONT PAGE</Link>
    </main>
  </>
}
