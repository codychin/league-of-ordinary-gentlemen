'use client'
import ImageWarmup from './ImageWarmup'
import useCompactMobileNav from './useCompactMobileNav'
import {LIVE_DESK_ENABLED} from '../../lib/live-desk-state'

import Link from 'next/link'
import {scrollToSection} from '../../lib/scroll-to-section.mjs'
import {editionForPath} from '../../lib/editions'
import {isLoogSurface, LOOG_HOME} from '../../lib/public-front-routing.mjs'
import {useEffect, useRef, useState} from 'react'
import {usePathname, useRouter} from 'next/navigation'

const DISMISS_KEY='ordinary-brief-install-dismissed'
const NOTIFICATION_SEEN_KEY='ordinary-brief-last-notification'
const PUSH_API='https://dnzdbqycuuoonewcowis.supabase.co/functions/v1/brief-push'

function urlBase64ToUint8Array(value){
  const padding='='.repeat((4-value.length%4)%4)
  const base64=(value+padding).replace(/-/g,'+').replace(/_/g,'/')
  const raw=window.atob(base64)
  return Uint8Array.from([...raw].map(character=>character.charCodeAt(0)))
}

function BellIcon(){
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10 21h4"/></svg>
}

function ArticleAlertSettings({edition=null}){
  const root=edition?.root||''
  const api=PUSH_API+'?edition='+(edition?.slug||'league-of-ordinary-gentlemen')
  const [state,setState]=useState('loading')
  const [message,setMessage]=useState('Checking this device…')
  const showDetail=['install','unsupported','denied','error'].includes(state)

  useEffect(()=>{
    let active=true
    const check=async()=>{
      const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true
      if(!standalone){if(active){setState('install');setMessage('Install this edition to receive iPhone alerts.')}return}
      if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){if(active){setState('unsupported');setMessage('Article alerts are not supported on this device.')}return}
      if(Notification.permission==='denied'){if(active){setState('denied');setMessage('Notifications are blocked in your device settings.')}return}
      try{
        const registration=await navigator.serviceWorker.register(root?root+'/sw.js':'/sw.js',{scope:root||'/',updateViaCache:'none'})
        const subscription=await registration.pushManager.getSubscription()
        if(active){setState(subscription?'subscribed':'available');setMessage(subscription?'Homepage story alerts are on.':'Get alerts for stories featured on the main page.')}
      }catch{
        if(active){setState('error');setMessage('Article alerts could not be checked.')}
      }
    }
    check()
    return()=>{active=false}
  },[])

  const enable=async()=>{
    setState('working')
    setMessage('Turning on homepage alerts…')
    try{
      const permission=await Notification.requestPermission()
      if(permission!=='granted'){
        setState(permission==='denied'?'denied':'available')
        setMessage(permission==='denied'?'Notifications are blocked in your device settings.':'Permission was not granted.')
        return
      }
      const registration=await navigator.serviceWorker.register(root?root+'/sw.js':'/sw.js',{scope:root||'/',updateViaCache:'none'})
      const keyResponse=await fetch(`${api}&action=key`,{cache:'no-store'})
      if(!keyResponse.ok) throw new Error('Public key unavailable')
      const {publicKey}=await keyResponse.json()
      const subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(publicKey)})
      const saveResponse=await fetch(`${api}&action=subscribe`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(subscription)})
      if(!saveResponse.ok){await subscription.unsubscribe();throw new Error('Subscription could not be saved')}
      setState('subscribed')
      setMessage('Homepage story alerts are on.')
    }catch{
      setState('error')
      setMessage('Could not turn on alerts. Please try again.')
    }
  }

  const disable=async()=>{
    setState('working')
    setMessage('Turning off homepage alerts…')
    try{
      const registration=await navigator.serviceWorker.register(root?root+'/sw.js':'/sw.js',{scope:root||'/',updateViaCache:'none'})
      const subscription=await registration.pushManager.getSubscription()
      if(subscription){
        await fetch(`${api}&action=subscribe`,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:subscription.endpoint})})
        await subscription.unsubscribe()
      }
      if('clearAppBadge' in navigator) await navigator.clearAppBadge()
      setState('available')
      setMessage('Get alerts for stories featured on the main page.')
    }catch{
      setState('error')
      setMessage('Could not update alerts. Please try again.')
    }
  }

  return <div className="notificationSetting" aria-live="polite">
    <div><b>Enable notifications</b>{showDetail&&<p>{message}</p>}</div>
    {state==='subscribed'
      ?<button type="button" onClick={disable} aria-label="Turn off notifications" role="switch" aria-checked="true"><span/></button>
      :<button type="button" onClick={enable} aria-label="Turn on notifications" role="switch" aria-checked="false" aria-busy={state==='working'} disabled={!['available','error'].includes(state)}><span/></button>}
  </div>
}

