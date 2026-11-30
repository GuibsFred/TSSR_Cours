/* V206 — compteur global de navigateurs distincts. Aucun identifiant de compte ni adresse IP collectés par ce script. */
(()=>{'use strict';
const endpoint='https://oufajxuuoooncadbubvu.supabase.co';
const key='sb_publishable_HflBjuU2gTvO8MUhIoydWw_joDHg3jx';
const storageKey='tssr-stats-visitor';
let total=null, busy=false, done=false;
const format=new Intl.NumberFormat('fr-FR');
function display(){const el=document.getElementById('tssr-views');if(!el)return;const text=total===null?'—':format.format(total);if(el.textContent!==text)el.textContent=text;el.title=total===null?'Compteur partagé indisponible ou en attente':'Navigateurs distincts comptabilisés depuis activation du compteur partagé';}
async function rpc(name,body){const response=await fetch(endpoint+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!response.ok)throw new Error('HTTP '+response.status);const value=await response.json();if(value===null||!/^\d+$/.test(String(value))||!Number.isSafeInteger(Number(value)))throw new Error('Total invalide');return Number(value);}
function visitorId(){let id=localStorage.getItem(storageKey);if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)){id=crypto.randomUUID();localStorage.setItem(storageKey,id)}return id;}
async function refresh(){if(busy)return;busy=true;try{if(!done){let id=null;try{id=visitorId()}catch(e){/* Storage blocked: read total without creating a new visitor. */}if(id){total=await rpc('tssr_v206_register_visitor',{p_visitor_id:id});done=true;}else total=await rpc('tssr_v206_visitor_count',{});}else total=await rpc('tssr_v206_visitor_count',{});}catch(e){console.warn('TSSR compteur partagé :',e.message);}finally{busy=false;display();}}
function start(){const view=document.getElementById('view');if(!view)return;new MutationObserver(display).observe(view,{childList:true});display();refresh();window.addEventListener('focus',refresh);window.addEventListener('online',refresh);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
