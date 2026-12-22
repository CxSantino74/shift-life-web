let pending={},payFile
const originalGo=go
go=function(i){
 job?.terminate();choices=[];pending={};payFile=null
 originalGo(i)
}
const previous=(map,d)=>Object.keys(map).filter(k=>k<=d).sort().pop()
const oldMoney=money
let job,choices=[],receipt=''
const measures={sleep:'Schlaf (h)',steps:'Schritte',pulse:'Ruhepuls (bpm)'}
function amounts(x){
 return [x.weight!=null?esc(x.weight)+' kg':'',x.sleep!=null?esc(x.sleep)+' h Schlaf':'',x.steps!=null?esc(x.steps)+' Schritte':'',x.pulse!=null?esc(x.pulse)+' bpm':''].filter(Boolean).join(' · ')
}
health=function(){
 let history=Object.keys(db.days).filter(z=>['weight','steps','pulse','sleep','sport','food'].some(k=>entry(z)[k])).sort().reverse()
 let archive=history.length?`<section><details><summary>Gespeicherte Tage (${history.length})</summary>${history.map(z=>`<p><b>${esc(de(z))}</b> · ${amounts(entry(z))} ${esc(entry(z).sport)} ${esc(entry(z).food)}</p>`).join('')}</details></section>`:''
 return `<article><small>HEALTH & FITNESS · LOKALER IMPORT</small><h2>${receipt||'Schlaf, Gewicht, Schritte und Ruhepuls'}</h2>${history.length?'Letzter Tag · '+esc(de(history[0]))+'<br>'+amounts(entry(history[0])):'Du entscheidest vor dem Speichern, welche Werte übernommen werden.'}</article>
 <section><h2>Apple Health importieren</h2>In Health auf dein Profilbild tippen, „Alle Gesundheitsdaten exportieren“ wählen und die ZIP unter „Auf meinem iPhone“ sichern.
 <label class=picker>ZIP oder XML auswählen<input type=file accept=".zip,.xml,application/zip,text/xml,application/xml" onchange="if(this.files.length)readHealth(this.files[0]);this.value=''"></label>
 <small>Letzte 90 Tage. Kein Upload und keine automatische Verbindung. Die Originaldatei bleibt bei dir. Sie enthält sensible Daten.</small></section>
 <section><details><summary>Screenshot mit iPhone-Livetext</summary>Öffne in Fotos einen Screenshot eines einzelnen Tages. Markiere mit Livetext die Werte samt Überschriften und kopiere sie. Die Apple-Zwischenablage kann auf weitere Geräte synchronisieren.
 <textarea id=clip aria-label="Kopierten Text einfügen" placeholder="Hier Text einfügen" autocorrect=off spellcheck=false></textarea>
 ${field('Tag des Screenshots','shotDay',today(),'date','max="'+today()+'"')}
 ${button('Text prüfen','readShot()')}</details></section>
 <div id=healthResult role=status></div>${archive}
 <section><details><summary>Wie wirkt sich Schlaf aus?</summary>Bei weniger als 6 Stunden schlägt der Plan Erholung vor. Zwischen 6 und 7 Stunden empfiehlt er leichte Bewegung. Sonst gilt der Schichtplan. Das sind einfache Orientierungswerte, keine medizinische Bewertung. Bei Müdigkeit pausieren.</details></section>`
}
function resetReview(){
 job?.terminate();choices=[];receipt=''
 let out=$('#healthResult');out.innerHTML='';return out
}
function readHealth(file){
 let out=resetReview()
 job=new Worker('./watch.js?v=14')
 out.innerHTML='<section>Export wird gelesen …</section>'
 out.scrollIntoView({block:'center'})
 job.onerror=()=>out.textContent='Export nicht lesbar. Bitte erneut online öffnen und die Health-XML auswählen.'
 job.onmessage=({data})=>{
 if(data.progress!=null){out.firstChild.textContent='Lese Export … '+data.progress+' %';return}
 job.terminate()
 choices=data.sources||[]
 if(!choices.length){out.textContent='Keine passenden Werte gefunden. Prüfe den Zeitraum oder entpacke die ZIP und wähle die große Health-XML.';return}
 choices.sort((a,b)=>Number(/watch/i.test(b[0]))-Number(/watch/i.test(a[0])))
 out.innerHTML=`<section><label>Quelle auswählen<select id=source onchange="previewHealth()">${choices.map(([s],i)=>`<option value="${i}">${esc(s)}</option>`).join('')}</select></label><div id=review></div></section>`
 previewHealth()
 }
 job.postMessage({file,start:add(today(),-89),until:today()})
}
function previewHealth(){
 let obj=choices[+val('source')][1],list=Object.keys(obj).filter(d=>Object.keys(obj[d]).length).sort().reverse()
 $('#review').innerHTML=`<h2>${list.length} Tage gefunden</h2><p>${de(list[0])} · ${amounts(obj[list[0]])}</p>
 <small>Nur eine Quelle je Import. Schlafphasen mit höchstens 90 Minuten Abstand zählen zum Aufwachtag. Letztes Gewicht, Schritte und letzter Ruhepuls nach Enddatum. Abweichungen von Health sind möglich.</small>
 <details><summary>Alle Werte prüfen</summary>${list.map(d=>`<p>${de(d)} · ${amounts(obj[d])}</p>`).join('')}</details>
 <label>Bei vorhandenen Werten<select id=mode><option value=keep>Nur fehlende ergänzen</option><option value=replace>Abweichende ersetzen</option></select></label>
 ${button('Geprüfte Daten speichern','mergeHealth()')}<button onclick="go(2)">Abbrechen</button>`
}
function readShot(){
 let text=val('clip').replace(/\u00a0/g,' '),d=val('shotDay')
 if(!d||d>today())return alert('Datum prüfen.')
 let out=resetReview()
 let one=re=>{let m=[...text.matchAll(re)];return m.length===1?m[0]:null}
 let steps=one(/(?:Schritte|Steps)\s*:?\s*(\d{1,3}(?:[. ]\d{3})+|\d+)(?![\d,])/gi)||one(/(\d{1,3}(?:[. ]\d{3})+|\d+)\s*(?:Schritte|Steps)\b/gi)
 let pulse=one(/(?:Ruhepuls|Ruheherzfrequenz|Resting Heart Rate)\s*:?\s*(\d{2,3})\b/gi)
 let sleep=one(/(?:Schlafdauer|Schlafzeit|Zeit im Schlaf|Schlaf|Time Asleep)\s*:?\s*(\d{1,2})\s*(?:Std\.?|h)(?:\s*(\d{1,2})\s*Min)?/gi)
 let x={steps:steps?+steps[1].replace(/[. ]/g,''):'',pulse:pulse?.[1]||'',sleep:sleep?Math.round((+sleep[1]+Number(sleep[2]||0)/60)*10)/10:''}
 out.innerHTML=`<section><h2>${de(d)} · Bitte prüfen</h2>Die Texterkennung kann sich irren. Leere Felder bleiben unverändert. Bestätigte Werte ersetzen frühere Angaben für diesen Tag.
 ${Object.entries(measures).map(([k,t])=>field(t,k,x[k],'number',k==='sleep'?'step="0.1"':'')).join('')}
 ${button('Tag übernehmen',"mergeHealth('"+d+"')")}<button onclick="go(2)">Abbrechen</button></section>`
 out.scrollIntoView({block:'center'})
}
async function mergeHealth(day){
 let obj,replace
 if(day){
 let x={}
 for(let k in measures)if(val(k)!==''){
 let v=+val(k)
 if(v<(k==='steps'?0:0.1)||v>({sleep:24,steps:200000,pulse:299})[k]||!$('#'+k).checkValidity())return alert('Bitte '+measures[k]+' prüfen.')
 x[k]=v
 }
 if(!Object.keys(x).length)return alert('Kein Wert erkannt. Bitte die Beschriftung mitkopieren.')
 obj={[day]:x};replace=true
 }else{obj=choices[+val('source')][1];replace=val('mode')==='replace'}
 let edits=[]
 for(let [d,x] of Object.entries(obj))for(let [k,v] of Object.entries(x)){
 if((replace||!entry(d)[k])&&entry(d)[k]!==String(v))edits.push([d,k,v])
 }
 if(!edits.length)return alert('Keine neuen Werte. Bereits gespeicherte Werte bleiben erhalten.')
 if(edits.some(([d,k])=>entry(d)[k])&&!confirm('Bereits gespeicherte Werte durch die geprüften Angaben ersetzen?'))return
 for(let [d,k,v] of edits)(db.days[d]??={})[k]=String(v)
 receipt=edits.length===1?'1 Wert gespeichert':edits.length+' Werte gespeichert'
 date=day||edits.map(e=>e[0]).sort().pop()
 await save()
 receipt=''
}
function statement(text){
 let rows=text.split(/\r?\n/).map(x=>x.trim().replace(/\s+/g,' '))
 let months=new Set(Array.from(text.matchAll(/im\s+Monat\s+(\d{2})\/(20\d\d)/gi),m=>m[2]+'-'+m[1]))
 if(!months.size||!rows.some(x=>/^Tarifentgelt\s/i.test(x)))return null
 let result=months.size===1?{period:[...months][0]}:{}
 for(let [key,pattern] of Object.entries({tariff:/^Tarifentgelt\s/i,allowance:/^Schichtzulage\s/i,net:/^Gesetzliches Netto\s/i,bruto:/^Gesamtbrutto nach EBV\s/i,after:/^Nettoentgelt\s/i,extra:/^Summe Brutto einm\./i})){
 let matches=rows.filter(x=>pattern.test(x))
 if(matches.length!==1)continue
 let values=matches[0].match(/-?\d+(?:\.\d{3})*,\d{2}/g)
 if(!values||values.length>2||values[0].startsWith('-'))continue
 result[key]=Number(values[0].replaceAll('.','').replace(',','.'))
 }
 for(let [key,pattern] of Object.entries({night:/^Zuschlag Nacht\s/i,sunday:/^Zuschlag Sonntag\s/i,holiday:/^Zuschlag Feiertag 150\s*%/i,bath:/^Badezulage\s/i})){
 let candidates=rows.filter(x=>pattern.test(x))
 if(candidates.length!==1)continue
 let nums=candidates[0].match(/-?\d+(?:\.\d{3})*,\d{2}/g)?.map(x=>Number(x.replaceAll('.','').replace(',','.')))
 if(nums?.length===2&&nums.every(x=>x>0))result[key]=cents(nums[1]/nums[0])
 }
 return result
}
function adoptBase(){
 let m=month(date),x=db.pays[m],sum=Math.round((x.tariff+x.allowance)*100)/100
 if(!confirm(euro(sum)+' brutto ab '+m+' bis zur nächsten Änderung verwenden? Nur bestätigen, wenn die Schichtzulage fest ist. Ein vorhandener Festwert für diesen Monat wird ersetzt.'))return
 db.useModel=false;(db.fixed??={})[m]={amount:sum,net:false}
 localStorage.setItem('shift-show-pay','yes')
 date=today();page=0;save()
}
const labels={night:'Nacht je Stunde',sunday:'Sonntag je Stunde',holiday:'Feiertag 150 % je Stunde',bath:'Badezulage je Dienst',tariff:'Tarifentgelt',allowance:'Schichtzulage',extra:'Einmalzahlungen brutto',after:'Nettoentgelt',net:'Gesetzliches Netto',paid:'Auszahlung',bruto:'Gesamtbrutto',hour:'Stundenlohn'}
function extract(text){
 let known=statement(text);if(known)return known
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
 if(/Lohnsteuerbescheinigung/i.test(text)){out.textContent='Jahresbescheinigung erkannt. Für den Zähler bitte eine Monatsabrechnung wählen.';return}
 payFile=file;pending=extract(text);$('#copy').value=''
 out.innerHTML=`<h2>Bitte mit dem Original prüfen</h2><small>Alle Vorschläge sind unsicher. Mehrdeutige oder fehlende Werte bleiben leer. Netto und Überweisung können abweichen.</small>${field('Abrechnungsmonat','period',pending.period,'month')}${Object.entries(labels).map(([k,t])=>field(t+' (€)',k,pending[k],'number','step="0.01"')).join('')}${button('Geprüfte Werte übernehmen','acceptPay()')}`
 }catch{out.textContent='PDF nicht lesbar. Bitte den Text aus dem Dokument oder über iPhone-Livetext einfügen.'}
}
async function acceptPay(){
 let m=val('period'),x={}
 if(!/^20\d\d-(0[1-9]|1[012])$/.test(m))return alert('Monat prüfen.')
 for(let k in labels)if(val(k)){
 if(+val(k)<=0||!$('#'+k).checkValidity())return alert('Betrag prüfen.')
 x[k]=+val(k)
 }
 if(!Object.keys(x).length)return alert('Kein Betrag erkannt. Bitte einen Wert ergänzen.')
 if(db.pays?.[m]&&!confirm('Gespeicherte Abrechnung für diesen Monat ersetzen?'))return
 if(payFile&&!await archiveFiles([payFile],false))return
 learn(m,x);(db.pays??={})[m]=x;date=m+'-01';save()
}
function useHour(){db.rates[month(date)]=db.pays[month(date)].hour;save()}
function paySummary(m){
 let x=db.pays?.[m]
 if(!x)return ''
 let prev=previous(db.pays,month(add(m+'-01',-1))),before=db.pays[prev]
 return `<section><h2>Abrechnung · ${esc(m)}</h2><small>${paidMonth(m).source} netto (Gesamtbrutto)</small>${amountPair(paidMonth(m).net,x.bruto)}<details><summary>Alle Beträge</summary>${Object.keys(labels).filter(k=>x[k]).map(k=>`<p>${labels[k]} · <b>${euro(+x[k])}</b></p>`).join('')}</details>${x.net&&before?.net?`<small>Netto gegenüber ${esc(prev)} · ${euro(x.net-before.net)}</small>`:''}${x.tariff&&x.allowance?button(euro(x.tariff+x.allowance)+' als festes Brutto prüfen','adoptBase()'):''}${x.hour&&rate(date)!==x.hour?button('Stundenlohn ab diesem Monat anwenden','useHour()'):''}</section>`
}
money=function(){
 let m=month(date),since=previous(db.rates,m),history=Object.keys(db.pays||{}).sort().reverse()
 return `${db.profile?field('Monat ansehen','viewPeriod',m,'month','onchange="if(this.value){date=this.value+\'-01\';go(3)}"'):''}${paySummary(m)}${outlook(m)}${historyCard()}<section><h2>Festgehalt · ${esc(m)}</h2>${salaryForm(m)}</section><section><h2>Deine Lohnabrechnung</h2><small>Nur auf diesem Gerät. Beim Übernehmen werden die Werte und das PDF im lokalen Archiv gespeichert.</small><label class="picker">Lohnabrechnung als PDF öffnen<input type=file accept="application/pdf" onchange="if(this.files.length)scan(this.files[0])"></label>
 <details><summary>Foto, Scan oder kopierter Text</summary>Beim Foto auf dem iPhone mit „Livetext“ den Abrechnungstext kopieren und hier einsetzen.<textarea id=copy spellcheck=false autocorrect=off aria-label="Abrechnungstext"></textarea>${button('Text auswerten','scan()')}</details><div id=payReview role=status></div>
 ${history.length?`<details><summary>Gespeicherte Monate</summary>${history.map(k=>`<button data-m="${esc(k)}" onclick="date=this.dataset.m+'-01';go(3)">${esc(k)}</button>`).join(' ')}</details>`:''}</section>
 <details><summary>Optionaler Stundenlohnvergleich</summary>${oldMoney().replace('<label>Stundenlohn',`<details><summary>${since?euro(rate(date))+' je Stunde seit '+esc(since):'Stundenlohn einmal einrichten'}</summary><label>Stundenlohn`).replace('für diesen Monat','ab diesem Monat').replace('Monatswert speichern</button>','Ab diesem Monat speichern</button></details>')}</details>`
}
let currentDay=today()
function refreshToday(){
 let t=today()
 if(!document.hidden&&t!==currentDay){
 if(page===0&&date===currentDay){date=t;if(db)go(0)}
 currentDay=t
 }
}
document.addEventListener('visibilitychange',refreshToday)
setInterval(refreshToday,30000)
