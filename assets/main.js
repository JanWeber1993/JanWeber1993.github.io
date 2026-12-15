{
const reduceM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
// Farbschema
const tb=$('#theme');
if(tb)tb.addEventListener('click',()=>{const r=document.documentElement,cs=getComputedStyle(r).colorScheme;const cur=r.dataset.mode||(cs==='dark'||cs==='light'?cs:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));const n=cur==='dark'?'light':'dark';r.dataset.mode=n;store.set('theme',n)});
// Menü
const mb=$('#menu'),links=$('#links');
if(mb&&links){mb.addEventListener('click',()=>{const o=links.classList.toggle('open');mb.setAttribute('aria-expanded',o)});$$('a',links).forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');mb.setAttribute('aria-expanded','false')}))}
// Timeline-Filter
$$('.filt button').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.f;$$('.filt button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.tr').forEach(t=>{t.hidden=!(f==='all'||t.dataset.type===f)})}));
// Zeitstrahl: weiches Auf- und Zuklappen
const anim=(d,open)=>{const m=d.querySelector('.more');if(!m)return;if(reduceM){d.open=open;return}
 if(open){d.open=true;const h=m.scrollHeight;m.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:300,easing:'ease-out'})}
 else{const h=m.scrollHeight;const a=m.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:250,easing:'ease-in'});a.onfinish=()=>{d.open=false}}};
$$('.lanes.smooth details').forEach(d=>{d.removeAttribute('name');d.querySelector('summary').addEventListener('click',e=>{e.preventDefault();const willOpen=!d.open;if(willOpen)$$('.lanes.smooth details[open]').forEach(o=>{if(o!==d)anim(o,false)});anim(d,willOpen)})});
// Zeitstrahl: immer nur eine Station offen
$$('.lanes details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('.lanes details[open]').forEach(o=>{if(o!==d)o.open=false})}));
// Zeitstrahl-Detailfeld
const det=$('#tldet');
if(det){const mq=matchMedia('(max-width: 760px)'),lanes=$('.lanes');
 const place=b=>{if(mq.matches)b.insertAdjacentElement('afterend',det);else lanes.insertAdjacentElement('afterend',det)};
 $$('button.tc').forEach(b=>b.addEventListener('click',()=>{const i=b.dataset.i;$$('button.tc').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});$$('.tdp',det).forEach(p=>p.hidden=p.dataset.i!==i);place(b);if(mq.matches)det.scrollIntoView({block:'nearest',behavior:reduceM?'auto':'smooth'})}));
 const first=$('button.tc.on');if(first)place(first);mq.addEventListener('change',()=>{const a=$('button.tc.on');if(a)place(a)})}
// Kennzahlen zählen hoch
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduce&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,end=+el.dataset.n,suf=el.textContent.replace(/[0-9]/g,'');const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/900);el.textContent=Math.round(end*(1-(1-k)**3))+suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.6});$$('[data-n]').forEach(el=>io.observe(el))}
// Process Lab: vereinfachtes Szenariomodell einer Schicht (Illustration, keine realen Daten)
const lab=$('#lab');
if(lab){const de=document.documentElement.lang==='de',loc=de?'de-DE':'en-GB',nb=' ';
 const pc=de?nb+'%':'%',ref={r:3,a:60,e:10,c:150},ids={r:'lr',a:'la',e:'le',c:'lc'},unit={r:pc,a:nb+'s',e:'',c:nb+'s'};
 const T=de?{same:'wie Referenz',pp:nb+'Pp.',vs:' ggü. Referenz',min:nb+'min'}:{same:'same as reference',pp:nb+'pp',vs:' vs. reference',min:nb+'min'};
 const f=(n,d=0)=>n.toLocaleString(loc,{minimumFractionDigits:d,maximumFractionDigits:d});
 const dec=n=>Math.abs(n%1)>1e-9?1:0;
 const model=v=>{const down=v.e*v.a,gross=Math.floor(Math.max(0,28800-down)/v.c);return{fpy:100-v.r,good:Math.floor(gross*(1-v.r/100)),down:down/60}};
 const base=model(ref);
 const delta=(el,d,suf,goodUp)=>{const z=Math.abs(d)<1e-9;el.textContent=z?T.same:(d>0?'+':'−')+f(Math.abs(d),dec(d))+suf+T.vs;el.className=z?'':((d>0)===goodUp?'up':'dn')};
 const draw=()=>{const v={};for(const k in ids){v[k]=+$('#'+ids[k]).value;$('#'+ids[k]+'_o').textContent=f(v[k],dec(v[k]))+unit[k]}
  const m=model(v);
  $('#lfpy').textContent=f(m.fpy,dec(m.fpy))+pc;delta($('#lfpyd'),m.fpy-base.fpy,T.pp,true);
  $('#lgood').textContent=f(m.good);delta($('#lgoodd'),m.good-base.good,'',true);
  $('#ldown').textContent=f(m.down,dec(m.down))+T.min;delta($('#ldownd'),m.down-base.down,T.min,false);
  const sc=Math.max(base.good,m.good,1);$('#lbref').style.width=(100*base.good/sc)+'%';$('#lbsc').style.width=(100*m.good/sc)+'%';
  $('#lnref').textContent=f(base.good);$('#lnsc').textContent=f(m.good)};
 for(const k in ids)$('#'+ids[k]).addEventListener('input',draw);
 $('#lreset').addEventListener('click',()=>{for(const k in ids)$('#'+ids[k]).value=ref[k];draw()});
 draw()}
