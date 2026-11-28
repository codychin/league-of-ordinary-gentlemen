'use client'

import {useState} from 'react'

const CLIP='https://video.twimg.com/amplify_video/2124574699900309504/vid/avc1/1920x1080/4laD2NuOnJswBZjg.mp4'
const POSTER='https://pbs.twimg.com/amplify_video_thumb/2124574699900309504/img/gYG3eHNnVRUW2k1I.jpg'
const ALT='DJ Moore grabs his ankles mid-flop in the end zone as a Bills teammate reaches for the football.'
const FRAME=1.82

export default function SeaLionHeadlineFrame(){
  const [ready,setReady]=useState(false)
  return <figure style={{margin:0}}>
    <div style={{position:'relative',width:'100%',aspectRatio:'16 / 9'}}>
      <img src={POSTER} width={1920} height={1080} alt={ALT} className="articleImage" style={{position:'absolute',inset:0,width:'100%',height:'100%',margin:0,objectFit:'contain'}}/>
      <video aria-hidden="true" tabIndex={-1} muted playsInline preload="auto" src={CLIP}
        onLoadedMetadata={event=>{event.currentTarget.currentTime=FRAME}}
        onSeeked={event=>{if(Math.abs(event.currentTarget.currentTime-FRAME)<0.08&&event.currentTarget.readyState>=2)setReady(true)}}
        onError={()=>setReady(false)}
        style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'contain',opacity:ready?1:0,pointerEvents:'none'}}/>
    </div>
    <figcaption className="articleImageCredit">PHOTO: <a href="https://x.com/BuffaloBills/status/2124574931518128469" target="_blank" rel="noopener noreferrer">CBS Sports broadcast, via the Buffalo Bills</a></figcaption>
  </figure>
}
