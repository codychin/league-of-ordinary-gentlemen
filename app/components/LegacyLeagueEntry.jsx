'use client';
import {useEffect} from 'react';
import {legacyLoogDestination} from '../../lib/public-front-routing.mjs';

export default function LegacyLeagueEntry(){
  useEffect(()=>{
    const sendToLeague=()=>{
      const target=legacyLoogDestination(window.location);
      if(target) window.location.replace(target);
    };
    sendToLeague();
    window.addEventListener('hashchange',sendToLeague);
    return ()=>window.removeEventListener('hashchange',sendToLeague);
  },[]);
  return null;
}