function NotificationCenter({edition=null}){
  const api=PUSH_API+'?edition='+(edition?.slug||'league-of-ordinary-gentlemen')
  const seenKey=NOTIFICATION_SEEN_KEY+'-'+(edition?.slug||'league-of-ordinary-gentlemen')
  const [open,setOpen]=useState(false)
  const [notifications,setNotifications]=useState([])
  const [loading,setLoading]=useState(true)
  const [unread,setUnread]=useState(false)

  useEffect(()=>{
    let active=true
    const load=()=>fetch(`${api}&action=notifications`,{cache:'no-store'})
        .then(response=>response.ok?response.json():Promise.reject())
        .then(({notifications:items=[]})=>{
          if(!active)return
          setNotifications(items)
          setUnread(Boolean(items[0]?.sent_at&&items[0].sent_at!==window.localStorage.getItem(seenKey)))
        })
        .catch(()=>{})
        .finally(()=>{if(active)setLoading(false)})
    const onMessage=event=>{if(event.data?.type==='article-push')load()}
    load()
    navigator.serviceWorker?.addEventListener('message',onMessage)
    return()=>{
      active=false
      navigator.serviceWorker?.removeEventListener('message',onMessage)
    }
  },[])

  const toggle=()=>{
    const next=!open
    setOpen(next)
    if(next&&notifications[0]?.sent_at){
      window.localStorage.setItem(seenKey,notifications[0].sent_at)
      setUnread(false)
      if('clearAppBadge' in navigator) navigator.clearAppBadge().catch(()=>{})
    }
  }

  return <div className={`articleAlerts ${open?'open':''}`}>
    <button className="articleAlertBell" type="button" onClick={toggle} aria-label="Notifications" aria-expanded={open}><BellIcon/>{unread&&<span className="unread"/>}</button>
    {open&&<aside className="articleAlertPanel" aria-live="polite">
      <div className="notificationPanelHead"><small>THE BRIEF • NOTIFICATIONS</small><b>Latest bulletins</b></div>
      <div className="notificationList">{loading
        ?<p>Checking the wire…</p>
        :notifications.length?notifications.map(item=><Link key={item.article_id} href={item.url} onClick={()=>setOpen(false)}><b>{item.title}</b><span>{item.body}</span></Link>)
        :<p>No bulletins yet. A rare moment of institutional restraint.</p>}
      </div>
    </aside>}
  </div>
}

function TabIcon({name}){
  const paths={
    Home:<><path d="M4 7.5 12 3l8 4.5v11A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5z"/><path d="M8 11h8M8 14h8M8 17h5"/></>,
    Scores:<><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 9h3v3H7zM14 9h3M14 12h3M7 16h10"/></>,
    Teams:<><path d="M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM15.8 10a2.4 2.4 0 1 0 0-4.8"/><path d="M3 19c.4-3.6 2.2-5.4 5.5-5.4S13.6 15.4 14 19M14.5 13.2c3.7-.2 5.8 1.7 6 5.8"/></>,
    Crates:<><path d="M4 7h16v13H4z"/><path d="M3 4h18v3H3zM9 11h6"/></>,
    More:<><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></>,
  }
  return <span className="appTabIcon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg></span>
}

function MoreMenuIcon({name}){
  const paths={
    Archive:<><path d="M4 7h16v13H4z"/><path d="M3 4h18v3H3zM9 11h6"/></>,
    Staff:<><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3.5 20c.3-4.2 2.2-6.2 5.5-6.2s5.2 2 5.5 6.2M15 14.2c3.4-.2 5.2 1.7 5.5 5.8"/></>,
    Corrections:<><path d="M6 3h9l3 3v15H6z"/><path d="M14 3v4h4M9 12l2 2 4-4M9 18h6"/></>,
  }
  return <span className="appMoreIcon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg></span>
}

