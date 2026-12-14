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
// Simulationsmodell (Illustration)
const sim=$('#sim');
if(sim){const st={r:.03,a:60};const loc=document.documentElement.lang==='de'?'de-DE':'en-GB';
 const draw=()=>{const lost=10*st.a,out=Math.floor((28800-lost)/150),good=Math.round(out*(1-st.r));
  $('#fpy').textContent=(100*(1-st.r)).toLocaleString(loc,{maximumFractionDigits:0})+'\u00a0%';$('#fpyb').style.width=(100*(1-st.r))+'%';
  $('#good').textContent=good;$('#goodb').style.width=(good/192*100)+'%';
  $('#lost').textContent=(lost/60).toLocaleString(loc,{maximumFractionDigits:1});$('#lostb').style.width=(lost/1800*100)+'%'};
 $$('[data-k]',sim).forEach(b=>b.addEventListener('click',()=>{st[b.dataset.k]=+b.dataset.v;$$(`[data-k="${b.dataset.k}"]`,sim).forEach(x=>x.setAttribute('aria-pressed',x===b));draw()}));draw()}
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
