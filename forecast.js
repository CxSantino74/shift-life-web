const cents=n=>Math.round(n*100)/100
function projection(m){
 const p=db.profile
 if(!p)return
 let ref=previous(p.samples,m)
 if(!ref)return
 let original=p.samples[ref],sourceTable=p.table[previous(p.table,ref)],table=p.table[previous(p.table,m)]
 let factor=sourceTable&&table?table/sourceTable:1
 let base=factor===1?original.base:cents(table*p.hours/p.normal)
 let shift=factor===1?original.shift:cents(base*Math.round(original.shift/original.base*10000)/10000)
 let wage=cents(base+shift)
 let holidays={},units={night:0,sunday:0,holiday:0,bath:0},excluded=0
 let list=days(m+'-01')
 for(let z of [add(list[0],-1),...list]){
 let k=kind(z)
 if(k>2)continue
 let [a,b]=bounds(z,k)
 if(b-a!==28800000){excluded++;continue}
 if(month(z)===m)units.bath++
 for(let j=0;j<8;j++){
 let d=k===2&&j>=3?add(z,1):z
 if(month(d)!==m)continue
 if(k===2)units.night++
 if(holiday(d)){units.holiday++;holidays[d]=(holidays[d]||0)+1}
 else if(new Date(d).getUTCDay()===0)units.sunday++
 }
 }
 let lines=Object.keys(units).map(id=>{
 let s=Object.keys(p.samples).filter(t=>t<=m&&p.samples[t][id]>0).sort().pop()
 let unit=s?cents(p.samples[s][id]*base/p.samples[s].base):0
 return {id,n:units[id],unit,value:cents(units[id]*unit)}
 })
 return {period:m,holidays,base,shift,wage,ref,lines,total:cents(wage+lines.reduce((a,x)=>a+x.value,0)),excluded,tax:p.tax[previous(p.tax,m)]||'offen'}
}
const bonusTitles={night:'Nacht',sunday:'Sonntag',holiday:'Feiertag',bath:'Badezulage'}
// Feiertagsmodul 2026. Nur geplante Stunden am Feiertag selbst.
// § 3b Abs. 1, 2 EStG, R 3b Abs. 2 LStR und ` 1 Abs. 1 Nr. 1 SvEV.
function holidayModel(y){
 let line=y.lines.find(l=>l.id==='holiday'),q=netModel(y.period).ratio
 let bath=y.lines.find(l=>l.id==='bath').value
 let base=(y.wage+bath)/(db.profile.hours*4.35)
 let free=0,svFree=0,high=0
 for(let [d,n] of Object.entries(y.holidays)){
 let rate=['12-25','12-26','05-01'].includes(d.slice(5))?1.5:1.25
 if(rate===1.5)high+=n
 free+=n*Math.min(line.unit,rate*Math.min(50,base))
 svFree+=n*Math.min(line.unit,rate*Math.min(25,base))
 }
 let taxed=cents(line.value-free),liable=cents(free-svFree),contribution=cents(liable*0.214)
 let net=q?cents(free-contribution+taxed*q):null
 return {base,free:cents(free),liable,contribution,taxed,net,high,total:q?cents((y.total-line.value)*q+net):null}
}
function festive(y){
 let line=y.lines.find(l=>l.id==='holiday')
 if(!line.n)return ''
 let dates=Object.entries(y.holidays).map(([z,h])=>de(z).slice(0,6)+' · '+h+' h').join('   /   ')
 let f=holidayModel(y)
 return `<aside class=fest><b>★ Feiertage im Plan · ${line.n} h</b>
 <div>${dates}</div>
 <strong>${line.unit?(f.net!=null?'≈ '+euro(f.net)+' netto ':'')+'('+euro(line.value)+' brutto)':'Satz fehlt'}</strong>
 <small>${line.unit?'Bereits eingerechnet · '+euro(line.unit)+' Zuschlag je Stunde':'Kein Zuschlag angesetzt'}</small>
 ${line.unit?`<details><summary>Steuer und Sozialabgaben</summary>
 <p>${f.high?f.high+' h mit 150 % Steuergrenze. ':''}${line.n>f.high?(line.n-f.high)+' h mit 125 % Steuergrenze. ':''}Nur für tatsächlich geleistete Arbeit und einen gesonderten Zuschlag. Der normale Lohn bleibt steuerpflichtig.</p>
 <p>Geschätzter Grundlohn ${euro(f.base)}/h aus Festlohn inkl. Schichtzulage und angenommener laufender Badezulage, geteilt durch 4,35 × Wochenstunden.</p>
 <p>Lohnsteuerfrei bis ${euro(f.free)}. Darüber ${euro(f.taxed)}. Grundlohn für die Steuer maximal 50 €/h, für die Sozialversicherung 25 €/h.</p>
 <p>Vom steuerfreien Teil bleiben ${euro(f.liable)} beitragspflichtig. Beispielhaft 21,4 % Arbeitnehmeranteil ergeben ca. ${euro(f.contribution)} Abzüge. Beitragsgrenzen, Abrechnungszeitpunkt und tatsächliche Lohnbestandteile können abweichen.</p>
 <a href="https://www.gesetze-im-internet.de/estg/__3b.html" target="_blank" rel="noreferrer">§ 3b EStG</a> · <a href="https://www.gesetze-im-internet.de/svev/__1.html" target="_blank" rel="noreferrer">§ 1 SvEV</a></details>`:''}</aside>`
}
function outlook(m,compact=false){
 let y=projection(m),p=db.profile
 if(!y)return ''
 let hour=y.base/(p.hours*52/12)
 return `<section class=outlook>${compact?festive(y):''}<small>${esc(p.company)} · ${esc(p.role)} · ${m>=p.end?'Endstufe':'vor Endstufe'} · StKl. ${esc(y.tax)}</small>
 ${compact?'':`<h2>Netto-Prognose · ${esc(m)}</h2>${amountPair(holidayModel(y).total,y.total)}${festive(y)}`}
 <div class=split>${[{value:y.wage},...y.lines].map((x,i)=>`<i style="flex:${x.value};background:${['#139c91','#a388eb','#f6ac54','#ef7281','#70b8ea'][i]}"></i>`).join('')}</div>
 <div class=row>Brutto inkl. Schichtzulage <b>${euro(y.wage)}</b></div><div class=row>Zuschläge brutto <b>+ ${euro(y.total-y.wage)}</b></div>
 <details><summary>Zuschläge und Berechnung</summary>${netDetails(m)}
 <p>Seit ${esc(p.since)} · ${+p.hours} Std./Woche · Endstufe ab ${esc(p.end)}</p>
 Tarifentgelt ${euro(y.base)} · rechnerisch ${euro(hour)}/h bei 52 Wochen/Jahr. Schichtzulage ${euro(y.shift)}.
 ${y.lines.map(x=>`<p>${bonusTitles[x.id]} · ${x.n} ${x.id==='bath'?'Dienste':'Std.'} × ${euro(x.unit)} = ${euro(x.value)}</p>`).join('')}
 <small>Basisbeleg ${esc(y.ref)}. Je Zuschlagsart letzter bekannter Satz, proportional zum Grundentgelt angepasst. Annahmen für die Prognose · Nacht 21–05 Uhr, Sonn- und NRW-Feiertage nach Kalendertag, Feiertag statt Sonntag mit dem zuletzt erfassten Feiertagssatz. Badezulage pro Dienst. Keine zeitversetzte Abrechnung. Ausgelassene Zeitwechsel-Schichten · ${y.excluded}. Keine Einmalzahlungen. Die Steuerklasse beeinflusst das Netto, nicht diese Bruttoschätzung.</small></details></section>`
}
function historyCard(){
 if(!db.profile)return ''
 let items=Object.entries(db.profile.payments).sort().reverse()
 return `<section><details><summary>Meine Eingänge netto (brutto) · ${items.length} Monate</summary><small>Aus den eingelesenen Kontoangaben, nur lesbare Monate. Abschläge können vom Nettoentgelt abweichen. Mehrere Zahlungen eines Monats sind addiert.</small>${items.map(([m,v])=>`<p>${esc(m)} · ${amountPair(+v,db.pays?.[m]?.bruto)}</p>`).join('')}</details></section>`
}
function learn(m,x){
 let p=db.profile
 if(!p||!x.tariff||!x.allowance)return
 if(!confirm('Diese geprüfte Abrechnung ab '+m+' als neue Grundlage für Festlohn und erkannte Zuschlagssätze verwenden? Sonderzahlungen bleiben außen vor.'))return
 let sample={base:x.tariff,shift:x.allowance}
 for(let k in bonusTitles)if(x[k])sample[k]=x[k]
 p.samples[m]=sample;db.useModel=true
}

