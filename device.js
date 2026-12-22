let vault,revision=0,queue=Promise.resolve()
const personal='shiftlife-device-1'
function requestResult(r){return new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function readLocal(id){return requestResult(vault.transaction('items').objectStore('items').get(id))}
async function gate(){
 $('header button').hidden=true
 main.innerHTML='<section>Kalender wird geladen …</section>'
 try{
 let open=indexedDB.open(personal,1)
 open.onupgradeneeded=()=>open.result.createObjectStore('items')
 vault=await requestResult(open)
 key=await readLocal('key')
 let stored=await readLocal('data')
 if(!key&&stored)throw Error()
 if(!key){
 let fresh=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 try{await requestResult(vault.transaction('items','readwrite').objectStore('items').add(fresh,'key'))}catch{}
 key=await readLocal('key')
 if(!key)throw Error()
 }
 if(stored){
 let bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:stored.iv},key,stored.bytes)
 db=JSON.parse(new TextDecoder().decode(bytes));revision=stored.revision;go(0)
 }else main.innerHTML=`<article class=sky><div class=land aria-hidden=true><i></i></div><h1>Dein Kalender</h1>Einmal öffnen, danach direkt starten.</article><section><h2>Deine Startdatei</h2>Wähle die Datei „Mein-Start.json“ aus diesem Chat. Dein Schichtplan und dein Verdienst sind darin vorbereitet.${startPicker()}<small>Kein App-Passwort. Diese private Datei enthält auch Lohnunterlagen. Wer dein entsperrtes Gerät oder die Datei hat, kann deine Daten lesen.</small></section>
 <details class=extras><summary>Ohne Startdatei einrichten</summary>${field('Erste Frühschicht nach vier freien Tagen','anchor','','date')}${button('Kalender starten','blankStart()')}</details>${legacyForm()}`
 }catch{main.innerHTML='<section>Der lokale Speicher ist nicht verfügbar. Öffne die App im normalen Safari-Fenster und prüfe den freien Speicher. Keine Websitedaten löschen.</section>'}
}
function save(){
 let plain=enc.encode(JSON.stringify(db)),current=db
 queue=queue.then(async()=>{
 let iv=rand(12),bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain)
 await new Promise((ok,no)=>{
 let tx=vault.transaction('items','readwrite'),os=tx.objectStore('items'),r=os.get('data')
 tx.oncomplete=ok;tx.onabort=()=>no(Error())
 r.onsuccess=()=>{if((r.result?.revision||0)!==revision){tx.abort();return}
 os.put({iv,bytes,revision:revision+1},'data')}
 })
 revision++
 if(current===db)go(page)
 }).catch(()=>{alert('Nicht gespeichert. Bitte andere Tabs schließen und Speicherplatz prüfen. Der letzte gespeicherte Stand wird geladen.');location.reload()})
 return queue
}
function startPicker(){return `<label class=picker>Startdatei öffnen<input id=privateFile type=file onchange="if(this.files.length)openStart(this.files[0]);this.value=''"></label><p id=startError role=alert></p>`}
function blankStart(){
 let anchor=val('anchor')
 if(!anchor||!validDate(anchor))return alert('Bitte ein Startdatum wählen.')
 db={anchor,days:{},rates:{},leave:{}};save()
}
function validDate(d){return /^\d{4}-\d\d-\d\d$/.test(d)&&iso(Date.parse(d))===d}
function checkData(x){
 if(!x||!validDate(x.anchor))throw Error()
 for(let k of ['days','rates','leave','pays','fixed','files']){
 if(x[k]&&(typeof x[k]!=='object'||Array.isArray(x[k])))throw Error()
 }
 for(let [d,e] of Object.entries(x.days||{}))if(!validDate(d)||!e||typeof e!=='object'||![undefined,0,4,5,6].includes(e.k))throw Error()
 for(let o of [x.rates,x.fixed,x.pays,x.profile?.payments,x.profile?.samples,x.profile?.regular,x.profile?.tax,x.profile?.table])for(let m in o||{})if(!/^\d{4}-(0[1-9]|1[012])$/.test(m))throw Error()
 if(x.profile&&(!x.profile.samples||!x.profile.table||!x.profile.tax||!x.profile.payments))throw Error()
 for(let f of Object.values(x.files||{}))if(typeof f?.name!=='string'||!f.name.toLowerCase().endsWith('.pdf')||typeof f.bytes!=='string'||!f.bytes.startsWith('JVBERi0'))throw Error()
 for(let n of Object.values(x.leave||{}))if(!Number.isInteger(n))throw Error()
 return x
}
async function openStart(file){
 let hint=$('#startError')
 try{
 if(file.size>100000000)throw Error()
 let x=JSON.parse(await file.text())
 if(Array.isArray(x)){hint.textContent='Das ist eine ältere verschlüsselte Datei. Bitte Mein-Start.json wählen.';return}
 if(!['shift-start-11','shift-backup-11'].includes(x.type))throw Error()
 let a=checkData(x.data)
 if(!a.days||!a.leave||!a.rates)throw Error()
 if(db&&x.type==='shift-backup-11'&&!confirm('Aktuellen Datenstand durch diese Sicherung ersetzen?'))return
 if(db&&x.type==='shift-start-11'){
 if(!confirm('Profil laden und bisherige Termine, Gesundheitswerte und Abrechnungen behalten?'))return
 let p=a.profile
 if(db.profile)p={...p,...db.profile,regular:{...p.regular,...db.profile.regular}}
 a={...a,...db,profile:p,pays:{...a.pays,...db.pays},anchor:a.anchor,useModel:true,files:{...a.files,...db.files}}
 }
 db=a;page=0;date=today()
 if(a.profile)localStorage.setItem('shift-show-pay','yes')
 await save()
 }catch{hint.textContent='Datei nicht lesbar. Bitte Mein-Start.json oder eine Sicherung ab Version 11 wählen.'}
}
function legacyForm(){
 return localStorage.getItem('shiftlife1')?`<details class=extras><summary>Alte Einträge retten</summary>Nur falls du das frühere Passwort wieder weißt. Bestehende Einträge haben Vorrang. Die alte Kopie bleibt erhalten.${field('Früheres Passwort','oldPass','','password')}${button('Alte Daten ergänzen','recover()')}</details>`:''
}
async function recover(){
 try{
 let [v,s,i,c]=JSON.parse(localStorage.getItem('shiftlife1'))
 let oldKey=await derive(val('oldPass'),raw(s))
 let a=checkData(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(i)},oldKey,raw(c)))))
 if(!confirm('Einträge in den Bereich ohne Passwort übernehmen?'))return
 if(db){
 for(let k of ['rates','fixed','pays','leave'])a[k]={...a[k],...db[k]}
 for(let d in db.days)a.days[d]={...a.days[d],...db.days[d]}
 a={...a,...db,days:a.days,pays:a.pays,leave:a.leave,rates:a.rates,fixed:a.fixed}
 }
 db=a;page=0;await save()
 }catch{alert('Das alte Passwort passt nicht. Die bisherige Kopie bleibt unverändert.')}
}
function backup(){
 if(confirm('Die Sicherung enthält private Daten und Dokumente ohne Passwort. An einem geschützten Ort speichern?'))download('ShiftLife-'+today()+'.json',JSON.stringify({type:'shift-backup-11',data:db}))
}
function fileList(){
 return Object.keys(db.files||{}).map((id,i)=>`<button onclick="readDocument(${i})">${esc(db.files[id].name)}</button>`).join(' ')
}
function readDocument(i){
 let x=Object.values(db.files)[i]
 download(x.name,raw(x.bytes),'application/pdf')
}
async function archiveFiles(files,commit=true){
 try{
 let docs={...db.files}
 for(let f of files){
 if(f.size>20000000||await f.slice(0,5).text()!=='%PDF-')throw Error()
 let data=new Uint8Array(await f.arrayBuffer()),id=pack(new Uint8Array(await crypto.subtle.digest('SHA-256',data)))
 docs[id]={name:f.name,bytes:pack(data)}
 if(JSON.stringify(docs).length>60000000)throw Error()
 }
 db.files=docs;if(commit)await save();return true
 }catch{alert('Nur PDFs bis 20 MB je Datei und insgesamt etwa 45 MB. Keine Änderung übernommen.')}
}
function settings(){
 return `<section><h2>Dein Gerät · Version 11</h2>Kalenderstart ${de(db.anchor)} · Europe/Berlin<p>Automatische Speicherung ohne Anmeldung. Jeder mit Zugriff auf diesen Browser kann deine Daten öffnen. Kein automatischer Geräteabgleich.</p>${button('Private Sicherung herunterladen','backup()')}<small>Websitedaten können gelöscht werden. Sichere regelmäßig eine Kopie. Die Datei enthält auch archivierte PDFs und hat kein Passwort.</small>${startPicker()}</section>
 <section><h2>Meine PDFs · ${Object.keys(db.files||{}).length}</h2>${fileList()}<label class=picker>PDFs speichern<input type=file accept="application/pdf" multiple onchange="archiveFiles(this.files)"></label><small>Zum Öffnen eine Datei antippen. Archivierte Dateien bleiben auf diesem Gerät. Health-Exporte und Screenshot-Texte werden nur ausgewertet.</small></section>${legacyForm()}`
}
function trainingAt(d){
 let k=kind(d)
 if(k===5||(+entry(d).sleep>0&&+entry(d).sleep<6))return null
 let after=kind(add(d,-1))===2,light=+entry(d).sleep>0&&+entry(d).sleep<7
 let h=k===0?16:k===1?9:after?17:k===2?16:10
 let minutes=light?15:after?10:k===2?15:k===0||k===1||kind(add(d,1))===0?20:cycle(d)%2?25:30
 return {h,minutes}
}
function trainingBox(d){
 let plan=trainingAt(d)
 return `<div class=remind>${plan?`<b>${String(plan.h).padStart(2,'0')}:00 Uhr · ${plan.minutes} Minuten</b><button onclick="calendarAlarm(date,1)">Erinnerung für diesen Tag</button>`:'Erholung · kein Trainingstermin'}<details><summary>Trainingswoche planen</summary>Für die nächsten sieben Tage ab heute. Ruhetage werden ausgelassen. Der Kalender kann Termine synchronisieren. Änderungen nach dem Import werden nicht automatisch übernommen. Nur einmal importieren.${button('Woche als Kalenderdatei','calendarAlarm(today(),7)')}</details></div>`
}
function calendarAlarm(start,n){
 let stamp=ms=>new Date(ms).toISOString().replaceAll('-','').replaceAll(':','').slice(0,15)+'Z'
 let rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Shift Life//Training//DE']
 for(let j=0;j<n;j++){
 let d=add(start,j),p=trainingAt(d)
 if(!p)continue
 let t=bounds(d,0)[0]+(p.h-5)*3600000
 if(t<=Date.now())continue
 rows.push('BEGIN:VEVENT','UID:training-'+d+'@shiftlife.local','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(t),'DTEND:'+stamp(t+p.minutes*60000),'SUMMARY:Zeit für Bewegung','BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Training in 15 Minuten','END:VALARM','END:VEVENT')
 }
 if(rows.length===3)return alert('Kein zukünftiger Trainingstermin in diesem Zeitraum.')
 rows.push('END:VCALENDAR','')
 download('Training-'+start+'.ics',rows.join('\r\n'),'text/calendar;charset=utf-8')
}
gate()
if(navigator.serviceWorker){
 const ping=()=>navigator.serviceWorker.controller?.postMessage('version')
 navigator.serviceWorker.addEventListener('message',e=>{
 if(e.data==='shiftlife-11'&&e.source===navigator.serviceWorker.controller)$('#offlineState').textContent='✓ Offline bereit'
 })
 navigator.serviceWorker.addEventListener('controllerchange',ping)
 navigator.serviceWorker.ready.then(ping)
 ping()
}
setTimeout(()=>{if(!$('#offlineState').textContent.includes('✓'))$('#offlineState').textContent='Offline-Start noch nicht bestätigt. Bitte online neu öffnen.'},15000)
