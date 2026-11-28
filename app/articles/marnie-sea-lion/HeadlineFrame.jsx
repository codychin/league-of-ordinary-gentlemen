import 'server-only'

const POSTER='https://pbs.twimg.com/amplify_video_thumb/2124574699900309504/img/gYG3eHNnVRUW2k1I.jpg'
const ALT='DJ Moore grabs his ankles mid-flop in the end zone as a Bills teammate reaches for the football.'

export default function SeaLionHeadlineFrame(){
  const previewFrame=process.env.SEA_LION_STAGING_HERO_WEBP
  const src=previewFrame && /^[A-Za-z0-9+/]+={0,2}$/.test(previewFrame) ? `data:image/webp;base64,${previewFrame}` : POSTER
  return <figure style={{margin:0}}>
    <img src={src} width={720} height={405} alt={ALT} className="articleImage" style={{display:'block',width:'100%',height:'auto',margin:0,objectFit:'contain'}}/>
    <figcaption className="articleImageCredit">PHOTO: <a href="https://x.com/BuffaloBills/status/2124574931518128469" target="_blank" rel="noopener noreferrer">CBS Sports broadcast, via the Buffalo Bills</a></figcaption>
  </figure>
}
