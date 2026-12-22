const $=s=>document.querySelector(s),main=$('main'),nav=$('nav'),today=()=>berlin(Date.now()).slice(0,10),de=d=>d.split('-').reverse().join('.'),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let db,key,salt,page=0,date=today(),snapshot=localStorage.getItem('shiftlife1')
const enc=new TextEncoder(),rand=n=>crypto.getRandomValues(new Uint8Array(n)),raw=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),pack=a=>btoa(Array.from(a,x=>String.fromCharCode(x)).join(''))
async function derive(p,s){
 let k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function save(){
 try{
 let iv=rand(12),bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(db)))
 if(localStorage.getItem('shiftlife1')!==snapshot)throw Error()
 let data=JSON.stringify([1,pack(salt),pack(iv),pack(new Uint8Array(bytes))])
 localStorage.setItem('shiftlife1',data);snapshot=data;go(page)
 }catch{alert('Speichern fehlgeschlagen. Speicher oder zweiten Tab prüfen und neu laden.');location.reload()}
}
const field=(label,id,value='',type='text',attrs='')=>`<label>${label}<input id="${id}" type="${type}" value="${esc(value)}" ${attrs}></label>`,val=id=>$('#'+id).value,button=(title,fn)=>`<button class=primary onclick="${fn}">${title}</button>`
const privacy='Deine Eingaben bleiben verschlüsselt in diesem Browser. Keine automatische Synchronisierung, Analyse oder KI-Übertragung. Der Webhost erhält technische Abrufdaten wie IP-Adressen. Andere Seiten desselben Hosts können den Browserspeicher erreichen. Nur vertrauenswürdige Geräte nutzen, nach Gebrauch sperren und regelmäßig sichern. Beim Löschen der Websitedaten gehen Einträge verloren.'
function gate(){
 nav.innerHTML='';$('header button').hidden=true
 main.innerHTML=`<article><small>SHIFT LIFE</small><h1>${snapshot?'Willkommen zurück':'Dein Schichtplan'}</h1>${snapshot?'Mit deinem Passwort öffnen.':'Einmal einrichten. Danach läuft der Plan automatisch.'}</article>${snapshot?'':profileInput()}<section>${snapshot?'':field('Erste Frühschicht nach vier freien Tagen','anchor','','date')}${field(snapshot?'Passwort':'Neues lokales Passwort · mindestens 12 Zeichen','pw','','password')}${snapshot?'':field('Passwort wiederholen','again','','password')}${button(snapshot?'Entsperren':'Lokal einrichten','unlock()')}<small>Kein Konto. Ohne Passwort ist keine Wiederherstellung möglich.</small></section><section><details><summary>Sicherung wiederherstellen</summary>Oben das Passwort der Sicherung eingeben und hier die Datei wählen.<input type=file onchange="if(this.files.length)unlock(this.files[0])"></details><details><summary>Datenschutz</summary><small>${privacy}</small></details></section>`
}
async function unlock(file){
 try{
 let p=val('pw'),data=file?await file.text():snapshot
 if(data){
 let [v,s,i,c]=JSON.parse(data);if(v!==1)throw Error()
 let a=raw(s),k=await derive(p,a),obj=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(i)},k,raw(c))))
 if(!obj.days||iso(Date.parse(obj.anchor))!==obj.anchor||!obj.rates||!obj.leave)throw Error()
 if(file&&snapshot&&!confirm('Alle lokalen Daten durch diese Sicherung ersetzen?'))return
 salt=a;key=k;db=obj
 }else{
 if(p.length<12||p!==val('again')||!val('anchor'))return alert('Datum und zwei gleiche Passwörter mit mindestens 12 Zeichen eingeben.')
 salt=rand(16);key=await derive(p,salt);db={anchor:val('anchor'),days:{},rates:{},leave:{}}
 }
 await save()
 }catch{alert('Passwort oder Sicherung ungültig. Bitte prüfen.')}
}
function download(name,data){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const colors=['#b3ed94','#ff7878','#80bfff','#ffe474','#ff9bd5','#d7c3ef','#62cacc'],entry=d=>db.days[d]||{},kind=d=>entry(d).k||base(d),work=d=>kind(d)<3,dot=k=>`<i class=dot style="--c:${colors[k]}"></i>`,label=d=>dot(kind(d))+names[kind(d)]+' '+(times[kind(d)]||''),month=d=>d.slice(0,7),first=d=>month(d)+'-01',days=d=>Array.from({length:new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7),0)).getUTCDate()},(_,i)=>add(first(d),i))
function active(){
 for(let d of [add(today(),-1),today()])if(work(d)){let [a,b]=bounds(d,kind(d));if(a<=Date.now()&&Date.now()<b)return d}
}
function next(){
 for(let i=0;i<3660;i++){let d=add(today(),i);if(work(d)&&bounds(d,kind(d))[0]>Date.now())return d}
}
const tabs=['Heute','Tag bearbeiten','Apple Health','Mein Lohn','Dieter','Einstellungen']
function go(i){
 if(!db)return
 page=i;$('header button').hidden=false
 nav.innerHTML=i?'<button onclick="go(0)">← Zum Kalender</button>':''
 main.innerHTML=(i?'<h1>'+tabs[i]+'</h1>':'')+[home,calendar,health,money,dieter,settings][i]()
 scrollTo(0,0)
}
const icons=[
 '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 15h3m4 0h3"/>',
 '<path d="M18 5a8 8 0 1 0 0 14M3 10h11M3 14h10"/>',
 '<path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z"/><path d="M5 12h4l2-4 2 8 2-4h4"/>',
 '<path d="M3 20V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H7Z M8 10h8m-8 4h4"/>'
]
function tile(k,title,hint,action){
 return `<button class="tile t${k}" onclick="${action}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg><span>${title}<small>${hint}</small></span><b aria-hidden="true">›</b></button>`
}
const shorts=['Früh','Spät','Nacht','Frei','Urlaub','Krank','Betr.']
function monthView(i){
 let title=new Date(date).toLocaleDateString('de-DE',{month:'long',year:'numeric',timeZone:'UTC'})
 let t=today()
 return `<section class=monthbox><div class=row><button aria-label="Voriger Monat" onclick="date=first(add(first(date),-1));go(${i})">‹</button><strong>${title}</strong><button aria-label="Nächster Monat" onclick="date=first(add(first(date),32));go(${i})">›</button></div>
 <div class=grid>${['Mo','Di','Mi','Do','Fr','Sa','So'].map(s=>'<small>'+s+'</small>').join('')}${'<i></i>'.repeat((new Date(first(date)).getUTCDay()+6)%7)}${days(date).map(z=>`<button class="day s${kind(z)} ${z===date?'pick':''} ${z===t?'now':''}" aria-pressed="${z===date}" aria-label="${de(z)} ${names[kind(z)]} ${holiday(z)}" onclick="date='${z}';go(${i})">${+z.slice(-2)}<sup>${holiday(z)?'★':entry(z).note?'•':''}</sup><span>${shorts[kind(z)]}</span></button>`).join('')}</div>
 <div class="row key"><small>★ Feiertag · • Termin</small><button onclick="date=today();go(${i})">Heute</button></div></section>`
}
function home(){
 let d=date,k=kind(d),prev=kind(add(d,-1)),x=entry(d)
 let title=new Date(d).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})
 return `${db.profile?.regular?'':profileInput()}${monthView(0)}
 <article class="sky ${k===2?'night':''}">
 <div class=land aria-hidden=true><i></i></div><div class=strip>${title}</div>
 <h1>${names[k]}</h1><strong>${times[k]||'Kein Schichtbeginn'}</strong>
 ${prev===2?'<div>Nacht vom Vortag bis 05:00 Uhr</div>':''}
 ${holiday(d)?'<div>★ '+holiday(d)+'</div>':''}
 ${x.note?'<p>'+esc(x.note)+'</p>':''}</article>
 ${wageCard()}
 <section class=training><h2>Training · ${d===today()?'Heute':de(d)}</h2>${advice(d)}<small>${x.sleep?'Schlaf · '+esc(x.sleep)+' h · '+(+x.sleep<6?'Erholung empfohlen':'Plan nach Schicht'):'Nach Schichtplan · keine Schlafdaten'}${x.steps?' · '+esc(x.steps)+' Schritte':''}${x.pulse?' · Ruhepuls '+esc(x.pulse)+' bpm':''}</small></section>
 <button class="primary edit" onclick="go(1);$('#status').scrollIntoView({block:'center'})">Termin, Urlaub oder Krankheit</button>
 <details class=extras><summary>Mehr · Lohn, Apple Health und Dieter</summary>
 ${tile(1,'Mein Lohn','PDF öffnen und Lohn prüfen','go(3)')}
 ${tile(2,'Apple Health','Schlaf und Schritte importieren','go(2)')}
 ${tile(3,'Dieter fragen','Freie Tage und Training','go(4)')}</details>`
}
function calendar(){
 let y=date.slice(0,4),x=entry(date),used=Object.keys(db.days).filter(z=>z.startsWith(y)&&kind(z)===4&&base(z)<3).length
 return `${monthView(1)}
 <section>${field('Datum','date',date,'date','onchange="if(this.value){date=this.value;go(1)}"')}<h2>${label(date)}</h2>${holiday(date)}<label>Status<select id=status>${[0,4,5,6].map(k=>`<option value="${k}" ${x.k===k?'selected':''}>${k?names[k]:'Plan · '+names[base(date)]}</option>`).join('')}</select></label>${field('Termin mit Uhrzeit oder Notiz','note',x.note)}${button('Tag speichern','recordDay()')}</section>
 <section><details id="planner"><summary>Urlaub optimieren</summary><h2>Urlaubsplaner ${y}</h2>${used} Tage verplant · ${db.leave[y]!=null?db.leave[y]-used+' übrig':'Anspruch offen'}${field('Jahresanspruch in Tagen','quota',db.leave[y],'number')}${field('Von','from',date,'date')}${field('Bis','until',y+'-12-31','date')}${field('Höchstens so viele Urlaubstage','budget',6,'number')}${button('Anspruch speichern & berechnen','plan('+used+')')}<div id=ideas></div><small>Gezählt werden Schichtstarttage. Nachtdienst vom Vortag kann bis 05 Uhr dauern. Kranktage unterbrechen die Vorschläge. Feiertage bleiben Arbeitstage.</small></details></section>`
}
function recordDay(){
 let k=+val('status');if(k===4&&base(date)===3)return alert('Bereits frei. Kein Urlaubstag erforderlich.')
 db.days[date]={...entry(date),k,note:val('note')};save()
}
async function plan(used){
 let y=date.slice(0,4),s=val('from'),e=val('until'),q=+val('quota'),b=+val('budget')
 if(!s.startsWith(y)||!e.startsWith(y)||s>e||!val('quota')||!Number.isInteger(q)||!Number.isInteger(b)||q<0||b<1)return alert('Zeitraum im gewählten Jahr und ganze Tage eingeben.')
 db.leave[y]=q
 let result=[]
 for(let z=s;z<=e;z=add(z,1))if(kind(z)===5||z===e){
 result.push(...optimize(s,kind(z)===5?add(z,-1):z,Math.max(0,Math.min(q-used,b)),work));s=add(z,1)}
 await save()
 if(!$('#ideas'))return;$('#planner').open=true
 $('#ideas').innerHTML=result.sort((a,b)=>b.len-a.len||a.cost-b.cost).slice(0,4).map(o=>`<p><b>${de(o.left)} – ${de(o.r)}</b><br>${o.len} Tage frei für ${o.cost} Urlaubstage · Faktor ${(o.len/o.cost).toFixed(1)}</p>`).join('')||'Keine Variante mit zusätzlichem Urlaub.'
 $('#ideas').scrollIntoView({block:'center'})
}
function health(){}
function advice(d){
 let k=kind(d)
 if(k===5)return 'Ruhetag. Erholung geht vor.'
 if(+entry(d).sleep>0&&+entry(d).sleep<6)return 'Wenig Schlaf eingetragen. Wenn es dir gut geht, nur locker spazieren.'
 if(+entry(d).sleep>=6&&+entry(d).sleep<7)return 'Heute etwas ruhiger angehen. Wenn du dich erholt fühlst, 15 Minuten locker gehen.'
 if(kind(add(d,-1))===2)return 'Nach dem Nachtdienst zuerst schlafen. Später bei guter Erholung 10 Minuten locker gehen.'
 if(k===0)return 'Nach Feierabend ab 13 Uhr · 15 Minuten locker gehen und 5 Minuten dehnen.'
 if(k===1)return 'Vormittags vor dem Dienst · 20 Minuten Kraft. Zwei lockere Runden mit je 8 Kniebeugen, 8 Wandliegestützen und 8 Hüftbrücken. Pausen nach Bedarf.'
 if(k===2)return 'Vor der ersten Nacht · 15 Minuten entspannt spazieren. Zeit für Ruhe vor 21 Uhr lassen.'
 if(kind(add(d,1))===0)return 'Vor dem Frühdienst · 20 Minuten lockeres Radfahren am Vormittag. Abends früh zur Ruhe kommen.'
 return cycle(d)%2?'Bei guter Erholung · 25 Minuten Kraft. Drei lockere Runden mit je 8 Kniebeugen, 8 Wandliegestützen und 8 Hüftbrücken. Nach Bedarf pausieren.':'Bei guter Erholung · 30 Minuten gehen oder Rad fahren, so locker, dass du dabei reden kannst.'
}
const euro=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'}),rate=d=>db.rates[previous(db.rates,month(d))],regular=d=>days(d).filter(work).filter(z=>{let [a,b]=bounds(z,kind(z));return b-a===28800000})
function gross(d){return rate(d)?euro(regular(d).length*8*rate(d)):'Stundenlohn fehlt'}
function money(){
 let n=regular(date).length
 return `<article><small>Grundbrutto · ${month(date)}</small><h1>${gross(date)}</h1>${n} Schichten · ${8*n} Stunden</article><section>${field('Abrechnungsmonat','mo',month(date),'month','onchange="if(/^\\d{4}-\\d{2}$/.test(this.value)){date=this.value+\'\-01\';go(3)}"')}${field('Stundenlohn in € für diesen Monat','rate',rate(date),'number','step="0.01"')}${button('Monatswert speichern','setRate()')}<small>Nur reguläre Schichten nach Startdatum. Ausgenommen sind ${days(date).filter(work).length-n} Schichten mit Zeitumstellung sowie Abwesenheiten. Zuschläge, Entgeltfortzahlung, Sonderzahlungen und Netto sind offen.</small></section>`
}
function setRate(){if(+val('rate')<=0)return alert('Positiven Stundenlohn eingeben.');db.rates[month(date)]=+val('rate');save()}