// Demonstrator „Assistenz statt Autopilot“: fiktive, vorbereitete Beispiele, kein KI-Modell
const demo=$('#demo');
if(demo){const de=document.documentElement.lang==='de';
 const X=de?{
  gap:['Spaltmaß am Beispielbauteil auffällig. Messwert 5,2 mm, Sollbereich 3,5–4,5 mm. Nachprüfung erforderlich.',[['Merkmal','Spaltmaß'],['Beobachtung','Messwert 5,2 mm'],['Sollbereich','3,5–4,5 mm'],['Abweichung','+0,7 mm über der Obergrenze'],['Nächster Schritt','Nachprüfung'],['Ursache','nicht ermittelt',1]]],
  con:['Steckverbindung bei Sichtprüfung auffällig, Verriegelung nicht eindeutig erkennbar. Funktionsprüfung nicht dokumentiert.',[['Merkmal','Steckverbindung'],['Beobachtung','Verriegelung nicht eindeutig erkennbar'],['Funktionsprüfung','nicht dokumentiert',1],['Nächster Schritt','Fachliche Klärung'],['Ursache','nicht ermittelt',1]]],
  vis:['Kleine Oberflächenauffälligkeit am Beispielteil. Position markiert, Bewertung offen.',[['Merkmal','Oberfläche'],['Beobachtung','Kleine Auffälligkeit, Position markiert'],['Bewertung','offen',1],['Nächster Schritt','Bewertung nach Prüfanforderung'],['Ursache','nicht ermittelt',1]]]}
 :{
  gap:['Gap at the example part out of range. Measured 5.2 mm, target range 3.5–4.5 mm. Re-check required.',[['Feature','Gap'],['Observation','Measured 5.2 mm'],['Target range','3.5–4.5 mm'],['Deviation','+0.7 mm above the upper limit'],['Next step','Re-check'],['Root cause','not established',1]]],
  con:['Connector conspicuous in visual inspection, locking not clearly visible. Functional check not documented.',[['Feature','Connector'],['Observation','Locking not clearly visible'],['Functional check','not documented',1],['Next step','Technical clarification'],['Root cause','not established',1]]],
  vis:['Small surface anomaly on the example part. Position marked, assessment open.',[['Feature','Surface'],['Observation','Small anomaly, position marked'],['Assessment','open',1],['Next step','Assess against inspection requirements'],['Root cause','not established',1]]]};
 const T=de?{none:'Noch kein Entwurf erstellt.',s0:'○ Zuerst den Entwurf erstellen',s1:'○ Entwurf erstellt · Abgleich durch einen Menschen ausstehend',s2:'✓ Abgleich bestätigt · keine automatische Bauteilfreigabe'}
  :{none:'No draft created yet.',s0:'○ Create the draft first',s1:'○ Draft created · human review pending',s2:'✓ Review confirmed · no automatic part release'};
 const sel=$('#dsel'),note=$('#dnote'),out=$('#ddraft'),ok=$('#dok'),st=$('#dstat');
 const status=(t,good)=>{st.textContent=t;st.classList.toggle('ok2',!!good)};
 const reset=()=>{note.textContent=X[sel.value][0];const p=document.createElement('p');p.className='dempty';p.textContent=T.none;out.replaceChildren(p);ok.checked=false;ok.disabled=true;status(T.s0)};
 $('#dgo').addEventListener('click',()=>{const dl=document.createElement('dl');dl.className='dfields';
  X[sel.value][1].forEach(([k,v,o],i)=>{const row=document.createElement('div');row.style.setProperty('--i',i);const dt=document.createElement('dt');dt.textContent=k;const dd=document.createElement('dd');dd.textContent=v;if(o)dd.className='open';row.append(dt,dd);dl.append(row)});
  out.replaceChildren(dl);ok.disabled=false;ok.checked=false;status(T.s1)});
 ok.addEventListener('change',()=>status(ok.checked?T.s2:T.s1,ok.checked));
 sel.addEventListener('change',reset);reset()}
