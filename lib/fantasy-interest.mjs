import {createHash,createHmac,randomBytes} from 'node:crypto';
import {isIP} from 'node:net';
import {SITE_ORIGIN} from './public-sitemap.mjs';

const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store',...(status===429?{'Retry-After':'3600'}:{})}});
const problem=(status,message)=>reply({message},status);
const digest=token=>createHash('sha256').update(token).digest('hex');
const emailPattern=/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

async function readSmallJson(request){
 if(!request.body)return null;
 const reader=request.body.getReader(),decoder=new TextDecoder();
 let total=0,text='';
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   total+=value.byteLength;
   if(total>2048){await reader.cancel();return null;}
   text+=decoder.decode(value,{stream:true});
  }
  const value=JSON.parse(text+decoder.decode());
  return value&&typeof value==='object'&&!Array.isArray(value)?value:null;
 }catch{return null;}
}

export function fantasyInterestMode(env){
 if(env.VERCEL_ENV==='preview'||env.NODE_ENV==='development'||env.BRIEF_FANTASY_INTEREST_DEMO==='1'&&env.VERCEL_ENV!=='production')return 'demo';
 if(env.VERCEL_ENV==='production'&&env.BRIEF_FANTASY_INTEREST_ENABLED==='1')return 'live';
 return 'disabled';
}

export async function handleFantasyInterest(request,env=process.env,fetcher=fetch){
 const url=new URL(request.url);
 const host=request.headers.get('host')||url.host;
 const protocol=env.VERCEL==='1'?'https:':url.protocol;
 // Next can normalize the route Request URL to localhost internally. Compare
 // drafts with their actual ingress host; production only accepts the canonical site.
 const origin=env.VERCEL_ENV==='production'?SITE_ORIGIN:protocol+'//'+host;
 if(request.headers.get('origin')!==origin)return problem(403,'This form can only be submitted from The Brief.');
 if(!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return problem(415,'Use the signup form to send your response.');
 const mode=fantasyInterestMode(env);
 if(mode==='disabled')return problem(503,'Early access isn’t open yet.');
 const item=await readSmallJson(request);
 if(!item)return problem(400,'Use the signup form to send your response.');
 const isSignup=item.action==='signup';
 const email=isSignup&&typeof item.email==='string'?item.email.trim().toLowerCase():'';
 if(isSignup){
  if(item.website)return problem(400,'Use the signup form to send your response.');
  const [local]=email.split('@',1);
  if(email.length>254||local.length>64||local.startsWith('.')||local.endsWith('.')||local.includes('..')||!emailPattern.test(email))
   return problem(400,'Enter a valid email address.');
 }else if(item.action!=='answer'||typeof item.commissioner!=='boolean'||typeof item.token!=='string'||!/^[a-zA-Z0-9_-]{43}$/.test(item.token)){
  return problem(400,'Use the signup form to send your response.');
 }
 if(mode==='demo'&&isSignup&&!email.endsWith('@example.com'))
  return problem(400,'This staging demo only accepts @example.com addresses.');
 const token=isSignup?randomBytes(32).toString('base64url'):item.token;
 if(mode==='live'){
  const key=env.SUPABASE_SERVICE_ROLE_KEY;
  const db=env.SUPABASE_URL||env.NEXT_PUBLIC_SUPABASE_URL;
  const ip=(request.headers.get('x-vercel-forwarded-for')||'').trim();
  if(!key||!db||!isIP(ip))return problem(503,'Signups are temporarily unavailable. Please try again later.');
  const rateKey=createHmac('sha256',key).update('brief-fantasy-hour:'+Math.floor(Date.now()/3600000)+':'+ip).digest('hex');
  const payload={p_rate_key:rateKey,p_email:isSignup?email:null,p_token_hash:digest(token),p_commissioner:isSignup?null:item.commissioner};
  try{
   const response=await fetcher(new URL('/rest/v1/rpc/brief_fantasy_interest',db),{
    method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify(payload),cache:'no-store',signal:AbortSignal.timeout(5000),
   });
   if(response.ok){
    const result=await response.json();
    if(result==='limited')return problem(429,'Too many attempts. Please try again later.');
    if(result==='ok')return reply(isSignup?{token}:{saved:true});
   }
  }catch{} // Never log or echo addresses, tokens, database responses or credentials.
  return problem(503,'Signups are temporarily unavailable. Please try again later.');
 }
 return reply(isSignup?{token}:{saved:false});
}
