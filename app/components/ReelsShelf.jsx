'use client';

import {monitorReelStartup} from '../../lib/reel-startup-recovery.mjs';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal,flushSync} from 'react-dom';
import styles from './ReelsShelf.module.css';
import ResilientImage from './ResilientImage';

export default function ReelsShelf({reels=[],releaseId='week3-roundup-v1',storageKey='brief-week3-roundup-viewed-v1',weekLabel='THE BRIEF • WEEK 3',title='Week 3, roundup.',modeLabel='WEEK 3 • ROUNDUP',mediaKind='recap',autoOpenFromQuery=true}){
  const [active,setActive]=useState(null);
  const [viewed,setViewed]=useState({});
  const [showMeta,setShowMeta]=useState(true);
  const [muted,setMuted]=useState(false);
  const [progress,setProgress]=useState(0);
  const [nativeHls,setNativeHls]=useState(false);
  const [hasStarted,setHasStarted]=useState(false);
  const [needsManualPlay,setNeedsManualPlay]=useState(false);
  const mutedIntent=useRef(muted);mutedIntent.current=muted;
  const [releaseReady,setReleaseReady]=useState(false);
  const touchStart=useRef(null);
  const videoRef=useRef(null);
  const preloadRef=useRef(null);
  const recoveryRef=useRef(null);
  const openingAnchor=useRef(null);

  useEffect(()=>{
    try{setViewed(JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{}
    try{
      const probe=document.createElement('video');
      setNativeHls(Boolean(probe.canPlayType('application/vnd.apple.mpegurl')||probe.canPlayType('application/x-mpegURL')));
    }catch{}
  },[]);

  useEffect(()=>{
    if(!reels.length)return;
    if(!autoOpenFromQuery)return;
    const params=new URLSearchParams(window.location.search);
    const requested=Number(params.get('reel'));
    if(!Number.isFinite(requested)||requested<1||requested>reels.length)return;
    setMuted(true);
    setActive(requested-1);
    params.delete('reel');
    const query=params.toString();
    window.history.replaceState(window.history.state,'',window.location.pathname+(query?'?'+query:'')+window.location.hash);
  },[reels,releaseId,autoOpenFromQuery]);

  useEffect(()=>{
    if(!reels.length)return;
    const controller=new AbortController();
    const verify=async()=>{
      try{
        const checks=await Promise.all(reels.map(async r=>{
          if(r.videoUrl)return true;
          const base=`/reels-hls/${r.id}`;
          const [manifest,poster,segment]=await Promise.all([
            fetch(`${base}/index.m3u8`,{method:'HEAD',cache:'force-cache',signal:controller.signal}),
            fetch(`${base}/poster.jpg`,{method:'HEAD',cache:'force-cache',signal:controller.signal}),
            fetch(`${base}/seg_000.m4s`,{method:'HEAD',cache:'force-cache',signal:controller.signal})
          ]);
          return manifest.ok&&poster.ok&&segment.ok;
        }));
        if(!controller.signal.aborted)setReleaseReady(checks.every(Boolean));
      }catch{if(!controller.signal.aborted)setReleaseReady(false)}
    };
    verify();
    return()=>controller.abort();
  },[reels]);

  useEffect(()=>{
    if(active===null||!reels.length)return;
    const reel=reels[active];
    const next={...viewed,[reel.id]:true};
    setViewed(next);
    try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{}
    setShowMeta(true);
    setProgress(0);
    setHasStarted(false);
    setNeedsManualPlay(false);
    const t=setTimeout(()=>setShowMeta(false),2800);
    return()=>clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[active]);

  // Lock once per viewing session, not on every automatic reel transition.
  const viewerOpen=active!==null;
  useLayoutEffect(()=>{
    if(!viewerOpen)return;
    const root=document.documentElement;
    const body=document.body;
    const scrollX=window.scrollX;
    const scrollY=window.scrollY;
    const rootOverflow=root.style.overflow;
    const bodyOverflow=body.style.overflow;
    const hadReelsOpen=body.classList.contains('reelsOpen');
    root.style.overflow='hidden';
    body.style.overflow='hidden';
    body.classList.add('reelsOpen');
    return()=>{
      root.style.overflow=rootOverflow;
      body.style.overflow=bodyOverflow;
      if(!hadReelsOpen)body.classList.remove('reelsOpen');
      // Live Desk may grow above the reel while the document is locked.
      const anchor=openingAnchor.current;
      const top=anchor?.element.isConnected?window.scrollY+anchor.element.getBoundingClientRect().top-anchor.top:scrollY;
      window.scrollTo({left:scrollX,top,behavior:'instant'});
      openingAnchor.current=null;
    };
  },[viewerOpen]);

  useEffect(()=>{
    const onKey=e=>{
      if(active===null)return;
      if(e.key==='Escape')setActive(null);
      if(e.key==='ArrowRight')setActive(i=>(i+1)%reels.length);
      if(e.key==='ArrowLeft')setActive(i=>(i-1+reels.length)%reels.length);
    };
    window.addEventListener('keydown',onKey);
    return()=>window.removeEventListener('keydown',onKey);
  },[active,reels.length]);

  useEffect(()=>{
    if(active===null)return;
    const video=videoRef.current;
    if(!video)return;
    video.muted=muted;
    video.defaultMuted=muted;
    const tryPlay=()=>{
      const promise=video.play();
      if(promise?.catch)promise.catch(()=>{});
    };
    tryPlay();
    video.addEventListener('loadedmetadata',tryPlay);
    video.addEventListener('canplay',tryPlay);
    return()=>{
      video.removeEventListener('loadedmetadata',tryPlay);
      video.removeEventListener('canplay',tryPlay);
    };
  },[active,muted]);

  useEffect(()=>{
    if(active===null||!videoRef.current)return;
    return monitorReelStartup(videoRef.current,{
      getMuted:()=>mutedIntent.current,
      onManualRequired:()=>setNeedsManualPlay(true),
      onProgress:()=>{setNeedsManualPlay(false);setHasStarted(true)}
    });
  },[active]);

  const manualPlay=()=>{
    const video=videoRef.current;if(!video)return;
    video.muted=mutedIntent.current;
    // This explicit gesture is the fallback when automatic decoder recovery or
    // browser audio permission cannot start playback. Keep it visible until
    // time actually advances, not merely until play() resolves.
    try{video.pause();video.load();video.play().catch(()=>setNeedsManualPlay(true));}
    catch{setNeedsManualPlay(true);}
  };

  const scheduleRecovery=video=>{
    clearTimeout(recoveryRef.current);
    recoveryRef.current=setTimeout(()=>{
      if(!video||video.ended)return;
      if(video.readyState>=2&&video.paused){video.play().catch(()=>{});return;}
      if(video.readyState>=2&&!video.paused)return;
    },350);
  };

  const move=dir=>{setProgress(0);setActive(i=>(i+dir+reels.length)%reels.length);};
  const openReel=(i,element)=>{
    openingAnchor.current=element?{element,top:element.getBoundingClientRect().top}:null;
    flushSync(()=>{setActive(i);setMuted(false)});
    const video=videoRef.current;
    if(!video)return;
    video.muted=false;
    video.play().catch(()=>setNeedsManualPlay(true));
  };
  useEffect(()=>()=>clearTimeout(recoveryRef.current),[]);

  const reel=active===null?null:reels[active];
  const nextReel=active===null||!reels.length?null:reels[(active+1)%reels.length];
  const mediaSrc=r=>r.videoUrl||(nativeHls?`/reels-hls/${r.id}/index.m3u8`:`/reels/${r.id}.mp4?v=15`);
  const posterSrc=r=>r.videoUrl?undefined:`/reels-hls/${r.id}/poster.jpg`;

  if(!releaseReady)return null;

  return <section className={`${styles.wrap} ${mediaKind==='preview'?styles.compact:''}`} data-matchup-layout={mediaKind==='preview'?'compact':undefined} aria-label={`${title} videos`}>
    <div className={styles.head}>
      <div><small>{weekLabel}</small><h2>{title}</h2></div>
      <span>{reels.length} MATCHUPS • {new Set(reels.map(r=>r.correspondent)).size} CORRESPONDENTS</span>
    </div>
    <div className={styles.rail}>
      {reels.map((r,i)=><button className={`${styles.story} ${viewed[r.id]?styles.seen:styles.unseen}`} key={r.id} onClick={event=>openReel(i,event.currentTarget)} aria-label={`Watch ${r.matchup} by ${r.correspondent}`} aria-describedby={`reel-state-${releaseId}-${r.id}`}>
        <span className={styles.thumb}>
          {['left','right'].map(side=>{
            const portrait=r.matchupPortraits?.[side];
            const legacyImage=side==='left'?r.leftImage:r.rightImage;
            return (portrait||legacyImage)&&<span key={side} className={side==='left'?styles.playerLeft:styles.playerRight}>
              {portrait?<img src={portrait.src} alt="" decoding="async" data-matchup-portrait={side} data-team-id={portrait.teamId} data-player={portrait.player}/>:<ResilientImage loading="lazy" decoding="async" src={legacyImage} alt=""/>}
            </span>;
          })}
          {mediaKind!=='preview'&&<span className={styles.cardShade}/>}
          <span className={styles.vs} data-matchup-vs="">VS</span>
          <ResilientImage loading={r.matchupPortraits?'eager':'lazy'} decoding="async" className={styles.avatar} src={r.avatar} alt="" data-matchup-avatar=""/>
          {mediaKind!=='preview'&&<span className={styles.storyCopy}><b>{r.short}</b><small>{r.correspondent.split(' ')[0]}</small></span>}
        </span>
        {mediaKind==='preview'&&<span className={styles.compactLabels}><b className={styles.compactPair}>{r.short}</b><span className={styles.compactAuthor}>{r.correspondent.split(' ')[0]}</span></span>}
        <span id={`reel-state-${releaseId}-${r.id}`} className={styles.viewState}>{viewed[r.id]?'Opened':'Not opened'}</span>
      </button>)}
    </div>

    {reel&&createPortal(<div className={styles.viewer}
      role="dialog" aria-modal="true" aria-label={`${reel.matchup} video ${mediaKind}`}
      onTouchStart={e=>{touchStart.current=e.touches[0].clientX}}
      onTouchEnd={e=>{if(touchStart.current===null)return;const d=e.changedTouches[0].clientX-touchStart.current;if(Math.abs(d)>55)move(d<0?1:-1);touchStart.current=null;}}>
      <button className={styles.close} onClick={()=>setActive(null)} aria-label="Close video">×</button>
      <div className={styles.stage}>
        {/* Preload bytes only. Playing a hidden video can steal mobile playback from the visible reel. */}
        {nextReel&&<video key={nextReel.id} ref={preloadRef} className={`${styles.video} ${styles.nextVideo}`} src={mediaSrc(nextReel)} preload="auto" playsInline muted disablePictureInPicture aria-hidden="true"/>}
        <video key={reel.id} ref={videoRef} className={styles.video} src={mediaSrc(reel)} autoPlay poster={posterSrc(reel)} muted={muted} playsInline preload="auto" disablePictureInPicture onLoadedData={()=>videoRef.current?.play().catch(()=>{})} onWaiting={e=>scheduleRecovery(e.currentTarget)} onStalled={e=>scheduleRecovery(e.currentTarget)} onTimeUpdate={e=>{const v=e.currentTarget;if(v.currentTime>.2){clearTimeout(recoveryRef.current);setNeedsManualPlay(false);setHasStarted(true);}setProgress(v.duration?Math.min(1,v.currentTime/v.duration):0)}} onEnded={()=>move(1)}/>
        {needsManualPlay&&<button type="button" onClick={manualPlay} aria-label="Play video" style={{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',zIndex:30,padding:'14px 22px',border:'1px solid white',borderRadius:24,background:'rgba(0,0,0,.85)',color:'white',fontWeight:700}}>Play video</button>}
        {!hasStarted&&!reel.videoUrl&&<img className={styles.posterCover} src={posterSrc(reel)} alt="" aria-hidden="true"/>}
        <button className={styles.soundToggle} onClick={e=>{e.stopPropagation();setMuted(v=>!v)}} aria-label={muted?'Turn sound on':'Mute'}>
          {muted?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6.8 8.4H3.5v7.2h3.3L11 19z"/><path d="m15.5 9.5 5 5m0-5-5 5"/></svg>:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6.8 8.4H3.5v7.2h3.3L11 19z"/><path d="M15 9.2c1.1.8 1.8 1.7 1.8 2.8s-.7 2-1.8 2.8"/><path d="M17.8 6.8c2 1.4 3.2 3.1 3.2 5.2s-1.2 3.8-3.2 5.2"/></svg>}
        </button>
        <button className={`${styles.tapZone} ${styles.tapPrev}`} onClick={()=>move(-1)} aria-label="Previous reel"/>
        <button className={`${styles.tapZone} ${styles.tapNext}`} onClick={()=>move(1)} aria-label="Next reel"/>
        <div className={`${styles.meta} ${showMeta?styles.metaOn:''}`}>
          <small>{modeLabel}</small>
          <b>{reel.matchup}</b>
          <span>{reel.correspondent}</span>
        </div>
      </div>
      <div className={styles.progress}>{reels.map((r,i)=><span key={r.id} className={i<active?styles.done:(i===active?styles.current:'')}><i style={i<active?{width:'100%'}:i===active?{width:`${progress*100}%`}:{width:'0%'}}/></span>)}</div>
    </div>,document.body)}
  </section>
}