// Kontaktformular: sendet die Nachricht über Web3Forms direkt an mein Postfach.
// Vorher wird die Absenderadresse geprüft: Schreibweise, Wegwerf-Anbieter und ob die Domain E-Mails empfangen kann.
const f=$('#cform');
if(f){
 const de=document.documentElement.lang==='de',to=f.dataset.to||'';
 const T=de?{fmt:'Bitte geben Sie eine gültige E-Mail-Adresse ein.',temp:'Bitte nutzen Sie Ihre reguläre E-Mail-Adresse, keine Wegwerf-Adresse.',dom:'An diese Adresse können keine E-Mails zugestellt werden. Bitte prüfen Sie die Schreibweise.',busy:'Wird gesendet …',ok:'Vielen Dank, Ihre Nachricht ist angekommen. Ich melde mich bei Ihnen unter ',fail:'Die Nachricht konnte gerade nicht gesendet werden. Bitte schreiben Sie mir direkt an '+to+'.',subj:'Portfolio-Kontakt'}
  :{fmt:'Please enter a valid email address.',temp:'Please use your regular email address, not a disposable one.',dom:'Emails cannot be delivered to this address. Please check the spelling.',busy:'Sending …',ok:'Thank you, your message has arrived. I will get back to you at ',fail:'Your message could not be sent right now. Please email me directly at '+to+'.',subj:'Portfolio contact (EN)'};
 const TEMP=new Set('mailinator.com guerrillamail.com guerrillamail.de guerrillamail.net sharklasers.com grr.la 10minutemail.com 10minutemail.net 10minemail.com temp-mail.org temp-mail.io tempmail.com tempmail.net tempmail.de tempmailo.com yopmail.com yopmail.fr yopmail.net trashmail.com trashmail.de trashmail.net trash-mail.com wegwerfmail.de wegwerfmail.net wegwerfemail.de einrot.com spambog.com spambog.de muellmail.com byom.de mytemp.email maildrop.cc getnada.com nada.email dispostable.com throwawaymail.com mohmal.com emailondeck.com fakeinbox.com mintemail.com mailnesia.com tempr.email discard.email minuteinbox.com spam4.me mailcatch.com burnermail.io'.split(' '));
 const RE=/^[^\s@"(),:;<>[\]\\]{1,64}@((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})$/i;
 const dns=(n,t)=>fetch('https://cloudflare-dns.com/dns-query?name='+encodeURIComponent(n)+'&type='+t,{headers:{Accept:'application/dns-json'}}).then(r=>{if(!r.ok)throw 0;return r.json()});
 const seen=new Map();
 const check=v=>{const m=RE.exec(String(v).trim());if(!m)return Promise.resolve('fmt');
  const d=m[1].toLowerCase();if([...TEMP].some(t=>d===t||d.endsWith('.'+t)))return Promise.resolve('temp');
  if(!seen.has(d))seen.set(d,dns(d,'MX').then(j=>{
   if(j.Status===3)return 'dom';                       // Domain existiert nicht
   if(j.Status!==0)return '';                          // Prüfung nicht möglich: nicht blockieren
   const mx=(j.Answer||[]).filter(a=>a.type===15);
   if(mx.length)return mx.every(a=>/^0\s+\.?$/.test(String(a.data).trim()))?'dom':'';  // "Null-MX": nimmt keine Mails an
   return dns(d,'A').then(k=>k.Status!==0||(k.Answer||[]).some(a=>a.type===1)?'':'dom')
  }).catch(()=>''));                                    // Prüfdienst nicht erreichbar: nicht blockieren
  return seen.get(d)};
 const mail=$('#cmail'),err=$('#cmailerr'),ok=$('#cok'),btn=$('button[type=submit]',f),t0=Date.now();
 const showErr=c=>{if(!err)return;err.textContent=c?T[c]:'';err.hidden=!c;mail.setAttribute('aria-invalid',c?'true':'false')};
 const say=(t,good)=>{ok.textContent=t;ok.classList.toggle('bad',!good);ok.hidden=false};
 if(mail){mail.addEventListener('blur',()=>{const v=mail.value;if(v.trim())check(v).then(c=>{if(mail.value===v)showErr(c)})});
  mail.addEventListener('input',()=>{if(err&&!err.hidden)showErr('')})}
 f.addEventListener('submit',e=>{e.preventDefault();ok.hidden=true;
  const d=new FormData(f);
  if(d.get('botcheck')||Date.now()-t0<3000){say(T.ok+d.get('email')+'.',true);f.reset();return}  // Bot-Falle: still verwerfen
  const label=btn.textContent;btn.disabled=true;btn.textContent=T.busy;
  const done=()=>{btn.disabled=false;btn.textContent=label};
  check(d.get('email')).then(c=>{
   if(c){done();showErr(c);mail.focus();return}
   const key=f.dataset.key,ep=f.dataset.endpoint;
   if(!key||!ep){done();say(T.fail,false);return}
   const body={access_key:key,subject:T.subj+': '+d.get('topic')+' – '+d.get('name'),from_name:'Portfolio Jan Weber',name:d.get('name'),email:d.get('email'),replyto:d.get('email'),topic:d.get('topic'),message:d.get('message')};
   return fetch(ep,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)})
    .then(r=>r.json().catch(()=>({})).then(j=>{if(!r.ok||j.success===false)throw 0}))
    .then(()=>{done();say(T.ok+d.get('email')+'.',true);showErr('');f.reset()},()=>{done();say(T.fail,false)})
  })})
}
// Lebenslauf-Download: auf einem normalen Webserver lädt der Link direkt herunter.
// In der Claude-Ansicht sind direkte Downloads gesperrt, dort läuft er über die Download-Funktion der Ansicht.
const cvs=$$('a[download]');
if(cvs.length&&window.claude&&typeof window.claude.use==='function'){
 const en=document.documentElement.lang!=='de';
 const ml=$('a[href^="mailto:"]'),mail=ml?ml.getAttribute('href').slice(7):'';
 const txt=en?{na:'Direct download is not available in this view. I am happy to send you my CV by email'+(mail?': '+mail:'.'),fail:'The download did not work. Please try again'+(mail?' or email me: '+mail:'.'),host:'Files cannot be saved here on this device. Please open the page in a browser or on a computer.'}
  :{na:'Der direkte Download ist in dieser Ansicht nicht möglich. Gern sende ich Ihnen meinen Lebenslauf per E-Mail'+(mail?': '+mail:'.'),fail:'Der Download hat nicht geklappt. Bitte versuchen Sie es erneut'+(mail?' oder schreiben Sie mir: '+mail:'.'),host:'Auf diesem Gerät kann die Datei hier nicht gespeichert werden. Bitte öffnen Sie die Seite im Browser oder am Computer.'};
 const fname=a=>a.getAttribute('download')||decodeURIComponent(a.pathname.split('/').pop());
 const pend=new Map(),got=new Map();
 const load=a=>{const u=a.href;if(!pend.has(u))pend.set(u,fetch(u).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.blob()}).then(b=>{got.set(u,b);return b}));return pend.get(u)};
 const dlP=window.claude.use('downloads').catch(()=>null);
 dlP.then(d=>{if(d)cvs.forEach(a=>load(a).catch(()=>{}))});
 const say=(a,t)=>{const box=a.closest('.btns')||a;let p=box.nextElementSibling;if(!p||!p.classList.contains('dlnote')){p=document.createElement('p');p.className='dlnote';p.setAttribute('role','status');box.insertAdjacentElement('afterend',p)}p.textContent=t};
 const clear=a=>{const box=a.closest('.btns')||a,p=box.nextElementSibling;if(p&&p.classList.contains('dlnote'))p.remove()};
 const save=(d,a,b)=>d.save({filename:fname(a),data:b}).then(()=>clear(a)).catch(err=>{const c=err&&err.code;if(c==='declined')return;say(a,c==='host_unavailable'?txt.host:txt.fail)});
 let dl;dlP.then(d=>{dl=d});
 cvs.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();
  const b=got.get(a.href);
  if(dl&&b){save(dl,a,b);return}
  dlP.then(d=>{if(!d){say(a,txt.na);return}return load(a).then(b=>save(d,a,b),()=>say(a,txt.fail))})}));
}
}
