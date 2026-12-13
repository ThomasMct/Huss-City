// GitHub Pages display only. No local connections, no writer credentials.
function initPublicStream(){
 const info=$('publicStatus');const idle=JSON.parse(JSON.stringify(state));let lastSeen=0,live=false;
 function waiting(msg){info.textContent=msg;info.hidden=false;if(live){state=JSON.parse(JSON.stringify(idle));cars.clear();render();live=false}}
 const q=new URLSearchParams(location.search||location.hash.slice(1));const db=(q.get('db')||'').replace(/\/$/,'');const room=q.get('room')||'';
 if(!/^https:\/\/[a-z0-9][a-z0-9-]*\.(?:firebaseio\.com|(?:[a-z0-9-]+\.)?firebasedatabase\.app)$/.test(db)||!/^[a-zA-Z0-9_-]{24,64}$/.test(room)){
  waiting('En attente de configuration — copie le lien HTTPS complet depuis le centre de contrôle.');return;
 }
 function receive(value){try{
  if(value===null){waiting('Diffusion en attente…');lastSeen=0;return}
  if(typeof value!=='string')throw Error('format');const data=JSON.parse(value),s=data.state;
  if(!s||typeof s.who!=='string'||!Array.isArray(s.waiting)||!Array.isArray(s.donors)||!Number.isFinite(s.likes)||!Number.isFinite(s.goal)||!Number.isFinite(data.sentAt))throw Error('format');
  if(Date.now()-data.sentAt>20000){waiting('Centre de contrôle hors ligne — en attente de reprise.');return}
  // Render the state from the writer, filling any absent optional properties.
  state={...idle,...s};render();lastSeen=Date.now();live=true;info.hidden=true;
 }catch(e){waiting('Données du stream invalides — en attente de reprise.')}}
 const url=db+'/husscity/'+room+'.json';
 // The relay writes one JSON string at the root, so Firebase sends root PUT events.
 if(typeof EventSource==='function'){
  const es=new EventSource(url);es.addEventListener('put',ev=>{try{let v=JSON.parse(ev.data);if(v.path==='/')receive(v.data)}catch{}});es.addEventListener('cancel',()=>waiting('Accès Firebase refusé — vérifie les règles.'));es.onerror=()=>{if(!live)waiting('Connexion Firebase en attente…')};
 }else{let busy=false;async function poll(){if(busy)return;busy=true;try{let r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error();receive(await r.json())}catch{if(!live)waiting('Connexion Firebase en attente…')}finally{busy=false}}poll();setInterval(poll,700)}
 setInterval(()=>{if(live&&Date.now()-lastSeen>20000)waiting('Centre de contrôle hors ligne — en attente de reprise.')},1000);
}
