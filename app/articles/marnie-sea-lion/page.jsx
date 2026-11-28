import {notFound} from 'next/navigation'
import Article from '../[slug]/page'
import {seaLionArticle} from './draft'

export const metadata = {
  title: 'What the Hell is this Dude Doing • The Brief',
  robots: {index: false, follow: false},
}

export default function SeaLionPreview() {
  if (process.env.VERCEL_ENV === 'production') notFound()
  return <Article params={{slug:'marnie-sea-lion'}} previewArticle={seaLionArticle}/>
}
