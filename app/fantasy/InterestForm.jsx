'use client';
import {useState} from 'react';
import styles from './fantasy.module.css';

export default function InterestForm({preview}){
 const [stage,setStage]=useState('email'),[token,setToken]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function send(payload){
  setError('');setBusy(true);
  try{
   const response=await fetch('/api/fantasy-interest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const result=await response.json();
   if(!response.ok){setError(result.message||'Couldn’t save that. Please try again.');return;}
   if(payload.action==='signup'){setToken(result.token);setStage('question');}
   else setStage('done');
  }catch{setError('Couldn’t save that. Please try again.');}
  finally{setBusy(false);}
 }
 return <div className={styles.signup} aria-label="Fantasy early access">
  {stage==='email'?<form onSubmit={event=>{
   event.preventDefault();
   const fields=new FormData(event.currentTarget);
   send({action:'signup',email:fields.get('email'),website:fields.get('website')});
  }}>
   <h2>Get early access</h2>
   <label htmlFor="fantasy-interest-email">Email address</label>
   <div className={styles.inputRow}><input type="email" name="email" id="fantasy-interest-email" autoComplete="email" required maxLength={254} placeholder={preview?'commissioner@example.com':'you@example.com'} aria-describedby="fantasy-consent" readOnly={busy}/><button type="submit" disabled={busy}>{busy?'Joining…':'Get early access'}</button></div>
   <div hidden><label htmlFor="fantasy-website">Leave empty</label><input name="website" id="fantasy-website" tabIndex={-1} autoComplete="off"/></div>
   <p id="fantasy-consent">{preview?'Staging demo: use an @example.com address. No signups are stored here.':'We’ll only email you about The Brief Fantasy early access. No newsletter signup.'}</p>
  </form>:<>
   <h2>{preview?'Preview complete.':'You’re on the list.'}</h2>
   {stage==='question'?<>
    <p id="commissioner-question">Do you run a league? <span>(Optional)</span></p>
    <div className={styles.choices} role="group" aria-labelledby="commissioner-question">
     <button type="button" disabled={busy} onClick={()=>send({action:'answer',token,commissioner:true})}>Yes</button>
     <button type="button" disabled={busy} onClick={()=>send({action:'answer',token,commissioner:false})}>No</button>
     <button type="button" disabled={busy} className={styles.skip} onClick={()=>{setError('');setStage('done');}}>Skip</button>
    </div>
   </>:<p role="status">{preview?'No information was saved.':'Thanks. We’ll let you know when we’re ready.'}</p>}
  </>}
  {error&&<p className={styles.error} role="alert">{error}</p>}
 </div>;
}
