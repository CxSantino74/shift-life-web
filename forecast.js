function profileInput(){
 return `<details class="extras loadProfile"><summary>Privates Profil laden</summary>
 <p>${db?'Dein App-Passwort, Termine und Gesundheitswerte bleiben erhalten.':'Dein Schichtstart ist in der Datei enthalten.'}</p>
 <label class=picker>1 · Netto-Profil auswählen<input id=privateFile type=file onchange="$('#fileStatus').textContent=this.files[0]?.name||'Noch keine Datei gewählt'"></label>
 <small id=fileStatus role=status>Noch keine Datei gewählt</small>
 ${field('2 · Schlüssel aus dem Chat einfügen','transfer','','password','autocomplete="off" autocapitalize="none" spellcheck="false"')}
 <button onclick="let t=$('#transfer');t.type=t.type==='password'?'text':'password';this.textContent=t.type==='text'?'Schlüssel ausblenden':'Schlüssel anzeigen'">Schlüssel anzeigen</button>
 ${db?'':field('3 · Eigenes App-Passwort (mindestens 12 Zeichen)','newPass','','password')+field('App-Passwort wiederholen','repeatPass','','password')}
 <button class="importButton" onclick="loadPersonal($('#privateFile').files[0])">Profil übernehmen</button><p role=alert id=importError></p></details>`
}
async function loadPersonal(file){
 let error=$('#importError')
 if(!file){error.textContent='Wähle zuerst die Datei Netto-Profil.json aus der Dateien-App.';return}
 let code=val('transfer').replace(/\s/g,'')
 if(!code){error.textContent='Füge den Schlüssel aus dem Chat in Schritt 2 ein.';return}
 let pass=!db?val('newPass'):''
 if(!db&&(snapshot||pass.length<12||pass!==val('repeatPass'))){error.textContent='Bitte zweimal dasselbe neue App-Passwort mit mindestens 12 Zeichen eingeben.';return}
 let phase='Datei nicht lesbar. Wähle die heruntergeladene Netto-Profil.json.'
 try{
 if(file.size>500000)throw Error()
 let [v,s,iv,c]=JSON.parse(await file.text())
 if(v!==1||!c)throw Error()
 phase='Die Datei passt nicht zum Schlüssel. Bitte den Schlüssel aus dem Chat erneut kopieren und einfügen.'
 let k=await derive(code,raw(s))
 let obj=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(iv)},k,raw(c))))
 phase='Das ist keine Profildatei. Für eine Sicherung bitte „Sicherung wiederherstellen“ wählen.'
 if(!error.isConnected)return
 if(v!==1||obj.type!=='shift-profile'||iso(Date.parse(obj.anchor))!==obj.anchor||!obj.profile?.samples||!obj.profile.table||!obj.profile.tax||!obj.profile.payments)throw Error()
 if(!confirm('Persönlichen Schichtstart, Lohnprofil und Zahlungshistorie übernehmen? Die Tarifprognose ersetzt die bisherige Anzeige des Festlohns. Eigene Belege bleiben erhalten.'))return
 if(!db){salt=rand(16);key=await derive(pass,salt);db={days:{},rates:{},leave:{}}}
 if(db.profile){obj.profile.samples={...obj.profile.samples,...db.profile.samples};obj.profile.payments={...obj.profile.payments,...db.profile.payments}}
 db.profile=obj.profile;db.anchor=obj.anchor;db.pays={...obj.pays,...db.pays};db.useModel=true
 date=today();page=0;localStorage.setItem('shift-show-pay','yes');await save()
 if($('.wages'))alert('Profil geladen. Deine Werte findest du unter Verdienst.')
 }catch{error.textContent=phase}
}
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
 let units={night:0,sunday:0,holiday:0,bath:0},excluded=0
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
 if(holiday(d))units.holiday++
 else if(new Date(d).getUTCDay()===0)units.sunday++
 }
 }
 let lines=Object.keys(units).map(id=>{
 let s=Object.keys(p.samples).filter(t=>t<=m&&p.samples[t][id]>0).sort().pop()
 let unit=s?cents(p.samples[s][id]*base/p.samples[s].base):0
 return {id,n:units[id],unit,value:cents(units[id]*unit)}
 })
 return {base,shift,wage,ref,lines,total:cents(wage+lines.reduce((a,x)=>a+x.value,0)),excluded,tax:p.tax[previous(p.tax,m)]||'offen'}
}
const bonusTitles={night:'Nacht',sunday:'Sonntag',holiday:'Feiertag',bath:'Badezulage'}
function outlook(m){
 let y=projection(m),p=db.profile
 if(!y)return ''
 let hour=y.base/(p.hours*52/12)
 return `<section class=outlook><small>${esc(p.company)} · ${esc(p.role)} · ${m>=p.end?'Endstufe':'vor Endstufe'} · StKl. ${esc(y.tax)}</small>
 <h2>Netto-Prognose · ${esc(m)}</h2>${amountPair(netModel(m).ratio?cents(y.total*netModel(m).ratio):null,y.total)}${netDetails(m)}
 <div class=split>${[{value:y.wage},...y.lines].map((x,i)=>`<i style="flex:${x.value};background:${['#139c91','#a388eb','#f6ac54','#ef7281','#70b8ea'][i]}"></i>`).join('')}</div>
 <div class=row>Brutto inkl. Schichtzulage <b>${euro(y.wage)}</b></div><div class=row>Zuschläge brutto <b>+ ${euro(y.total-y.wage)}</b></div>
 <details><summary>Wie wird gerechnet?</summary>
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
gate()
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
 let net=pay?.net?pay.amount:gross&&model.ratio?cents(gross*model.ratio):null
 return {net,gross,label:pay?.net?'Eigene Nettoangabe':'Schätzung',estimated:!pay?.net}
}
function netDetails(m){
 let {n,ratio}=netModel(m)
 return n?`<small>Netto geschätzt mit ${(ratio*100).toFixed(1).replace('.',',')} % vom Brutto · Median aus ${n} Beleg${n===1?'':'en'} der gleichen Steuerklasse. Einmalzahlungen sind ausgeschlossen. Keine exakte Steuerberechnung.</small>`:'<small>Für diese Steuerklasse fehlt ein vergleichbarer Beleg ohne Sonderzahlungen. Bitte das aktualisierte Profil oder eine reguläre Abrechnung laden.</small>'
}
