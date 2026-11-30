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
  // Start directly in the tap event. Moving focus can disrupt WebKit's media gesture.
  const playback=selected.play();
  setOpened(current=>({...current,[i]:true}));
  // Leave the video's controls available even when the browser declines inline play.
  playback?.catch(()=>{});
 }
 return <div className={styles.heroMedia} aria-label="Sample video coverage">
  <div className={styles.reelGrid}>{clips.map((clip,i)=>{
   const kind=i===0?'Preview':'Recap';
   return <div key={clip.id} className={styles.reel} data-opened={Boolean(opened[i])}>
    <video ref={el=>{videos.current[i]=el;}} controls={Boolean(opened[i])} playsInline preload="none" width="180" height="320"
      poster={clip.poster||'/reels-hls/'+clip.id+'/poster.jpg'} src={'/reels/'+clip.id+'.mp4'}
      aria-label={clip.kind+': '+clip.title}
      onPlay={()=>{videos.current.forEach((v,index)=>{if(index!==i)v?.pause();});}}/>
    {!opened[i]&&<button className={styles.reelPlay} type="button" onClick={()=>start(i)} aria-label={'Play '+kind.toLowerCase()+' with '+clip.reporter}>
      <span className={styles.playIcon} aria-hidden="true"/><span className={styles.reelLabel}><span><small>{kind}</small><b>{clip.reporter}</b></span></span>
    </button>}
   </div>;
  })}</div>
  {score}
 </div>;
}
