'use client';
import {useEffect,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {legacyLoogDestination} from '../../lib/public-front-routing.mjs';

export default function LegacyLeagueEntry(){
  const router=useRouter();
  const pending=useRef(null);
  useEffect(()=>{
    const sendToLeague=()=>{
      const target=legacyLoogDestination(window.location);
      if(!target||target===pending.current) return;
      pending.current=target;
      // Keep the same document until the league route is ready. A hard reload
      // abandons in-flight editorial prefetches in WebKit.
      router.replace(target,{scroll:false});
    };
    sendToLeague();
    window.addEventListener('hashchange',sendToLeague);
    return ()=>window.removeEventListener('hashchange',sendToLeague);
  },[router]);
  return null;
}
