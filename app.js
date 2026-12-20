
const K='lifedash.v1';
let S={};
S=Object.assign({prio:['','',''],tasks:[],notes:'',habits:[{id:1,n:'Étudier',h:{}},{id:2,n:'Bouger',h:{}},{id:3,n:'Boire assez',h:{}}],ci:{},subs:[],sport:[],tx:[],budget:0,theme:'',meals:[],foods6:[],water:{},goals:{kcal:2500,p:150,w:2000,study:240},journal:[],events:[],sp:{lib:[],prog:[],logs:[],live:null,last:0,tgt:{},body:[],meas:[],rec:{},cardio:[],inj:[],mob:[],rest:{},mt:{},set:{rest:120,deload:6,target:10,wgoal:0,dl:false,lastDl:''}},ag:{cals:[],evs:[],tpls:[],per:[],imps:[]},fin7:{month:'',from:'',base:null,baseIds:[],reserve:0,wishes:[]}},S);

const T=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const days=n=>Array.from({length:n},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return T(d)});
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const id=()=>Date.now()+Math.floor(Math.random()*1000);
const eur=n=>(+n||0).toLocaleString('fr-BE',{style:'currency',currency:'EUR'});
const v=i=>document.getElementById(i)?.value??'';
const sum=a=>a.reduce((x,y)=>x+y,0);
const avg=a=>a.length?sum(a)/a.length:0;
const rm=(w,r)=>Math.round(w*(1+r/30));
const bar=p=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></div>`;
const DEF=JSON.stringify(S);const mergeS=o=>{S=Object.assign(JSON.parse(DEF),o)};const applyTheme=()=>{if(S.theme)document.documentElement.dataset.theme=S.theme};
let cur='home',wipe=false,tm={run:false,sec:0,sub:'',t:null};
const tabs=[['home','🏠','Accueil'],['study','📚','Études'],['sport','🏋️','Sport'],['money','💶','Finances'],['week','📊','Bilan'],['data','⚙️','Données']];
const mi=()=>{const m=T().slice(0,7);return S.tx.filter(x=>x.date.startsWith(m))};

const V={
home(){const t=T(),c=S.ci[t]||{},open=S.tasks.filter(x=>!x.done).length;
const study=sum(S.subs.flatMap(s=>(s.log||[]).filter(l=>l.d==t).map(l=>l.m)));
const last=S.sport.length?S.sport.map(x=>x.date).sort().pop():null;
return `<h1>Bonjour 👋</h1><div class="sub">${new Date().toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
<div class="grid">
<div class="card"><h2>Mes 3 priorités</h2>${[0,1,2].map(i=>`<input data-f="p${i}" value="${e(S.prio[i])}" placeholder="Priorité ${i+1}">`).join('')}</div>
<div class="card"><h2>Comment je vais</h2>
<label class="mu">Humeur : ${c.mood||'–'}/5</label><input type="range" min="1" max="5" data-f="mood" value="${c.mood||3}">
<label class="mu">Énergie : ${c.energy||'–'}/5</label><input type="range" min="1" max="5" data-f="energy" value="${c.energy||3}">
<label class="mu">Sommeil (heures)</label><input type="number" step="0.5" min="0" max="14" data-f="sleep" value="${c.sleep??''}"></div>
<div class="card"><h2>Tâches (${open} à faire)</h2><div class="row"><input id="nt" placeholder="Nouvelle tâche"><button class="b f0" data-a="addtask">+</button></div>
${S.tasks.map(x=>`<div class="li"><input type="checkbox" ${x.done?'checked':''} data-a="tt" data-i="${+x.id||0}"><span style="${x.done?'opacity:.5;text-decoration:line-through':''}">${e(x.t)}</span><button class="x" data-a="dt" data-i="${+x.id||0}">×</button></div>`).join('')||'<div class="mu">Rien à faire pour l’instant.</div>'}</div>
<div class="card"><h2>Habitudes</h2>${S.habits.map(h=>`<div class="li"><input type="checkbox" ${h.h[t]?'checked':''} data-a="hb" data-i="${+h.id||0}"><span>${e(h.n)}</span><div class="dots">${days(7).reverse().map(d=>`<i class="${h.h[d]?'on':''}"></i>`).join('')}</div></div>`).join('')}
<div class="mu" style="margin-top:8px">Les jours sans point ne sont pas des échecs, juste des jours sans trace.</div></div>
<div class="card" data-go="study"><h2>Études aujourd’hui</h2><div class="big">${Math.round(study)} min</div><div class="mu">${S.subs.length} matière(s) suivie(s)</div></div>
<div class="card" data-go="sport"><h2>Sport</h2><div>${last?'Dernière séance : '+last:'Aucune séance enregistrée'}</div></div>
<div class="card" data-go="money"><h2>Dépenses récentes</h2>${S.tx.slice(-3).reverse().map(x=>`<div class="li"><span>${e(x.label)}</span><b>${eur(x.amt)}</b></div>`).join('')||'<div class="mu">Aucune dépense.</div>'}</div>
<div class="card"><h2>Notes rapides</h2><textarea data-f="notes" placeholder="Écris ici…">${e(S.notes)}</textarea></div></div>`},
study(){const m=Math.floor(tm.sec/60),s=tm.sec%60;
return `<h1>Études</h1><div class="sub">Matières, progression et minuteur</div><div class="grid">
<div class="card"><h2>Minuteur de concentration</h2><div class="tm" id="tmv">${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}</div>
<select id="tsub">${S.subs.map(x=>`<option value="${x.id}" ${tm.sub==x.id?'selected':''}>${e(x.n)}</option>`).join('')||'<option value="">Ajoute d’abord une matière</option>'}</select>
<div class="row"><button class="b" data-a="timer">${tm.run?'Arrêter et enregistrer':'Démarrer'}</button></div><div class="mu">Le temps est ajouté à la matière choisie.</div></div>
<div class="card"><h2>Nouvelle matière</h2><input id="sn" placeholder="Nom"><div class="row"><input id="sc" type="number" min="1" placeholder="Chapitres"><select id="sd"><option value="1">Facile</option><option value="2" selected>Moyen</option><option value="3">Difficile</option></select></div><label class="mu">Date de l’examen</label><input id="se" type="date"><button class="b" data-a="addsub">Ajouter</button></div>
${S.subs.map(x=>{const left=x.ch-x.done,dl=x.ex?Math.ceil((new Date(x.ex)-new Date(T()))/864e5):null;
return `<div class="card"><div class="row"><h2 style="margin:0">${e(x.n)}</h2><button class="x f0" data-a="delsub" data-i="${+x.id||0}">×</button></div>
${bar(x.ch?x.done/x.ch*100:0)}<div class="mu">${x.done}/${x.ch} chapitres · ${(x.spent/60).toFixed(1)} h · difficulté ${x.diff}/3</div>
${dl!==null?`<div class="mu">Examen dans ${dl} jour(s)${dl>0&&left>0?` · environ ${(left/dl).toFixed(1)} chapitre(s) par jour`:''}</div>`:''}
<div class="row" style="margin-top:6px"><button class="b s" data-a="chap" data-i="${+x.id||0}" data-n="1">+ chapitre</button><button class="b s" data-a="chap" data-i="${+x.id||0}" data-n="-1">− chapitre</button></div></div>`}).join('')}
</div>`},
sport(){const ex=[...new Set(S.sport.map(x=>x.ex))],t=T();
return `<h1>Sport</h1><div class="sub">Séries, charges et progression</div><div class="grid">
<div class="card"><h2>Ajouter une série</h2><input id="ex" list="exl" placeholder="Exercice" value=""><datalist id="exl">${ex.map(x=>`<option value="${e(x)}">`).join('')}</datalist>
<div class="row"><input id="kg" type="number" step="0.5" placeholder="kg"><input id="rp" type="number" placeholder="Reps"><input id="ri" type="number" placeholder="RIR"></div>
<div id="hint" class="mu"></div><input id="pain" placeholder="Sensation ou douleur (facultatif)"><button class="b" data-a="addset">Enregistrer</button></div>
<div class="card"><h2>Aujourd’hui</h2>${S.sport.filter(x=>x.date==t).map(x=>`<div class="li"><span>${e(x.ex)} : ${x.kg} kg × ${x.rp} (RIR ${x.ri})${x.note?' · '+e(x.note):''}</span><button class="x" data-a="delset" data-i="${+x.id||0}">×</button></div>`).join('')||'<div class="mu">Pas encore de série aujourd’hui.</div>'}</div>
<div class="card"><h2>Records estimés (1RM)</h2>${ex.map(n=>{const b=Math.max(...S.sport.filter(x=>x.ex==n).map(x=>rm(x.kg,x.rp)));return `<div class="li"><span>${e(n)}</span><b>${b} kg</b></div>`}).join('')||'<div class="mu">Aucune donnée.</div>'}<div class="mu">Estimation par la formule d’Epley, à prendre comme indication.</div></div></div>`},
money(){const m=mi(),ex=m.filter(x=>x.type=='d'),inc=sum(m.filter(x=>x.type=='r').map(x=>x.amt)),dep=sum(ex.map(x=>x.amt)),cats={};
ex.forEach(x=>cats[x.cat||'Autre']=(cats[x.cat||'Autre']||0)+x.amt);
return `<h1>Finances</h1><div class="sub">Ce mois-ci</div><div class="grid">
<div class="card"><h2>Ajouter</h2><select id="tt"><option value="d">Dépense</option><option value="r">Revenu</option></select><input id="tl" placeholder="Libellé"><div class="row"><input id="ta" type="number" step="0.01" placeholder="Montant (€)"><input id="tc" placeholder="Catégorie"></div><button class="b" data-a="addtx">Ajouter</button></div>
<div class="card"><h2>Budget mensuel</h2><input type="number" data-f="budget" value="${S.budget||''}" placeholder="Budget (€)">${S.budget?bar(dep/S.budget*100):''}
<div class="stats"><div><div class="mu">Dépensé</div><b>${eur(dep)}</b></div><div><div class="mu">Revenus</div><b>${eur(inc)}</b></div><div><div class="mu">Reste du budget</div><b>${S.budget?eur(S.budget-dep):'–'}</b></div><div><div class="mu">Solde du mois</div><b>${eur(inc-dep)}</b></div></div></div>
<div class="card"><h2>Par catégorie</h2>${Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([k,x])=>`<div class="mu">${e(k)} · ${eur(x)}</div>${bar(x/dep*100)}`).join('')||'<div class="mu">Aucune dépense ce mois-ci.</div>'}</div>
<div class="card"><h2>Mouvements</h2>${S.tx.slice(-12).reverse().map(x=>`<div class="li"><span>${e(x.label)}<div class="mu">${x.date} · ${e(x.cat||'')}</div></span><b style="color:${x.type=='r'?'var(--g)':'inherit'}">${x.type=='r'?'+':'−'}${eur(x.amt)}</b><button class="x" data-a="deltx" data-i="${+x.id||0}">×</button></div>`).join('')||'<div class="mu">Rien pour l’instant.</div>'}</div></div>`},
week(){const d=days(7),sl=d.map(x=>S.ci[x]?.sleep).filter(x=>typeof x==='number'&&Number.isFinite(x)),mo=d.map(x=>S.ci[x]?.mood).filter(x=>x),en=d.map(x=>S.ci[x]?.energy).filter(x=>x);
const st=sum(S.subs.flatMap(s=>(s.log||[]).filter(l=>d.includes(l.d)).map(l=>l.m)));
const ss=new Set(S.sport.filter(x=>d.includes(x.date)).map(x=>x.date)).size;
const sp=sum(S.tx.filter(x=>d.includes(x.date)&&x.type=='d').map(x=>x.amt));
const hb=sum(S.habits.map(h=>d.filter(x=>h.h[x]).length));
const f=x=>x.length?avg(x).toFixed(1):'–';
return `<h1>Bilan de la semaine</h1><div class="sub">7 derniers jours, calculé à partir de tes données</div><div class="card"><div class="stats">
<div><div class="mu">Études</div><div class="big">${(st/60).toFixed(1)} h</div></div><div><div class="mu">Jours de sport</div><div class="big">${ss}</div></div>
<div><div class="mu">Dépenses</div><div class="big">${eur(sp)}</div></div><div><div class="mu">Sommeil moyen</div><div class="big">${f(sl)} h</div></div>
<div><div class="mu">Humeur moyenne</div><div class="big">${f(mo)}/5</div></div><div><div class="mu">Énergie moyenne</div><div class="big">${f(en)}/5</div></div>
<div><div class="mu">Habitudes cochées</div><div class="big">${hb}</div></div><div><div class="mu">Tâches restantes</div><div class="big">${S.tasks.filter(x=>!x.done).length}</div></div></div>
<p class="mu">Ce sont des constats descriptifs : ils n’indiquent pas de cause et ne remplacent pas un avis médical.</p></div>`},
data(){return `<h1>Données</h1><div class="sub">Tout reste dans ce navigateur</div><div class="grid">
<div class="card"><h2>Exporter / restaurer</h2><button class="b s" data-a="exp">Afficher la sauvegarde</button><textarea id="bk" placeholder="Colle ici une sauvegarde pour la restaurer"></textarea><button class="b" data-a="imp">Restaurer</button></div>
<div class="card"><h2>Démonstration</h2><div class="row"><button class="b s" data-a="demo">Charger</button><button class="b s" data-a="undemo">Retirer</button></div><h2 style="margin-top:16px">Apparence</h2><button class="b s" data-a="theme">Changer clair / sombre</button></div>
<div class="card"><h2>Supprimer</h2><button class="b d" data-a="wipe">${wipe?'Confirmer la suppression définitive':'Tout supprimer'}</button></div></div>`}};

function render(){document.body.dataset.v=cur;document.getElementById('nav').innerHTML=tabs.map(t=>`<button class="${cur==t[0]?'on':''}" data-go="${t[0]}"><b>${t[1]}</b>${t[2]}</button>`).join('');document.getElementById('main').innerHTML=V[cur]();hint()}
function hint(){const h=document.getElementById('hint'),n=v('ex');if(!h)return;const l=S.sport.filter(x=>x.ex==n&&x.date<T()).slice(-1)[0];
if(l){h.textContent=`Dernière fois : ${l.kg} kg × ${l.rp} (RIR ${l.ri}). Suggestion, à toi de voir : ${l.ri>=2?'+2,5 kg possible':'même charge'}.`}else h.textContent=''}
document.addEventListener('input',x=>{if(x.target.id=='ex')hint()});
document.addEventListener('change',x=>{const t=x.target,f=t.dataset.f;if(!f)return;const c=T();
if(f[0]=='p'&&f.length==2)S.prio[+f[1]]=t.value;else if(f=='notes')S.notes=t.value;else if(f=='budget'){S.budget=+t.value||0;sv();return render()}
else{(S.ci[c]=S.ci[c]||{})[f]=+t.value;if(f!='sleep'){const l=t.previousElementSibling;if(l)l.textContent=(f=='mood'?'Humeur':'Énergie')+' : '+t.value+'/5'}}sv()});
function tick(){tm.sec++;const el=document.getElementById('tmv');if(el)el.textContent=String(Math.floor(tm.sec/60)).padStart(2,'0')+':'+String(tm.sec%60).padStart(2,'0')}
document.addEventListener('click',x=>{const g=x.target.closest('[data-go]');if(g){cur=g.dataset.go;wipe=false;return render()}
const b=x.target.closest('[data-a]');if(!b||b.dataset.a[0]=='_')return;const a=b.dataset.a,i=+b.dataset.i,t=T();
if(a=='addtask'&&v('nt').trim())S.tasks.push({id:id(),t:v('nt').trim(),done:0});
else if(a=='tt'){const k=S.tasks.find(y=>y.id==i);k.done=k.done?0:1}
else if(a=='dt')S.tasks=S.tasks.filter(y=>y.id!=i);
else if(a=='hb'){const h=S.habits.find(y=>y.id==i);h.h[t]?delete h.h[t]:h.h[t]=1}
else if(a=='addsub'&&v('sn').trim()&&+v('sc')>0)S.subs.push({id:id(),n:v('sn').trim(),ch:+v('sc'),done:0,diff:+v('sd'),ex:v('se'),spent:0,log:[]});
else if(a=='delsub')S.subs=S.subs.filter(y=>y.id!=i);
else if(a=='chap'){const s=S.subs.find(y=>y.id==i);s.done=Math.max(0,Math.min(s.ch,s.done+ +b.dataset.n))}
else if(a=='timer'){if(tm.run){clearInterval(tm.t);tm.run=false;const s=S.subs.find(y=>y.id==v('tsub'));const m=Math.round(tm.sec/60*10)/10;if(s&&m>0){s.spent+=m;s.log.push({d:t,m})}tm.sec=0}else if(v('tsub')){tm.sub=v('tsub');tm.run=true;tm.t=setInterval(tick,1000)}}
else if(a=='addset'&&v('ex').trim()&&+v('kg')>=0&&+v('rp')>0)S.sport.push({id:id(),date:t,ex:v('ex').trim(),kg:+v('kg'),rp:+v('rp'),ri:+v('ri')||0,note:v('pain').trim()});
else if(a=='delset')S.sport=S.sport.filter(y=>y.id!=i);
else if(a=='addtx'&&v('tl').trim()&&+v('ta')>0)S.tx.push({id:id(),date:t,type:v('tt'),label:v('tl').trim(),amt:+v('ta'),cat:v('tc').trim()});
else if(a=='deltx')S.tx=S.tx.filter(y=>y.id!=i);
else if(a=='exp'){document.getElementById('bk').value=JSON.stringify(S);return}
else if(a=='imp'){try{const o=JSON.parse(v('bk'));if(o&&typeof o=='object'){S=Object.assign(S,o)}else throw 0}catch(_){document.getElementById('bk').value='';document.getElementById('bk').placeholder='Sauvegarde invalide.';return}}
else if(a=='demo'){const d=days(3);S.tasks.push({id:id(),t:'Relire le chapitre 2',done:0,demo:1});S.subs.push({id:id(),n:'Anatomie (démo)',ch:10,done:4,diff:3,ex:'',spent:120,log:[{d:t,m:45}],demo:1});
S.sport.push({id:id(),date:d[1],ex:'Squat',kg:60,rp:8,ri:2,note:'',demo:1});S.tx.push({id:id(),date:t,type:'d',label:'Courses',amt:42.5,cat:'Alimentation',demo:1},{id:id(),date:t,type:'r',label:'Job étudiant',amt:300,cat:'Revenus',demo:1})}
else if(a=='undemo'){['tasks','subs','sport','tx'].forEach(k=>S[k]=S[k].filter(y=>!y.demo))}
else if(a=='theme'){S.theme=document.documentElement.dataset.theme=='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches)?'light':'dark';document.documentElement.dataset.theme=S.theme}
else if(a=='wipe'){if(!wipe){wipe=true;return render()}try{localStorage.removeItem(K)}catch(_){}S={prio:['','',''],tasks:[],notes:'',habits:[{id:1,n:'Étudier',h:{}},{id:2,n:'Bouger',h:{}},{id:3,n:'Boire assez',h:{}}],ci:{},subs:[],sport:[],tx:[],budget:0,theme:S.theme};wipe=false}
sv();render()});
if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}

/* ===== v2 : stockage IndexedDB, chiffrement, sauvegardes ===== */
const PBK=600000,te=new TextEncoder(),td=new TextDecoder(),SCH={tasks:{id:'n',t:'s'},subs:{id:'n',n:'s',ch:'n',done:'n',diff:'n',spent:'n'},sport:{id:'n',date:'s',ex:'s',kg:'n',rp:'n',ri:'n'},tx:{id:'n',date:'s',type:'s',label:'s',amt:'n'},habits:{id:'n',n:'s'}};
let idb,KEY=null,SN=[],MSG='',PREF={lockMin:5},last=Date.now(),locked=false,armed=false,cf='',PERS=null,st;
try{navigator.storage?.persisted?.().then(p=>PERS=p)}catch(_){}
const b64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
async function derive(p,salt,it){const m=await crypto.subtle.importKey('raw',te.encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function enc(k,t){const iv=rnd(12);return{iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(t)))}}
const dec=async(k,o)=>td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(o.iv)},k,ub(o.ct)));
const sha=async t=>b64(await crypto.subtle.digest('SHA-256',te.encode(t)));
const idbOpen=()=>new Promise((ok,ko)=>{const r=indexedDB.open('lifedash',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('snaps',{keyPath:'t'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const rq=(s,m,f)=>new Promise((ok,ko)=>{const t=idb.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error)});
const kvGet=k=>rq('kv','readonly',o=>o.get(k)),kvSet=(k,v)=>rq('kv','readwrite',o=>o.put(v,k));
const say=t=>{MSG=t;const m=document.getElementById('msg');if(m)m.textContent=t};
const fatal=m=>{document.getElementById('nav').innerHTML='';document.getElementById('main').innerHTML='<div class="card"><h2>Problème de stockage</h2><p>'+e(m)+'</p></div>'};
const sv=()=>{clearTimeout(st);st=setTimeout(flush,120)};
let writeQueue7=Promise.resolve();async function flush(){if(!idb||locked)return;const j=JSON.stringify(S),key=KEY;writeQueue7=writeQueue7.catch(()=>{}).then(async()=>{try{await kvSet('data',key?{v:2,enc:1,...await enc(key,j)}:{v:2,enc:0,json:j})}catch(x){say('Échec de l’enregistrement : exporte une sauvegarde dès que possible.')}});return writeQueue7}
async function loadSn(){SN=(await rq('snaps','readonly',o=>o.getAll())).sort((a,b)=>b.t-a.t)}
async function snap(label){const j=JSON.stringify(S),r={t:Date.now(),label};if(KEY)Object.assign(r,{enc:1},await enc(KEY,j));else r.json=j;await rq('snaps','readwrite',o=>o.put(r));const ks=await rq('snaps','readonly',o=>o.getAllKeys());for(const k of ks.sort((a,b)=>b-a).slice(8))await rq('snaps','readwrite',o=>o.delete(k));await loadSn()}
function clean(o){if(!o||typeof o!='object'||Array.isArray(o))throw new Error('Format invalide.');const d=JSON.parse(DEF),r={};
for(const k in d){if(!(k in o))continue;const a=o[k],b=d[k];if(a===null||(Array.isArray(b)?!Array.isArray(a):typeof a!=typeof b))throw new Error('Champ invalide : '+k);r[k]=a}
for(const k in SCH)for(const it of r[k]||[]){if(!it||typeof it!='object')throw new Error('Entrée invalide dans « '+k+' ».');for(const f in SCH[k])if(!(k==='meals'&&['kcal','p','g','l'].includes(f)&&it[f]===null)&&typeof it[f]!=(SCH[k][f]=='n'?'number':'string'))throw new Error('Entrée invalide dans « '+k+' ».')}
if(!(r.prio||[]).every(s=>typeof s=='string'))throw new Error('Priorités invalides.');return r}
async function boot(){applyTheme();
try{idb=await idbOpen()}catch(x){return fatal('Le stockage du navigateur est indisponible (navigation privée ?). Tes données ne peuvent pas être enregistrées.')}
try{Object.assign(PREF,await kvGet('prefs')||{})}catch(_){}
try{navigator.storage?.persist?.()}catch(_){}
const rec=await kvGet('data');
if(rec&&rec.enc){locked=true;return showLock()}
if(rec)mergeS(JSON.parse(rec.json));
else{let old=null;try{old=localStorage.getItem(K)}catch(_){}
if(old){try{mergeS(JSON.parse(old));await flush();const c=await kvGet('data');if(!c||c.json!==JSON.stringify(S))throw 0;await snap('avant-migration');MSG='Migration réussie. L’ancienne copie est conservée.'}
catch(x){try{await rq('kv','readwrite',o=>o.delete('data'))}catch(_){}return fatal('La migration a échoué. Tes anciennes données n’ont pas été touchées : ne supprime rien et reviens me voir.')}}}
await start()}
async function start(){locked=false;applyTheme();await loadSn();render();arm()}
function arm(){if(armed)return;armed=true;addEventListener('pagehide',()=>{clearTimeout(st);flush()});['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>{last=Date.now()},{passive:true}));setInterval(chk,15000);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else chk()})}
const chk=()=>{if(KEY&&!locked&&PREF.lockMin>0&&Date.now()-last>PREF.lockMin*60000)lockNow()};
async function lockNow(){clearTimeout(st);await flush();locked=true;KEY=null;S=JSON.parse(DEF);showLock()}
function showLock(m=''){document.getElementById('nav').innerHTML='';document.getElementById('main').innerHTML=`<div class="card" style="max-width:380px;margin:12vh auto"><h1>🔒 Life Dashboard</h1><p class="mu">Entre ta phrase secrète pour déverrouiller.</p><input id="lp" type="password" autocomplete="current-password" placeholder="Phrase secrète"><button class="b" data-a="_unlock" style="margin-top:8px">Déverrouiller</button><div class="mu">${e(m)}</div></div>`}
async function unlock(){const p=v('lp');if(!p)return;let k,j;try{const sl=await kvGet('salt'),rec=await kvGet('data');k=await derive(p,ub(sl.salt),sl.it);j=await dec(k,rec)}catch(x){await new Promise(r=>setTimeout(r,1000));return showLock('Phrase incorrecte.')}
KEY=k;mergeS(JSON.parse(j));last=Date.now();await start()}
async function setpass(){const a=v('p1');if(a.length<10)return say('10 caractères minimum.');if(a!==v('p2'))return say('Les deux phrases sont différentes.');if(!document.getElementById('ack').checked)return say('Coche la case de confirmation.');
say('Chiffrement en cours…');const salt=rnd(16);KEY=await derive(a,salt,PBK);
try{await kvSet('salt',{salt:b64(salt),it:PBK});await flush();await dec(KEY,await kvGet('data'))}catch(x){KEY=null;await flush();return say('Le chiffrement a échoué ; tes données restent comme avant.')}
await rq('snaps','readwrite',o=>o.clear());await snap('après-chiffrement');say('Chiffrement activé et vérifié.');render()}
async function exportBackup(plain){const j=JSON.stringify(S),base={app:'lifedash',fmt:2,t:Date.now()};let o;
if(plain)o={...base,enc:0,sum:await sha(j),data:S};else{const p=v('bp');if(p.length<10)return say('Choisis une phrase de 10 caractères minimum pour la sauvegarde.');const salt=rnd(16);o={...base,enc:1,salt:b64(salt),it:PBK,...await enc(await derive(p,salt,PBK),j)}}
const txt=JSON.stringify(o);document.getElementById('bk').value=txt;const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='life-dashboard-'+T()+(plain?'-NON-CHIFFREE':'')+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);say('Sauvegarde prête. Garde-la dans Fichiers, jamais sur GitHub.')}
async function importBackup(){let t=v('bk').trim();const f=document.getElementById('bf').files[0];if(f)t=await f.text();if(!t)return say('Choisis un fichier ou colle une sauvegarde.');
try{if(t.length>2e7)throw new Error('Fichier trop volumineux.');const o=JSON.parse(t);let d;
if(o.app==='lifedash'){if(o.enc)d=JSON.parse(await dec(await derive(v('ip'),ub(o.salt),o.it),o));else{if(o.sum!==await sha(JSON.stringify(o.data)))throw new Error('Contrôle d’intégrité échoué.');d=o.data}}
else if(o&&('subs' in o||'tasks' in o))d=o;else throw new Error('Ce fichier n’est pas une sauvegarde Life Dashboard.');
d=clean(d);if(!confirm('Restaurer cette sauvegarde remplacera les données de cet appareil. Une version locale sera conservée avant le remplacement. Continuer ?'))return;await snap('avant-restauration');mergeS(d);await flush();await snap('après-restauration');render();say('Restauration réussie.')}
catch(x){say(x.name=='OperationError'?'Phrase incorrecte ou fichier altéré.':(x.message||'Sauvegarde illisible.'))}}
async function restoreSn(t){const r=SN.find(x=>x.t==t);if(!r)return;try{const d=JSON.parse(r.enc?await dec(KEY,r):r.json);await snap('avant-restauration');mergeS(d);await flush();render();say('Version restaurée.')}catch(x){say('Impossible de restaurer cette version.')}}
async function wipeAll(){try{localStorage.removeItem(K)}catch(_){}clearTimeout(st);idb.close();await new Promise(r=>{const q=indexedDB.deleteDatabase('lifedash');q.onsuccess=q.onerror=q.onblocked=r});location.reload()}
function cfm(k,f){if(cf!==k){cf=k;return render()}cf='';f();render()}
const AC={_lock:lockNow,_unlock:unlock,_setpass:setpass,_expe:()=>exportBackup(0),_expp:()=>exportBackup(1),_imp:importBackup,_delold:()=>cfm('old',()=>{try{localStorage.removeItem(K)}catch(_){}}),_wipe:()=>cfm('all',wipeAll)};
document.addEventListener('click',x=>{const b=x.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a=='_rs')restoreSn(+b.dataset.t);else if(AC[a])AC[a]()});
document.addEventListener('keydown',x=>{if(x.key=='Enter'&&x.target.id=='lp')unlock()});
document.addEventListener('change',async x=>{if(x.target.id=='lm'){PREF.lockMin=Math.max(0,+x.target.value||0);await kvSet('prefs',PREF)}});
V.data=()=>{let old=false;try{old=localStorage.getItem(K)!==null}catch(_){}
const cb=(k,l)=>`<button class="b d" data-a="${k=='old'?'_delold':'_wipe'}">${cf==k?'Confirmer : action définitive':l}</button>`;
return `<h1>Données</h1><div class="sub">Stockées uniquement sur cet appareil</div><div class="grid">
<div class="card"><h2>Protection</h2><p class="mu">${KEY?'🔒 Chiffrement actif (AES-GCM 256, clé dérivée de ta phrase par PBKDF2).':'⚠️ Tes données ne sont pas chiffrées sur cet appareil.'}</p>${KEY?`<label class="mu">Verrouillage automatique après (minutes, 0 = jamais)</label><input id="lm" type="number" min="0" value="${PREF.lockMin}"><button class="b s" data-a="_lock">Verrouiller maintenant</button>`:`<input id="p1" type="password" placeholder="Phrase secrète (10 caractères minimum)" autocomplete="new-password"><input id="p2" type="password" placeholder="Confirmer la phrase" autocomplete="new-password"><label class="mu"><input type="checkbox" id="ack" style="width:auto"> Je comprends que sans cette phrase mes données sont perdues définitivement.</label><button class="b" data-a="_setpass">Activer le chiffrement</button>`}<div class="mu" id="msg">${e(MSG)}</div></div>
<div class="card"><h2>Sauvegarde</h2><input id="bp" type="password" placeholder="Phrase de la sauvegarde (10+ caractères)" autocomplete="new-password"><div class="row"><button class="b" data-a="_expe">Exporter chiffrée</button><button class="b s" data-a="_expp">Non chiffrée</button></div><div class="mu">À ranger dans l’app Fichiers, jamais sur GitHub. La version non chiffrée contient tout en clair.</div><hr><input type="file" id="bf" accept=".json"><textarea id="bk" placeholder="…ou colle une sauvegarde ici"></textarea><input id="ip" type="password" placeholder="Phrase (si la sauvegarde est chiffrée)"><button class="b" data-a="_imp">Restaurer</button></div>
<div class="card"><h2>Versions automatiques</h2>${SN.map(x=>`<div class="li"><span>${x.enc?'🔒 ':''}${e(x.label)}<div class="mu">${new Date(x.t).toLocaleString('fr-BE')}</div></span><button class="b s f0" data-a="_rs" data-t="${+x.t}">Restaurer</button></div>`).join('')||'<div class="mu">Aucune pour l’instant.</div>'}<div class="mu">Créées avant migration, chiffrement et restauration (8 maximum).</div></div>
${old?`<div class="card"><h2>Ancienne copie non chiffrée</h2><p class="mu">L’ancien stockage (v1) est conservé tel quel. Une fois tes données vérifiées et sauvegardées, supprime-le, surtout si tu actives le chiffrement.</p>${cb('old','Supprimer l’ancienne copie')}</div>`:''}
<div class="card"><h2>Apparence et démo</h2><button class="b s" data-a="theme">Clair / sombre</button><div class="row" style="margin-top:8px"><button class="b s" data-a="demo">Charger la démo</button><button class="b s" data-a="undemo">Retirer la démo</button></div></div>
<div class="card"><h2>Fiabilité du stockage</h2><p class="mu">${PERS?'Stockage marqué persistant par le navigateur. ':''}Le navigateur peut effacer les données d’un site (manque de place, site peu utilisé). Fais des sauvegardes régulières.</p></div>
<div class="card"><h2>Supprimer</h2><p class="mu">Efface toutes les données de cet appareil.</p>${cb('all','Tout supprimer')}</div></div>`};

/* ===== v3 : refonte Apple, nouvelles rubriques ===== */
Object.assign(SCH,{meals:{id:'n',date:'s',n:'s',kcal:'n',p:'n',g:'n',l:'n'},events:{id:'n',date:'s',time:'s',t:'s',min:'n'},journal:{id:'n',date:'s',txt:'s'}});
const ic=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
tabs.length=0;
[['home','Accueil','<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
['agenda','Agenda','<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>'],
['study','Études','<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>'],
['sport','Sport','<path d="M6 7v10M3 10v4M18 7v10M21 10v4M6 12h12"/>'],
['nutri','Nutrition','<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-3 5-3 8h3v10"/>'],
['money','Finances','<circle cx="12" cy="12" r="9"/><path d="M15 9.5A3.5 3.5 0 1 0 15 14.5M8 11h5M8 13.5h5"/>'],
['mind','Esprit','<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>'],
['week','Bilan','<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
['data','Données','<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>']].forEach(([k,l,p])=>tabs.push([k,ic(p),l]));
const ring=(p,c,l,s,go)=>{const r=34,C=2*Math.PI*r;return `<div class="rg" data-go="${go}"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="${r}" class="rb"/><circle cx="40" cy="40" r="${r}" class="rf" style="stroke:${c};stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${(C*(1-Math.min(1,Math.max(0,p||0)))).toFixed(1)}"/></svg><b>${l}</b><span>${s}</span></div>`};
const dm=d=>sum(S.subs.flatMap(s=>(s.log||[]).filter(l=>l.d==d).map(l=>l.m)));
const kc=d=>sum(S.meals.filter(m=>m.date==d&&Number.isFinite(m.kcal)).map(m=>m.kcal));
const fmtD=d=>new Date(d+'T12:00').toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long'});
const shift=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return T(x)};
let evs=d=>S.events.filter(x=>x.date==d).sort((a,b)=>a.time<b.time?-1:1);
let ad=T(),br=null;

V.home=()=>{const t=T(),c=S.ci[t]||{},g=S.goals,wt=S.water[t]||0,st=dm(t),kk=kc(t),dep=sum(mi().filter(x=>x.type=='d').map(x=>x.amt)),last=S.sport.length?S.sport.map(x=>x.date).sort().pop():null;
return `<h1>Bonjour</h1><div class="sub">${fmtD(t)}</div><input id="gs" placeholder="Rechercher partout…" autocomplete="off"><div id="gsr"></div>
<div class="card rings">${ring(st/g.study,'var(--pu)',Math.round(st),'min d’étude','study')}${ring(0,'var(--or)',S.meals.some(m=>m.date===t&&Number.isFinite(m.kcal))?Math.round(kk):'–','kcal renseignées','nutri')}${ring(wt/g.w,'var(--bl)',(wt/1000).toFixed(1),'L d’eau','nutri')}${ring((c.sleep||0)/8,'var(--ix)',sleepValid7(c)?Number(c.sleep.toFixed(2)):'–','h de sommeil','mind')}</div>
<div class="grid" style="margin-top:12px">
<div class="card"><h2>Mes 3 priorités</h2>${[0,1,2].map(i=>`<input data-f="p${i}" value="${e(S.prio[i])}" placeholder="Priorité ${i+1}">`).join('')}</div>
<div class="card" data-go="agenda"><h2>Agenda du jour</h2>${evs(t).map(x=>`<div class="li"><span><b>${e(x.time)}</b> ${e(x.t)}</span><span class="mu f0">${x.min} min</span></div>`).join('')||'<div class="mu">Rien de prévu.</div>'}</div>
<div class="card"><h2>Comment je vais</h2><label class="mu">Humeur : ${c.mood||'–'}/5</label><input type="range" min="1" max="5" data-f="mood" value="${c.mood||3}"><label class="mu">Énergie : ${c.energy||'–'}/5</label><input type="range" min="1" max="5" data-f="energy" value="${c.energy||3}"><label class="mu">Sommeil (heures)</label><input type="number" step="0.5" min="0" max="14" data-f="sleep" value="${c.sleep??''}"></div>
<div class="card"><h2>Tâches (${S.tasks.filter(x=>!x.done).length})</h2><div class="row"><input id="nt" placeholder="Nouvelle tâche"><button class="b f0" data-a="addtask">+</button></div>${S.tasks.map(x=>`<div class="li"><input type="checkbox" ${x.done?'checked':''} data-a="tt" data-i="${+x.id}"><span style="${x.done?'opacity:.5;text-decoration:line-through':''}">${e(x.t)}</span><button class="x" data-a="dt" data-i="${+x.id}">×</button></div>`).join('')||'<div class="mu">Rien à faire.</div>'}</div>
<div class="card"><h2>Habitudes</h2>${S.habits.map(h=>`<div class="li"><input type="checkbox" ${h.h[t]?'checked':''} data-a="hb" data-i="${+h.id}"><span>${e(h.n)}</span><div class="dots">${days(7).reverse().map(d=>`<i class="${h.h[d]?'on':''}"></i>`).join('')}</div></div>`).join('')}<div class="mu" style="margin-top:8px">Un jour sans point n’est pas un échec.</div></div>
<div class="card" data-go="money"><h2>Budget du mois</h2><div class="big">${eur(dep)}</div>${S.budget?bar(dep/S.budget*100)+`<div class="mu">Reste ${eur(S.budget-dep)}</div>`:'<div class="mu">Définis un budget dans Finances.</div>'}</div>
<div class="card" data-go="sport"><h2>Sport</h2><div>${last?'Dernière séance : '+last:'Aucune séance enregistrée'}</div></div>
<div class="card"><h2>Notes rapides</h2><textarea data-f="notes" placeholder="Écris ici…">${e(S.notes)}</textarea></div></div>`};

V.agenda=()=>{const ev=evs(ad);let end=-1,busy=0;
const rows=ev.map(x=>{const s=(+x.time.slice(0,2))*60+(+x.time.slice(3,5)),cfl=s<end;end=Math.max(end,s+x.min);busy+=x.min;return `<div class="li"><span><b>${e(x.time)}</b> ${e(x.t)}<div class="mu">${x.min} min${cfl?' · ⚠ chevauchement':''}</div></span><button class="x" data-q="dev" data-i="${+x.id}">×</button></div>`}).join('');
const free=Math.max(0,960-busy);
return `<h1>Agenda</h1><div class="sub">${fmtD(ad)}</div><div class="row" style="margin-bottom:10px"><button class="b s f0" data-q="ad" data-n="-1">‹</button><div class="wk">${Array.from({length:7},(_,i)=>shift(ad,i-3)).map(d=>`<button class="dy ${d==ad?'on':''}" data-q="ad" data-d="${d}">${new Date(d+'T12:00').toLocaleDateString('fr-BE',{weekday:'narrow'})}<b>${+d.slice(8)}</b>${evs(d).length?'•':'&nbsp;'}</button>`).join('')}</div><button class="b s f0" data-q="ad" data-n="1">›</button></div>
<div class="grid"><div class="card"><h2>Ce jour-là</h2>${rows||'<div class="mu">Aucun événement.</div>'}<div class="mu" style="margin-top:8px">Temps libre (7 h–23 h) : ${Math.floor(free/60)} h ${String(free%60).padStart(2,'0')}</div></div>
<div class="card"><h2>Nouvel événement</h2><input id="ev_t" placeholder="Titre"><div class="row"><input id="ev_time" type="time" value="09:00"><select id="ev_m">${[30,45,60,90,120].map(m=>`<option value="${m}">${m} min</option>`).join('')}</select></div><button class="b" data-q="aev">Ajouter</button></div></div>`};

V.nutri=()=>{const t=T(),g=S.goals,ms=S.meals.filter(m=>m.date==t),w=S.water[t]||0,k=sum(ms.map(m=>m.kcal)),P=sum(ms.map(m=>m.p)),G=sum(ms.map(m=>m.g)),L=sum(ms.map(m=>m.l)),d7=days(7).map(kc).filter(x=>x>0);
return `<h1>Nutrition</h1><div class="sub">Valeurs saisies à la main, donc estimées</div><div class="grid">
<div class="card rings" style="grid-column:1/-1">${ring(k/g.kcal,'var(--or)',Math.round(k),'/ '+g.kcal+' kcal','nutri')}${ring(P/g.p,'var(--r)',Math.round(P),'/ '+g.p+' g prot.','nutri')}${ring(w/g.w,'var(--bl)',(w/1000).toFixed(1),'L d’eau','nutri')}</div>
<div class="card"><h2>Ajouter un repas</h2><select id="m_s">${['Petit-déjeuner','Déjeuner','Dîner','Collation'].map(s=>`<option>${s}</option>`).join('')}</select><input id="m_n" placeholder="Aliment ou repas"><div class="row"><input id="m_k" type="number" placeholder="kcal"><input id="m_p" type="number" placeholder="Prot. g"></div><div class="row"><input id="m_g" type="number" placeholder="Gluc. g"><input id="m_l" type="number" placeholder="Lip. g"></div><button class="b" data-q="meal">Ajouter</button></div>
<div class="card"><h2>Eau</h2><div class="row"><button class="b s" data-q="w" data-n="250">+250 mL</button><button class="b s" data-q="w" data-n="500">+500 mL</button></div><button class="b s" data-q="w" data-n="-99999" style="margin-top:8px">Remettre à 0</button>
<h2 style="margin-top:18px">Mes objectifs</h2><div class="row"><div><label class="mu">kcal</label><input type="number" data-g="kcal" value="${g.kcal}"></div><div><label class="mu">Prot. g</label><input type="number" data-g="p" value="${g.p}"></div></div><div class="row"><div><label class="mu">Eau mL</label><input type="number" data-g="w" value="${g.w}"></div><div><label class="mu">Étude min</label><input type="number" data-g="study" value="${g.study}"></div></div><div class="mu">Moyenne des jours renseignés (7 j) : ${d7.length?Math.round(avg(d7))+' kcal':'–'}. Des repères, pas des obligations.</div></div>
<div class="card" style="grid-column:1/-1"><h2>Repas du jour · ${Math.round(k)} kcal · P ${Math.round(P)} · G ${Math.round(G)} · L ${Math.round(L)}</h2>${ms.map(m=>`<div class="li"><span>${e(m.slot)} · ${e(m.n)}<div class="mu">${m.kcal} kcal · P ${m.p} · G ${m.g} · L ${m.l}</div></span><button class="x" data-q="dm" data-i="${+m.id}">×</button></div>`).join('')||'<div class="mu">Aucun repas enregistré.</div>'}</div></div>`};

V.mind=()=>{const t=T(),c=S.ci[t]||{},ch=days(14).reverse().map(d=>{const m=(S.ci[d]||{}).mood;return `<i title="${d}" style="height:${m?m*18:4}px;opacity:${m?1:.25}"></i>`}).join('');
return `<h1>Esprit</h1><div class="sub">Espace privé, sans jugement ni diagnostic</div><div class="grid">
<div class="card"><h2>Bilan du jour</h2>${[['mood','Humeur'],['stress','Stress'],['focus','Concentration'],['energy','Énergie']].map(([k,l])=>`<label class="mu">${l} : <span id="k_${k}">${c[k]||'–'}</span>/5</label><input type="range" min="1" max="5" data-k="${k}" value="${c[k]||3}">`).join('')}</div>
<div class="card"><h2>Humeur sur 14 jours</h2><div class="mc">${ch}</div><div class="mu">Les jours sans saisie restent vides : ils ne comptent pas comme zéro.</div></div>
<div class="card"><h2>Journal</h2><textarea id="jt" placeholder="Qu’est-ce qui t’a marqué aujourd’hui ?"></textarea><input id="jg" placeholder="Ce qui m’a fait du bien (facultatif)"><button class="b" data-q="ajr">Enregistrer</button></div>
<div class="card"><h2>Respiration</h2><div class="bc" id="bc"></div><div class="tm" id="bt">Prêt</div><button class="b" data-q="br">Démarrer / arrêter</button><div class="mu" style="margin-top:6px">Inspire 4 s, retiens 4 s, expire 6 s.</div></div>
<div class="card" style="grid-column:1/-1"><h2>Entrées</h2>${S.journal.slice().reverse().map(j=>`<div class="li"><span>${e(j.txt)}<div class="mu">${e(j.date)}${j.good?' · 💛 '+e(j.good):''}</div></span><button class="x" data-q="djr" data-i="${+j.id}">×</button></div>`).join('')||'<div class="mu">Aucune entrée.</div>'}</div></div>`};

const w0=V.week;V.week=()=>{const d=days(7),f=a=>a.length?Math.round(avg(a)):'–',s=d.map(x=>S.ci[x]?.stress).filter(x=>x);
return w0()+`<div class="card" style="margin-top:12px"><h2>Nutrition et esprit</h2><div class="stats"><div><div class="mu">Calories moyennes</div><div class="big">${f(d.map(kc).filter(x=>x>0))}</div></div><div><div class="mu">Eau moyenne (mL)</div><div class="big">${f(d.map(x=>S.water[x]).filter(x=>x))}</div></div><div><div class="mu">Stress moyen</div><div class="big">${s.length?avg(s).toFixed(1):'–'}/5</div></div><div><div class="mu">Entrées de journal</div><div class="big">${S.journal.filter(x=>d.includes(x.date)).length}</div></div></div><p class="mu">Moyennes sur les jours renseignés uniquement. Les calories saisies sont des estimations.</p></div>`};

function brToggle(){if(br){clearInterval(br);br=null;const b=document.getElementById('bt');if(b)b.textContent='Prêt';return}
const ph=[['Inspire',4,1.4],['Retiens',4,1.4],['Expire',6,1]];let i=0,r=4;
const go=()=>{const b=document.getElementById('bt'),c=document.getElementById('bc');if(!b){clearInterval(br);br=null;return}const p=ph[i];b.textContent=p[0]+' · '+r;c.style.transitionDuration=p[1]+'s';c.style.transform='scale('+p[2]+')';if(--r<=0){i=(i+1)%3;r=ph[i][1]}};go();br=setInterval(go,1000)}

const QF={task:['Tâche',[['t','Que faut-il faire ?']],1,f=>S.tasks.push({id:id(),t:f.t,done:0})],
exp:['Dépense',[['label','Libellé'],['amt','Montant (€)','number']],2,f=>S.tx.push({id:id(),date:T(),type:'d',label:f.label,amt:+f.amt,cat:'Divers'})],
set:['Série',[['ex','Exercice'],['kg','Charge (kg)','number'],['rp','Répétitions','number'],['ri','RIR','number']],3,f=>S.sport.push({id:id(),date:T(),ex:f.ex,kg:+f.kg,rp:+f.rp,ri:+f.ri||0,note:''})],
meal:['Repas',[['n','Aliment ou repas'],['kcal','Calories','number'],['p','Protéines (g)','number']],2,f=>S.meals.push({id:id(),date:T(),slot:'Collation',n:f.n,kcal:+f.kcal,p:+f.p||0,g:0,l:0})],
mood:['Humeur',[['mood','Humeur de 1 à 5','number'],['txt','Un mot (facultatif)']],1,f=>{(S.ci[T()]=S.ci[T()]||{}).mood=Math.min(5,Math.max(1,Math.round(+f.mood)));if(f.txt)S.journal.push({id:id(),date:T(),txt:f.txt,good:''})}],
ev:['Événement',[['t','Titre'],['time','Heure','time'],['min','Durée (min)','number']],1,f=>S.events.push({id:id(),date:T(),time:f.time||'09:00',t:f.t,min:+f.min||30})]};
const closeQ=()=>document.getElementById('sh')?.remove();
function sheet(h){let s=document.getElementById('sh');if(!s){s=document.createElement('div');s.id='sh';s.className='sh';s.dataset.q='x';document.body.appendChild(s)}s.innerHTML=`<div class="sc"><div class="gr"></div>${h}</div>`}
let menuQ=()=>sheet(`<h2>Ajout rapide</h2><div class="qg">${Object.entries(QF).map(([k,q])=>`<button class="b s" data-q="qk" data-k="${k}">${q[0]}</button>`).join('')}<button class="b s" data-q="w" data-n="250">Eau +250 mL</button></div>`);
const formQ=(k,m='')=>{const q=QF[k];sheet(`<h2>${q[0]}</h2>${q[1].map(([n,p,t])=>`<input id="q_${n}" placeholder="${p}" type="${t||'text'}" ${t=='number'?'inputmode="decimal" step="any"':''}>`).join('')}<div class="mu">${m}</div><div class="row" style="margin-top:8px"><button class="b s" data-q="open">Retour</button><button class="b" data-q="qs" data-k="${k}">Ajouter</button></div>`);document.getElementById('q_'+q[1][0][0])?.focus()};
const fab=()=>{if(locked||document.querySelector('.fab'))return;const b=document.createElement('button');b.className='fab';b.dataset.q='open';b.setAttribute('aria-label','Ajout rapide');b.textContent='+';document.body.appendChild(b)};
const _r=render;render=function(){_r();fab()};
const _sl=showLock;showLock=function(m){document.querySelector('.fab')?.remove();closeQ();_sl(m)};

document.addEventListener('click',x=>{const b=x.target.closest('[data-q]');if(!b)return;const q=b.dataset.q,n=+b.dataset.n,i=+b.dataset.i,t=T();
if(q=='x'){if(x.target===b)closeQ();return}
if(q=='open'){menuQ();return}
if(q=='qk'){formQ(b.dataset.k);return}
if(q=='br'){brToggle();return}
if(q=='qs'){const d=QF[b.dataset.k],f={};d[1].forEach(([k])=>f[k]=v('q_'+k).trim());
const bad=d[1].some(([k,,ty],j)=>(j<d[2]&&f[k]==='')||(ty=='number'&&f[k]!==''&&isNaN(+f[k])));if(bad)return formQ(b.dataset.k,'Complète les champs obligatoires avec des valeurs valides.');
d[3](f);closeQ();sv();render();return}
if(q=='ad')ad=b.dataset.d||(n?shift(ad,n):T());
else if(q=='aev'){const ti=v('ev_t').trim();if(!ti)return;S.events.push({id:id(),date:ad,time:v('ev_time')||'09:00',t:ti,min:+v('ev_m')||30})}
else if(q=='dev')S.events=S.events.filter(y=>y.id!=i);
else if(q=='meal'){const m=v('m_n').trim(),k=v('m_k');if(!m||k===''||isNaN(+k))return;S.meals.push({id:id(),date:t,slot:v('m_s'),n:m,kcal:+k,p:+v('m_p')||0,g:+v('m_g')||0,l:+v('m_l')||0})}
else if(q=='dm')S.meals=S.meals.filter(y=>y.id!=i);
else if(q=='w'){S.water[t]=Math.max(0,(S.water[t]||0)+n);closeQ()}
else if(q=='ajr'){const s=v('jt').trim();if(!s)return;S.journal.push({id:id(),date:t,txt:s,good:v('jg').trim()})}
else if(q=='djr')S.journal=S.journal.filter(y=>y.id!=i);
else return;
sv();render()});
document.addEventListener('change',x=>{const g=x.target.dataset.g;if(g){S.goals[g]=Math.max(0,+x.target.value||0);sv();render()}});
document.addEventListener('input',x=>{const el=x.target,k=el.dataset.k;
if(k){const t=T();(S.ci[t]=S.ci[t]||{})[k]=+el.value;document.getElementById('k_'+k).textContent=el.value;sv();return}
if(el.id!='gs')return;const s=el.value.trim().toLowerCase(),o=document.getElementById('gsr');if(s.length<2){o.innerHTML='';return}
const H=[],add=(l,tx,go)=>{if(String(tx).toLowerCase().includes(s))H.push(`<div class="li" data-go="${go}"><span>${e(tx)}</span><span class="mu f0">${l}</span></div>`)};
S.tasks.forEach(y=>add('Tâche',y.t,'home'));S.journal.forEach(y=>add('Journal',y.txt,'mind'));S.tx.forEach(y=>add('Finances',y.label,'money'));S.meals.forEach(y=>add('Repas',y.n,'nutri'));S.events.forEach(y=>add('Agenda',y.t,'agenda'));S.subs.forEach(y=>add('Matière',y.n,'study'));S.sport.forEach(y=>add('Sport',y.ex,'sport'));
o.innerHTML=H.length?`<div class="card" style="margin-bottom:12px">${H.slice(0,12).join('')}</div>`:'<div class="mu" style="margin:6px 4px 12px">Aucun résultat.</div>'});

/* ===== v4 : module Sport ===== */
/*PURE*/
const e1=(w,r)=>(!(w>0)||!(r>0))?0:r==1?w:Math.round(w*(1+r/30)*10)/10;
const work=s=>!!s&&s.ok&&s.t!='w'&&s.w>=0&&s.r>0;
const mavg=(a,k)=>a.map((_,i)=>{const w=a.slice(Math.max(0,i-k+1),i+1);return Math.round(avg(w)*100)/100});
const rnd5=(x,inc)=>inc>0?Math.round(x/inc)*inc:x;
function suggest(h,c,low,dl){
 const L=(h[h.length-1]||[]).filter(s=>s.w>=0&&s.r>0);
 if(!L.length)return{sets:[],kind:'none',why:'Pas encore d’historique pour cet exercice : choisis une charge de départ qui te laisse environ '+c.rir+' répétition(s) en réserve.'};
 const n=Math.max(c.sets||L.length,1),inc=c.inc||2.5,pad=a=>Array.from({length:n},(_,i)=>a[Math.min(i,a.length-1)]);
 const rir=avg(L.map(s=>s.rir==null?c.rir:s.rir)),allHi=L.every(s=>s.r>=c.hi);
 const bests=h.slice(-3).map(x=>Math.max(0,...x.map(s=>e1(s.w,s.r)))),stag=h.length>=3&&bests[2]<=bests[0]&&bests[1]<=bests[0];
 let r;
 if(dl){const ns=Math.max(1,Math.ceil(n/2));r={kind:'deload',sets:pad(L).slice(0,ns).map(s=>({w:Math.round(rnd5(s.w*0.9,inc)*100)/100,r:Math.min(s.r,c.hi)})),why:'Semaine de décharge activée : charge réduite d’environ 10 % et volume réduit de moitié.'}}
 else if(allHi&&rir>=c.rir-0.5&&!low)r={kind:'up',sets:pad(L).map(s=>({w:Math.round((s.w+inc)*100)/100,r:c.lo})),why:'Toutes les séries ont atteint '+c.hi+' répétitions avec un RIR moyen de '+rir.toFixed(1)+' (cible '+c.rir+') : double progression, +'+inc+' kg et retour à '+c.lo+' répétitions.'};
 else if(allHi)r={kind:'hold',sets:pad(L).map(s=>({w:s.w,r:c.hi})),why:'Haut de fourchette atteint, mais l’effort était élevé (RIR moyen '+rir.toFixed(1)+' pour une cible de '+c.rir+') ou la récupération déclarée est basse : on consolide cette charge avant d’augmenter.'};
 else r={kind:'rep',sets:pad(L).map(s=>({w:s.w,r:Math.min(c.hi,s.r+1)})),why:'À charge égale, vise +1 répétition par série (maximum '+c.hi+') avant d’augmenter la charge.'};
 r.stag=stag;return r}
/*ENDPURE*/
const MU=['Pectoraux','Grand dorsal','Trapèzes','Rhomboïdes','Delt. antérieurs','Delt. latéraux','Delt. postérieurs','Biceps','Brachial','Triceps','Avant-bras','Abdominaux','Obliques','Érecteurs','Fessiers','Quadriceps','Ischio-jambiers','Adducteurs','Abducteurs','Mollets'];
const LIB0=[['Développé couché','Barre','Pectoraux','Triceps,Delt. antérieurs',2.5],['Développé incliné haltères','Haltères','Pectoraux','Delt. antérieurs,Triceps',2],['Pec deck','Machine','Pectoraux','',2.5],['Écartés à la poulie','Poulies','Pectoraux','',1],['Tractions','Poids du corps','Grand dorsal','Biceps,Rhomboïdes',1],['Tirage vertical','Poulie','Grand dorsal','Biceps,Brachial',2.5],['Rowing haltère','Haltères','Grand dorsal','Rhomboïdes,Biceps,Delt. postérieurs',2],['Tirage horizontal','Poulie','Grand dorsal','Rhomboïdes,Biceps',2.5],['Développé épaules haltères','Haltères','Delt. antérieurs','Delt. latéraux,Triceps',2],['Élévations latérales','Haltères','Delt. latéraux','Trapèzes',1],['Oiseau','Haltères','Delt. postérieurs','Rhomboïdes,Trapèzes',1],['Face pull','Poulie','Delt. postérieurs','Rhomboïdes,Trapèzes',2.5],['Curl haltères','Haltères','Biceps','Brachial,Avant-bras',1],['Curl marteau','Haltères','Brachial','Biceps,Avant-bras',1],['Extension triceps poulie','Poulie','Triceps','',2.5],['Barre au front','Barre','Triceps','',2.5],['Squat','Barre','Quadriceps','Fessiers,Adducteurs,Érecteurs',2.5],['Presse à cuisses','Machine','Quadriceps','Fessiers,Adducteurs',5],['Leg extension','Machine','Quadriceps','',2.5],['Leg curl','Machine','Ischio-jambiers','Mollets',2.5],['Soulevé de terre roumain','Barre','Ischio-jambiers','Fessiers,Érecteurs',2.5],['Hip thrust','Barre','Fessiers','Ischio-jambiers',2.5],['Mollets debout','Machine','Mollets','',2.5],['Crunch poulie','Poulie','Abdominaux','Obliques',2.5]];
const DAYS=[['Lun',1],['Mar',2],['Mer',3],['Jeu',4],['Ven',5],['Sam',6],['Dim',0]];
const SPDEF=()=>({lib:[],prog:[],logs:[],live:null,last:0,tgt:{},body:[],meas:[],rec:{},cardio:[],inj:[],mob:[],rest:{},mt:{},set:{rest:120,deload:6,target:10,wgoal:0,dl:false,lastDl:''}});
Object.assign(SCH,{});
function SP(){const P=S.sp;if(!P.lib.length)P.lib=LIB0.map((x,i)=>({id:1000+i,n:x[0],eq:x[1],m:[x[2]],s:x[3]?x[3].split(','):[],inc:x[4],notes:'',set:'',fav:false}));
if(!P.prog.length)P.prog=[{id:1,n:'Mon programme',arch:0,sess:['Dos / Biceps / Deltoïdes postérieurs A','Dos / Biceps / Deltoïdes postérieurs B','Pectoraux / Triceps / Deltoïdes latéraux A','Pectoraux / Triceps / Deltoïdes latéraux B','Épaules','Jambes'].map((n,i)=>({id:10+i,n,days:[],ex:[]}))}];return P}
const _cl=clean;clean=function(o){const r=_cl(o),d=SPDEF();if(r.sp){const p=r.sp;if(typeof p!='object'||Array.isArray(p))throw new Error('Champ invalide : sp');for(const k in d){if(!(k in p))p[k]=d[k];else if(Array.isArray(d[k])?!Array.isArray(p[k]):(d[k]&&typeof d[k]=='object'?(typeof p[k]!='object'||p[k]===null||Array.isArray(p[k])):false))throw new Error('Champ invalide : sp.'+k)}
for(const l of p.logs)if(!l||typeof l.date!='string'||!Array.isArray(l.ex))throw new Error('Séance invalide.');for(const x of p.lib)if(!x||typeof x.n!='string'||!Array.isArray(x.m))throw new Error('Exercice invalide.');for(const q of p.prog)if(!q||typeof q.n!='string'||!Array.isArray(q.sess))throw new Error('Programme invalide.');r.sp=p}return r};
let spt='dash',zm='',pes=0,hx=0,per=90,sm='Pectoraux',lq='',le=0,wo=0,cz='',ca='',cb='';
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const libOf=i=>S.sp.lib.find(x=>x.id==i)||{n:'Exercice supprimé',m:[],s:[],inc:2.5};
const findS=i=>S.sp.prog.flatMap(p=>p.sess).find(s=>s.id==i);
const tsd=d=>new Date(d+'T12:00').getTime();
const inPer=d=>!per||d>=T(new Date(Date.now()-per*864e5));
const logsAsc=()=>S.sp.logs.slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.id-b.id);
const hist=eid=>logsAsc().map(l=>l.ex.filter(x=>x.eid==eid).flatMap(x=>x.sets.filter(work))).filter(a=>a.length);
const recToday=()=>S.sp.rec[T()]||{};
const lowRec=()=>{const r=recToday();return (r.en&&r.en<=2)||(r.sq&&r.sq<=2)};
const cfgOf=x=>({sets:x.sets,lo:x.lo,hi:x.hi,rir:x.rir,inc:libOf(x.eid).inc||2.5});
const sugOf=x=>suggest(hist(x.eid),cfgOf(x),lowRec(),S.sp.set.dl);
function target(x){const P=S.sp,t=P.tgt[x.eid],h=logsAsc().filter(l=>l.ex.some(y=>y.eid==x.eid)).pop();if(t&&h&&t.d==h.date+h.id){return t.refuse?[]:t.sets}return sugOf(x).sets}
const setTxt=a=>a.length?a.map(s=>s.w+'×'+s.r).join(' · '):'–';
function lc(series){const all=series.flatMap(s=>s.pts);if(all.length<2)return '<div class="mu">Pas assez de données pour un graphique (2 points minimum).</div>';
const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),W=300,H=120,px=x=>x1==x0?150:8+(x-x0)/(x1-x0)*(W-16),py=y=>y1==y0?60:H-10-(y-y0)/(y1-y0)*(H-24);
return `<svg viewBox="0 0 ${W} ${H}" class="ch" role="img">${series.map(s=>`<polyline fill="none" stroke="${s.c||'var(--ac)'}" stroke-width="2.5" stroke-linejoin="round" points="${s.pts.map(p=>px(p[0]).toFixed(1)+','+py(p[1]).toFixed(1)).join(' ')}"/>${s.pts.length<40?s.pts.map(p=>`<circle cx="${px(p[0]).toFixed(1)}" cy="${py(p[1]).toFixed(1)}" r="3" fill="${s.c||'var(--ac)'}"><title>${e(p[2]||p[1])}</title></circle>`).join(''):''}`).join('')}<text x="4" y="10" font-size="9" fill="var(--mu)">${y1}</text><text x="4" y="${H-2}" font-size="9" fill="var(--mu)">${y0}</text></svg>`}
const perSel=()=>`<select data-zc="per">${[[7,'7 jours'],[30,'30 jours'],[90,'90 jours'],[180,'6 mois'],[365,'1 an'],[0,'Tout']].map(([k,l])=>`<option value="${k}" ${per==k?'selected':''}>${l}</option>`).join('')}</select>`;
function nextSess(){const P=SP(),all=P.prog.filter(p=>!p.arch).flatMap(p=>p.sess);for(let i=0;i<8;i++){const d=new Date();d.setDate(d.getDate()+i);const ds=T(d);const s=all.find(s=>s.days.includes(d.getDay())&&!P.logs.some(l=>l.sid==s.id&&l.date==ds));if(s)return s}
const lastOf=s=>Math.max(0,...P.logs.filter(l=>l.sid==s.id).map(l=>tsd(l.date)));return all.slice().sort((a,b)=>lastOf(a)-lastOf(b))[0]||null}
function mstat(m,d){const P=SP(),from=T(new Date(Date.now()-d*864e5)),o={dir:0,ind:0,dates:new Set(),last:''};
for(const l of P.logs){for(const x of l.ex){const lb=libOf(x.eid),n=x.sets.filter(work).length;if(!n)continue;if(lb.m.includes(m)){if(l.date>=from){o.dir+=n;o.dates.add(l.date)}if(l.date>o.last)o.last=l.date}else if((lb.s||[]).includes(m)&&l.date>=from)o.ind+=n}}return o}
const wm=()=>S.sp.set.dl?'<div class="wm">Semaine de décharge active : les objectifs sont réduits.</div>':'';
const tabsS=[['dash','Tableau de bord'],['prog','Programmes'],['live','Entraînement'],['hist','Progression'],['mus','Muscles'],['lib','Exercices'],['body','Physique'],['rec','Récupération'],['car','Cardio'],['cal','Calendrier'],['coach','Coach'],['set','Réglages'],['src','Sources'],['quick','Journal rapide']];
const SV={};const V0=V.sport;
V.sport=()=>{const P=SP(),m=zm;zm='';return `<h1>Sport</h1><div class="pl">${tabsS.map(([k,l])=>`<button class="${spt==k||(spt=='recap'&&k=='live')?'on':''}" data-z="st" data-k="${k}">${l}${k=='live'&&P.live?' ●':''}</button>`).join('')}</div>${m?`<div class="wm">${e(m)}</div>`:''}${(SV[spt]||SV.dash)()}`};
SV.quick=()=>V0().replace(/^<h1>Sport<\/h1><div class="sub">[^<]*<\/div>/,'');
SV.dash=()=>{const P=SP(),ds=days(7),wk=P.logs.filter(l=>ds.includes(l.date)),ns=nextSess(),all=P.prog.filter(p=>!p.arch).flatMap(p=>p.sess),pl=all.filter(s=>s.days.length).length||all.length;
const vl=sum(wk.map(l=>sum(l.ex.flatMap(x=>x.sets.filter(work).map(s=>s.w*s.r))))),ns_=sum(wk.map(l=>sum(l.ex.map(x=>x.sets.filter(work).length)))),du=sum(wk.map(l=>l.dur||0));
const prs=[...new Set(P.logs.flatMap(l=>l.ex.map(x=>x.eid)))].map(i=>({i,e:Math.max(0,...hist(i).flat().map(s=>e1(s.w,s.r)))})).sort((a,b)=>b.e-a.e).slice(0,5);
const bw=P.body.slice().sort((a,b)=>a.date<b.date?-1:1),r=recToday();
return `${wm()}<div class="grid"><div class="card"><h2>Prochaine séance</h2>${P.live?`<div>Séance en cours : <b>${e(P.live.name)}</b></div><button class="b" data-z="st" data-k="live">Reprendre</button>`:ns?`<div class="big" style="font-size:20px">${e(ns.n)}</div><div class="mu">${ns.ex.length} exercice(s)</div><button class="b" data-z="lstart" data-s="${+ns.id}">Démarrer la séance</button>`:'<div class="mu">Crée un programme pour commencer.</div>'}</div>
<div class="card"><h2>Cette semaine</h2><div class="stats"><div><div class="mu">Séances</div><div class="big">${wk.length}/${pl}</div></div><div><div class="mu">Restantes</div><div class="big">${Math.max(0,pl-wk.length)}</div></div><div><div class="mu">Volume (kg)</div><div class="big">${Math.round(vl).toLocaleString('fr-BE')}</div></div><div><div class="mu">Séries</div><div class="big">${ns_}</div></div></div><div class="mu">Durée : ${du} min</div></div>
<div class="card"><h2>Records estimés (1RM)</h2>${prs.filter(p=>p.e).map(p=>`<div class="li"><span>${e(libOf(p.i).n)}</span><b>${p.e} kg</b></div>`).join('')||'<div class="mu">Aucune donnée.</div>'}<div class="mu">Estimation de type Epley, pas une mesure.</div></div>
<div class="card"><h2>Poids corporel</h2>${bw.length?`<div class="big">${bw[bw.length-1].w} kg</div><div class="mu">${bw.length>1?'Écart depuis la première mesure : '+(bw[bw.length-1].w-bw[0].w).toFixed(1)+' kg':''}</div>`:'<div class="mu">Aucune mesure (onglet Physique).</div>'}<h2 style="margin-top:14px">Récupération du jour</h2><div class="mu">${r.en?'Énergie '+r.en+'/5 · sommeil '+(r.sq||'–')+'/5':'Pas encore renseignée.'}</div></div>
<div class="card" style="grid-column:1/-1"><h2>Derniers entraînements</h2>${logsAsc().slice(-4).reverse().map(l=>`<div class="li"><span>${e(l.name)}<div class="mu">${l.date} · ${l.dur} min · ${sum(l.ex.map(x=>x.sets.length))} séries</div></span></div>`).join('')||'<div class="mu">Aucune séance terminée.</div>'}</div>
${ns?`<div class="card" style="grid-column:1/-1"><h2>Objectifs proposés pour la prochaine séance</h2>${ns.ex.map(x=>{const s=sugOf(x);return `<div class="li"><span>${e(libOf(x.eid).n)}<div class="mu">${s.sets.length?setTxt(s.sets)+' · ':''}${e(s.why)}</div></span></div>`}).join('')||'<div class="mu">Ajoute des exercices à cette séance.</div>'}</div>`:''}</div>`};

SV.prog=()=>{const P=SP();let h=`<div class="grid"><div class="card"><h2>Nouveau programme</h2><input id="pn" placeholder="Nom du programme"><button class="b" data-z="pnew">Créer</button></div></div>`;
const sess=pes&&findS(pes);
if(sess){h+=`<div class="card" style="margin-top:14px"><div class="row"><h2 style="margin:0">Modifier la séance</h2><button class="b s f0" data-z="sedit" data-s="0">Fermer</button></div><input value="${e(sess.n)}" data-zc="sname" data-s="${+sess.id}"><div class="mu">Jours d’entraînement</div><div>${DAYS.map(([l,d])=>`<button class="chip ${sess.days.includes(d)?'on':''}" data-z="sday" data-s="${+sess.id}" data-d="${d}">${l}</button>`).join('')}</div>
${sess.ex.map((x,i)=>`<div class="card" style="background:var(--fill);box-shadow:none;margin-top:10px"><div class="row"><b>${i+1}. ${e(libOf(x.eid).n)}</b><button class="x f0" data-z="xmv" data-s="${+sess.id}" data-i="${i}" data-n="-1">↑</button><button class="x f0" data-z="xmv" data-s="${+sess.id}" data-i="${i}" data-n="1">↓</button><button class="x f0" data-z="xdel" data-s="${+sess.id}" data-i="${i}">×</button></div>
<div class="row wr">${[['sets','Séries'],['lo','Rép. min'],['hi','Rép. max'],['rir','RIR'],['rest','Repos s'],['warm','Échauf.']].map(([f,l])=>`<div><label class="mu">${l}</label><input type="number" inputmode="decimal" data-zc="px" data-k="${+sess.id}|${i}|${f}" value="${+x[f]||0}"></div>`).join('')}</div>
<input placeholder="Tempo (ex. 3-1-1-0)" data-zc="px" data-k="${+sess.id}|${i}|tempo" value="${e(x.tempo)}"><input placeholder="Consignes techniques" data-zc="px" data-k="${+sess.id}|${i}|note" value="${e(x.note)}"><label class="mu">Exercice de remplacement</label><select data-zc="px" data-k="${+sess.id}|${i}|alt"><option value="0">Aucun</option>${P.lib.map(y=>`<option value="${+y.id}" ${x.alt==y.id?'selected':''}>${e(y.n)}</option>`).join('')}</select></div>`).join('')}
<div class="row" style="margin-top:10px"><select id="xa">${P.lib.map(y=>`<option value="${+y.id}">${e(y.n)}</option>`).join('')}</select><button class="b f0" data-z="xadd" data-s="${+sess.id}">Ajouter</button></div></div>`}
for(const p of P.prog){h+=`<div class="card" style="margin-top:14px;${p.arch?'opacity:.6':''}"><div class="row"><h2 style="margin:0">${e(p.n)}${p.arch?' (archivé)':''}</h2><button class="b s f0" data-z="parch" data-p="${+p.id}">${p.arch?'Réactiver':'Archiver'}</button><button class="b s f0" data-z="pdup" data-p="${+p.id}">Dupliquer</button><button class="b d f0" data-z="pdel" data-p="${+p.id}">${cz=='p'+p.id?'Confirmer':'Supprimer'}</button></div>
${p.sess.map(s=>`<div class="li"><span>${e(s.n)}<div class="mu">${s.ex.length} exercice(s) · ${s.days.length?s.days.map(d=>DAYS.find(q=>q[1]==d)[0]).join(', '):'sans jour fixe'}</div></span><button class="b s f0" data-z="sedit" data-s="${+s.id}">Modifier</button><button class="x f0" data-z="sdup" data-s="${+s.id}" data-p="${+p.id}">⧉</button><button class="x f0" data-z="sdel" data-s="${+s.id}" data-p="${+p.id}">×</button></div>`).join('')}
<div class="row"><input id="sn_${+p.id}" placeholder="Nouvelle séance"><button class="b f0" data-z="snew" data-p="${+p.id}">Ajouter</button></div></div>`}return h};

SV.live=()=>{const P=SP(),L=P.live;
if(!L)return `<div class="card"><h2>Démarrer une séance</h2>${P.prog.filter(p=>!p.arch).flatMap(p=>p.sess).map(s=>`<div class="li"><span>${e(s.n)}<div class="mu">${s.ex.length} exercice(s)</div></span><button class="b f0" data-z="lstart" data-s="${+s.id}">Démarrer</button></div>`).join('')||'<div class="mu">Aucune séance.</div>'}</div>`;
const el=Math.floor((Date.now()-L.t0)/1000);
return `${wm()}<div class="card"><div class="row"><div><div class="mu">${e(L.name)}</div><div class="tm" id="gt">${fmt(el)}</div></div><div><div class="mu">Repos</div><div class="tm" id="rt">${L.rest?fmt(Math.max(0,Math.ceil((L.rest-Date.now())/1000))):'–'}</div></div></div><div class="mu">Sauvegarde automatique : tu peux quitter et reprendre plus tard.</div></div>
${L.ex.map((x,ei)=>{const h=hist(x.eid),lastS=h[h.length-1]||[],sg=suggest(h,{sets:x.cfg.sets,lo:x.cfg.lo,hi:x.cfg.hi,rir:x.cfg.rir,inc:libOf(x.eid).inc||2.5},lowRec(),P.set.dl),lb=libOf(x.eid);
return `<div class="card" style="margin-top:12px"><h2>${e(lb.n)}</h2><div class="mu">Objectif : ${x.cfg.sets} × ${x.cfg.lo}–${x.cfg.hi} · RIR ${x.cfg.rir} · repos ${x.cfg.rest}s${x.cfg.tempo?' · tempo '+e(x.cfg.tempo):''}</div>${lb.set?`<div class="mu">Réglages : ${e(lb.set)}</div>`:''}${x.cfg.note?`<div class="mu">Consigne : ${e(x.cfg.note)}</div>`:''}
<div class="mu">Dernière fois : ${lastS.length?lastS.map(s=>s.w+'×'+s.r+(s.rir!=null?' (RIR '+s.rir+')':'')).join(' · '):'–'}</div>${sg.sets.length?`<div class="mu">Suggestion : ${setTxt(sg.sets)} · ${e(sg.why)}</div>`:''}
<div class="sr mu"><span>Type</span><span>kg</span><span>Rép.</span><span>RIR</span><span>OK</span><span></span></div>
${x.sets.map((s,si)=>`<div class="sr"><select data-lv="${ei}|${si}|t">${[['n','Travail'],['w','Échauff.'],['d','Dégress.'],['f','Échec']].map(([k,l])=>`<option value="${k}" ${s.t==k?'selected':''}>${l}</option>`).join('')}</select><input type="number" inputmode="decimal" step="any" data-lv="${ei}|${si}|w" placeholder="kg" value="${s.w??''}"><input type="number" inputmode="numeric" data-lv="${ei}|${si}|r" placeholder="Rép." value="${s.r??''}"><input type="number" inputmode="numeric" data-lv="${ei}|${si}|rir" placeholder="RIR" value="${s.rir??''}"><input type="checkbox" data-z="lok" data-e="${ei}" data-i="${si}" ${s.ok?'checked':''} aria-label="Valider la série"><button class="x" data-z="lsd" data-e="${ei}" data-i="${si}">×</button></div>`).join('')}
<div class="row"><button class="b s" data-z="ladd" data-e="${ei}">+ Série</button><button class="b s" data-z="lap" data-e="${ei}">Appliquer la suggestion</button></div>
<div class="row"><select id="lr_${ei}">${P.lib.map(y=>`<option value="${+y.id}" ${x.cfg.alt==y.id?'selected':''}>${e(y.n)}</option>`).join('')}</select><button class="b s f0" data-z="lrep" data-e="${ei}">Remplacer</button></div></div>`}).join('')}
<div class="card" style="margin-top:12px"><textarea id="ln" placeholder="Sensations, douleurs éventuelles, notes">${e(L.note)}</textarea><div class="row"><button class="b d" data-z="labort">${cz=='ab'?'Confirmer l’abandon':'Abandonner'}</button><button class="b" data-z="lend">Terminer la séance</button></div></div>`};

SV.recap=()=>{const P=SP(),l=P.logs.find(x=>x.id==P.last);if(!l)return SV.live();const v=sum(l.ex.flatMap(x=>x.sets.filter(work).map(s=>s.w*s.r)));
return `<div class="card"><h2>Séance terminée</h2><div class="stats"><div><div class="mu">Durée</div><div class="big">${l.dur} min</div></div><div><div class="mu">Volume</div><div class="big">${Math.round(v).toLocaleString('fr-BE')} kg</div></div><div><div class="mu">Séries</div><div class="big">${sum(l.ex.map(x=>x.sets.length))}</div></div></div></div>
<div class="card" style="margin-top:12px"><h2>Bilan et objectifs pour la prochaine fois</h2>${l.ex.map(x=>{const pr=(l.prs||[]).find(p=>p.eid==x.eid)||{},ses=P.prog.flatMap(p=>p.sess).find(s=>s.id==l.sid),cx=ses&&ses.ex.find(y=>y.eid==x.eid),sg=cx?sugOf(cx):null;
return `<div class="li"><span><b>${e(libOf(x.eid).n)}</b> ${pr.w?'🏅 record de charge ':''}${pr.e?'🏅 record de 1RM estimé':''}<div class="mu">Fait : ${setTxt(x.sets.filter(work))}</div>${sg&&sg.sets.length?`<div class="mu">Prochaine fois : ${setTxt(sg.sets)} · ${e(sg.why)}</div>`:''}</span></div>`}).join('')}<div class="mu">Tu peux modifier ou refuser ces objectifs dans l’onglet Progression.</div></div>`};

SV.hist=()=>{const P=SP(),exs=P.lib.filter(x=>hist(x.id).length);if(!exs.length)return '<div class="card"><div class="mu">Aucune série validée pour l’instant. Termine une séance pour voir ta progression.</div></div>';
if(!exs.find(x=>x.id==hx))hx=exs[0].id;const lb=libOf(hx),rows=logsAsc().filter(l=>l.ex.some(x=>x.eid==hx)&&inPer(l.date)).map(l=>{const s=l.ex.filter(x=>x.eid==hx).flatMap(x=>x.sets.filter(work));const b=s.reduce((a,c)=>e1(c.w,c.r)>e1(a.w,a.r)?c:a,s[0]);return{d:l.date,s,b,v:sum(s.map(q=>q.w*q.r)),e:b?e1(b.w,b.r):0}}).filter(r=>r.s.length);
const all=hist(hx).flat(),cx=P.prog.flatMap(p=>p.sess).flatMap(s=>s.ex).find(x=>x.eid==hx)||{sets:3,lo:8,hi:12,rir:2},sg=suggest(hist(hx),cfgOf(cx),lowRec(),P.set.dl),t=P.tgt[hx],sets=(t&&!t.refuse?t.sets:sg.sets),f=rows[0],la=rows[rows.length-1];
return `<div class="row"><select data-zc="hx">${exs.map(x=>`<option value="${+x.id}" ${x.id==hx?'selected':''}>${e(x.n)}</option>`).join('')}</select>${perSel()}</div>
<div class="grid" style="margin-top:12px"><div class="card"><h2>1RM estimé par séance</h2>${lc([{pts:rows.map(r=>[tsd(r.d),r.e,r.d+' : '+r.e+' kg']),c:'var(--ac)'}])}<div class="mu">${f&&la&&f!==la&&f.e?'Évolution : '+((la.e-f.e)/f.e*100).toFixed(1)+' % sur la période':''}</div></div>
<div class="card"><h2>Volume par séance (kg)</h2>${lc([{pts:rows.map(r=>[tsd(r.d),Math.round(r.v),r.d+' : '+Math.round(r.v)+' kg']),c:'var(--or)'}])}</div>
<div class="card"><h2>Records</h2><div class="li"><span>Charge max</span><b>${Math.max(0,...all.map(s=>s.w))} kg</b></div><div class="li"><span>Répétitions max</span><b>${Math.max(0,...all.map(s=>s.r))}</b></div><div class="li"><span>Volume max (séance)</span><b>${Math.round(Math.max(0,...hist(hx).map(a=>sum(a.map(s=>s.w*s.r)))))} kg</b></div><div class="li"><span>1RM estimé max</span><b>${Math.max(0,...all.map(s=>e1(s.w,s.r)))} kg</b></div></div>
<div class="card"><h2>Objectif de la prochaine séance</h2>${sg.stag?'<div class="wm">Stagnation détectée sur 3 séances : options possibles : consolider, changer la fourchette de répétitions, vérifier récupération et nutrition, ou semaine de décharge. À toi de décider.</div>':''}${sets.length?sets.map((s,i)=>`<div class="row"><span class="mu f0">Série ${i+1}</span><input type="number" step="any" inputmode="decimal" data-zc="tg" data-k="${hx}|${i}|w" value="${s.w}"><input type="number" inputmode="numeric" data-zc="tg" data-k="${hx}|${i}|r" value="${s.r}"></div>`).join(''):'<div class="mu">Pas de proposition (pas d’historique, ou refusée).</div>'}<div class="mu">${e(sg.why)}</div><div class="row"><button class="b s" data-z="tgno" data-e="${hx}">Refuser</button><button class="b s" data-z="tgreset" data-e="${hx}">Rétablir la suggestion</button></div></div>
<div class="card" style="grid-column:1/-1"><h2>Historique</h2>${rows.slice().reverse().map(r=>`<div class="li"><span>${r.d}<div class="mu">${setTxt(r.s)}</div></span><span class="mu f0">${Math.round(r.v)} kg · 1RM ~${r.e}</span></div>`).join('')}</div></div>`};

SV.mus=()=>{const P=SP(),tg=P.set.target;
return `<div class="card">${perSel().replace('data-zc="per"','data-zc="per" style="display:none"')}<h2>Volume des 7 derniers jours</h2>${MU.map(m=>{const a=mstat(m,7),t=P.mt[m]||tg;return `<div class="li" data-z="sm" data-k="${e(m)}" style="cursor:pointer"><span>${e(m)}<div class="mu">directes ${a.dir} · indirectes ${a.ind}</div>${bar(a.dir/t*100)}</span><span class="mu f0">objectif ${t}</span></div>`}).join('')}<div class="mu">Séries directes et indirectes comptées séparément, sans pondération. Les objectifs sont personnels : ce ne sont pas des seuils physiologiques certains.</div></div>
${(()=>{const a=mstat(sm,7),b=mstat(sm,30),ex=P.lib.filter(x=>x.m.includes(sm)||(x.s||[]).includes(sm)),wk=[0,1,2,3,4,5,6,7].map(i=>{const to=Date.now()-i*7*864e5,fr=to-7*864e5;return sum(P.logs.filter(l=>tsd(l.date)>fr&&tsd(l.date)<=to).flatMap(l=>l.ex.filter(x=>libOf(x.eid).m.includes(sm)).map(x=>x.sets.filter(work).length)))}).reverse();
return `<div class="card" style="margin-top:12px"><h2>${e(sm)}</h2><div class="stats"><div><div class="mu">Séries directes (7 j)</div><div class="big">${a.dir}</div></div><div><div class="mu">Indirectes (7 j)</div><div class="big">${a.ind}</div></div><div><div class="mu">Fréquence (7 j)</div><div class="big">${a.dates.size}</div></div><div><div class="mu">Directes (30 j)</div><div class="big">${b.dir}</div></div></div><div class="mu">Dernière sollicitation : ${a.last||b.last||'–'}</div><h2 style="margin-top:12px">Séries directes par semaine (8 semaines)</h2><div class="mc">${wk.map(n=>`<i title="${n}" style="height:${Math.max(4,n*8)}px"></i>`).join('')}</div>
<label class="mu">Objectif personnel (séries directes par semaine)</label><input type="number" data-zc="mt" value="${P.mt[sm]||tg}"><div class="mu">Exercices associés : ${ex.map(x=>e(x.n)).join(', ')||'–'}</div></div>`})()}
<div class="mu" style="margin:10px 4px">Carte anatomique SVG : pas encore disponible, la sélection se fait par liste.</div>`};

const libList=()=>{const P=SP(),q=lq.toLowerCase();return P.lib.filter(x=>!q||x.n.toLowerCase().includes(q)||x.m.join(' ').toLowerCase().includes(q)).sort((a,b)=>(b.fav?1:0)-(a.fav?1:0)||a.n.localeCompare(b.n)).map(x=>`<div class="li"><button class="x" data-z="lfav" data-i="${+x.id}" aria-label="Favori">${x.fav?'★':'☆'}</button><span>${e(x.n)}<div class="mu">${e(x.eq)} · ${e(x.m.join(', '))}${(x.s||[]).length?' (+ '+e(x.s.join(', '))+')':''} · pas ${x.inc} kg</div></span><button class="b s f0" data-z="ledit" data-i="${+x.id}">Modifier</button></div>`).join('')||'<div class="mu">Aucun résultat.</div>'};
SV.lib=()=>{const P=SP(),x=le?P.lib.find(y=>y.id==le):null,ms=(sel)=>MU.map(m=>`<option ${sel.includes(m)?'selected':''}>${e(m)}</option>`).join('');
return `<input id="lq" placeholder="Rechercher un exercice ou un muscle" value="${e(lq)}"><div class="grid"><div class="card"><div id="ll">${libList()}</div></div>
<div class="card"><h2>${x?'Modifier l’exercice':'Nouvel exercice'}</h2><input id="le_n" placeholder="Nom" value="${e(x?x.n:'')}"><select id="le_eq">${['Barre','Haltères','Machine','Poulie','Élastique','Poids du corps','Autre'].map(k=>`<option ${x&&x.eq==k?'selected':''}>${k}</option>`).join('')}</select><label class="mu">Muscles principaux (appui long pour en choisir plusieurs)</label><select id="le_m" multiple size="5">${ms(x?x.m:[])}</select><label class="mu">Muscles secondaires</label><select id="le_s" multiple size="5">${ms(x?x.s||[]:[])}</select><div class="row"><div><label class="mu">Incrément (kg)</label><input id="le_i" type="number" step="any" value="${x?x.inc:2.5}"></div></div><input id="le_r" placeholder="Réglages machine, siège, poignées" value="${e(x?x.set:'')}"><textarea id="le_t" placeholder="Consignes et notes personnelles">${e(x?x.notes:'')}</textarea><div class="row"><button class="b" data-z="lsave">${x?'Enregistrer':'Créer'}</button>${x?`<button class="b s" data-z="ledit" data-i="0">Annuler</button><button class="b d" data-z="ldelx" data-i="${+x.id}">${cz=='x'+x.id?'Confirmer':'Supprimer'}</button>`:''}</div><div class="mu">Photos et vidéos personnelles : non disponibles dans cette version.</div></div></div>`};

SV.body=()=>{const P=SP(),bw=P.body.slice().sort((a,b)=>a.date<b.date?-1:1).filter(x=>inPer(x.date)),ma=mavg(bw.map(x=>x.w),7),mf=[['bd','Bras D'],['bg','Bras G'],['po','Poitrine'],['ep','Épaules'],['ta','Taille'],['ha','Hanches'],['cu','Cuisses'],['mo','Mollets'],['mg','Masse grasse estimée (%)']],ms=P.meas.slice().sort((a,b)=>a.date<b.date?-1:1);
const A=ms.find(x=>x.date==ca)||ms[0],B=ms.find(x=>x.date==cb)||ms[ms.length-1],g=bw.length>=14?(avg(bw.slice(-7).map(x=>x.w))-avg(bw.slice(-14,-7).map(x=>x.w))):null;
return `<div class="grid"><div class="card"><h2>Poids du jour</h2><div class="row"><input id="bw" type="number" step="0.1" inputmode="decimal" placeholder="kg"><button class="b f0" data-z="wadd">Enregistrer</button></div><label class="mu">Objectif de poids (kg)</label><input type="number" step="0.1" data-zc="wgoal" value="${P.set.wgoal||''}">${perSel()}${g!==null?`<div class="mu">Variation : ${g>=0?'+':''}${g.toFixed(2)} kg/semaine (moyenne des 7 derniers jours contre les 7 précédents)</div>`:''}${P.set.wgoal&&bw.length?`<div class="mu">Écart à l’objectif : ${(bw[bw.length-1].w-P.set.wgoal).toFixed(1)} kg</div>`:''}</div>
<div class="card"><h2>Poids et moyenne mobile 7 jours</h2>${lc([{pts:bw.map(x=>[tsd(x.date),x.w,x.date+' : '+x.w+' kg']),c:'var(--mu)'},{pts:bw.map((x,i)=>[tsd(x.date),ma[i],'Moyenne : '+ma[i]]),c:'var(--ac)'}])}</div>
<div class="card"><h2>Mensurations (cm)</h2>${mf.map(([k,l])=>`<input id="ms_${k}" type="number" step="0.1" inputmode="decimal" placeholder="${l}">`).join('')}<button class="b" data-z="madd">Enregistrer</button><div class="mu">La masse grasse saisie est une estimation, pas une mesure.</div></div>
<div class="card"><h2>Comparer deux dates</h2>${ms.length>1?`<div class="row"><select data-zc="ca">${ms.map(x=>`<option ${A&&A.date==x.date?'selected':''}>${x.date}</option>`).join('')}</select><select data-zc="cb">${ms.map(x=>`<option ${B&&B.date==x.date?'selected':''}>${x.date}</option>`).join('')}</select></div>${mf.filter(([k])=>A[k]&&B[k]).map(([k,l])=>`<div class="li"><span>${l}</span><span class="mu">${A[k]} → ${B[k]}</span><b>${(B[k]-A[k]>=0?'+':'')+(B[k]-A[k]).toFixed(1)}</b></div>`).join('')}`:'<div class="mu">Il faut au moins deux enregistrements.</div>'}<div class="mu">Photos de progression : non disponibles dans cette version.</div></div>
<div class="card" style="grid-column:1/-1"><h2>Historique du poids</h2>${bw.slice().reverse().slice(0,12).map(x=>`<div class="li"><span>${x.date}</span><b>${x.w} kg</b><button class="x" data-z="wdel" data-i="${+x.id}">×</button></div>`).join('')||'<div class="mu">Aucune mesure.</div>'}</div></div>`};

SV.rec=()=>{const P=SP(),r=recToday(),d=days(14).reverse();
return `<div class="grid"><div class="card"><h2>Aujourd’hui</h2>${[['sq','Qualité du sommeil'],['en','Énergie'],['mo','Motivation'],['st','Stress'],['co','Courbatures'],['di','Difficulté de la dernière séance']].map(([k,l])=>`<label class="mu">${l} : <span id="rc_${k}">${r[k]||'–'}</span>/5</label><input type="range" min="1" max="5" data-rc="${k}" value="${r[k]||3}">`).join('')}<div class="row"><div><label class="mu">FC repos (bpm)</label><input type="number" data-zc="rcn" data-k="hr" value="${r.hr||''}"></div><div><label class="mu">VFC (ms)</label><input type="number" data-zc="rcn" data-k="hrv" value="${r.hrv||''}"></div></div><div class="mu">Saisie déclarative, sans interprétation médicale.</div></div>
<div class="card"><h2>14 jours : repères descriptifs</h2><div class="li mu"><span>Jour</span><span>Sommeil</span><span>Énergie</span><span>Volume</span></div>${d.map(x=>{const rr=P.rec[x]||{},c=S.ci[x]||{},v=sum(P.logs.filter(l=>l.date==x).flatMap(l=>l.ex.flatMap(y=>y.sets.filter(work).map(s=>s.w*s.r))));return `<div class="li"><span>${x.slice(5)}</span><span>${c.sleep??'–'}${c.sleep?' h':''}</span><span>${rr.en??'–'}</span><span>${v?Math.round(v):'–'}</span></div>`}).join('')}<div class="mu">Ces rapprochements décrivent ce qui s’est passé ; ils ne prouvent aucune cause.</div></div>
<div class="card"><h2>Journal des blessures</h2><select id="ij_z">${MU.concat(['Épaule','Coude','Poignet','Genou','Cheville','Dos','Autre']).map(m=>`<option>${e(m)}</option>`).join('')}</select><input id="ij_n" placeholder="Description, circonstances"><button class="b" data-z="iadd">Ajouter</button>${P.inj.slice().reverse().map(x=>`<div class="li"><span>${e(x.z)} · ${e(x.n)}<div class="mu">${e(x.date)}${x.ok?' · résolu':''}</div></span><button class="b s f0" data-z="ires" data-i="${+x.id}">${x.ok?'Rouvrir':'Résolu'}</button><button class="x" data-z="idel" data-i="${+x.id}">×</button></div>`).join('')}</div>
<div class="card"><h2>Mobilité et rééducation</h2><input id="mb_n" placeholder="Exercice"><input id="mb_t" placeholder="Série, durée, consignes"><button class="b" data-z="mbadd">Ajouter</button>${P.mob.map(x=>`<div class="li"><span>${e(x.n)}<div class="mu">${e(x.t)}</div></span><button class="x" data-z="mbdel" data-i="${+x.id}">×</button></div>`).join('')}</div></div>`};

SV.car=()=>{const P=SP(),c=P.cardio.slice().sort((a,b)=>a.date<b.date?-1:1).filter(x=>inPer(x.date)),ty=['Course à pied','Marche','Vélo','Football','Natation','Randonnée','Rameur','Autre'],pace=x=>x.km>0&&x.min>0?(x.min/x.km):0;
return `<div class="grid"><div class="card"><h2>Ajouter une activité</h2><select id="ca_t">${ty.map(t=>`<option>${t}</option>`).join('')}</select><div class="row"><input id="ca_m" type="number" inputmode="decimal" placeholder="Durée (min)"><input id="ca_k" type="number" step="any" inputmode="decimal" placeholder="Distance (km)"></div><div class="row"><input id="ca_h" type="number" placeholder="FC moy."><input id="ca_x" type="number" placeholder="FC max"></div><div class="row"><input id="ca_d" type="number" placeholder="Dénivelé (m)"><input id="ca_p" type="number" placeholder="Pas"></div><div class="row"><input id="ca_e" type="number" min="1" max="10" placeholder="Effort 1-10"><input id="ca_c" type="number" placeholder="kcal (estimées)"></div><input id="ca_n" placeholder="Notes"><button class="b" data-z="cadd">Enregistrer</button><div class="mu">Imports de fichiers et zones cardiaques : pas encore disponibles.</div></div>
<div class="card"><h2>Distance par activité</h2>${perSel()}${lc([{pts:c.filter(x=>x.km>0).map(x=>[tsd(x.date),x.km,x.date+' : '+x.km+' km'])}])}</div>
<div class="card" style="grid-column:1/-1"><h2>Historique</h2>${c.slice().reverse().map(x=>`<div class="li"><span>${e(x.t)} · ${x.date}<div class="mu">${x.min} min${x.km?' · '+x.km+' km · '+(x.km>0?(60*x.km/x.min).toFixed(1)+' km/h · '+Math.floor(pace(x))+':'+String(Math.round(pace(x)%1*60)).padStart(2,'0')+' min/km':''):''}${x.hr?' · FC '+x.hr+(x.hx?'/'+x.hx:''):''}${x.rpe?' · effort '+x.rpe+'/10':''}${x.kcal?' · ~'+x.kcal+' kcal (estimé)':''}${x.n?' · '+e(x.n):''}</div></span><button class="x" data-z="cdel" data-i="${+x.id}">×</button></div>`).join('')||'<div class="mu">Aucune activité.</div>'}</div></div>`};

SV.cal=()=>{const P=SP(),mon=new Date();mon.setDate(mon.getDate()-((mon.getDay()+6)%7)+wo*7);const wk=Array.from({length:7},(_,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);return d}),all=P.prog.filter(p=>!p.arch).flatMap(p=>p.sess),td=T();
const reg=[11,10,9,8,7,6,5,4,3,2,1,0].map(i=>{const to=Date.now()-i*7*864e5,fr=to-7*864e5;return P.logs.filter(l=>tsd(l.date)>fr&&tsd(l.date)<=to).length});
return `<div class="row" style="margin-bottom:10px"><button class="b s f0" data-z="wo" data-n="-1">‹</button><b style="text-align:center">Semaine du ${wk[0].toLocaleDateString('fr-BE',{day:'numeric',month:'long'})}</b><button class="b s f0" data-z="wo" data-n="1">›</button></div>
<div class="card">${wk.map(d=>{const ds=T(d),pl=all.filter(s=>s.days.includes(d.getDay())),dn=P.logs.filter(l=>l.date==ds);return `<div class="li"><span><b>${d.toLocaleDateString('fr-BE',{weekday:'short',day:'numeric'})}</b>${P.rest[ds]?' · repos':''}${dn.map(l=>`<div class="mu">✓ ${e(l.name)}</div>`).join('')}${pl.filter(s=>!dn.some(l=>l.sid==s.id)).map(s=>`<div class="mu">${ds<td?'✗ manquée':'○ prévue'} : ${e(s.n)}</div>`).join('')}</span><button class="b s f0" data-z="rd" data-d="${ds}">${P.rest[ds]?'Retirer repos':'Repos'}</button></div>`}).join('')}<div class="mu">Les séances prévues viennent des jours choisis dans les programmes et apparaissent dans l’Agenda sans double saisie.</div></div>
<div class="card" style="margin-top:12px"><h2>Régularité (12 semaines)</h2><div class="mc">${reg.map(n=>`<i title="${n} séance(s)" style="height:${Math.max(4,n*18)}px"></i>`).join('')}</div></div>`};

SV.coach=()=>{const P=SP(),tg=P.set.target,low=MU.filter(m=>mstat(m,7).dir<(P.mt[m]||tg)&&(P.mt[m]||tg)>0).slice(0,8),st=P.lib.filter(x=>{const h=hist(x.id);return h.length>=3&&suggest(h,{sets:3,lo:8,hi:12,rir:2,inc:x.inc},false,false).stag}),all=P.prog.filter(p=>!p.arch).flatMap(p=>p.sess),pl=all.filter(s=>s.days.length).length||all.length,wk=P.logs.filter(l=>days(7).includes(l.date)).length,mo=P.logs.filter(l=>days(30).includes(l.date));
const wd=P.set.lastDl?Math.floor((Date.now()-tsd(P.set.lastDl))/(7*864e5)):null;
return `<div class="grid"><div class="card"><h2>Bilan de la semaine</h2><div class="li"><span>Séances réalisées</span><b>${wk}/${pl}</b></div><div class="li"><span>Séances sur 30 jours</span><b>${mo.length}</b></div><div class="li"><span>Volume total 30 j (kg)</span><b>${Math.round(sum(mo.map(l=>sum(l.ex.flatMap(x=>x.sets.filter(work).map(s=>s.w*s.r)))))).toLocaleString('fr-BE')}</b></div></div>
<div class="card"><h2>Suggestions</h2>${low.length?`<div class="li"><span>Sous ton objectif cette semaine (séries directes) : ${e(low.join(', '))}</span></div>`:'<div class="li"><span>Tous tes objectifs de séries sont atteints cette semaine.</span></div>'}${st.length?`<div class="li"><span>Stagnation sur 3 séances : ${e(st.map(x=>x.n).join(', '))}. Pistes : consolider, changer la fourchette de répétitions, vérifier récupération et alimentation.</span></div>`:''}${wd!==null&&wd>=P.set.deload?`<div class="li"><span>Dernière décharge il y a ${wd} semaines (rappel réglé à ${P.set.deload}) : une décharge peut être envisagée.</span></div>`:''}<div class="row"><button class="b s" data-z="dl">${P.set.dl?'Terminer la décharge':'Activer la semaine de décharge'}</button></div></div>
<div class="card" style="grid-column:1/-1"><h2>Règles utilisées (locales et modifiables)</h2><div class="mu">1. Double progression : si toutes les séries atteignent le haut de la fourchette avec un RIR au moins égal à la cible moins 0,5, la charge augmente de l’incrément de l’exercice et les répétitions reviennent au bas de la fourchette.<br>2. Si le haut de la fourchette est atteint avec un effort trop élevé, ou si la récupération déclarée est basse (énergie ou sommeil ≤ 2/5), la charge est maintenue.<br>3. Sinon : +1 répétition par série à charge égale.<br>4. Stagnation : le meilleur 1RM estimé des 3 dernières séances ne dépasse pas le premier des trois.<br>5. Décharge : charge −10 %, volume divisé par deux.<br>Aucune donnée ne quitte ton appareil ; rien n’est appliqué sans ton accord.</div></div></div>`};

SV.set=()=>{const s=SP().set;return `<div class="card"><h2>Réglages sportifs</h2>${[['rest','Repos par défaut (s)'],['deload','Rappel de décharge (semaines)'],['target','Objectif de séries directes par muscle et par semaine']].map(([k,l])=>`<label class="mu">${l}</label><input type="number" data-zc="set" data-k="${k}" value="${s[k]}">`).join('')}<div class="mu">Unité : kilogrammes. Les incréments se règlent exercice par exercice (onglet Exercices). Personnalisation des cartes du tableau de bord : pas encore disponible.</div></div>`};
SV.src=()=>`<div class="card"><h2>Sources et méthodologie</h2><div class="li"><span>Schoenfeld BJ, Ogborn D, Krieger JW. Dose-response relationship between weekly resistance training volume and increases in muscle mass. J Sports Sci. 2017. DOI 10.1080/02640414.2016.1210197<div class="mu">DOI vérifié lors de la création de cette version.</div></span></div><div class="li"><span>American College of Sports Medicine. Progression models in resistance training for healthy adults. Med Sci Sports Exerc. 2009. DOI 10.1249/MSS.0b013e3181915670<div class="mu">Référence fournie, non revérifiée ici.</div></span></div><div class="li"><span>Zourdos MC et al. Novel resistance training-specific RPE scale measuring repetitions in reserve. J Strength Cond Res. 2016. DOI 10.1519/JSC.0000000000001049<div class="mu">Référence fournie, non revérifiée ici.</div></span></div><div class="li"><span>Heaselgrave SR et al. Dose-response relationship of weekly resistance-training volume and frequency on muscular adaptations in trained men. Int J Sports Physiol Perform. 2019. DOI 10.1123/ijspp.2018-0427<div class="mu">Référence plus récente, trouvée lors de la vérification.</div></span></div>
<div class="mu" style="margin-top:10px"><b>Méthode.</b> 1RM estimé : formule d’Epley, poids × (1 + répétitions/30) : une estimation, peu fiable au-delà de 10 répétitions. Le RIR est déclaratif. Les moyennes issues des études ne sont pas des prescriptions individuelles. Les objectifs de séries sont des repères personnels. Aucun score de récupération ni prédiction de progression n’est calculé.</div></div>`;

const sAct=()=>{S.sp.last=S.sp.last||0};
function zreset(){cz=''}
function cfz(k,f){if(cz!==k){cz=k;return true}cz='';f();return true}
const ZA={st:b=>{spt=b.dataset.k;cz=''},
pnew:()=>{const n=v('pn').trim();if(!n)return false;SP().prog.push({id:id(),n,arch:0,sess:[]})},
parch:b=>{const p=SP().prog.find(x=>x.id==b.dataset.p);p.arch=p.arch?0:1},
pdup:b=>{const P=SP(),p=P.prog.find(x=>x.id==b.dataset.p),c=JSON.parse(JSON.stringify(p));c.id=id();c.n+=' (copie)';c.sess.forEach(s=>s.id=id());P.prog.push(c)},
pdel:b=>cfz('p'+b.dataset.p,()=>{const P=SP();P.prog=P.prog.filter(x=>x.id!=b.dataset.p)}),
snew:b=>{const n=v('sn_'+b.dataset.p).trim();if(!n)return false;SP().prog.find(x=>x.id==b.dataset.p).sess.push({id:id(),n,days:[],ex:[]})},
sedit:b=>{pes=+b.dataset.s;spt='prog'},
sdup:b=>{const p=SP().prog.find(x=>x.id==b.dataset.p),s=p.sess.find(x=>x.id==b.dataset.s),c=JSON.parse(JSON.stringify(s));c.id=id();c.n+=' (copie)';p.sess.push(c)},
sdel:b=>{const p=SP().prog.find(x=>x.id==b.dataset.p);p.sess=p.sess.filter(x=>x.id!=b.dataset.s);if(pes==b.dataset.s)pes=0},
sday:b=>{const s=findS(b.dataset.s),d=+b.dataset.d;s.days=s.days.includes(d)?s.days.filter(x=>x!=d):s.days.concat(d)},
xadd:b=>{findS(b.dataset.s).ex.push({eid:+v('xa'),sets:3,lo:8,hi:12,rir:2,rest:SP().set.rest,warm:0,tempo:'',note:'',alt:0})},
xmv:b=>{const a=findS(b.dataset.s).ex,i=+b.dataset.i,j=i+ +b.dataset.n;if(j<0||j>=a.length)return false;[a[i],a[j]]=[a[j],a[i]]},
xdel:b=>{findS(b.dataset.s).ex.splice(+b.dataset.i,1)},
lstart:b=>{const P=SP();spt='live';if(P.live)return;const s=findS(b.dataset.s);if(!s||!s.ex.length){zm='Ajoute d’abord des exercices à cette séance (Programmes).';spt='prog';pes=s?s.id:0;return}
P.live={sid:s.id,name:s.n,t0:Date.now(),rest:0,note:'',ex:s.ex.map(x=>{const tg=target(x),sets=[];for(let i=0;i<(x.warm||0);i++)sets.push({t:'w',w:null,r:null,rir:null,ok:false});for(let i=0;i<Math.max(1,x.sets);i++){const q=tg[i]||tg[tg.length-1];sets.push({t:'n',w:q?q.w:null,r:q?q.r:null,rir:null,ok:false})}return{eid:x.eid,cfg:{...x},sets}})}},
lok:b=>{const L=SP().live,ei=+b.dataset.e,si=+b.dataset.i,s=L.ex[ei].sets[si],g=f=>{const el=document.querySelector(`[data-lv="${ei}|${si}|${f}"]`);return el&&el.value!==''?+el.value:null};s.w=g('w');s.r=g('r');s.rir=g('rir');
if(!s.ok&&(s.w===null||s.w<0||!(s.r>0))){zm='Renseigne la charge et les répétitions avant de valider la série.';return}
s.ok=!s.ok;if(s.ok){L.rest=Date.now()+(L.ex[ei].cfg.rest||SP().set.rest)*1000}},
ladd:b=>{const x=SP().live.ex[+b.dataset.e],l=x.sets[x.sets.length-1];x.sets.push({t:'n',w:l?l.w:null,r:l?l.r:null,rir:null,ok:false})},
lsd:b=>{SP().live.ex[+b.dataset.e].sets.splice(+b.dataset.i,1)},
lap:b=>{const L=SP().live,x=L.ex[+b.dataset.e],sg=suggest(hist(x.eid),{sets:x.cfg.sets,lo:x.cfg.lo,hi:x.cfg.hi,rir:x.cfg.rir,inc:libOf(x.eid).inc||2.5},lowRec(),SP().set.dl);let i=0;x.sets.forEach(s=>{if(s.t=='w'||s.ok)return;const q=sg.sets[Math.min(i++,sg.sets.length-1)];if(q){s.w=q.w;s.r=q.r}})},
lrep:b=>{const x=SP().live.ex[+b.dataset.e];x.eid=+v('lr_'+b.dataset.e)},
labort:()=>cfz('ab',()=>{SP().live=null}),
lend:()=>{const P=SP(),L=P.live;if(!L)return false;const note=v('ln');const ex=L.ex.map(x=>({eid:x.eid,sets:x.sets.filter(s=>s.ok).map(s=>({w:s.w,r:s.r,rir:s.rir,t:s.t,ok:true}))})).filter(x=>x.sets.length);
if(!ex.length){zm='Valide au moins une série avant de terminer.';return}
const prs=ex.map(x=>{const h=hist(x.eid).flat(),w=x.sets.filter(work);return{eid:x.eid,w:h.length&&Math.max(0,...w.map(s=>s.w))>Math.max(0,...h.map(s=>s.w))?1:0,e:h.length&&Math.max(0,...w.map(s=>e1(s.w,s.r)))>Math.max(0,...h.map(s=>e1(s.w,s.r)))?1:0}});
const lg={id:id(),date:T(),sid:L.sid,name:L.name,dur:Math.max(1,Math.round((Date.now()-L.t0)/60000)),ex,note,prs};P.logs.push(lg);P.live=null;P.last=lg.id;spt='recap'},
tgno:b=>{const t=SP().tgt,h=logsAsc().filter(l=>l.ex.some(y=>y.eid==b.dataset.e)).pop();if(h)t[b.dataset.e]={d:h.date+h.id,refuse:1,sets:[]}},
tgreset:b=>{delete SP().tgt[b.dataset.e]},
sm:b=>{sm=b.dataset.k},
lfav:b=>{const x=libOf(b.dataset.i);x.fav=!x.fav},
ledit:b=>{le=+b.dataset.i},
lsave:()=>{const P=SP(),n=v('le_n').trim();if(!n)return false;const sel=i=>Array.from(document.getElementById(i).selectedOptions).map(o=>o.value),m=sel('le_m');if(!m.length){zm='Choisis au moins un muscle principal.';return}
const o={n,eq:v('le_eq'),m,s:sel('le_s'),inc:Math.max(0.05,+v('le_i')||2.5),set:v('le_r'),notes:v('le_t')};if(le){Object.assign(P.lib.find(x=>x.id==le),o)}else P.lib.push({id:id(),fav:false,...o});le=0},
ldelx:b=>cfz('x'+b.dataset.i,()=>{const P=SP();P.lib=P.lib.filter(x=>x.id!=b.dataset.i);le=0}),
wadd:()=>{const w=+v('bw');if(!(w>20&&w<400))return false;const P=SP(),d=T(),o=P.body.find(x=>x.date==d);if(o)o.w=w;else P.body.push({id:id(),date:d,w})},
wdel:b=>{const P=SP();P.body=P.body.filter(x=>x.id!=b.dataset.i)},
madd:()=>{const o={id:id(),date:T()};let any=0;['bd','bg','po','ep','ta','ha','cu','mo','mg'].forEach(k=>{const x=v('ms_'+k);if(x!==''&&+x>0){o[k]=+x;any=1}});if(!any)return false;SP().meas.push(o)},
iadd:()=>{const n=v('ij_n').trim();if(!n)return false;SP().inj.push({id:id(),date:T(),z:v('ij_z'),n,ok:0})},
ires:b=>{const x=SP().inj.find(y=>y.id==b.dataset.i);x.ok=x.ok?0:1},idel:b=>{const P=SP();P.inj=P.inj.filter(y=>y.id!=b.dataset.i)},
mbadd:()=>{const n=v('mb_n').trim();if(!n)return false;SP().mob.push({id:id(),n,t:v('mb_t')})},mbdel:b=>{const P=SP();P.mob=P.mob.filter(y=>y.id!=b.dataset.i)},
cadd:()=>{const m=+v('ca_m');if(!(m>0))return false;const o={id:id(),date:T(),t:v('ca_t'),min:m},n=(k,f)=>{if(v(k)!==''&&+v(k)>0)o[f]=+v(k)};n('ca_k','km');n('ca_h','hr');n('ca_x','hx');n('ca_d','dn');n('ca_p','pas');n('ca_e','rpe');n('ca_c','kcal');if(v('ca_n'))o.n=v('ca_n').trim();SP().cardio.push(o)},
cdel:b=>{const P=SP();P.cardio=P.cardio.filter(y=>y.id!=b.dataset.i)},
wo:b=>{wo+=+b.dataset.n},rd:b=>{const r=SP().rest,d=b.dataset.d;r[d]?delete r[d]:r[d]=1},
dl:()=>{const s=SP().set;s.dl=!s.dl;if(!s.dl)s.lastDl=T();else s.lastDl=s.lastDl||''}};
const ZC={per:t=>{per=+t.value},hx:t=>{hx=+t.value},ca:t=>{ca=t.value},cb:t=>{cb=t.value},
sname:t=>{const s=findS(t.dataset.s);if(t.value.trim())s.n=t.value.trim();return false},
px:t=>{const[k,i,f]=t.dataset.k.split('|'),x=findS(+k).ex[+i];x[f]=['tempo','note'].includes(f)?t.value:Math.max(0,+t.value||0);return false},
tg:t=>{const[k,i,f]=t.dataset.k.split('|'),P=SP(),h=logsAsc().filter(l=>l.ex.some(y=>y.eid==k)).pop();if(!h)return false;let tt=P.tgt[k];if(!tt||tt.refuse){const cx=P.prog.flatMap(p=>p.sess).flatMap(s=>s.ex).find(x=>x.eid==k)||{sets:3,lo:8,hi:12,rir:2};tt={d:h.date+h.id,sets:suggest(hist(+k),cfgOf(cx),lowRec(),P.set.dl).sets}}tt.sets[+i][f]=Math.max(0,+t.value||0);P.tgt[k]=tt;return false},
mt:t=>{SP().mt[sm]=Math.max(0,+t.value||0)},wgoal:t=>{SP().set.wgoal=+t.value||0},rcn:t=>{const P=SP(),d=T();(P.rec[d]=P.rec[d]||{})[t.dataset.k]=+t.value||null;return false},
set:t=>{SP().set[t.dataset.k]=Math.max(0,+t.value||0);return false}};
document.addEventListener('click',x=>{const b=x.target.closest('[data-z]');if(!b)return;const f=ZA[b.dataset.z];if(!f)return;if(f(b)!==false){sv();render()}});
document.addEventListener('change',x=>{const t=x.target;if(t.dataset.lv){const[ei,si,f]=t.dataset.lv.split('|'),s=S.sp.live&&S.sp.live.ex[+ei]&&S.sp.live.ex[+ei].sets[+si];if(s){s[f]=f=='t'?t.value:(t.value===''?null:+t.value);sv()}return}
const k=t.dataset.zc;if(!k||!ZC[k])return;if(ZC[k](t)!==false){sv();render()}else sv()});
document.addEventListener('input',x=>{const t=x.target;if(t.dataset.rc){const P=SP(),d=T();(P.rec[d]=P.rec[d]||{})[t.dataset.rc]=+t.value;document.getElementById('rc_'+t.dataset.rc).textContent=t.value;sv();return}
if(t.id=='lq'){lq=t.value;const l=document.getElementById('ll');if(l)l.innerHTML=libList()}
if(t.id=='ln'&&S.sp.live){S.sp.live.note=t.value;sv()}});
const ag0=V.agenda;V.agenda=()=>{const P=SP(),dow=new Date(ad+'T12:00').getDay(),pl=P.prog.filter(p=>!p.arch).flatMap(p=>p.sess).filter(s=>s.days.includes(dow)),dn=P.logs.filter(l=>l.date==ad);
return ag0()+(pl.length||dn.length?`<div class="card" style="margin-top:12px" data-go="sport"><h2>Sport ce jour-là</h2>${dn.map(l=>`<div class="li"><span>✓ ${e(l.name)}</span></div>`).join('')}${pl.filter(s=>!dn.some(l=>l.sid==s.id)).map(s=>`<div class="li"><span>○ ${e(s.n)}</span></div>`).join('')}</div>`:'')};
setInterval(()=>{const L=S.sp&&S.sp.live;if(!L||locked)return;const g=document.getElementById('gt'),r=document.getElementById('rt');if(g)g.textContent=fmt(Math.floor((Date.now()-L.t0)/1000));if(r)r.textContent=L.rest?fmt(Math.max(0,Math.ceil((L.rest-Date.now())/1000))):'–'},1000);

/* ===== v5 : agenda, import, modèles, périodes, ajout rapide, mobile ===== */
/*PURE2*/
const nrm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'");
const tmin=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(s||'');return m?(+m[1])*60+(+m[2]):0};
const hmn=n=>{n=((Math.round(n)%1440)+1440)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const addm=(s,m)=>hmn(tmin(s)+m);
const tpar=s=>{const m=/(\d{1,2})\s*[h:]\s*(\d{2})?\s*(am|pm)?/i.exec(s||'');if(!m)return '';let h=+m[1];if(m[3]&&/pm/i.test(m[3])&&h<12)h+=12;if(m[3]&&/am/i.test(m[3])&&h==12)h=0;return h>23?'':hmn(h*60+(+m[2]||0))};
const dpar=s=>{s=String(s||'').trim();let m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);if(m)return m[1]+'-'+m[2]+'-'+m[3];m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/.exec(s);if(m){const y=m[3].length==2?'20'+m[3]:m[3];return y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')}return ''};
const unesc=s=>s.replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1');
function icsDate(v){const m=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(v);if(!m)return null;
if(!m[4])return{date:m[1]+'-'+m[2]+'-'+m[3],time:'',allday:true};
if(m[7]){const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]));return{date:T(d),time:hmn(d.getHours()*60+d.getMinutes()),allday:false}}
return{date:m[1]+'-'+m[2]+'-'+m[3],time:m[4]+':'+m[5],allday:false}}
function expand(c){if(c.x)return[];const s=c.s,b={uid:c.uid||'',t:c.t||'(sans titre)',date:s.date,start:s.time,end:s.allday?'':(c.e&&c.e.date==s.date&&c.e.time?c.e.time:(s.time?addm(s.time,60):'')),allday:s.allday,note:c.loc||''};
if(!c.rr)return[b];const r={};c.rr.split(';').forEach(p=>{const q=p.split('=');r[q[0]]=q[1]});
const iv=+r.INTERVAL||1,max=Math.min(+r.COUNT||400,400),un=r.UNTIL?icsDate(r.UNTIL.replace(/Z$/,'')):null,lim=un?un.date:T(new Date(Date.now()+400*864e5));
if(r.FREQ=='DAILY'||r.FREQ=='WEEKLY'){const WD={SU:0,MO:1,TU:2,WE:3,TH:4,FR:5,SA:6},by=r.BYDAY?r.BYDAY.split(',').map(x=>WD[x.slice(-2)]).filter(x=>x!=null):null,out=[],d=new Date(s.date+'T12:00'),w0=new Date(d);let n=0,g=0;
while(n<max&&g++<3000){const ds=T(d),k=Math.round((d-w0)/864e5);if(ds>lim)break;
const ok=r.FREQ=='DAILY'?k%iv==0:((by&&by.length?by:[w0.getDay()]).includes(d.getDay())&&Math.floor((k+((w0.getDay()+6)%7))/7)%iv==0);
if(ok){out.push({...b,date:ds,uid:b.uid?b.uid+'@'+ds:''});n++}d.setDate(d.getDate()+1)}
return out.length?out:[b]}
return[{...b,note:(b.note?b.note+' · ':'')+'récurrence non développée'}]}
function parseICS(txt){const L=txt.replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'').split('\n'),out=[];let c=null;
for(const ln of L){if(ln=='BEGIN:VEVENT'){c={};continue}if(ln=='END:VEVENT'){if(c&&c.s)out.push(...expand(c));c=null;continue}if(!c)continue;
const i=ln.indexOf(':');if(i<0)continue;const nm=ln.slice(0,i).split(';')[0].toUpperCase(),val=ln.slice(i+1);
if(nm=='SUMMARY')c.t=unesc(val);else if(nm=='UID')c.uid=val;else if(nm=='DTSTART')c.s=icsDate(val);else if(nm=='DTEND')c.e=icsDate(val);else if(nm=='RRULE')c.rr=val;else if(nm=='LOCATION')c.loc=unesc(val);else if(nm=='STATUS'&&val=='CANCELLED')c.x=1}
return out}
function csvRows(t){const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'&&t[i+1]=='"'){f+='"';i++}else if(ch=='"')q=false;else f+=ch}else if(ch=='"')q=true;else if(ch==','||ch==';'){r.push(f);f=''}else if(ch=='\n'){r.push(f);rows.push(r);r=[];f=''}else if(ch!='\r')f+=ch}if(f||r.length){r.push(f);rows.push(r)}return rows.filter(r=>r.some(x=>x.trim()))}
function parseCSV(t){const R=csvRows(t);if(R.length<2)throw new Error('Fichier CSV vide.');const h=R[0].map(x=>nrm(x.trim())),pick=(re,ex)=>h.findIndex((x,i)=>re.test(x)&&!(ex||[]).includes(i));
const ti=pick(/(titre|title|subject|objet|intitule|summary|cours|nom)/),da=pick(/(start date|date de d|^date|^jour)/,[ti]),st=pick(/(start time|heure de d|heure debut|^debut$|^start$|^de$)/,[ti,da]),en=pick(/(end time|heure de f|heure fin|^fin$|^end$|^a$)/,[ti,da,st]);
if(ti<0||da<0)throw new Error('Colonnes non reconnues : il faut au minimum un titre et une date.');
return R.slice(1).map(r=>{const s=st>=0?tpar(r[st]):'',e2=en>=0?tpar(r[en]):'';return{t:(r[ti]||'').trim(),date:dpar(r[da]),start:s,end:e2||(s?addm(s,60):''),allday:!s,uid:'',note:''}}).filter(x=>x.t&&x.date)}
const WDN={dimanche:0,lundi:1,mardi:2,mercredi:3,jeudi:4,vendredi:5,samedi:6};
function parseTxt(t,yr){const ev=[],sl=[],bad=[];for(let ln of t.split(/\r?\n/)){ln=ln.trim();if(!ln)continue;
const m=/^(?:(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)|(\d{4}-\d{2}-\d{2}|\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?))\s*[:,]?\s*(\d{1,2}\s*[h:]\s*\d{0,2})\s*(?:-|–|—|à|a)\s*(\d{1,2}\s*[h:]\s*\d{0,2})\s*[:,\-–]?\s*(.+)$/i.exec(ln);
if(!m){bad.push(ln);continue}const s=tpar(m[3]),e2=tpar(m[4]);if(!s||!e2||tmin(e2)<=tmin(s)){bad.push(ln);continue}
if(m[1])sl.push({d:WDN[nrm(m[1])],s,e:e2,t:m[5].trim()});else{let d=dpar(m[2]);if(!d){const q=/^(\d{1,2})[\/.\-](\d{1,2})$/.exec(m[2]);if(q)d=yr+'-'+q[2].padStart(2,'0')+'-'+q[1].padStart(2,'0')}if(!d){bad.push(ln);continue}ev.push({t:m[5].trim(),date:d,start:s,end:e2,allday:false,uid:'',note:''})}}
return{ev,sl,bad}}
const capf=s=>{s=(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):s};
function parseNL(raw,subs,now){now=now||new Date();raw=raw.trim();let m;const num=x=>parseFloat(String(x).replace(',','.'));
if(m=/(?:^|\s)(?:bu|bois|boire)\s+(\d+(?:[.,]\d+)?)\s*(ml|cl|l|litres?)(?:\s|$)/i.exec(raw)){const q=num(m[1]),u=m[2].toLowerCase();return{type:'water',ml:Math.round(u=='ml'?q:u=='cl'?q*10:q*1000)}}
if(m=/(?:^|\s)(?:dépensé|depense|dépense|payé|paye)\s+(\d+(?:[.,]\d+)?)\s*(?:€|euros?|eur)?\s*(?:pour|en|chez|au|à|de)?\s*(.*)$/i.exec(raw))return{type:'exp',amt:num(m[1]),label:capf(m[2])||'Dépense'};
if(m=/(?:^|\s)(?:reçu|recu|gagné|gagne)\s+(\d+(?:[.,]\d+)?)\s*(?:€|euros?|eur)?\s*(?:pour|de|en)?\s*(.*)$/i.exec(raw))return{type:'inc',amt:num(m[1]),label:capf(m[2])||'Revenu'};
if(m=/(?:^|\s)(?:étudié|etudie|révisé|revise|travaillé|travaille)\s+(.+?)\s+(?:pendant|durant|pour)\s+(\d+(?:[.,]\d+)?)\s*(h|heures?|min|minutes?)(?:\s|$)/i.exec(raw)){const q=num(m[2]),mn=Math.round(/^h/i.test(m[3])?q*60:q),k=nrm(m[1]),sub=subs.find(n=>nrm(n).includes(k)||k.includes(nrm(n)));return{type:'study',subject:sub||null,said:m[1].trim(),min:mn}}
if(m=/(?:^|\s)(?:mangé|mange|pris)\s+(.+)$/i.exec(raw))return{type:'meal',label:capf(m[1])};
const s=nrm(raw),WD=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];let off=null;
if(/apres-demain/.test(s))off=2;else if(/\bdemain\b/.test(s))off=1;else if(/aujourd'?hui/.test(s))off=0;else{const w=WD.findIndex(x=>new RegExp('\\b'+x+'\\b').test(s));if(w>=0)off=((w-now.getDay()+6)%7)+1}
const tm2=/(?:^|[\s,])(?:à|a)\s*(\d{1,2})\s*(?:h|:)\s*(\d{2})?|\b(\d{1,2})\s*h\s*(\d{2})?/i.exec(raw);
if(off!==null||tm2){const d=new Date(now);d.setDate(d.getDate()+(off||0));const st=tm2?hmn((+(tm2[1]||tm2[3]))*60+(+(tm2[2]||tm2[4])||0)):'09:00';
const ti=raw.replace(/apr[eè]s-demain|demain|aujourd['’]hui|\b(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/ig,' ').replace(/(?:^|[\s,])(?:à|a)\s*\d{1,2}\s*(?:h|:)\s*\d{0,2}|\b\d{1,2}\s*h\s*\d{0,2}/ig,' ').replace(/[,;]+/g,' ').replace(/\s+/g,' ').trim();
return{type:'ev',t:capf(ti)||'Événement',date:T(d),start:st,end:addm(st,60),guess:!tm2}}
return null}
const dupKey=x=>nrm(x.t||'')+'|'+x.date+'|'+(x.start||'');
/*ENDPURE2*/
const CALS0=[['univ','Université','#5e5ce6'],['cours','Cours','#0a84ff'],['blocus','Blocus','#af52de'],['exam','Examens','#ff3b30'],['sport','Musculation','#ff9500'],['rdv','Rendez-vous','#30b0c7'],['perso','Vie personnelle','#34c759'],['work','Travail','#8e8e93'],['loisir','Loisirs','#ff2d55'],['vac','Vacances','#ffcc00']];
let _u=0;const uid5=()=>Date.now()*1000+(_u++%1000);
function blocusTpl(){return{id:uid5(),n:'Semaine de blocus',slots:[]}}
function AG(){const A=S.ag;if(!A.cals.length){A.cals=CALS0.map(([i,n,c])=>({id:i,n,c,on:true}));A.tpls.push(blocusTpl())}
if(S.events.length){S.events.forEach(x=>A.evs.push({id:x.id,cal:'perso',date:x.date,start:x.time,end:addm(x.time,x.min||30),t:x.t}));S.events=[]}return A}
const _cl2=clean;clean=function(o){const r=_cl2(o);if(r.ag){for(const k of['cals','evs','tpls','per','imps'])if(!Array.isArray(r.ag[k]))throw new Error('Champ invalide : ag.'+k);for(const x of r.ag.evs)if(!x||typeof x.t!='string'||typeof x.date!='string')throw new Error('Événement invalide.')}return r};
QF.ev[3]=f=>AG().evs.push({id:uid5(),cal:'perso',date:T(),start:f.time||'09:00',end:addm(f.time||'09:00',+f.min||30),t:f.t});
let agv='day',pv=null,nlp=null,ud=[],tsl=[1],agq='',agmsg='';
const calOf=c=>AG().cals.find(x=>x.id==c)||{n:c,c:'#8e8e93',on:true};
const calOn=c=>calOf(c).on!==false;
const evAll=d=>AG().evs.filter(x=>x.date==d&&calOn(x.cal)).sort((a,b)=>tmin(a.start)-tmin(b.start)||(a.t<b.t?-1:1));
evs=d=>evAll(d).map(x=>({...x,time:x.start||'00:00',min:Math.max(0,tmin(x.end)-tmin(x.start))}));
const dayEv=d=>{let end=-1;return evAll(d).map(x=>{const s=tmin(x.start),c=!!x.start&&s<end;if(x.start&&x.end)end=Math.max(end,tmin(x.end));return{...x,cf:c}})};
function freeOf(d){const iv=evAll(d).filter(x=>x.start&&x.end&&tmin(x.end)>tmin(x.start)).map(x=>[tmin(x.start),tmin(x.end)]).sort((a,b)=>a[0]-b[0]),m=[];iv.forEach(i=>{const l=m[m.length-1];if(l&&i[0]<=l[1])l[1]=Math.max(l[1],i[1]);else m.push([i[0],i[1]])});let c=420;const fr=[];m.forEach(i=>{if(i[0]-c>=30&&c<1380)fr.push([c,Math.min(i[0],1380)]);c=Math.max(c,i[1])});if(1380-c>=30)fr.push([c,1380]);return{fr,free:fr.reduce((a,b)=>a+b[1]-b[0],0)}}
const curPer=d=>AG().per.filter(p=>p.from<=d&&d<=p.to).sort((a,b)=>a.from<b.from?1:-1)[0];
function nextEv(){const n=new Date(),now=n.getHours()*60+n.getMinutes();for(let i=0;i<15;i++){const d=T(new Date(Date.now()+i*864e5)),x=evAll(d).find(y=>i>0||!y.start||tmin(y.start)>=now);if(x)return x}return null}
const evRow=(x,sd)=>`<div class="ev" style="border-left-color:${e(calOf(x.cal).c)}" data-y="eo" data-i="${+x.id}"><span><b>${x.allday||!x.start?'Journée':(x.flex?'~':'')+e(x.start)+(x.end?'–'+e(x.end):'')}</b> ${e(x.t)}<div class="mu">${sd?e(fmtD(x.date))+' · ':''}${e(calOf(x.cal).n)}${x.imp?' · importé':''}${x.cf?' · ⚠ chevauchement':''}</div></span></div>`;
const pushUd=()=>{ud.push(JSON.stringify(AG().evs));ud=ud.slice(-15)};
const AGV=[['day','Jour'],['week','Semaine'],['month','Mois'],['year','Année'],['list','Liste'],['imp','Import'],['tpl','Modèles'],['per','Périodes'],['cals','Calendriers']];
const monOf=d=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const calSel=(id,sel)=>`<select id="${id}">${AG().cals.map(k=>`<option value="${e(k.id)}" ${k.id==sel?'selected':''}>${e(k.n)}</option>`).join('')}</select>`;
function listHtml(){const A=AG(),q=nrm(agq);let L;if(q)L=A.evs.filter(x=>calOn(x.cal)&&nrm(x.t).includes(q)).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:tmin(a.start)-tmin(b.start)).slice(0,100);else{const to=T(new Date(Date.now()+60*864e5));L=A.evs.filter(x=>calOn(x.cal)&&x.date>=T()&&x.date<=to).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:tmin(a.start)-tmin(b.start))}
let h='',last='';L.forEach(x=>{if(x.date!=last){h+=`<div class="mu" style="margin:10px 2px 2px">${e(fmtD(x.date))}</div>`;last=x.date}h+=evRow(x)});return h||'<div class="mu">Aucun événement.</div>'}
V.agenda=()=>{const A=AG(),D=ad,per=curPer(D);
const nav=(['day','week','month','year'].includes(agv))?`<div class="row" style="margin:6px 0 12px"><button class="b s f0" data-y="nv" data-n="-1">‹</button><button class="b s" data-y="td">Aujourd’hui</button><button class="b s f0" data-y="nv" data-n="1">›</button></div>`:'';
let body='';
if(agv=='day'){const ev=dayEv(D),fo=freeOf(D),dow=new Date(D+'T12:00').getDay(),P=SP(),pl=P.prog.filter(p=>!p.arch).flatMap(p=>p.sess).filter(s=>s.days.includes(dow)),dn=P.logs.filter(l=>l.date==D);
body=`<div class="sub">${e(fmtD(D))}${per?' · '+e(per.n):''}</div>${nav}<div class="card">${ev.map(x=>evRow(x)).join('')||'<div class="mu">Aucun événement ce jour-là.</div>'}${fo.free?`<div class="fr">Temps libre (7 h–23 h) : ${Math.floor(fo.free/60)} h ${String(fo.free%60).padStart(2,'0')}${fo.fr.slice(0,4).map(f=>' · '+hmn(f[0])+'–'+hmn(f[1])).join('')}</div>`:''}</div>
${pl.length||dn.length?`<div class="card" style="margin-top:12px"><h2>Musculation</h2>${dn.map(l=>`<div class="li"><span>✓ ${e(l.name)} · ${l.dur} min</span></div>`).join('')}${pl.filter(s=>!dn.some(l=>l.sid==s.id)).map(s=>`<div class="li"><span>○ ${e(s.n)}</span><button class="b f0" data-y="ss" data-s="${+s.id}">Démarrer</button></div>`).join('')}</div>`:''}`}
else if(agv=='week'){const m=monOf(D);body=`<div class="sub">Semaine du ${e(m.toLocaleDateString('fr-BE',{day:'numeric',month:'long'}))}</div>${nav}`+Array.from({length:7},(_,i)=>{const d=new Date(m);d.setDate(m.getDate()+i);const ds=T(d),ev=dayEv(ds);return `<div class="card" style="margin-bottom:10px"><button class="x" style="font-size:15px;font-weight:600;color:${ds==T()?'var(--ac)':'var(--tx)'}" data-y="gd" data-d="${ds}">${e(fmtD(ds))}</button>${ev.map(x=>evRow(x)).join('')||'<div class="mu">–</div>'}</div>`}).join('')}
else if(agv=='month'){const d0=new Date(D+'T12:00'),y=d0.getFullYear(),mo=d0.getMonth(),off=(new Date(y,mo,1).getDay()+6)%7;body=`<div class="sub">${e(d0.toLocaleDateString('fr-BE',{month:'long',year:'numeric'}))}</div>${nav}<div class="card"><div class="mg">${['L','M','M','J','V','S','D'].map(x=>`<div class="mu" style="text-align:center">${x}</div>`).join('')}${Array.from({length:42},(_,i)=>new Date(y,mo,1+i-off)).map(d=>{const ds=T(d),cs=[...new Set(evAll(ds).map(x=>x.cal))].slice(0,3);return `<button class="dc ${ds==T()?'td':''} ${d.getMonth()!=mo?'of':''}" data-y="gd" data-d="${ds}">${d.getDate()}<div class="dt">${cs.map(c=>`<i style="background:${e(calOf(c).c)}"></i>`).join('')}</div></button>`}).join('')}</div></div>`}
else if(agv=='year'){const y=D.slice(0,4);body=`<div class="sub">${y}</div>${nav}<div class="grid">${Array.from({length:12},(_,i)=>{const mm=y+'-'+String(i+1).padStart(2,'0'),n=A.evs.filter(x=>x.date.startsWith(mm)&&calOn(x.cal)).length;return `<button class="card" style="border:0;font:inherit;color:var(--tx);text-align:left;cursor:pointer" data-y="gm" data-d="${mm}-01"><h2>${e(new Date(y+'-'+String(i+1).padStart(2,'0')+'-01T12:00').toLocaleDateString('fr-BE',{month:'long'}))}</h2><div class="mu">${n} événement(s)</div></button>`}).join('')}</div>`}
else if(agv=='list')body=`<input id="ag_q" placeholder="Rechercher un événement" value="${e(agq)}"><div class="mu" style="margin:4px 2px">${agq?'Résultats':'À venir (60 jours)'}</div><div id="agl">${listHtml()}</div>`;
else if(agv=='imp')body=impView();else if(agv=='tpl')body=tplView();else if(agv=='per')body=perView();else body=calsView();
return `<h1>Agenda</h1><div class="pl">${AGV.map(([k,l])=>`<button class="${agv==k?'on':''}" data-y="vw" data-k="${k}">${l}</button>`).join('')}</div><div class="row" style="margin-bottom:10px"><button class="b" data-y="en">+ Événement</button>${ud.length?'<button class="b s" data-y="undo">Annuler la dernière modification</button>':''}</div>${agmsg?`<div class="wm">${e(agmsg)}</div>`:''}${body}`};
function impView(){const A=AG();let h=`<div class="card"><h2>Importer un emploi du temps</h2><div class="mu">Importation ponctuelle : les événements sont copiés dans l’app. Il n’y a pas de synchronisation automatique avec un autre calendrier. Formats lus : ICS (Apple, Google, université), CSV, texte. Les PDF et captures d’écran ne sont pas lus : convertis-les en ICS, CSV ou texte.</div><textarea id="ip_t" placeholder="Colle un ICS, un CSV ou un planning en texte. Exemples :&#10;lundi 09h00-10h20 Anatomie&#10;21/12/2026 9h00-10h20 Anatomie"></textarea><input id="ip_f" type="file" accept=".ics,.csv,.txt,text/calendar,text/csv,text/plain"><label class="mu">Calendrier de destination</label>${calSel('ip_c','univ')}<button class="b" data-y="ipar">Analyser</button></div>`;
if(pv){const it=pv.items;h+=`<div class="card" style="margin-top:12px"><h2>Aperçu : ${it.length} événement(s) détecté(s)</h2><div class="mu">Corrige ce qui doit l’être, décoche ce que tu ne veux pas. Les doublons sont décochés.</div>${it.slice(0,1500).map((x,i)=>`<div class="pv"><input type="checkbox" id="pv_o_${i}" ${x.dup?'':'checked'}><div class="f"><input class="w" id="pv_t_${i}" value="${e(x.t)}"><input id="pv_d_${i}" type="date" value="${e(x.date)}">${calSel('pv_c_'+i,x.cal)}<input id="pv_s_${i}" type="time" value="${e(x.start)}"><input id="pv_e_${i}" type="time" value="${e(x.end)}">${x.dup?'<div class="mu w">Doublon probable</div>':''}${x.note?`<div class="mu w">${e(x.note)}</div>`:''}</div></div>`).join('')}${it.length>1500?'<div class="mu">Seuls les 1500 premiers sont affichés.</div>':''}<div class="row" style="margin-top:10px"><button class="b s" data-y="ino">Annuler</button><button class="b" data-y="iok">Importer</button></div>${pv.slots.length?`<hr><h2>${pv.slots.length} créneau(x) par jour de semaine détecté(s)</h2><input id="ip_n" placeholder="Nom du modèle de semaine"><button class="b" data-y="itpl">Créer un modèle de semaine</button>`:''}${pv.bad.length?`<div class="mu">Lignes non comprises (${pv.bad.length}) : ${e(pv.bad.slice(0,3).join(' | '))}</div>`:''}</div>`}
h+=`<div class="card" style="margin-top:12px"><h2>Importations effectuées</h2>${A.imps.slice().reverse().map(x=>`<div class="li"><span>${e(x.n)}<div class="mu">${e(x.date)} · ${x.ids.length} événement(s)</div></span><button class="b s f0" data-y="iun" data-i="${+x.id}">${czz=='i'+x.id?'Confirmer':'Annuler'}</button></div>`).join('')||'<div class="mu">Aucune.</div>'}</div>`;return h}
function tplView(){const A=AG();return `<div class="card"><h2>Nouveau modèle</h2><input id="tn_n" placeholder="Nom (ex. Semaine de cours)"><button class="b" data-y="tnew">Créer</button><div class="mu">Un modèle se crée une fois puis s’applique à autant de dates que tu veux. Modifier un seul événement ne change pas le modèle.</div></div>`+A.tpls.map(t=>`<div class="card" style="margin-top:12px"><div class="row"><input value="${e(t.n)}" data-yc="tn" data-k="${+t.id}"><button class="b s f0" data-y="tdup" data-i="${+t.id}">Dupliquer</button><button class="b d f0" data-y="tdel" data-i="${+t.id}">${czz=='t'+t.id?'Confirmer':'Supprimer'}</button></div>
${DAYS.map(([l,d])=>{const s=t.slots.filter(x=>x.d==d).sort((a,b)=>tmin(a.s)-tmin(b.s));return s.length?`<div class="mu" style="margin-top:8px">${l}</div>`+s.map(x=>`<div class="li"><span>${x.flex?'~':''}${e(x.s)}–${e(x.e)} ${e(x.t)}</span><span class="mu f0">${e(calOf(x.cal).n)}</span><button class="x" data-y="tsx" data-i="${+t.id}" data-k="${e(x.k)}">×</button></div>`).join(''):''}).join('')}
<h2 style="margin-top:14px">Ajouter un créneau</h2><div>${DAYS.map(([l,d])=>`<button class="chip ${tsl.includes(d)?'on':''}" data-y="tsd" data-d="${d}">${l}</button>`).join('')}</div><div class="row"><input id="ts_s_${+t.id}" type="time" value="09:00"><input id="ts_e_${+t.id}" type="time" value="10:00"></div><input id="ts_t_${+t.id}" placeholder="Titre">${calSel('ts_c_'+t.id,'cours')}<label class="mu"><input type="checkbox" id="ts_f_${+t.id}" style="width:auto"> Heure de début flexible</label><button class="b" data-y="tsa" data-i="${+t.id}">Ajouter</button>
<h2 style="margin-top:14px">Appliquer à des dates</h2><div class="row"><input id="ta_f_${+t.id}" type="date"><input id="ta_t_${+t.id}" type="date"></div><button class="b" data-y="tap" data-i="${+t.id}">Appliquer</button></div>`).join('')}
function perView(){const A=AG(),t=T(),ps=A.per.slice().sort((a,b)=>a.from<b.from?1:-1);return `<div class="card"><h2>Nouvelle période</h2><input id="pr_n" placeholder="Nom"><select id="pr_k">${['Cours','Blocus','Examens','Vacances','Travail','Autre'].map(k=>`<option>${k}</option>`).join('')}</select><div class="row"><input id="pr_f" type="date"><input id="pr_t" type="date"></div><select id="pr_m"><option value="0">Aucun modèle de semaine</option>${A.tpls.map(x=>`<option value="${+x.id}">${e(x.n)}</option>`).join('')}</select><input id="pr_o" placeholder="Routines, objectifs, notes"><button class="b" data-y="pnew2">Créer</button></div>`+(ps.map(p=>`<div class="card" style="margin-top:12px;${p.to<t?'opacity:.65':''}"><h2>${e(p.n)} <span class="mu">${e(p.kind)}${p.from<=t&&t<=p.to?' · en cours':''}</span></h2><div class="mu">${e(p.from)} → ${e(p.to)}</div>${p.note?`<div>${e(p.note)}</div>`:''}<div class="row">${p.tpl?`<button class="b s" data-y="papp" data-i="${+p.id}">Appliquer le modèle à la période</button>`:''}<button class="b d f0" data-y="pdel2" data-i="${+p.id}">${czz=='p'+p.id?'Confirmer':'Supprimer'}</button></div></div>`).join('')||'<div class="mu" style="margin-top:10px">Aucune période.</div>')}
function calsView(){return `<div class="card"><h2>Calendriers</h2>${AG().cals.map(k=>`<div class="li"><input type="checkbox" ${k.on!==false?'checked':''} data-yc="on" data-k="${e(k.id)}"><input value="${e(k.n)}" data-yc="nm" data-k="${e(k.id)}"><input type="color" value="${e(k.c)}" data-yc="col" data-k="${e(k.id)}" style="width:52px;padding:2px;flex:0 0 auto"></div>`).join('')}<div class="row"><input id="cn_n" placeholder="Nouveau calendrier"><button class="b f0" data-y="cnew">Ajouter</button></div><div class="mu">Coche pour afficher ou masquer un calendrier.</div></div>`}
function evSheet(i,dflt){const A=AG(),x=i?A.evs.find(y=>y.id==i):null,c=x||{cal:'perso',date:dflt||ad,start:'09:00',end:'10:00',t:'',note:''},b=(k,n,l)=>`<button class="b s" data-y="${k}" data-n="${n}" data-i="${+i}">${l}</button>`;
sheet(`<h2>${x?'Événement':'Nouvel événement'}</h2><input id="e_t" placeholder="Titre" value="${e(c.t)}">${calSel('e_c',c.cal)}<input id="e_d" type="date" value="${e(c.date)}"><div class="row"><input id="e_s" type="time" value="${e(c.start||'')}"><input id="e_e" type="time" value="${e(c.end||'')}"></div><input id="e_n" placeholder="Note" value="${e(c.note||'')}">
${x?`<div class="row">${b('esh',-15,'−15 min')}${b('esh',15,'+15 min')}</div><div class="row">${b('edu',-15,'Durée −15')}${b('edu',15,'Durée +15')}</div><div class="row">${b('eday',-1,'Jour −1')}${b('eday',1,'Jour +1')}</div>`:`<select id="e_r"><option value="">Une seule fois</option><option value="d">Tous les jours</option><option value="w">Toutes les semaines</option></select><input id="e_u" type="date"><div class="mu">Répéter jusqu’au (obligatoire si répété)</div>`}
<div class="mu" id="e_m"></div><div class="row" style="margin-top:8px">${x?`<button class="b d" data-y="edel" data-i="${+i}">Supprimer</button>`:''}<button class="b" data-y="esave" data-i="${+i}">Enregistrer</button></div>${x&&x.g?`<button class="b s" data-y="efut" data-i="${+i}">Appliquer titre et horaires aux occurrences futures</button>`:''}${x&&x.imp?`<button class="b s" data-y="ecopy" data-i="${+i}">Créer une copie personnelle</button>`:''}`)}
const em=m=>{const el=document.getElementById('e_m');if(el)el.textContent=m};
function readEv(){const t=v('e_t').trim(),d=v('e_d'),s=v('e_s'),en=v('e_e');if(!t){em('Donne un titre.');return null}if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){em('Date invalide.');return null}if(s&&en&&tmin(en)<=tmin(s)){em('La fin doit être après le début.');return null}return{t,d,s,en,cal:v('e_c'),note:v('e_n')}}
const say5=m=>{agmsg=m;render()};
async function ipar(){let t=v('ip_t');const f=document.getElementById('ip_f').files[0];let nm='Collage';if(f){nm=f.name;if(/\.(pdf|png|jpe?g|heic|webp)$/i.test(f.name))return say5('Les PDF et les images ne sont pas lus par cette version : convertis-les en ICS, CSV ou texte.');try{t=await f.text()}catch(x){return say5('Lecture du fichier impossible.')}}
t=(t||'').trim();if(!t)return say5('Colle un texte ou choisis un fichier.');const cal=v('ip_c')||'perso';
try{let items=[],slots=[],bad=[];const h0=t.split('\n')[0];if(/BEGIN:VCALENDAR|BEGIN:VEVENT/.test(t))items=parseICS(t);else if(/(titre|title|subject|objet|summary)/i.test(h0)&&/(date|jour)/i.test(h0))items=parseCSV(t);else{const r=parseTxt(t,new Date().getFullYear());items=r.ev;slots=r.sl;bad=r.bad}
const A=AG(),keys=new Set(A.evs.map(dupKey)),uids=new Set(A.evs.filter(x=>x.uid).map(x=>x.uid));
items=items.filter(x=>x.date).map(x=>{const k=dupKey(x),dup=(x.uid&&uids.has(x.uid))||keys.has(k);keys.add(k);if(x.uid)uids.add(x.uid);return{...x,cal,dup}});
if(items.length>1500)return say5('Plus de 1500 événements : divise le fichier de calendrier en plusieurs périodes avant d’importer.');if(!items.length&&!slots.length)return say5('Aucun événement reconnu. Formats acceptés : ICS, CSV avec titre et date, ou lignes « 21/12/2026 9h00-10h20 Titre ».');
pv={nm,items,slots,bad};agmsg=''}catch(x){return say5(x.message||'Fichier illisible.')}render()}
function applyTpl(t,from,to,cal0){const A=AG();let n=0,d=new Date(from+'T12:00');const end=new Date(to+'T12:00');if(end<d)return -1;pushUd();for(let g=0;d<=end&&g<190;g++,d.setDate(d.getDate()+1)){const ds=T(d);t.slots.filter(s=>s.d==d.getDay()).forEach(s=>{if(A.evs.some(x=>x.g==t.id&&x.k==s.k&&x.date==ds))return;A.evs.push({id:uid5(),cal:s.cal||cal0||'perso',date:ds,start:s.s,end:s.e,t:s.t,g:t.id,k:s.k,flex:!!s.flex});n++})}return n}
const AGA={vw:b=>{agv=b.dataset.k;agmsg='';pv=null},nv:b=>{const n=+b.dataset.n,d=new Date(ad+'T12:00');if(agv=='day')d.setDate(d.getDate()+n);else if(agv=='week')d.setDate(d.getDate()+7*n);else if(agv=='month')d.setMonth(d.getMonth()+n,1);else d.setFullYear(d.getFullYear()+n);ad=T(d)},
td:()=>{ad=T()},gd:b=>{ad=b.dataset.d;agv='day'},gm:b=>{ad=b.dataset.d;agv='month'},
en:()=>{evSheet(0);return false},eo:b=>{evSheet(+b.dataset.i);return false},
esave:b=>{const i=+b.dataset.i,r=readEv();if(!r)return false;const A=AG();pushUd();
if(i){const x=A.evs.find(y=>y.id==i);Object.assign(x,{t:r.t,date:r.d,start:r.s,end:r.en,cal:r.cal,note:r.note,allday:!r.s,mod:1})}
else{const rep=v('e_r'),un=v('e_u');if(rep&&(!/^\d{4}-\d{2}-\d{2}$/.test(un)||un<r.d)){ud.pop();em('Indique la date de fin de répétition.');return false}const g=rep?uid5():0;let d=new Date(r.d+'T12:00'),n=0;do{A.evs.push({id:uid5(),cal:r.cal,date:T(d),start:r.s,end:r.en,t:r.t,note:r.note,allday:!r.s,g,k:''});d.setDate(d.getDate()+(rep=='w'?7:1))}while(rep&&T(d)<=un&&++n<150)}
closeQ()},
edel:b=>{pushUd();const A=AG();A.evs=A.evs.filter(x=>x.id!=b.dataset.i);closeQ()},
esh:b=>{pushUd();const x=AG().evs.find(y=>y.id==b.dataset.i),n=+b.dataset.n;if(x.start){x.start=addm(x.start,n);if(x.end)x.end=addm(x.end,n)}x.mod=1;evSheet(x.id)},
edu:b=>{pushUd();const x=AG().evs.find(y=>y.id==b.dataset.i),n=+b.dataset.n;if(x.start){const e2=tmin(x.end||addm(x.start,60))+n;if(e2>tmin(x.start)+4)x.end=hmn(e2)}x.mod=1;evSheet(x.id)},
eday:b=>{pushUd();const x=AG().evs.find(y=>y.id==b.dataset.i),d=new Date(x.date+'T12:00');d.setDate(d.getDate()+ +b.dataset.n);x.date=T(d);x.mod=1;evSheet(x.id)},
ecopy:b=>{pushUd();const A=AG(),x=A.evs.find(y=>y.id==b.dataset.i);A.evs.push({...x,id:uid5(),imp:0,uid:'',g:0,k:'',cal:'perso',t:x.t+' (copie)'});closeQ()},
efut:b=>{const r=readEv();if(!r)return false;pushUd();const A=AG(),x=A.evs.find(y=>y.id==b.dataset.i);Object.assign(x,{t:r.t,start:r.s,end:r.en,cal:r.cal,note:r.note});const tp=A.tpls.find(t=>t.id==x.g),sl=tp&&tp.slots.find(s=>s.k==x.k);if(sl){sl.t=r.t;sl.s=r.s;sl.e=r.en;sl.cal=r.cal}
let n=0;A.evs.forEach(y=>{if(y.g==x.g&&y.k==x.k&&y.date>=x.date&&!y.mod&&y!==x){y.t=r.t;y.start=r.s;y.end=r.en;y.cal=r.cal;n++}});agmsg=(n+1)+' occurrence(s) modifiée(s)'+(sl?' et modèle mis à jour':'')+'.';closeQ()},
ss:b=>{cur='sport';ZA.lstart(b)},undo:()=>{if(ud.length)AG().evs=JSON.parse(ud.pop())},
ipar:()=>{ipar();return false},ino:()=>{pv=null},
iok:()=>{if(!pv)return false;const A=AG();pushUd();const bt=uid5(),ids=[];let n=0,bad=0;pv.items.slice(0,1500).forEach((x,i)=>{const el=document.getElementById('pv_o_'+i);if(!el||!el.checked)return;const t=v('pv_t_'+i).trim(),d=v('pv_d_'+i),s=v('pv_s_'+i),en=v('pv_e_'+i);if(!t||!/^\d{4}-\d{2}-\d{2}$/.test(d)||(s&&en&&tmin(en)<=tmin(s))){bad++;return}const o={id:uid5(),cal:v('pv_c_'+i)||x.cal,date:d,start:s,end:en,t,imp:bt,uid:x.uid||'',allday:!s,note:x.note||''};A.evs.push(o);ids.push(o.id);n++});
if(n)A.imps.push({id:bt,n:pv.nm,date:T(),ids});else ud.pop();pv=null;agmsg=n+' événement(s) importé(s)'+(bad?' ('+bad+' ignoré(s) : titre ou date invalide)':'')+'.'},
itpl:()=>{const n=v('ip_n').trim()||'Modèle importé',A=AG();A.tpls.push({id:uid5(),n,slots:pv.slots.map((s,i)=>({k:'k'+i,d:s.d,s:s.s,e:s.e,t:s.t,cal:v('ip_c')||'cours',flex:false}))});pv=null;agv='tpl';agmsg='Modèle créé. Tu peux maintenant l’appliquer à des dates.'},
iun:b=>{const k='i'+b.dataset.i;if(czz!=k){czz=k;return}czz='';const A=AG(),im=A.imps.find(x=>x.id==b.dataset.i);if(!im)return;pushUd();const s=new Set(im.ids);A.evs=A.evs.filter(x=>!s.has(x.id));A.imps=A.imps.filter(x=>x!==im);agmsg='Importation annulée ('+im.ids.length+' événement(s) retiré(s)).'},
tnew:()=>{const n=v('tn_n').trim();if(!n)return false;AG().tpls.push({id:uid5(),n,slots:[]})},
tdup:b=>{const A=AG(),t=A.tpls.find(x=>x.id==b.dataset.i);A.tpls.push({...JSON.parse(JSON.stringify(t)),id:uid5(),n:t.n+' (copie)'})},
tdel:b=>{const k='t'+b.dataset.i;if(czz!=k){czz=k;return}czz='';AG().tpls=AG().tpls.filter(x=>x.id!=b.dataset.i)},
tsd:b=>{const d=+b.dataset.d;tsl=tsl.includes(d)?tsl.filter(x=>x!=d):tsl.concat(d);b.classList&&b.classList.toggle('on');return false},
tsa:b=>{const i=b.dataset.i,t=AG().tpls.find(x=>x.id==i),s=v('ts_s_'+i),en=v('ts_e_'+i),ti=v('ts_t_'+i).trim();if(!ti||!s||!en||tmin(en)<=tmin(s)||!tsl.length)return false;tsl.forEach(d=>t.slots.push({k:'k'+uid5(),d,s,e:en,t:ti,cal:v('ts_c_'+i)||'cours',flex:!!(document.getElementById('ts_f_'+i)||{}).checked}))},
tsx:b=>{const t=AG().tpls.find(x=>x.id==b.dataset.i);t.slots=t.slots.filter(s=>s.k!=b.dataset.k)},
tap:b=>{const i=b.dataset.i,t=AG().tpls.find(x=>x.id==i),f=v('ta_f_'+i),to=v('ta_t_'+i);if(!f||!to){agmsg='Choisis une date de début et de fin.';return}const n=applyTpl(t,f,to);agmsg=n<0?'La date de fin précède la date de début.':n+' événement(s) créé(s) à partir de « '+t.n+' ».'},
pnew2:()=>{const n=v('pr_n').trim(),f=v('pr_f'),t=v('pr_t');if(!n||!f||!t||t<f){agmsg='Nom et dates valides requis.';return}AG().per.push({id:uid5(),n,kind:v('pr_k'),from:f,to:t,tpl:+v('pr_m')||0,note:v('pr_o')})},
pdel2:b=>{const k='p'+b.dataset.i;if(czz!=k){czz=k;return}czz='';AG().per=AG().per.filter(x=>x.id!=b.dataset.i)},
papp:b=>{const A=AG(),p=A.per.find(x=>x.id==b.dataset.i),t=A.tpls.find(x=>x.id==p.tpl);if(!t){agmsg='Modèle introuvable.';return}const n=applyTpl(t,p.from,p.to);agmsg=n+' événement(s) créé(s) sur la période.'},
cnew:()=>{const n=v('cn_n').trim();if(!n)return false;AG().cals.push({id:'c'+uid5(),n,c:'#0a84ff',on:true})},
nlgo:()=>{const x=v('nl').trim();if(!x)return false;const r=parseNL(x,S.subs.map(s=>s.n));nlp=r;
let h;if(!r)h=`<div>Je n’ai pas compris « ${e(x)} ». Je peux l’ajouter comme tâche.</div>`;
else h={water:`Eau : +${r.ml} mL`,exp:`Dépense de ${r.amt} € · « ${e(r.label)} »`,inc:`Revenu de ${r.amt} € · « ${e(r.label)} »`,study:r.subject?`Étude : ${e(r.subject)}, ${r.min} min`:`Matière « ${e(r.said)} » introuvable : choisis-la dans Études`,meal:`Repas : « ${e(r.label)} »<div class="mu">Les valeurs nutritionnelles ne sont pas encore calculées automatiquement : indique les calories.</div><input id="nl_k" type="number" inputmode="decimal" placeholder="Calories (kcal)">`,ev:`Événement « ${e(r.t)} » le ${e(fmtD(r.date))} de ${r.start} à ${r.end}${r.guess?' <span class="mu">(heure supposée)</span>':''}`}[r.type];
sheet(`<h2>Je comprends</h2><div>${h}</div><div class="mu" id="nl_m"></div><div class="row" style="margin-top:10px"><button class="b s" data-y="nlno">Retour</button>${r&&r.type=='study'&&!r.subject?'':`<button class="b" data-y="nlok">${r?'Confirmer':'Ajouter comme tâche'}</button>`}</div>`);nlp=r||{type:'task',t:x};return false},
nlno:()=>{menuQ();return false},
nlok:()=>{const r=nlp;if(!r)return false;const t=T();
if(r.type=='water')S.water[t]=(S.water[t]||0)+r.ml;else if(r.type=='exp')S.tx.push({id:uid5(),date:t,type:'d',label:r.label,amt:r.amt,cat:'Divers'});else if(r.type=='inc')S.tx.push({id:uid5(),date:t,type:'r',label:r.label,amt:r.amt,cat:'Revenus'});
else if(r.type=='study'){const s=S.subs.find(y=>y.n==r.subject);s.spent+=r.min;s.log=s.log||[];s.log.push({d:t,m:r.min})}
else if(r.type=='meal'){const k=v('nl_k');if(k===''||isNaN(+k)||+k<0){const m=document.getElementById('nl_m');if(m)m.textContent='Indique les calories pour enregistrer ce repas.';return false}S.meals.push({id:uid5(),date:t,slot:'Collation',n:r.label,kcal:+k,p:0,g:0,l:0})}
else if(r.type=='ev'){pushUd();AG().evs.push({id:uid5(),cal:'perso',date:r.date,start:r.start,end:r.end,t:r.t})}else if(r.type=='task')S.tasks.push({id:uid5(),t:r.t,done:0});
nlp=null;closeQ()},
more:()=>{sheet('<h2>Plus</h2><div class="qg">'+tabs.filter(x=>!NAVM.includes(x[0])).map(x=>`<button class="b s" data-go="${x[0]}">${x[2]}</button>`).join('')+'</div>');return false}};
menuQ=()=>sheet(`<h2>Ajout rapide</h2><input id="nl" placeholder="Ex. : Dépensé 12 euros pour manger" autocomplete="off"><button class="b" data-y="nlgo">Analyser</button><div class="mu">Compris : rendez-vous (demain à 14h), dépense, étude, eau, repas. Rien n’est enregistré sans ta confirmation.</div><hr><div class="qg">${Object.entries(QF).map(([k,q])=>`<button class="b s" data-q="qk" data-k="${k}">${q[0]}</button>`).join('')}<button class="b s" data-q="w" data-n="250">Eau +250 mL</button></div>`);
const NAVM=['home','agenda','study','sport'];
const navHtml=()=>{const mob=matchMedia('(max-width:899px)').matches,L=mob?tabs.filter(x=>NAVM.includes(x[0])):tabs;return L.map(x=>`<button class="${cur==x[0]?'on':''}" data-go="${x[0]}"><b>${x[1]}</b>${x[2]}</button>`).join('')+(mob?`<button class="${NAVM.includes(cur)?'':'on'}" data-y="more"><b>${ic('<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>')}</b>Plus</button>`:'')};
const _r5=render;render=function(){_r5();const n=document.getElementById('nav');if(n&&!locked)n.innerHTML=navHtml()};
try{matchMedia('(max-width:899px)').addEventListener('change',()=>{if(!locked&&idb)render()})}catch(_){}
document.addEventListener('click',x=>{if(x.target.closest('[data-go]'))closeQ();const b=x.target.closest('[data-y]');if(!b)return;const f=AGA[b.dataset.y];if(!f)return;if(f(b)!==false){sv();render()}});
document.addEventListener('change',x=>{const t=x.target,k=t.dataset.yc;if(!k)return;const A=AG(),id2=t.dataset.k;
if(k=='on'){A.cals.find(c=>c.id==id2).on=t.checked}else if(k=='nm'){const c=A.cals.find(c=>c.id==id2);if(t.value.trim())c.n=t.value.trim()}else if(k=='col'){A.cals.find(c=>c.id==id2).c=t.value}else if(k=='tn'){const tp=A.tpls.find(c=>c.id==id2);if(t.value.trim())tp.n=t.value.trim()}sv()});
document.addEventListener('input',x=>{if(x.target.id=='ag_q'){agq=x.target.value;const l=document.getElementById('agl');if(l)l.innerHTML=listHtml()}});
const h5=V.home;V.home=()=>{const h=h5(),t=T(),p=curPer(t),nx=nextEv(),fo=freeOf(t);return h.replace('<div class="card rings">',`<div class="card" data-go="agenda" style="margin-bottom:12px"><h2>${p?e(p.n)+' · jusqu’au '+e(p.to):'Aucune période en cours'}</h2>${nx?`<div><b>${e(nx.start||'Journée')}</b> ${e(nx.t)}<div class="mu">${e(fmtD(nx.date))}</div></div>`:'<div class="mu">Aucun événement à venir.</div>'}<div class="mu">Temps libre aujourd’hui : ${Math.floor(fo.free/60)} h ${String(fo.free%60).padStart(2,'0')}</div></div><div class="card rings">`)};
/* ===== v6 : carnet alimentaire local et agenda simplifié ===== */
// Valeurs par 100 g, dans l'ordre kcal, protéines, glucides, lipides.
// Les portions sont des hypothèses modifiables, non des recommandations.
const FOOD6=[
['Skyr nature',['skyr','skyrs'],150,[61,10,4,0.2],'https://www.arlafoods.co.uk/brands/arla-skyr/natural-450g/'],
['Banane crue',['banane','bananes'],120,[88,1.1,19.7,0.2],'banana-raw'],
['Pomme crue',['pomme','pommes'],150,[49,0,11,0.1],'apple-norwegian-raw'],
['Œuf dur',['oeuf','oeufs','œuf','œufs','oeuf dur','oeufs durs'],50,[148,12.9,0.3,10.5],'egg-boiled'],
['Pâtes cuites nature',['pates','pates cuites','pasta','spaghettis'],180,[133,4.2,23.6,2.1],'pasta-plain-cooked'],
['Riz basmati cuit',['riz','riz cuit','riz basmati','riz basmati cuit'],150,[115,3,25,0.3],'rice-basmati-cooked'],
['Filet de volaille bouilli',['poulet','filet de poulet','blanc de poulet','poulet cuit'],150,[135,32.6,0,0.6],'hen-fillet-boiled'],
['Avocat cru',['avocat','avocats'],100,[191,1.8,0.4,19.6],'avocado-raw'],
['Lait demi-écrémé 1,2 %',['lait','lait demi-ecreme'],200,[45,4,4.5,1.2],'milk-semi-skimmed-1-2-fat-uht-treated'],
['Pommes de terre bouillies',['pomme de terre','pommes de terre','patate','patates'],180,[94,2.3,19.9,0.1],'potatoes-storage-boiled']
];
const foodLink6=f=>f[4].startsWith('https:')?f[4]:'https://www.matvaretabellen.no/en/'+f[4]+'/';
const foodNorm6=s=>nrm(s).replace(/œ/g,'oe').trim();
const foodRound6=x=>Math.round(x*10)/10;
const foodList6=()=>(S.foods6||[]).map(f=>[f.n,[foodNorm6(f.n)],f.grams,f.val,'local']).concat(FOOD6);
function foodParse6(raw){
 const pieces=raw.trim().replace(/^(?:j['’]ai\s+)?(?:mangé|mange|pris)\s+/i,'').split(/\s+et\s+|\s*;\s*|\n+|,(?!\d)/i).map(x=>x.trim()).filter(Boolean);
 return pieces.slice(0,30).map(label=>{
  let s=foodNorm6(label),q=1,grams=null;
  s=s.replace(/^(un|une|deux|trois|quatre|cinq|demi|\d+(?:[.,]\d+)?)(?:\s+|(?=g\b|gr\b|kg\b|ml\b|cl\b))/,(_,a)=>{q=({un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,demi:0.5})[a]??Number(a.replace(',','.'));return ''});
  let unit=/^(g|gr|grammes?|kg|ml|cl)\s+(?:de\s+|d')?/.exec(s);
  if(unit){let u=unit[1];grams=q*(u==='kg'?1000:u==='cl'?10:1);s=s.slice(unit[0].length)}
  else{let m=/\s+(\d+(?:[.,]\d+)?)\s*(g|gr|grammes?|kg|ml|cl)$/.exec(s);if(m){grams=Number(m[1].replace(',','.'))*(m[2]==='kg'?1000:m[2]==='cl'?10:1);s=s.slice(0,m.index)}}
  const small=/^petit[e]?\s+/.test(s),large=/^grand[e]?\s+/.test(s);
  s=s.replace(/^(?:petit[e]?|grand[e]?)\s+/,'').replace(/^(?:(?:pots?|bols?|portions?|assiettes?|verres?)\s+(?:de\s+|d')|(?:du|des|de la|de l')\s*)/,'').trim();
  const f=foodList6().find(f=>[f[0],...f[1]].some(a=>foodNorm6(a)===s));
  if(!f)return{label,grams,known:false};
  const proposed=grams==null?Math.round(q*f[2]*(small&&f[0]==='Skyr nature'?2/3:small ? .75 : large ? 1.5 : 1)):grams;
  return {label,f,grams:proposed,known:true,assumed:grams==null};
 });
}
const foodCalc6=(f,grams)=>f[3].map(x=>foodRound6(x*grams/100));
let foodDate6=T(),foodDraft6=null;
const foodSlots6=['Petit-déjeuner','Déjeuner','Dîner','Collation'];
const foodSlotsHtml6=s=>foodSlots6.map(x=>'<option '+(x===s?'selected':'')+'>'+x+'</option>').join('');
const foodMetric6=(m,k)=>Number.isFinite(m[k])?m[k].toLocaleString('fr-BE',{maximumFractionDigits:1}):'—';
function foodOpen6(raw='',date=foodDate6,slot='Collation'){
 foodDraft6={date,slot,rows:[]};
 sheet('<h2>Ajouter un repas</h2><label class="mu" for="f6text">Qu’as-tu mangé ?</label><textarea id="f6text" placeholder="Un petit pot de skyr et une banane">'+e(raw)+'</textarea><label class="mu">Date et repas</label><div class="row"><input id="f6date" type="date" value="'+e(date)+'"><select id="f6slot">'+foodSlotsHtml6(slot)+'</select></div><button class="b" data-y="f6parse">Estimer les valeurs</button><button class="b s" data-y="f6manual">Saisir sans estimation</button><div class="mu">Les valeurs sont approximatives et la portion proposée est à vérifier. Tout est traité sur cet appareil.</div><button class="b s" data-y="f6close">Fermer</button>');
}
function foodPreview6(rows,date,slot){
 foodDraft6={rows,date,slot};
 sheet('<h2>Vérifier ton repas</h2><p class="mu">Les portions sont modifiables. Un aliment non reconnu peut être enregistré sans chiffres : aucun zéro ne sera inventé.</p>'+rows.map((r,i)=>{
  const vals=r.known?foodCalc6(r.f,r.grams):[null,null,null,null];
  return '<div class="f6item"><b>'+e(r.known?r.f[0]:r.label)+'</b><div class="mu">'+(r.known?(r.assumed?'Portion supposée · ':'')+e(r.label)+' · '+(r.f[4]==='local'?'Ta fiche locale':'Référence générique'):'Non reconnu · saisie facultative')+'</div><label class="mu">Quantité (g)</label><input id="f6g'+i+'" data-food6="'+i+'" inputmode="decimal" type="number" step="any" min="0" value="'+(r.grams??'')+'"><div class="f6vals">'+['kcal','Protéines (g)','Glucides (g)','Lipides (g)'].map((l,j)=>'<label class="mu">'+l+'<input id="f6v'+i+'_'+j+'" type="number" min="0" step="any" inputmode="decimal" value="'+(vals[j]??'')+'"></label>').join('')+'</div></div>';
 }).join('')+'<div class="mu" id="f6msg" role="status"></div><div class="row"><button class="b s" data-y="f6close">Annuler</button><button class="b" data-y="f6save">Enregistrer</button></div>');
}
function foodSave6(){
 const d=foodDraft6;if(!d||!d.rows.length)return false;
 const result=[];
 for(let i=0;i<d.rows.length;i++){
  const r=d.rows[i],g=v('f6g'+i),vs=[0,1,2,3].map(j=>v('f6v'+i+'_'+j));
  if([g,...vs].some(x=>x!==''&&(!Number.isFinite(Number(x))||Number(x)<0))){document.getElementById('f6msg').textContent='Utilise des valeurs positives ou laisse le champ vide.';return false}
  const [kcal,p,gl,l]=vs.map(x=>x===''?null:Number(x));
  result.push({id:uid5(),date:d.date,slot:d.slot,n:r.known?r.f[0]:r.label,grams:g===''?null:Number(g),kcal,p,g:gl,l,estimate:!!r.known||!!d.original?.estimate,source:r.known?(r.f[4]==='local'?'Fiche personnelle':foodLink6(r.f)):(d.original?.source||'')});
 }
 if(d.edit)S.meals=S.meals.filter(m=>m.id!==d.edit);
 S.meals.push(...result);foodDate6=d.date;foodDraft6=null;closeQ();
}
const oldNL6=AGA.nlgo;
AGA.nlgo=()=>{const raw=v('nl').trim(),r=parseNL(raw,S.subs.map(s=>s.n));if(r?.type==='meal'){foodOpen6(r.label,T());return false}if(!r&&foodParse6(raw).some(x=>x.known)){foodOpen6(raw,T());return false}return oldNL6()};
AGA.f6open=()=>{foodOpen6();return false};
AGA.f6quick=()=>{foodOpen6('',T());return false};
AGA.f6close=()=>{foodDraft6=null;closeQ();return false};
AGA.f6parse=()=>{const raw=v('f6text').trim(),d=v('f6date')||T(),s=v('f6slot');if(raw)foodPreview6(foodParse6(raw),d,s);return false};
AGA.f6manual=()=>{const raw=v('f6text').trim();if(raw)foodPreview6([{label:raw,known:false,grams:null}],v('f6date')||T(),v('f6slot'));return false};
AGA.f6save=foodSave6;
AGA.f6date=b=>{foodDate6=shift(foodDate6,+b.dataset.n)};
AGA.f6today=()=>{foodDate6=T()};
AGA.f6edit=b=>{
 const m=S.meals.find(x=>x.id==b.dataset.i);if(!m)return false;
 foodPreview6([{label:m.n,known:false,grams:m.grams??null}],m.date,m.slot);foodDraft6.edit=m.id;foodDraft6.original=m;
 ['kcal','p','g','l'].forEach((k,j)=>{document.getElementById('f6v0_'+j).value=m[k]??''});return false;
};
AGA.f6custom=()=>{sheet('<h2>Mon aliment personnalisé</h2><input id="f6cn" placeholder="Nom exact de l’aliment"><label class="mu">Portion habituelle (g)</label><input id="f6cg" type="number" min="1" value="100"><p class="mu">Valeurs de l’étiquette pour 100 g</p><div class="f6vals">'+['kcal','Protéines (g)','Glucides (g)','Lipides (g)'].map((l,j)=>'<label class="mu">'+l+'<input id="f6cv'+j+'" type="number" min="0" step="any" inputmode="decimal"></label>').join('')+'</div><div id="f6msg" class="mu"></div><button class="b" data-y="f6csave">Mémoriser sur cet appareil</button><button class="b s" data-y="f6close">Annuler</button>');return false};
AGA.f6csave=()=>{const n=v('f6cn').trim(),g=Number(v('f6cg')),a=[0,1,2,3].map(j=>v('f6cv'+j));if(!n||!(g>0)||a.some(x=>x===''||!Number.isFinite(+x)||+x<0)){document.getElementById('f6msg').textContent='Renseigne tous les champs.';return false}S.foods6=(S.foods6||[]).filter(f=>foodNorm6(f.n)!==foodNorm6(n));S.foods6.push({n,grams:g,val:a.map(Number)});closeQ()};
AGA.f6cdelete=b=>{S.foods6=(S.foods6||[]).filter((_,i)=>i!==+b.dataset.i)};
document.addEventListener('input',ev=>{const el=ev.target;if(el.dataset.food6===undefined||!foodDraft6)return;const i=+el.dataset.food6,r=foodDraft6.rows[i];if(!r?.known)return;const g=Number(el.value);const a=el.value!==''&&g>=0&&Number.isFinite(g)?foodCalc6(r.f,g):['','','',''];a.forEach((v,j)=>{const x=document.getElementById('f6v'+i+'_'+j);if(x)x.value=v})});
document.addEventListener('change',ev=>{if(ev.target.id==='f6day'){foodDate6=ev.target.value||T();render()}});

V.nutri=()=>{
 const t=foodDate6,ms=S.meals.filter(m=>m.date===t),w=S.water[T()]||0,total=k=>{const a=ms.filter(m=>Number.isFinite(m[k]));return a.length?foodRound6(sum(a.map(m=>m[k]))):'—'};
 return '<h1>Nutrition</h1><div class="sub">Journal alimentaire · valeurs indicatives</div><div class="row"><button class="b s f0" data-y="f6date" data-n="-1" aria-label="Jour précédent">‹</button><input id="f6day" type="date" value="'+e(t)+'"><button class="b s f0" data-y="f6date" data-n="1" aria-label="Jour suivant">›</button></div><button class="b s" data-y="f6today">Aujourd’hui</button><div class="grid"><div class="card"><h2>Repas</h2><button class="b" data-y="f6open">+ Ajouter un repas</button><p class="mu">Exemple : un petit pot de skyr et une banane.</p><div class="f6vals">'+[['Énergie','kcal','kcal'],['Protéines','p','g'],['Glucides','g','g'],['Lipides','l','g']].map(([l,k,u])=>'<div class="f6stat"><div class="mu">'+l+'</div><b>'+total(k)+' '+u+'</b></div>').join('')+'</div><div class="mu">Totaux des valeurs renseignées'+(ms.some(m=>['kcal','p','g','l'].some(k=>!Number.isFinite(m[k])))?' · certaines données manquent.':'.')+'</div></div><div class="card"><h2>Hydratation aujourd’hui</h2><div class="big">'+(w/1000).toLocaleString('fr-BE')+' L</div><div class="row"><button class="b s" data-q="w" data-n="250">+250 mL</button><button class="b s" data-q="w" data-n="500">+500 mL</button></div><button class="b s" data-q="w" data-n="-250">−250 mL</button><details><summary>Repères personnels</summary><label class="mu">Eau (mL)</label><input type="number" data-g="w" value="'+e(S.goals.w)+'"><label class="mu">Étude (min)</label><input type="number" data-g="study" value="'+e(S.goals.study)+'"></details></div><div class="card"><h2>Journal du '+e(fmtD(t))+'</h2>'+foodSlots6.map(s=>{const a=ms.filter(m=>m.slot===s);return '<h3>'+s+'</h3>'+(a.map(m=>'<div class="li"><span><b>'+e(m.n)+'</b><div class="mu">'+(m.grams!=null?e(m.grams)+' g · ':'')+foodMetric6(m,'kcal')+' kcal · P '+foodMetric6(m,'p')+' · G '+foodMetric6(m,'g')+' · L '+foodMetric6(m,'l')+(m.estimate?' · estimé':'')+'</div></span><button class="b s f0" data-y="f6edit" data-i="'+(+m.id)+'">Modifier</button><button class="x" data-q="dm" data-i="'+(+m.id)+'" aria-label="Supprimer">×</button></div>').join('')||'<div class="mu">Aucun aliment enregistré.</div>')}).join('')+'</div><div class="card"><h2>Mes aliments habituels</h2><button class="b s" data-y="f6custom">+ Créer un aliment</button><p class="mu">Saisis une étiquette une seule fois : le nom sera ensuite reconnu dans tes repas.</p>'+((S.foods6||[]).map((f,i)=>'<div class="li"><span>'+e(f.n)+'</span><button class="x" data-y="f6cdelete" data-i="'+i+'">×</button></div>').join(''))+'<details><summary>Aliments reconnus et sources</summary><p class="mu">Références : Matvaretabellen (table nationale norvégienne) et étiquette Arla Skyr nature, valeurs pour 100 g. Le produit, la préparation et la quantité réelle peuvent différer.</p>'+FOOD6.map(f=>'<div class="mu f6source"><b>'+e(f[0])+'</b> · '+f[3][0]+' kcal / 100 g<br><span>'+e(foodLink6(f))+'</span></div>').join('')+'</details></div></div>';
};
// Accès direct au formulaire de repas depuis le menu d’ajout rapide.
const menuOld6=menuQ;
menuQ=()=>{menuOld6();const sh=document.getElementById('sh');if(sh)sh.innerHTML=sh.innerHTML.replace('data-q="qk" data-k="meal"','data-y="f6quick"')};
// Agenda : date directe et modèle de deux semaines en une seule action.
const agOld6=V.agenda;
V.agenda=()=>agOld6().replace('<h1>Agenda</h1>','<h1>Agenda</h1><div class="row"><input type="date" id="agdate6" aria-label="Aller à une date" value="'+e(ad)+'"><button class="b s f0" data-y="td">Aujourd’hui</button></div>').replace(/(<button class="b" data-y="tap" data-i="(\d+)">Appliquer<\/button>)/g,'$1<button class="b s" data-y="two6" data-i="$2">Appliquer sur 2 semaines</button>');
AGA.two6=b=>{const i=b.dataset.i,t=AG().tpls.find(x=>x.id==i),f=v('ta_f_'+i)||ad;if(!t)return;const n=applyTpl(t,f,shift(f,13));agmsg=n+' créneau(x) ajouté(s) du '+f+' au '+shift(f,13)+'.'};
document.addEventListener('change',ev=>{if(ev.target.id==='agdate6'&&ev.target.value){ad=ev.target.value;agv='day';render()}});

const lock6=showLock;showLock=function(m){foodDraft6=null;nlp=null;pv=null;ud=[];agq='';lock6(m)};
/* ===== v7 : sommeil, enveloppes, sauvegarde mobile ===== */
const cleanBase7=clean;clean=function(o){const r=cleanBase7(o);if(r.fin7){const p=r.fin7;if(!Array.isArray(p.wishes)||!Array.isArray(p.baseIds)||typeof p.month!=='string'||typeof p.from!=='string'||!(p.base===null||Number.isInteger(p.base))||!Number.isInteger(p.reserve)||p.reserve<0||p.wishes.some(x=>!x||typeof x.label!=='string'||!Number.isInteger(x.amt)||x.amt<0||!['essential','pleasure'].includes(x.kind)))throw new Error('Budget prévisionnel invalide.')}return r};
const sleepValid7=c=>c&&typeof c.sleep==='number'&&Number.isFinite(c.sleep)&&c.sleep>=0&&c.sleep<=24;
const sleepText7=h=>{const m=Math.round(h*60);return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')};
const sleepMsg7=m=>{const el=document.getElementById('sl7msg');if(el)el.textContent=m};
function sleepCard7(date=T(),history=false){
 const c=S.ci[date]||{},recent=days(7).map(d=>S.ci[d]).filter(sleepValid7);
 return '<div class="card"><h2>Sommeil</h2><div class="big">'+(sleepValid7(c)?sleepText7(c.sleep):'Non renseigné')+'</div><div class="mu">'+e(fmtD(date))+(c.sleepQuality?' · Qualité '+e(c.sleepQuality)+'/5':'')+'</div><button class="b" data-y="sl7open" data-d="'+e(date)+'">'+(sleepValid7(c)?'Modifier la nuit':'+ Enregistrer la nuit')+'</button><p class="mu">Moyenne sur 7 jours : '+(recent.length?sleepText7(avg(recent.map(c=>c.sleep)))+' · '+recent.length+'/7 nuits':'—')+'</p>'+
 (history?'<details><summary>Historique des 14 derniers jours</summary>'+days(14).map(d=>'<div class="li"><span>'+e(fmtD(d))+'<div class="mu">'+(sleepValid7(S.ci[d])?sleepText7(S.ci[d].sleep):'—')+'</div></span><button class="b s f0" data-y="sl7open" data-d="'+d+'">Modifier</button></div>').join('')+'</details>':'')+'</div>';
}
function sleepSheet7(d){
 const c=S.ci[d]||{};
 sheet('<h2>Enregistrer mon sommeil</h2><label class="mu">Date du réveil<input id="sl7date" type="date" max="'+T()+'" value="'+e(d)+'"></label><div class="row"><label class="mu">Endormissement<input type="time" id="sl7start" value="'+e(c.sleepStart||'')+'"></label><label class="mu">Réveil<input type="time" id="sl7end" value="'+e(c.sleepEnd||'')+'"></label></div><p class="mu">Ou indique la durée réellement dormie (prioritaire sur les horaires).</p><div class="row"><label class="mu">Heures<input type="number" min="0" max="24" step="1" id="sl7h" inputmode="numeric" value="'+(sleepValid7(c)?Math.floor(Math.round(c.sleep*60)/60):'')+'"></label><label class="mu">Minutes<input type="number" min="0" max="59" step="1" id="sl7m" inputmode="numeric" value="'+(sleepValid7(c)?Math.round(c.sleep*60)%60:'')+'"></label></div><label class="mu">Qualité<select id="sl7q"><option value="">Non renseignée</option>'+[1,2,3,4,5].map(x=>'<option value="'+x+'" '+(c.sleepQuality==x?'selected':'')+'>'+x+'/5</option>').join('')+'</select></label><label class="mu">Note (facultatif)<input id="sl7note" value="'+e(c.sleepNote||'')+'" placeholder="Réveils, sieste…"></label><div id="sl7msg" class="mu" role="status"></div><button class="b" data-y="sl7save">Enregistrer</button><button class="b s" data-y="sl7close">Annuler</button>'+(sleepValid7(c)?'<button class="b s" data-y="sl7delete">Effacer cette nuit</button>':''));
}
function sleepMinutes7(start,end,h,m){
 if(h!==''||m!==''){const a=Number(h),b=Number(m);if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>24||b<0||b>59||a*60+b>1440)return null;return a*60+b}
 if(!/^\d{2}:\d{2}$/.test(start)||!/^\d{2}:\d{2}$/.test(end)||start===end)return null;
 return (tmin(end)-tmin(start)+1440)%1440;
}
AGA.sl7open=b=>{sleepSheet7(b.dataset.d||T());return false};
AGA.sl7close=()=>{closeQ();return false};
AGA.sl7save=()=>{const d=v('sl7date'),start=v('sl7start'),end=v('sl7end'),m=sleepMinutes7(start,end,v('sl7h'),v('sl7m'));if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>T()||m===null){sleepMsg7('Indique une date et une durée valides, ou les deux horaires.');return false}const c=S.ci[d]||(S.ci[d]={});Object.assign(c,{sleep:m/60,sleepStart:start,sleepEnd:end,sleepQuality:+v('sl7q')||null,sleepNote:v('sl7note')});if(c.sleepQuality){const r=SP().rec[d]||(SP().rec[d]={});r.sq=c.sleepQuality}closeQ();flush()};
AGA.sl7delete=()=>{const d=v('sl7date');if(!confirm('Effacer uniquement cette nuit ?'))return false;const c=S.ci[d]||{};for(const k of ['sleep','sleepStart','sleepEnd','sleepQuality','sleepNote'])delete c[k];closeQ();flush()};
document.addEventListener('change',ev=>{if(ev.target.id==='sl7date'&&ev.target.value)sleepSheet7(ev.target.value);if(['sl7start','sl7end'].includes(ev.target.id)){const h=document.getElementById('sl7h'),m=document.getElementById('sl7m');if(h&&m){h.value='';m.value=''}}});
const sleepHome7=V.home;V.home=()=>sleepHome7().replace(/<label class="mu">Sommeil \(heures\)<\/label><input[^>]*data-f="sleep"[^>]*>/,'').replace('<div class="grid" style="margin-top:12px">','<div class="grid" style="margin-top:12px">'+sleepCard7());
const sleepMind7=V.mind;V.mind=()=>sleepMind7().replace('<div class="grid">','<div class="grid">'+sleepCard7(T(),true));
const sleepNut7=V.nutri;V.nutri=()=>sleepNut7().replace('<div class="grid">','<div class="grid">'+sleepCard7(foodDate6));
const sleepRec7=SV.rec;SV.rec=()=>sleepRec7().replace('<div class="grid">','<div class="grid">'+sleepCard7(T(),true));
const sleepWeek7=V.week;V.week=()=>sleepWeek7()+'<div class="grid" style="margin-top:12px">'+sleepCard7(T(),true)+'</div>';
const menu7=menuQ;menuQ=()=>{menu7();const sh=document.querySelector('#sh .qg');if(sh)sh.insertAdjacentHTML('beforeend','<button class="b s" data-y="sl7open">Sommeil</button>')};

/* Enveloppes : montants en centimes, solde réel de départ et mouvements saisis depuis. */
const cents7=x=>Math.round(Number(x)*100);
const fin7=()=>S.fin7;
const month7=()=>T().slice(0,7);
const validMoney7=x=>x!==''&&Number.isFinite(Number(x))&&Number(x)>=0&&Number(x)<=100000000;
function budgetCalc7(p,tx,t=T()){
 const d=new Date(t+'T12:00'),left=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()-d.getDate()+1,month=t.slice(0,7);
 const current=p.month===month&&Number.isInteger(p.base);
 const baseline=new Set(p.baseIds||[]),balance=current?p.base+sum(tx.filter(x=>x.date>=p.from&&x.date.slice(0,7)===month&&!baseline.has(x.id)&&!x.demo).map(x=>(x.type==='r'?1:-1)*cents7(x.amt))):null;
 const pending=(p.wishes||[]).filter(x=>!x.done&&(!x.date||x.date.slice(0,7)<=month)),essential=sum(pending.filter(x=>x.kind==='essential').map(x=>x.amt)),pleasure=sum(pending.filter(x=>x.kind==='pleasure').map(x=>x.amt)),reserve=p.reserve||0;
 const free=current?balance-essential-reserve:null,after=current?free-pleasure:null;
 return {current,left,balance,essential,pleasure,reserve,free,after,daily:current?Math.max(0,Math.floor(free/left)):null,afterDaily:current?Math.max(0,Math.floor(after/left)):null};
}
const money7=c=>eur(c/100);
function budgetCard7(){
 const p=fin7(),b=budgetCalc7(p,S.tx),w=(p.wishes||[]);
 return '<div class="card"><h2>Mon argent jusqu’à la fin du mois</h2><div class="mu">'+b.left+' jour(s) restant(s), aujourd’hui inclus</div><div class="big">'+(b.current?money7(b.balance):'—')+'</div><div class="mu">Solde disponible estimé d’après tes mouvements depuis la saisie.</div><button class="b s" data-y="fin7base">'+(b.current?'Actualiser mon solde':'Indiquer mon solde réel')+'</button>'+
 '<div class="f6vals"><div class="f6stat"><div class="mu">Essentiels prévus</div><b>'+money7(b.essential)+'</b></div><div class="f6stat"><div class="mu">Réserve choisie</div><b>'+money7(b.reserve)+'</b></div><div class="f6stat"><div class="mu">Disponible par jour avant plaisirs</div><b>'+(b.current?money7(b.daily):'—')+'</b></div><div class="f6stat"><div class="mu">Par jour après plaisirs prévus</div><b>'+(b.current?money7(b.afterDaily):'—')+'</b></div></div>'+
 (b.current&&b.free<0?'<p class="wm">Il manque '+money7(-b.free)+' pour les essentiels et la réserve. Aucun budget plaisir disponible.</p>':b.current&&b.after<0?'<p class="wm">Les envies dépassent le disponible de '+money7(-b.after)+'. Tu peux en reporter certaines.</p>':b.current?'<p class="mu">Reste après toutes les dépenses prévues : '+money7(b.after)+'. Le montant journalier est un plafond indicatif, pas une obligation de dépenser.</p>':'<p class="mu">Renseigne ton solde réel du mois. Les opérations déjà comptées ne seront pas déduites deux fois.</p>')+'</div>'+
 '<div class="card"><h2>Mes dépenses à venir & envies</h2><button class="b" data-y="fin7wish">+ Prévoir un achat</button><p class="mu">Prévois d’abord tes dépenses indispensables, puis tes loisirs. Les envies non achetées restent des simulations. Les achats prévus après ce mois ne sont pas déduits du budget actuel.</p>'+
 (w.length?w.map(x=>'<div class="li fin7li"><span><b>'+e(x.label)+'</b><div class="mu">'+(x.done?'Acheté':x.kind==='essential'?'Essentiel':'Plaisir')+' · '+money7(x.amt)+(x.date?' · '+e(x.date)+(x.date.slice(0,7)>month7()?' (mois suivant)':''):'')+'</div></span><div class="fin7actions">'+(!x.done?'<button class="b s" data-y="fin7buy" data-i="'+x.id+'">Acheté</button><button class="b s" data-y="fin7wish" data-i="'+x.id+'">Modifier</button>':'')+'<button class="x" data-y="fin7remove" data-i="'+x.id+'" aria-label="Retirer">×</button></div></div>').join(''):'<div class="mu">Aucune dépense prévue.</div>')+'</div>';
}
const oldMoney7=V.money;V.money=()=>oldMoney7().replace('<div class="grid">','<div class="grid">'+budgetCard7());
function finError7(m){const x=document.getElementById('fin7error');if(x)x.textContent=m}
AGA.fin7base=()=>{const p=fin7(),b=budgetCalc7(p,S.tx);sheet('<h2>Mon argent disponible</h2><p class="mu">Indique le montant que tu as réellement maintenant, après tes dépenses déjà payées. Les prochains mouvements seront ajoutés ou déduits automatiquement.</p><label class="mu">Solde réel (€)<input id="fin7base" type="number" min="0" step="0.01" inputmode="decimal" value="'+(b.current?Math.max(0,b.balance)/100:'')+'"></label><label class="mu">Montant à garder en réserve (€)<input id="fin7reserve" type="number" min="0" step="0.01" inputmode="decimal" value="'+(p.reserve||0)/100+'"></label><div id="fin7error" class="mu"></div><button class="b" data-y="fin7basesave">Enregistrer</button><button class="b s" data-y="sl7close">Annuler</button>');return false};
AGA.fin7basesave=()=>{if(!validMoney7(v('fin7base'))||!validMoney7(v('fin7reserve'))){finError7('Indique des montants valides.');return false}Object.assign(fin7(),{month:month7(),from:T(),base:cents7(v('fin7base')),reserve:cents7(v('fin7reserve')),baseIds:S.tx.map(x=>x.id)});closeQ();flush()};
AGA.fin7wish=b=>{const x=fin7().wishes.find(x=>x.id==b.dataset.i)||{};sheet('<h2>'+ (x.id?'Modifier':'Prévoir un achat')+'</h2><label class="mu">Achat<input id="fin7label" value="'+e(x.label||'')+'" placeholder="Ex. transport, cinéma"></label><label class="mu">Montant (€)<input id="fin7amt" type="number" min="0" step="0.01" inputmode="decimal" value="'+(x.amt==null?'':x.amt/100)+'"></label><label class="mu">Type<select id="fin7type"><option value="essential" '+(x.kind==='essential'?'selected':'')+'>Essentiel</option><option value="pleasure" '+(x.kind!=='essential'?'selected':'')+'>Plaisir</option></select></label><label class="mu">Date envisagée (facultatif)<input id="fin7date" type="date" value="'+e(x.date||'')+'"></label><div class="mu" id="fin7error"></div><button class="b" data-y="fin7wishsave" data-i="'+(x.id||0)+'">Enregistrer</button><button class="b s" data-y="sl7close">Annuler</button>');return false};
AGA.fin7wishsave=b=>{const l=v('fin7label').trim(),a=v('fin7amt');if(!l||!validMoney7(a)||+a<=0){finError7('Indique un nom et un montant positif.');return false}const p=fin7(),x=p.wishes.find(x=>x.id==b.dataset.i),r={label:l,amt:cents7(a),kind:v('fin7type'),date:v('fin7date')};if(x)Object.assign(x,r);else p.wishes.push({...r,id:uid5(),done:false});closeQ();flush()};
AGA.fin7buy=b=>{const x=fin7().wishes.find(x=>x.id==b.dataset.i);if(!x||x.done||!confirm('Enregistrer '+money7(x.amt)+' comme dépense réelle ?'))return false;const i=uid5();S.tx.push({id:i,date:T(),type:'d',label:x.label,amt:x.amt/100,cat:x.kind==='essential'?'Essentiel':'Loisirs'});x.done=true;x.txId=i;flush()};
AGA.fin7remove=b=>{const p=fin7(),x=p.wishes.find(x=>x.id==b.dataset.i);if(!x||!confirm('Retirer cet achat de la liste ? Les dépenses déjà enregistrées ne seront pas effacées.'))return false;p.wishes=p.wishes.filter(x=>x.id!=b.dataset.i);flush()};

/* Transfert privé : fichier chiffré, jamais de serveur ni de lien public. */
let transferFile7=null;
const data7=V.data;V.data=()=>data7().replace('<div class="grid">','<div class="grid"><div class="card"><h2>iPhone, iPad et icône d’accueil</h2><p class="mu">Safari et l’app installée peuvent avoir des stockages distincts. Avant d’ajouter l’icône ou de changer d’appareil, crée une copie chiffrée, puis importe-la sur l’autre appareil. Pas de synchronisation automatique.</p><button class="b" data-y="transfer7">Créer une sauvegarde à transférer</button><button class="b s" data-y="restore7">Importer une sauvegarde</button><p class="mu">Ne supprime ni Safari ni l’ancienne icône avant d’avoir vérifié les données restaurées.</p></div>');
AGA.transfer7=()=>{transferFile7=null;sheet('<h2>Transférer mes données</h2><p class="mu">Toutes les saisies sont incluses. Choisis une phrase secrète et conserve-la : elle sera nécessaire à l’import.</p><input id="tr7p" type="password" autocomplete="new-password" placeholder="Phrase secrète (10+ caractères)"><input id="tr7p2" type="password" autocomplete="new-password" placeholder="Confirmer la phrase"><div id="tr7msg" role="status" class="mu"></div><button class="b" data-y="tr7prepare">Préparer la copie chiffrée</button><button class="b s" data-y="sl7close">Annuler</button>');return false};
AGA.tr7prepare=()=>{const p=v('tr7p'),q=v('tr7p2'),msg=document.getElementById('tr7msg');if(p.length<10||p!==q){msg.textContent='Les phrases doivent être identiques et contenir au moins 10 caractères.';return false}msg.textContent='Chiffrement en cours…';const j=JSON.stringify(S),salt=rnd(16);(async()=>{try{const key=await derive(p,salt,PBK);const o={app:'lifedash',fmt:2,t:Date.now(),enc:1,salt:b64(salt),it:PBK,...await enc(key,j)};transferFile7=new File([JSON.stringify(o)],'cahier-de-bord-'+T()+'-'+Date.now()+'.json',{type:'application/json'});sheet('<h2>Copie chiffrée prête</h2><p class="mu">Enregistre-la dans Fichiers (par exemple iCloud Drive), ou envoie-la par AirDrop à ton appareil. Garde ta phrase secrète séparément.</p><button class="b" data-y="tr7share">Partager / Enregistrer dans Fichiers</button><button class="b s" data-y="tr7download">Télécharger le fichier</button><button class="b s" data-y="sl7close">Fermer</button>')}catch(err){msg.textContent='La sauvegarde n’a pas pu être créée.'}})();return false};
function download7(f){const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
AGA.tr7share=()=>{const f=transferFile7;if(!f)return false;try{if(navigator.canShare?.({files:[f]})){navigator.share({files:[f],title:'Sauvegarde chiffrée'}).catch(err=>{if(err.name!=='AbortError')download7(f)});return false}}catch(_){}download7(f);return false};
AGA.tr7download=()=>{if(transferFile7)download7(transferFile7);return false};
AGA.restore7=()=>{const x=document.getElementById('bf');if(x){x.scrollIntoView({block:'center'});x.focus();x.click()}say('Choisis le fichier, entre sa phrase secrète puis appuie sur Restaurer.');return false};
const oldDataHome7=V.home;V.home=()=>oldDataHome7()+'<div class="card" style="margin-top:12px"><h2>Mes données sur mes appareils</h2><button class="b s" data-go="data">Sauvegarder / transférer</button></div>';
const oldLock7=showLock;showLock=function(m){transferFile7=null;oldLock7(m)};
const oldAg7=V.agenda;V.agenda=()=>oldAg7().replace('<h1>Agenda</h1>','<h1>Agenda</h1><div class="row wr"><button class="b s" data-y="ag7import">Importer mon calendrier</button><button class="b s" data-y="ag7blocus">Importer mon blocus</button></div>');
AGA.ag7import=()=>{agv='imp';pv=null;agmsg='Choisis le fichier ICS, CSV ou TXT de ton horaire.'};
AGA.ag7blocus=()=>{agv='imp';pv=null;agmsg='Choisis le fichier privé planning-blocus.ics puis le calendrier Blocus.';setTimeout(()=>{const el=document.getElementById('ip_c');if(el)el.value='blocus'},0)};

boot().catch(err=>{
  console.error('Cahier de bord: démarrage impossible',err);
  fatal('Le démarrage a échoué. Recharge la page. Ne supprime pas les données du navigateur. Si le problème persiste, signale le message : '+(err && err.name ? err.name : 'Erreur inconnue')+'.');
});
