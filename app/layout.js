import './globals.css'
import './v2.css'
import './polish.css'
import './wire.css'
import './editorial-pass.css'
import './home-pass.css'
import './culture-pagination.css'
import './dossier.css'
import './matchups.css'
import './pwa.css'
import './staff.css'
import './culture-fixes.css'
import './share.css'
import './typography.css'
import './system-a.css'
import './mobile-parity.css'
import './reader-navigation.css'
import './selected-body.css'
import './immersive-lead.css'
import './desktop-league-editorial.css'
import './web-paper.css'
import './article-byline.css'
import PwaShell from './components/PwaShell'
import PageviewAnalytics from './components/PageviewAnalytics'
import {analyticsEnabled} from '../lib/web-analytics.mjs'

export const metadata={
  title:'The Brief of Ordinary Gentleman',
  description:'An independent sports publication. Columns, culture, investigations and the things sport takes too seriously.',
  applicationName:'The Brief',
  manifest:'/manifest.webmanifest',
  formatDetection:{telephone:false},
  appleWebApp:{capable:true,statusBarStyle:'default',title:'The Brief'},
  icons:{
    icon:[
      {url:'/icons/ordinary-brief-v3-32.png',sizes:'32x32',type:'image/png'},
      {url:'/icons/ordinary-brief-v3-192.png',sizes:'192x192',type:'image/png'},
      {url:'/icons/ordinary-brief-v3-512.png',sizes:'512x512',type:'image/png'},
    ],
    apple:[{url:'/icons/apple-touch-icon-v3.png',sizes:'180x180',type:'image/png'}],
  },
}

export const viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#ffffff'}

const standaloneBoot=`try{var q=new URLSearchParams(location.search),preview=q.get('app-preview')==='1';if(preview||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true){document.documentElement.classList.add('standaloneApp');if(preview)document.documentElement.classList.add('appPreview');var p=location.pathname,h=location.hash,t=q.get('tab'),root=['/sunday-crew','/doge'].find(function(r){return p===r||p.startsWith(r+'/')})||'',home=root||(p==='/loog'||p==='/teams'||p.startsWith('/teams/')||p.startsWith('/matchups/')?'/loog':'/'),teams=root+'/teams';document.documentElement.dataset.appTab=(p===root+'/archive'||p.startsWith(root+'/archive/'))?'crates':p.startsWith(teams)?'teams':p.includes('/matchups/')?'scores':p!==home?(['/staff','/archive','/corrections','/sunday-crew/newsroom','/sunday-crew/archive','/doge/newsroom','/doge/archive'].some(function(x){return p.startsWith(x)})?'more':'detail'):(h==='#scores'||h==='#week4'?'scores':h==='#culture'?'culture':t==='scores'||t==='culture'?t:'home')}}catch(e){}`

export default function RootLayout({children}){return <html lang="en"><head><script id="standalone-boot" dangerouslySetInnerHTML={{__html:standaloneBoot}}/></head><body>{children}<PwaShell/>{analyticsEnabled(process.env)&&<PageviewAnalytics/>}</body></html>}
