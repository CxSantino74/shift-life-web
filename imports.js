let pending={}
const originalGo=go
go=function(i){
 pending={}
 originalGo(i)
}
const previous=(map,d)=>Object.keys(map).filter(k=>k<=d).sort().pop()
const oldMoney=money
health=function(){
 let history=Object.keys(db.days).filter(z=>['steps','pulse','sleep','sport','food'].some(k=>entry(z)[k])).sort().reverse()
 let archive=history.length?`<section><details><summary>Frühere Einträge</summary>${history.map(z=>`<p>${esc(de(z))} · ${esc(entry(z).steps)||'–'} Schritte · ${esc(entry(z).sleep)||'–'} h · ${esc(entry(z).pulse)||'–'} bpm · ${esc(entry(z).sport)} ${esc(entry(z).food)}</p>`).join('')}</details></section>`:''

 return `<article><small>APPLE WATCH</small><h2>Nicht verbunden</h2>Diese Web-App hat keinen Zugriff auf die Sensorwerte deiner Watch und auf Apple Health.</article>
 <section><h2>Wo sehe ich meine Schritte?</h2>Öffne auf dem iPhone die App „Health“ und suche nach „Schritte“. Dort werden deine Daten von iPhone und Watch zusammengeführt.<p>Für automatische Übernahme in Shift Life ist eine native iPhone-App mit HealthKit erforderlich. Hier gibt es keine Berechtigung, die du dafür einschalten kannst.</p></section>${archive}`
}
const labels={net:'Netto',paid:'Auszahlung',bruto:'Gesamtbrutto',hour:'Stundenlohn'}
function extract(text){
 let res={},months=new Set(),hits={}
 for(let line of text.split(/\r?\n/)){
 if(/abrechnung|monat|zeitraum|periode/i.test(line)){
 for(let m of line.matchAll(/\b(0?[1-9]|1[012])[./ -](20\d\d)\b/g))months.add(m[2]+'-'+m[1].padStart(2,'0'))
 ;['januar','februar','märz','april','mai','juni','juli','august','september','oktober','november','dezember'].forEach((name,i)=>{
 let year=line.toLowerCase().match(new RegExp(name+'\\s+(20\\d\\d)'))
 if(year)months.add(year[1]+'-'+String(i+1).padStart(2,'0'))
 })
 }
 for(let [k,re] of Object.entries({net:/\b(?:gesetzliches?\s+)?netto(?:[- ]?(?:entgelt|verdienst|gehalt|lohn|betrag))?(?=\s|:|$)/i,paid:/\b(?:auszahlung(?:sbetrag)?|überweisung(?:sbetrag)?)\b/i,bruto:/\bgesamt[- ]?brutto\b/i,hour:/\b(?:stundenlohn|stundensatz)\b/i})){
 let m=line.match(re)
 if(!m)continue
 let amounts=line.slice(m.index+m[0].length).match(/[-−]?\s*\d+(?:\.\d{3})*,\d{2}(?!\d)-?/g)||[]
 if(amounts.length!==1||/[-−]/.test(amounts[0])){(hits[k]??=new Set()).add(null);continue}
 ;(hits[k]??=new Set()).add(+amounts[0].trim().replaceAll('.','').replace(',','.'))
 }
 }
 if(months.size===1)res.period=[...months][0]
 for(let [k,set] of Object.entries(hits))if(set.size===1&&[...set][0]>0)res[k]=[...set][0]
 return res
}
async function pdfText(file){
 if(file.size>20000000)throw Error()
 let pdf=await import('./pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',location.href).href
 let task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWorkerFetch:false,disableFontFace:true})
 try{
 let doc=await task.promise,lines=[]
 if(doc.numPages>20)throw Error()
 for(let n=1;n<=doc.numPages;n++){
 let page=await doc.getPage(n),rows=[]
 for(let item of (await page.getTextContent()).items){
 if(!item.str)continue
 let y=item.transform[5],r=rows.find(a=>Math.abs(a.y-y)<2)
 if(!r){r={y,words:[]};rows.push(r)}
 r.words.push(item)
 }
 for(let r of rows)lines.push(r.words.sort((a,b)=>a.transform[4]-b.transform[4]).map(a=>a.str).join(' '))
 }
 return lines.join('\n')
 }finally{await task.destroy()}
}
async function scan(file){
 let out=$('#payReview')
 out.textContent='Lokale Prüfung …'
 try{
 let text=file?await pdfText(file):val('copy')
 if(!out.isConnected)return
 pending=extract(text);$('#copy').value=''
 out.innerHTML=`<h2>Bitte mit dem Original prüfen</h2><small>Alle Vorschläge sind unsicher. Mehrdeutige oder fehlende Werte bleiben leer. Netto und Überweisung können abweichen.</small>${field('Abrechnungsmonat','period',pending.period,'month')}${Object.entries(labels).map(([k,t])=>field(t+' (€)',k,pending[k],'number','step="0.01"')).join('')}${button('Geprüfte Werte übernehmen','acceptPay()')}`
 }catch{out.textContent='PDF nicht lesbar. Bitte den Text aus dem Dokument oder über iPhone-Livetext einfügen.'}
}
function acceptPay(){
 let m=val('period'),x={}
 if(!/^20\d\d-(0[1-9]|1[012])$/.test(m))return alert('Monat prüfen.')
 for(let k in labels)if(val(k)){
 if(+val(k)<=0||!$('#'+k).checkValidity())return alert('Betrag prüfen.')
 x[k]=+val(k)
 }
 if(!Object.keys(x).length)return alert('Kein Betrag erkannt. Bitte einen Wert ergänzen.')
 if(db.pays?.[m]&&!confirm('Gespeicherte Abrechnung für diesen Monat ersetzen?'))return
 ;(db.pays??={})[m]=x;date=m+'-01';save()
}
function useHour(){db.rates[month(date)]=db.pays[month(date)].hour;save()}
function paySummary(m){
 let x=db.pays?.[m]
 if(!x)return ''
 let prev=previous(db.pays,month(add(m+'-01',-1))),before=db.pays[prev]
 return `<section><h2>Abrechnung · ${esc(m)}</h2>${Object.keys(labels).filter(k=>x[k]).map(k=>`<p>${labels[k]} · <b>${euro(+x[k])}</b></p>`).join('')}${x.net&&before?.net?`<small>Netto gegenüber ${esc(prev)} · ${euro(x.net-before.net)}</small>`:''}${x.hour&&rate(date)!==x.hour?button('Stundenlohn ab diesem Monat anwenden','useHour()'):''}</section>`
}
money=function(){
 let m=month(date),since=previous(db.rates,m),history=Object.keys(db.pays||{}).sort().reverse()
 return `${paySummary(m)}<section><h2>Deine Lohnabrechnung</h2><small>Nur auf diesem Gerät. Die App speichert ausschließlich bestätigte Zahlen und den Monat.</small><label class="picker">Lohnabrechnung als PDF öffnen<input type=file accept="application/pdf" onchange="if(this.files.length)scan(this.files[0])"></label>
 <details><summary>Foto, Scan oder kopierter Text</summary>Beim Foto auf dem iPhone mit „Livetext“ den Abrechnungstext kopieren und hier einsetzen.<textarea id=copy spellcheck=false autocorrect=off aria-label="Abrechnungstext"></textarea>${button('Text auswerten','scan()')}</details><div id=payReview role=status></div>
 ${history.length?`<details><summary>Gespeicherte Monate</summary>${history.map(k=>`<button data-m="${esc(k)}" onclick="date=this.dataset.m+'-01';go(3)">${esc(k)}</button>`).join(' ')}</details>`:''}</section>
 ${oldMoney().replace('<label>Stundenlohn',`<details><summary>${since?euro(rate(date))+' je Stunde seit '+esc(since):'Stundenlohn einmal einrichten'}</summary><label>Stundenlohn`).replace('für diesen Monat','ab diesem Monat').replace('Monatswert speichern</button>','Ab diesem Monat speichern</button></details>')}`
}
let lastMinute=berlin(Date.now()).slice(0,16)
function refreshToday(){
 let now=berlin(Date.now()).slice(0,16)
 if(db&&page===0&&now!==lastMinute&&!document.hidden){
 let y=scrollY
 go(0);scrollTo(0,y)
 }
 lastMinute=now
}
document.addEventListener('visibilitychange',refreshToday)
setInterval(()=>{if(!document.hidden)refreshToday()},10000)