function MobileAppNav(){
  const pathname=usePathname()
  const router=useRouter()
  const edition=editionForPath(pathname)
  const editionRoot=edition?.root||''
  const loog=isLoogSurface(pathname)
  const leagueNav=Boolean(editionRoot||loog)
  const homePath=editionRoot||(loog?LOOG_HOME:'/')
  const teamsPath=editionRoot?editionRoot+'/teams':'/teams'
  const archivePath=editionRoot+'/archive'
  const isCrates=pathname===archivePath||pathname.startsWith(archivePath+'/')
  const isEditionHome=pathname===homePath
  const isEditionTeams=leagueNav&&(pathname===teamsPath||pathname.startsWith(teamsPath+'/'))
  const [activeTab,setActiveTab]=useState(pathname==='/fantasy'?'fantasy':isCrates?'crates':isEditionTeams?'teams':pathname.includes('/matchups/')?'scores':['/staff','/archive','/corrections'].some(path=>pathname.startsWith(path))?'more':isEditionHome?'home':'detail')
  const [moreOpen,setMoreOpen]=useState(false)
  const [headerOnCulture,setHeaderOnCulture]=useState(false)
  const [compactNav,expandNav]=useCompactMobileNav(pathname,moreOpen)
  const [sundayLive,setSundayLive]=useState(false)
  const pendingScroll=useRef(null)
  useEffect(()=>{
    const nav=document.querySelector('.siteNav')
    const mobileHeader=document.querySelector('.appSectionHeader')
    const update=()=>{
      if(nav)document.documentElement.style.setProperty('--desktop-nav-height',`${nav.getBoundingClientRect().height}px`)
      if(mobileHeader)document.documentElement.style.setProperty('--mobile-header-height',`${mobileHeader.getBoundingClientRect().height}px`)
    }
    const observer=new ResizeObserver(update)
    update();if(nav)observer.observe(nav);if(mobileHeader)observer.observe(mobileHeader,{box:'border-box'})
    return()=>observer.disconnect()
  },[pathname])
  useEffect(()=>{
    let frame=0
    const update=()=>{
      frame=0
      const header=document.querySelector('.appSectionHeader')
      if(!header)return
      const boundary=header.getBoundingClientRect().bottom
      const culture=document.getElementById('culture')?.getBoundingClientRect()
      setHeaderOnCulture(Boolean(culture&&culture.top<boundary/2&&culture.bottom>boundary/2))
      if(!isEditionHome||innerWidth>760||document.documentElement.classList.contains('standaloneApp'))return
      const scores=document.getElementById('scores')?.getBoundingClientRect()
      const y=boundary+2
      const within=rect=>rect&&rect.top<=y&&rect.bottom>y
      setActiveTab(within(scores)?'scores':'home')
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)}
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    const resize=new ResizeObserver(schedule)
    resize.observe(document.body)
    schedule()
    return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)}
  },[pathname,isEditionHome])
  const tabFor=hash=>{
    if(pathname==='/fantasy') return 'fantasy'
    if(isCrates) return 'crates'
    if(isEditionTeams) return 'teams'
    if(pathname.includes('/matchups/')) return 'scores'
    if(['/staff','/archive','/corrections',...(editionRoot?[editionRoot+'/newsroom',editionRoot+'/archive']:[])].some(path=>pathname.startsWith(path))) return 'more'
    if(!isEditionHome) return document.querySelector('[data-app-section="culture"]')?'culture':'detail'
    if(hash==='#scores'||hash==='#week4'||hash==='#current-scores') return 'scores'
    return hash==='#culture'?'culture':'home'
  }
  const resetAppScroll=()=>window.scrollTo({top:0,left:0,behavior:'instant'})
  const scrollSection=id=>{
    pendingScroll.current?.()
    pendingScroll.current=scrollToSection(id==='week4'?'scores':id)
  }

  const activate=hash=>{
    const nextTab=tabFor(hash)
    setActiveTab(nextTab)
    document.documentElement.dataset.appTab=nextTab
    // pushState and replaceState need not update CSS :target. Give only the
    // requested LOOG archive section an exception to the standalone Home mask.
    const historical=pathname===LOOG_HOME&&hash.startsWith('#scores-week')
      ?document.getElementById(hash.slice(1)):null
    const marked=document.querySelector('[data-app-score-bookmark]')
    if(marked&&marked!==historical)marked.removeAttribute('data-app-score-bookmark')
    if(historical?.classList.contains('scoreSection'))historical.setAttribute('data-app-score-bookmark','')
    document.querySelectorAll('.siteNav a').forEach(link=>{
      const url=new URL(link.href,window.location.origin)
      const current=url.pathname===archivePath?isCrates:url.pathname===pathname&&url.hash===hash
      link.classList.toggle('active',current)
      if(current)link.setAttribute('aria-current',hash?'location':'page')
      else link.removeAttribute('aria-current')
    })
    return nextTab
  }

  useEffect(()=>{
    try{const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());const get=t=>parts.find(p=>p.type===t)?.value;setSundayLive(get('weekday')==='Sun'&&(Number(get('hour'))>12||(Number(get('hour'))===12&&Number(get('minute'))>=30)))}catch{}
    router.prefetch(homePath)
    if(leagueNav)router.prefetch(teamsPath)
    router.prefetch(archivePath)
    setMoreOpen(false)
    const preview=new URLSearchParams(window.location.search).get('app-preview')==='1'
    const standalone=preview||window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true
    document.documentElement.classList.toggle('standaloneApp',standalone)
    document.documentElement.classList.toggle('appPreview',preview)
    const priorRestoration=window.history.scrollRestoration
    window.history.scrollRestoration='manual'
    const scrollToLocation=()=>{
      expandNav()
      pendingScroll.current?.()
      const queryTab=new URLSearchParams(window.location.search).get('tab')
      const hash=window.location.hash||(isEditionHome&&['scores','culture'].includes(queryTab)?'#'+queryTab:'')
      activate(hash)
      if(standalone&&isEditionHome&&['','#scores','#culture'].includes(hash))resetAppScroll()
      else if(hash)scrollSection(hash.slice(1))
      else resetAppScroll()
    }
    scrollToLocation()
    const onNavClick=event=>{
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
      const link=event.target.closest?.('.siteNav a, .appMoreLinks a[data-section-link]')
      if(!link||link.target==='_blank')return
      const url=new URL(link.href,window.location.origin)
      if(url.origin!==window.location.origin||url.pathname!==homePath)return
      expandNav()
      setMoreOpen(false)
      event.preventDefault()
      if(!isEditionHome){router.push(url.pathname+url.search+url.hash,{scroll:false});return}
      pendingScroll.current?.()
      window.history.pushState(window.history.state,'',url.pathname+url.search+url.hash)
      activate(url.hash)
      if((standalone&&['','#scores','#culture'].includes(url.hash))||!url.hash)resetAppScroll()
      else scrollSection(url.hash.slice(1))
    }
    document.addEventListener('click',onNavClick,true)
    window.addEventListener('hashchange',scrollToLocation)
    window.addEventListener('popstate',scrollToLocation)
    return()=>{
      pendingScroll.current?.()
      document.removeEventListener('click',onNavClick,true)
      window.removeEventListener('hashchange',scrollToLocation)
      window.removeEventListener('popstate',scrollToLocation)
      window.history.scrollRestoration=priorRestoration
    }
  },[pathname,expandNav])

  const items=[
    {href:loog&&sundayLive?LOOG_HOME+'#live-desk':homePath,label:loog&&sundayLive?'Live':'Home',icon:'Home',tab:'home',hash:loog&&sundayLive?'#live-desk':undefined,active:activeTab==='home'||activeTab==='detail'},
    ...(leagueNav?[
      {href:homePath+'#scores',label:'Scores',tab:'scores',hash:'#scores',active:activeTab==='scores'},
      {href:teamsPath,label:'Teams',tab:'teams',active:activeTab==='teams'},
    ]:[]),
    {href:archivePath,label:'Crates',tab:'crates',active:activeTab==='crates'},
    ...(!leagueNav?[{href:'/fantasy',label:'Fantasy',icon:'Scores',tab:'fantasy',active:activeTab==='fantasy'}]:[]),
  ]
  const navigate=(event,item)=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    expandNav()
    event.preventDefault()
    setMoreOpen(false)
    pendingScroll.current?.()
    setActiveTab(item.tab)
    if(item.tab==='fantasy'){
      if(pathname==='/fantasy')resetAppScroll()
      else router.push('/fantasy')
      return
    }
    if(item.tab==='crates'){
      if(pathname===archivePath)resetAppScroll()
      else router.push(archivePath)
      return
    }
    if(item.tab==='teams'){
      if(isEditionTeams)resetAppScroll()
      else router.push(teamsPath)
      return
    }
    if(!isEditionHome){router.push(item.href,{scroll:false});return}
    window.history.pushState(window.history.state,'',item.href)
    activate(item.hash||'')
    const standalone=document.documentElement.classList.contains('standaloneApp')
    if(standalone||!item.hash)resetAppScroll()
    else scrollSection(item.hash.slice(1))
  }

  return <>
    <div className="appSectionHeader" data-surface={headerOnCulture?'culture':'paper'}><Link className="mobileBriefLogo" href={items[0].href} onClick={event=>navigate(event,items[0])} aria-label="The Brief home"><b>The</b><img src={headerOnCulture?'/icons/ordinary-brief-masthead-light.svg':'/icons/ordinary-brief-masthead.svg'} width="30" height="30" alt=""/><b>Brief</b></Link></div>
    {moreOpen&&<aside className="appMoreSheet" aria-label="More and settings">
      <div className="appMoreHead"><small>THE BRIEF</small><b>More</b><button type="button" onClick={()=>setMoreOpen(false)} aria-label="Close more menu">×</button></div>
      <div className="appSettings"><small>SETTINGS</small><ArticleAlertSettings edition={edition}/></div>
      <div className="appMoreLinks">{leagueNav&&<><Link href={homePath+"#league"} data-section-link><MoreMenuIcon name="Staff"/><span>The League</span></Link><Link href="/" prefetch={false}><MoreMenuIcon name="Staff"/><span>The Brief front page</span></Link><Link href="/fantasy" prefetch={false}><MoreMenuIcon name="Archive"/><span>Fantasy editions</span></Link></>}{editionRoot&&<><Link href={homePath+"#standings"} data-section-link><MoreMenuIcon name="Archive"/><span>Standings</span></Link><Link href={homePath+"#transactions"} data-section-link><MoreMenuIcon name="Archive"/><span>The Wire</span></Link>{LIVE_DESK_ENABLED&&<Link href={homePath+"#live-desk"} data-section-link><MoreMenuIcon name="Archive"/><span>Live Desk</span></Link>}</>}{editionRoot?<><Link href={editionRoot+"/newsroom"} onClick={()=>setMoreOpen(false)}><MoreMenuIcon name="Staff"/><span>{edition.name} newsroom</span></Link></>:<>
        <Link href="/staff"><MoreMenuIcon name="Staff"/><span>Staff</span></Link>
        <Link href="/corrections"><MoreMenuIcon name="Corrections"/><span>Corrections</span></Link></>}
      </div>
    </aside>}
    <nav className="appTabBar" data-compact={compactNav} data-active-tab={moreOpen?'more':['detail','culture'].includes(activeTab)?'home':activeTab} data-public-nav={!leagueNav} aria-label="App navigation">
      <span className="appTabGlider" aria-hidden="true"/>
      {items.map(item=><Link
      key={item.label}
      href={item.href}
      prefetch={item.tab==='fantasy'?false:undefined}
      className={item.active?'active':''}
      aria-current={item.active?'page':undefined}
      aria-label={item.label}
      onClick={event=>navigate(event,item)}
      ><TabIcon name={item.icon||item.label}/><span className="appTabLabel">{item.label}</span></Link>)}
      <button className={moreOpen?'active':''} type="button" aria-label="More" aria-expanded={moreOpen} onClick={()=>setMoreOpen(value=>!value)}><TabIcon name="More"/><span className="appTabLabel">More</span></button>
    </nav>
  </>
}