function dieter(){
 return `<article><small>LOKAL · REGELBASIERT</small><h2>Was möchtest du wissen?</h2>Ich lese deinen Plan und ändere keine Einträge.</article><section>${field('Tag auswählen','ask',today(),'date')}${button('Welche Schicht habe ich?','reply(0)')}${button('Wann habe ich wieder frei?','reply(1)')}${button('Welches Training passt?','reply(2)')}<p role=status id=answer></p></section>`
}
function reply(i){
 let d=val('ask');if(!d)return
 let z=d;for(let j=0;j<366&&(work(z)||kind(z)===5);j++)z=add(z,1)
 $('#answer').textContent=[de(d)+' · '+names[kind(d)]+' '+(times[kind(d)]||''),work(z)||kind(z)===5?'Kein freier Tag gefunden':de(z)+' · '+names[kind(z)]+(kind(add(z,-1))===2?' ab 05 Uhr':''),advice(d)][i]
}
function settings(){
 return `${profileInput()}<section>Version 10 · Erste Frühschicht · ${de(db.anchor)}<p>Europe/Berlin · NRW</p>${button('Jetzt sperren','location.reload()')}</section><section><h2>Datenschutz</h2>${privacy}${button('Verschlüsselte Sicherung speichern',"download('ShiftLife-'+today()+'.json',snapshot)")}<small>Zum Einlesen zuerst sperren, dann „Sicherung wiederherstellen“ wählen. Datei und Passwort getrennt aufbewahren.</small></section>`
}
if(location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('./sw.js',{updateViaCache:'none'}).then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{})