function taxAt(m){
 let t=db.profile?.tax||{}
 return t[previous(t,m)]
}
function netModel(m){
 let tax=taxAt(m),rates=[]
 for(let [period,x] of Object.entries(db.pays||{}).sort().reverse()){
 if(period>m||taxAt(period)!==tax)continue
 let regular=db.profile?.regular?.[period]
 let gross=regular?.gross||x.bruto
 let paid=regular?.paid||x.paid||x.after
 if(!gross||!paid||(!regular&&x.extra>0)||paid>gross||paid<=0)continue
 rates.push(paid/gross)
 if(rates.length===6)break
 }
 rates.sort((a,b)=>a-b)
 let n=rates.length
 return {n,ratio:n?(rates[Math.floor(n/2)]+rates[Math.floor((n-1)/2)])/2:null}
}
function amountPair(net,gross){
 return `<span class=pair><b>${net>0||net===0?euro(net):'Netto offen'}</b> <span>(${gross>0||gross===0?euro(gross)+' brutto':'Brutto offen'})</span></span>`
}
function paidMonth(m){
 let x=db.pays?.[m],bank=db.profile?.payments?.[m]
 return {net:bank??x?.paid??x?.after,gross:x?.bruto,source:bank?'Kontoeingang':x?.paid?'Auszahlung':'Nettoentgelt'}
}
function monthAmounts(m,pay){
 let actual=paidMonth(m),model=netModel(m)
 if(actual.net>0||actual.gross>0)return {...actual,label:actual.net?actual.source:'Abrechnung',estimated:false}
 let projectionValue=db.useModel?projection(m):null
 let gross=projectionValue?.total??(pay?.net?null:pay?.amount)
 let net=projectionValue?holidayModel(projectionValue).total:pay?.net?pay.amount:gross&&model.ratio?cents(gross*model.ratio):null
 return {net,gross,label:pay?.net?'Eigene Nettoangabe':'Schätzung',estimated:!pay?.net}
}
function netDetails(m){
 let {n,ratio}=netModel(m)
 return n?`<small>Für den Restbetrag nach Abzug steuerfreier Feiertagszuschläge rechnen wir mit ${(ratio*100).toFixed(1).replace('.',',')} % · Median aus ${n} Beleg${n===1?'':'en'} der gleichen Steuerklasse. Einmalzahlungen sind ausgeschlossen. Keine exakte Steuerberechnung.</small>`:'<small>Für diese Steuerklasse fehlt ein vergleichbarer Beleg ohne Sonderzahlungen. Bitte das aktualisierte Profil oder eine reguläre Abrechnung laden.</small>'
}