function PullToRefresh(){
  const indicatorRef=useRef(null)
  const router=useRouter()

  useEffect(()=>{
    const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true
    if(!standalone) return

    const indicator=indicatorRef.current
    let startY=0
    let distance=0
    let tracking=false
    const threshold=64

    const reset=()=>{
      tracking=false
      distance=0
      indicator.style.setProperty('--pull-distance','0px')
      indicator.classList.remove('visible','ready','refreshing')
    }
    const start=event=>{
      if(window.scrollY>0||event.touches.length!==1||(event.target instanceof Element&&event.target.closest('input,textarea,select,button'))) return
      startY=event.touches[0].clientY
      tracking=true
    }
    const move=event=>{
      if(!tracking) return
      const delta=event.touches[0].clientY-startY
      if(delta<=0){reset();return}
      event.preventDefault()
      distance=Math.min(92,delta*.52)
      indicator.style.setProperty('--pull-distance',`${distance}px`)
      indicator.classList.add('visible')
      indicator.classList.toggle('ready',distance>=threshold)
    }
    const end=()=>{
      if(!tracking) return
      tracking=false
      if(distance<threshold){reset();return}
      indicator.classList.remove('ready')
      indicator.classList.add('refreshing')
      indicator.style.setProperty('--pull-distance','46px')
      window.setTimeout(()=>{
        router.refresh()
        window.setTimeout(reset,520)
      },180)
    }

    document.addEventListener('touchstart',start,{passive:true})
    document.addEventListener('touchmove',move,{passive:false})
    document.addEventListener('touchend',end,{passive:true})
    document.addEventListener('touchcancel',reset,{passive:true})
    return()=>{
      document.removeEventListener('touchstart',start)
      document.removeEventListener('touchmove',move)
      document.removeEventListener('touchend',end)
      document.removeEventListener('touchcancel',reset)
    }
  },[])

  return <div className="pullRefresh" ref={indicatorRef} aria-hidden="true"><span/><b/></div>
}