function fixedPay(m){
 if(db.useModel){let r=projection(m);if(r)return {amount:r.wage,net:false}} let list=db.fixed||{}
 return list[previous(list,m)]
}
function salaryForm(m){
 let pay=fixedPay(m)
 return `${field('Festes Monatsgehalt in €','fixed',pay?.amount,'number','min="0.01" step="0.01"')}<label>Anzeige<select id=unit><option value=gross>Brutto</option><option value=net ${pay?.net?'selected':''}>Netto</option></select></label>
 <small>Gilt ab ${esc(m)} bis zur nächsten Änderung. Nur den festen Betrag eintragen, ohne variable Zuschläge.</small>
 ${button('Festgehalt speichern','saveFixed()')}`
}
function saveFixed(){
 if(!(Number(val('fixed'))>0)||!$('#fixed').checkValidity())return alert('Bitte einen positiven Monatsbetrag mit höchstens zwei Nachkommastellen eingeben.')
 let m=page===0?month(today()):month(date)
 db.useModel=false; (db.fixed??={})[m]={amount:Number(val('fixed')),net:val('unit')==='net'}
 localStorage.setItem('shift-show-pay','yes')
 save()
}
function monthlyProgress(d,now){
 // At month boundaries use the Berlin offset at midnight, including DST changes on the first.
 function start(z){
 let t=Date.parse(z)
 return 2*t-Date.parse(berlin(t-3*3600000).replace(' ','T')+'Z')-3*3600000
 }
 let a=start(first(d)),b=start(first(add(first(d),32)))
 return Math.max(0,Math.min(1,(now-a)/(b-a)))
}
function wageCard(){
 let d=today(),m=month(d),pay=fixedPay(m),v=monthAmounts(m,pay)
 let title=new Date(d).toLocaleDateString('de-DE',{month:'long',year:'numeric',timeZone:'UTC'})
 let part=monthlyProgress(d,Date.now())
 return `<details class=wages data-net="${v.net??''}" data-gross="${v.gross??''}" data-period="${m}" ${localStorage.getItem('shift-show-pay')==='yes'?'open':''} ontoggle="localStorage.setItem('shift-show-pay',this.open?'yes':'no');tickPay()">
 <summary>Verdienst · ${title}</summary>
 ${v.net||v.gross?`<div class=balance><small>● Live · anteilig netto (brutto)</small><div id=earned>${amountPair(v.net!=null?v.net*part:null,v.gross!=null?v.gross*part:null)}</div>
 <progress id=paybar max="1" value="${part}" aria-label="Monatsfortschritt"></progress>
 <small>Monatsende · ${v.label}</small>${amountPair(v.net,v.gross)}</div>
 <small>Gleichmäßig über alle Tage verteilt, auch bei Krankheit und Urlaub. ${db.useModel&&v.estimated?'Einschließlich geplanter Zuschläge.':''}</small>
 ${outlook(m)|| (v.estimated?netDetails(m):'')}<details><summary>Festgehalt ändern</summary>${salaryForm(m)}</details>`:salaryForm(m)}
 </details>`
}
function tickPay(){
 let card=$('.wages')
 if(document.hidden||!card?.open)return
 let d=today()
 if(card.dataset.period!==month(d)){card.outerHTML=wageCard();return}
 if(!$('#earned'))return
 let part=monthlyProgress(d,Date.now())
 let {net,gross}=card.dataset;$('#earned').innerHTML=amountPair(net?+net*part:null,gross?+gross*part:null)
 $('#paybar').value=part
}
setInterval(tickPay,1000)
document.addEventListener('visibilitychange',tickPay)
