'use client';
import {useRef,useState} from 'react';
import styles from './fantasy.module.css';

export default function FantasyReels({clips,score}){
 const videos=useRef([]);
 const [opened,setOpened]=useState({});
 function start(i){
  const selected=videos.current[i];
  if(!selected)return;
  videos.current.forEach((v,index)=>{if(index!==i)v?.pause();});
  setOpened(current=>({...current,[i]:true}));
  // Native controls remain available if the device rejects programmatic play.
  selected.play().catch(()=>{});
  selected.focus({preventScroll:true});
 }
 return <div className={styles.heroMedia} aria-label="Video coverage from LOOG" data-opened={Object.keys(opened).length>0}>
  <div className={styles.reelGrid}>{clips.map((clip,i)=>{
   const kind=i===0?'Preview':'Recap';
   return <div key={clip.id} className={styles.reel} data-opened={Boolean(opened[i])}>
    <video ref={el=>{videos.current[i]=el;}} controls playsInline preload="none" width="180" height="320"
      poster={clip.poster||'/reels-hls/'+clip.id+'/poster.jpg'} src={'/reels/'+clip.id+'.mp4'}
      aria-label={clip.kind+': '+clip.title}
      onPlay={()=>{videos.current.forEach((v,index)=>{if(index!==i)v?.pause();});}}/>
    {!opened[i]&&<button className={styles.reelPlay} type="button" onClick={()=>start(i)} aria-label={'Play '+kind.toLowerCase()+' with '+clip.reporter}>
      <span className={styles.reelLabel}><span className={styles.playIcon} aria-hidden="true">▶</span><span><small>{kind}</small><b>{clip.reporter}</b></span></span>
    </button>}
   </div>;
  })}</div>
  {score}
 </div>;
}