function InstallPrompt({edition=null}){
  const dismissKey=edition?edition.slug+'-install-dismissed':DISMISS_KEY
  const appName=edition?edition.name:'The Brief'
  const installUrl=edition?'ordinarybrief.com'+edition.root:'ordinarybrief.com'
  const [installEvent,setInstallEvent]=useState(null)
  const [show,setShow]=useState(false)
  const [expanded,setExpanded]=useState(false)
  const [isIOS,setIsIOS]=useState(false)
  const [isSafari,setIsSafari]=useState(false)

  useEffect(()=>{
    const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true
    const mobile=window.matchMedia('(max-width: 760px)').matches
    const ios=/iphone|ipad|ipod/i.test(window.navigator.userAgent)
    const safari=/safari/i.test(window.navigator.userAgent)&&!/crios|fxios|edgios/i.test(window.navigator.userAgent)
    setIsIOS(ios)
    setIsSafari(safari)

    const dismissed=window.localStorage.getItem(dismissKey)==='true'
    if(!standalone&&mobile&&!dismissed&&ios) setShow(true)

    const captureInstall=(event)=>{
      event.preventDefault()
      setInstallEvent(event)
      if(!dismissed&&mobile) setShow(true)
    }
    window.addEventListener('beforeinstallprompt',captureInstall)
    return()=>window.removeEventListener('beforeinstallprompt',captureInstall)
  },[])

  const dismiss=()=>{
    window.localStorage.setItem(dismissKey,'true')
    setShow(false)
  }

  const install=async()=>{
    if(installEvent){
      await installEvent.prompt()
      const choice=await installEvent.userChoice
      if(choice.outcome==='accepted') setShow(false)
      setInstallEvent(null)
      return
    }
    setExpanded(value=>!value)
  }

  if(!show) return null

  return <aside className={`installPrompt ${expanded?'expanded':''}`} aria-label={`Install ${appName}`}>
    <button className="installDismiss" type="button" onClick={dismiss} aria-label="Dismiss app download message">×</button>
    <div className="installMark">{edition?edition.mark:'OB'}</div>
    <div className="installCopy">
      <b>{edition?'Install '+edition.name:'Download the Ordinary Brief app'}</b>
      <span>{edition?'Your league, scores and stories — straight from your home screen.':'Faster access, push alerts, and journalism without purpose — now with an icon.'}</span>
      {expanded&&<div className="installSteps">{isIOS
        ? isSafari
          ? <><span><i>1</i>Tap the <strong>Share</strong> button in Safari.</span><span><i>2</i>Choose <strong>Add to Home Screen</strong>.</span><span><i>3</i>Tap <strong>Add</strong>. {appName} will appear with your apps.</span></>
          : <><span><i>1</i>Open <strong>{installUrl}</strong> in Safari.</span><span><i>2</i>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</span><span><i>3</i>Tap <strong>Add</strong>. You're in.</span></>
        : <span>Use your browser's <strong>Install app</strong> option to add {appName}.</span>}</div>}
    </div>
    <button className="installAction" type="button" onClick={install}>{installEvent?'DOWNLOAD APP':expanded?'CLOSE':'DOWNLOAD APP'}</button>
  </aside>
}

export default function PwaShell(){
  const pathname=usePathname()
  const edition=editionForPath(pathname)
  useEffect(()=>{
    if(process.env.NODE_ENV==='production'&&'serviceWorker' in navigator){
      navigator.serviceWorker.register(edition?edition.root+'/sw.js':'/sw.js',{scope:edition?edition.root:'/',updateViaCache:'none'}).then(registration=>registration.update().catch(()=>{})).catch(()=>{})
    }
  },[edition?.slug])

  if(pathname.startsWith('/manage'))return null
  return <><ImageWarmup/><PullToRefresh/><InstallPrompt key={edition?.slug||'brief'} edition={edition}/><NotificationCenter key={edition?.slug||"brief"} edition={edition}/><MobileAppNav/></>
}
