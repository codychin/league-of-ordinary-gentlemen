export default function ArticleSocialVideo({clip}) {
  const {provider, id, title, url} = clip
  const isTikTok = provider === 'tiktok' && /^[0-9]+$/.test(id)
  const isInstagram = provider === 'instagram' && /^[A-Za-z0-9_-]+$/.test(id)
  if (!isTikTok && !isInstagram) return null
  const src = isTikTok
    ? `https://www.tiktok.com/player/v1/${id}?autoplay=0&rel=0`
    : `https://www.instagram.com/reel/${id}/embed/`
  return <figure style={{width:'100%',maxWidth:isTikTok?340:420,margin:'28px auto 36px'}}>
    <iframe src={src} title={title} loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture; web-share" allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      style={{display:'block',width:'100%',height:isInstagram?'clamp(420px, 145vw, 640px)':undefined,aspectRatio:isTikTok?'9 / 16':undefined,border:0,background:'var(--line)'}}/>
    <figcaption style={{fontSize:13,marginTop:8,textAlign:'center'}}>
      <a href={url} target="_blank" rel="noopener noreferrer">Watch on {isTikTok?'TikTok':'Instagram'}</a>
    </figcaption>
  </figure>
}