function widgetPanel(){
 return `<details><summary>iPhone-Widget einrichten</summary>
 <small>Optional mit der kostenlosen Basisversion von Scriptable. Das Skript enthält deine erwarteten Nettobeträge für bis zu drei Monate. Die Werte sind auf dem Home-Bildschirm sichtbar. Zwischenablage und Skript können über iCloud synchronisiert werden.</small>
 <ol><li>Scriptable aus dem App Store installieren.</li><li>Code kopieren. In Scriptable auf + tippen, einfügen und als „Verdienst“ sichern.</li><li>Auf dem Home-Bildschirm ein Scriptable-Widget hinzufügen. Unter „Widget bearbeiten“ das Skript „Verdienst“ wählen.</li></ol>
 <small>iOS bestimmt die Aktualisierung. Bei Änderungen den Code neu kopieren. Kein Zugriff auf das App-Profil.</small>
 <button onclick="showScript()">Widget-Code anzeigen</button><div id=widgetCode></div></details>`
}
function widgetCodeText(){
 let d=first(today()),months=[]
 for(let i=0;i<3;i++){
 let m=month(d),v=monthAmounts(m,fixedPay(m)),next=first(add(d,32))
 if(v.net>0){
 const midnight=z=>{let t=Date.parse(z);return 2*t-Date.parse(berlin(t-10800000).replace(' ','T')+'Z')-10800000}
 months.push([midnight(d),midnight(next),Math.round(v.net*100)])
 }
 d=next
 }
 if(!months.length)return ''
 return `// Shift Life · privates Scriptable-Widget
const periods=${JSON.stringify(months)}
const now=Date.now(), row=periods.find(([a,b])=>now>=a&&now<b)
const w=new ListWidget()
w.backgroundColor=new Color("#101936")
w.setPadding(14,14,14,14)
function line(text,size,color){
 const t=w.addText(text)
 t.textColor=new Color(color)
 t.font=Font.boldSystemFont(size)
 t.lineLimit=1
 t.minimumScaleFactor=0.58
}
const euros=c=>(c/100).toFixed(2).replace(".",",")+" €"
line("SHIFT LIFE",11,"#89E9D1")
w.addSpacer()
if(row){
 const [a,b,n]=row
 line("Netto · anteilig",12,"#C7D6FB")
 line(euros(n*(now-a)/(b-a)),24,"#FFFFFF")
 w.addSpacer()
 line("Monatswert ≈",11,"#C7D6FB")
 line(euros(n),16,"#89E9D1")
 line("Stand "+new Date().toTimeString().slice(0,5),10,"#C7D6FB")
}else line("Code erneuern",14,"#FFFFFF")
w.refreshAfterDate=new Date(now+900000)
if(!config.runsInWidget)await w.presentSmall()
Script.setWidget(w)
Script.complete()`
}
function showScript(){
 let text=widgetCodeText()
 $('#widgetCode').innerHTML=text?'<textarea id=scriptText readonly aria-label="Widget-Code"></textarea><button onclick="copyLocal(this,\'scriptText\')">Code kopieren</button>':'Kein Nettowert verfügbar.'
 if(text)$('#scriptText').value=text
}
async function copyLocal(el,id){
 let t=$('#'+id)
 try{await navigator.clipboard.writeText(t.value);el.textContent='Kopiert ✓'}
 catch{t.focus();t.select();el.textContent='Text markieren und kopieren'}
}
function chatPanel(){
 return `<section><h2>Für ChatGPT vorbereiten</h2>
 <small>Wähle ein Thema und prüfe den Text. Du entscheidest, was du in ChatGPT einfügst. Keine Verbindung zu deinem Konto. Kopierter Text kann über die Zwischenablage synchronisiert werden.</small>
 <button onclick="makeDraft(false)">Training</button> <button onclick="makeDraft(true)">Lohn</button>
 <div id=draft></div></section>`
}
function makeDraft(pay){
 let d=val('ask')||today(),m=month(d),text
 if(pay){
 let x=projection(m),v=monthAmounts(m,fixedPay(m))
 text=`Prüfe meine Lohnschätzung für ${m}. Erkläre mir mögliche Abweichungen zur tatsächlichen Auszahlung. Netto: ${v.net?euro(v.net):'offen'}, Brutto: ${v.gross?euro(v.gross):'offen'}. ${x?'Geplante Zuschläge brutto: '+x.lines.map(l=>bonusTitles[l.id]+' '+l.n+' × '+euro(l.unit)).join(', '):''}`
 }else{
 text='Plane ein leichtes Training für meine nächste Woche. Achte auf Erholung nach Nachtdiensten. '+Array.from({length:7},(_,i)=>{let z=add(d,i),k=kind(z);return 'Tag '+(i+1)+': '+(k===5?'Ruhetag':names[k])+' '+(times[k]||'')}).join('; ')
 }
 $('#draft').innerHTML='<textarea rows=8 id=summaryText aria-label="Vorschau" spellcheck=false></textarea><button onclick="copyLocal(this,\'summaryText\')">Text kopieren</button>'
 $('#summaryText').value=text
}
