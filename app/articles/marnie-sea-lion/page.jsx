import {notFound} from 'next/navigation'
import Article from '../[slug]/page'
import {seaLionArticle} from './draft'
import SeaLionHeadlineFrame from './HeadlineFrame'

export const metadata = {
  title: 'What the Hell is this Dude Doing • The Brief',
  description: seaLionArticle.dek,
  robots: {index: false, follow: false},
}

export default function SeaLionPreview() {
  if (process.env.VERCEL_ENV === 'production') notFound()
  return <Article params={{slug:'marnie-sea-lion'}} previewArticle={seaLionArticle} previewHero={<SeaLionHeadlineFrame/>}/>
}
