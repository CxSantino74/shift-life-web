const scienceSources=[
 ['WHO · Bewegung','https://www.who.int/news-room/fact-sheets/detail/physical-activity'],
 ['NIDDK · Bewegung bei höherem Gewicht','https://www.niddk.nih.gov/health-information/weight-management/staying-active-at-any-size'],
 ['CDC · Schlaf','https://www.cdc.gov/sleep/about/index.html'],
 ['Mayo Clinic · Krafttraining','https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842'],
 ['Meigh et al. · Forschungsübersicht','https://pmc.ncbi.nlm.nih.gov/articles/PMC6719359/'],
 ['CDC · BMI','https://www.cdc.gov/bmi/about/index.html'],
 ['Lopez et al. · 114 Studien','https://pmc.ncbi.nlm.nih.gov/articles/PMC9285060/']
]
const facts=[
 ['Körpergewicht',6,'Wenn die Waage gleich bleibt','In einer Auswertung von 114 Studien zu Übergewicht und Adipositas hatten Gruppen mit reinem Krafttraining im Mittel etwa 1 kg weniger Fettmasse und 0,8 kg mehr fettfreie Masse als Gruppen ohne Training. Das sind Gruppenwerte, keine persönliche Vorhersage.'],
 ['Kraft',6,'Warum Krafttraining beim Abnehmen hilft','In Studien mit Menschen mit Übergewicht blieb die fettfreie Masse bei einer Kombination aus Krafttraining und reduzierter Energiezufuhr im Mittel weitgehend erhalten. Auch beim Abnehmen lohnt es sich, die Kraft zu trainieren.'],
 ['Ausdauer',6,'Kraft und Gehen kombinieren','Studien mit Menschen mit Übergewicht zeigen, dass kombiniertes Kraft- und Ausdauertraining die Fettmasse verringern kann. Für deinen Schichtplan bietet sich ein Spaziergang nach Frühdienst und Krafttraining an einem erholten freien Tag an.'],
 ['Kettlebell',3,'So steigerst du die Belastung','Erhöhe das Gewicht erst, wenn du deine Wiederholungen mit sauberer Technik schaffst. Ist die nächste Kugel deutlich schwerer, bleib vorerst beim vertrauten Gewicht.'],
 ['Erholung',3,'Beine müde nach dem Dienst?','Wenn die Beine vom letzten Krafttraining noch erschöpft sind, lass schwere Kniebeugen aus. An einem erholten Tag kannst du andere Muskelgruppen trainieren.'],
 ['Schlaf',2,'Das eigene Muster erkennen','Notiere über mehrere Schichtwechsel die Schlafdauer und wie erholt du dich fühlst. Ein Schlaftagebuch kann helfen, Zusammenhänge zwischen Arbeitszeiten und Tagesmüdigkeit zu erkennen.'],
 ['Erholung',3,'Was ein Ruhetag bringt','Nach intensivem Krafttraining brauchen die beanspruchten Muskeln Zeit zur Erholung. Plane zwischen zwei schweren Einheiten für dieselben Muskeln mindestens einen freien Tag ein.'],
 ['Schlaf',2,'Schlaf nach der Nachtschicht','Für Erwachsene von 18 bis 60 Jahren empfiehlt die CDC mindestens sieben Stunden Schlaf pro Tag. Wenn du heute früh aus der Nacht kommst, plane den Schlaf vor dem Sport ein.'],
 ['Kettlebell',4,'Warum eine Kugelhantel?','Beim Swing arbeiten vor allem Hüfte und Rumpf zusammen. Die Studien zu Kettlebells sind unterschiedlich gut. Ein klarer Vorteil gegenüber anderem Krafttraining ist nicht gesichert.'],
 ['Körpergewicht',1,'Fortschritt ohne Gewichtsverlust','Regelmäßige Bewegung kann Blutdruck und Blutzucker verbessern, auch wenn sich die Waage kaum bewegt. Beobachte zusätzlich, wie leicht dir ein vertrauter Spaziergang fällt.'],
 ['Ausdauer',0,'Auch kurze Wege zählen','Für Erwachsene sind mindestens 150 Minuten moderate Aktivität pro Woche ein Orientierungswert. Zehn Minuten zu Fuß nach der Schicht zählen dazu.'],
 ['Kraft',3,'Was ist ein gutes Startgewicht?','Wähle ein Gewicht, das du kontrolliert bewegen kannst. Wenn du Schwung brauchst oder ausweichst, reduziere die Last. Das gilt auch bei Kniebeugen mit der Kettlebell.'],
 ['Körpergewicht',5,'Was der BMI aussagt','Der BMI setzt das Gewicht zur Körpergröße ins Verhältnis. Er unterscheidet Muskelmasse und Körperfett nicht. Für dein Training sind auch Kraft, Beweglichkeit und Belastbarkeit wichtig.'],
 ['Erholung',3,'Muskelkater und Technik','Wenn die Bewegung heute wegen Muskelkater unsauber wird, verschiebe die schwere Einheit. Brich eine Übung ab, wenn sie Schmerzen verursacht.'],
 ['Schlaf',2,'Deine Schlafumgebung','Licht und Geräusche können den Tagschlaf erschweren. Halte den Schlafraum ruhig, dunkel und angenehm kühl. Wenn du müde bist, darf der Trainingstermin ausfallen.'],
 ['Ausdauer',1,'Wenn die Knie empfindlich sind','Bewegung im Wasser entlastet die Gelenke. Schwimmen oder Gehen im Wasser kann eine Alternative sein, wenn längere Fußwege unangenehm werden.'],
 ['Kettlebell',3,'Atmen unter Last','Halte bei einer kontrollierten Kraftübung die Luft nicht an. Beim Aufstehen aus der Kniebeuge ausatmen, beim Absenken einatmen. Beginne ohne Zusatzgewicht.'],
 ['Kraft',3,'Wiederholungen mit Kontrolle','Beim Krafttraining zählt auch das Absenken. Führe die Bewegung langsam und kontrolliert aus. Eine kleinere Last ist sinnvoll, wenn du so den Bewegungsablauf besser kontrollierst.'],
 ['Körpergewicht',1,'Die eigene Last reicht oft','Schon das Aufstehen von einem stabilen Stuhl fordert die Beine. Bei höherem Körpergewicht kann das für den Einstieg als Kraftreiz reichen. Nutze bei Bedarf die Armlehnen.'],
 ['Schlaf',2,'Schlafdauer und Schlafqualität','Eine lange Schlafzeit allein garantiert keine gute Erholung. Häufiges Aufwachen oder anhaltende Tagesmüdigkeit solltest du ärztlich besprechen.'],
 ['Erholung',2,'Koffein und Schlaf','Koffein kann das Einschlafen erschweren. Wenn du nach der Nacht schlafen möchtest, lass gegen Schichtende Kaffee und Energydrinks weg.'],
 ['Ausdauer',1,'Schrittweise steigern','Beginne mit einer Strecke, die du gut verträgst. Wenn sie dir leichter fällt, verlängere sie um wenige Minuten. Du musst nach einem langen Arbeitstag keinen ausgefallenen Sport nachholen.'],
 ['Kettlebell',4,'Technik vor Geschwindigkeit','Viele Studien untersuchen dynamische Swings. Für Einsteiger ist es sinnvoll, sich die Hüftbewegung zeigen zu lassen und sie zunächst ohne Schwung zu üben.'],
 ['Kraft',3,'Aufwärmen vor der Einheit','Fünf bis zehn Minuten lockeres Gehen vor dem Krafttraining bringen die Muskulatur auf Temperatur. Starte die erste Übung anschließend mit wenig Gewicht.'],
 ['Körpergewicht',1,'Ausdauer mit weniger Stoßbelastung','Beim Radfahren trägt der Sattel einen Teil des Körpergewichts. Probiere einen leichten Gang, wenn du deine Ausdauer gelenkschonend aufbauen willst.'],
 ['Erholung',2,'Bildschirme vor dem Schlaf','Die CDC empfiehlt, elektronische Geräte mindestens eine halbe Stunde vor dem Schlafen auszuschalten. Probiere das auch vor deinem Tagschlaf nach dem Nachtdienst.'],
 ['Ausdauer',0,'Was regelmäßige Bewegung bewirken kann','Wer sich regelmäßig bewegt, senkt im Durchschnitt sein Risiko für Herz-Kreislauf-Erkrankungen und Typ-2-Diabetes. Für den Einstieg ist schon etwas Bewegung hilfreich.'],
 ['Kraft',3,'Die Woche als Ganzes betrachten','Zwei Krafttrainingstage pro Woche sind ein sinnvoller Richtwert. Berücksichtige alle großen Muskelgruppen und verteile die Einheiten so, dass Erholung möglich bleibt.'],
 ['Körpergewicht',1,'Gut einsteigen','Bei längerer Inaktivität ist eine kurze, gut verträgliche Einheit ein sinnvoller Anfang. Bei Vorerkrankungen oder ungewohnter Atemnot lass dich vor intensiven Belastungen ärztlich beraten.'],
 ['Schlaf',2,'Was dich wach hält','Große Mahlzeiten und Alkohol vor dem Zubettgehen können den Schlaf stören. Gerade nach einer späten Schicht lohnt es sich, die letzte große Mahlzeit früher zu planen.']
]
let topic='Heute',turn=0
function dailySet(d){
 let k=kind(d),sleep=+entry(d).sleep
 if(k===5||sleep>0&&sleep<7||k===2||kind(add(d,-1))===2)return ['Erholung','Schlaf']
 if(k===1||advice(d).includes('Kraft'))return ['Kraft','Kettlebell','Körpergewicht']
 return ['Ausdauer','Körpergewicht','Erholung']
}
function rotateKnowledge(){
 turn=(Number(localStorage.getItem('fitness-rotation'))||0)+1
 localStorage.setItem('fitness-rotation',String(turn))
}
function fitnessPanel(d){
 return `<div id=knowledge>${scienceItem(d)}</div>`
}
function scienceItem(d){
 let topics=topic==='Heute'?dailySet(d):[topic]
 let list=facts.filter(x=>topics.includes(x[0]))
 let [category,source,title,body]=list[(turn+Math.floor(Date.parse(d)/day)+list.length*500000)%list.length]
 let [label,url]=scienceSources[source]
 return `<div class="row"><b>Fitnesswissen</b><span>${category}</span></div>
 <h3>${title}</h3><p>${body}</p>
 <a href="${url}" rel="noreferrer" target="_blank">Quelle · ${label} ↗</a>
 <div class="row switchFact"><select aria-label="Wissensthema" onchange="switchFact(this.value)">${['Heute','Erholung','Schlaf','Kettlebell','Körpergewicht','Kraft','Ausdauer'].map(x=>`<option value="${x}" ${x===topic?'selected':''}>${x==='Heute'?'Zum Tagesplan':x}</option>`).join('')}</select>
 <button onclick="switchFact()">Weiter →</button></div>`
}
function switchFact(choice){
 if(choice)topic=choice
 else rotateKnowledge()
 let box=$('#knowledge')
 if(box)box.innerHTML=scienceItem(date)
}
rotateKnowledge()
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){topic='Heute';rotateKnowledge();if($('#knowledge'))$('#knowledge').innerHTML=scienceItem(date)}
})

const kgText=n=>n.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' kg'
const signed=n=>(n>0?'+':'')+kgText(n)
const dayGap=(d,z)=>(Date.parse(d)-Date.parse(z))/day
function weighIns(){
 return Object.keys(db.days).filter(z=>z<=today()&&+entry(z).weight>=20&&+entry(z).weight<=600).sort().map(z=>({d:z,w:+entry(z).weight}))
}
function weightInsight(items){
 if(!items.length)return '<p>Deine erste Messung ist der Ausgangspunkt. Wiege dich möglichst nach dem Hauptschlaf, vor dem Essen und auf derselben Waage.</p>'
 let last=items.at(-1),first=items[0],change=last.w-first.w
 let result=`<div class=weightTop><small>Zuletzt · ${de(last.d)}</small><b>${kgText(last.w)}</b></div>`
 if(items.length===1)return result+'<p>Beim nächsten Eintrag siehst du die Veränderung. Ein ähnlicher Messzeitpunkt nach dem Aufstehen hilft beim Vergleich.</p>'
 let recent=items.slice(-12),values=recent.map(x=>x.w),bottom=Math.min(...values),range=Math.max(...values)-bottom
 let pts=recent.map(x=>[8+264*dayGap(x.d,recent[0].d)/dayGap(last.d,recent[0].d),range?62-52*(x.w-bottom)/range:36])
 let prev=items.slice(0,-1).reverse().filter(x=>dayGap(last.d,x.d)<=10).sort((a,b)=>Math.abs(dayGap(last.d,a.d)-7)-Math.abs(dayGap(last.d,b.d)-7))[0]||items.at(-2)
 let gap=dayGap(last.d,prev.d),delta=last.w-prev.w
 result+=`<svg role=img aria-label="Gewichtsverlauf der letzten ${recent.length} Messungen" viewBox="0 0 280 72"><polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${pts.map(p=>p.join(',')).join(' ')}"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="currentColor"/>`).join('')}</svg>
 <div class=row><small>${de(recent[0].d)} · ${kgText(recent[0].w)}</small><small>${de(last.d)}</small></div>
 <p><b>${signed(delta)} in ${gap===1?'einem Tag':gap+' Tagen'}</b><br>Vorher ${kgText(prev.w)} am ${de(prev.d)}.</p>
 <small>Seit ${de(first.d)} · ${signed(change)} (${(change*100/first.w).toFixed(1).replace('.',',')} %)</small>`
 let bins=[[],[],[],[]]
 for(let x of items){let i=Math.floor(dayGap(last.d,x.d)/7);if(i<4)bins[i].push(x.w)}
 let means=bins.map(b=>b.length?b.reduce((a,b)=>a+b,0)/b.length:null)
 if(means[1]!=null)result+=`<p>7-Tage-Mittel · ${kgText(means[0])}<br>Vorwoche · ${kgText(means[1])}</p>`
 let fast=items.some(x=>x!==last&&dayGap(last.d,x.d)<=10&&Math.abs(last.w-x.w)/x.w>=.02)
 if(fast)return result+`<div class=caution><b>Große Veränderung · keine Hochrechnung</b><p>Wasserhaushalt, Verdauung und andere Messzeiten können den Wert beeinflussen. Daraus lässt sich kein Fettverlust ableiten.</p>Miss unter ähnlichen Bedingungen nach. Bei bestätigter rascher oder ungewollter Veränderung bitte zeitnah ärztlich abklären, besonders bei Beschwerden. Erhöhe jetzt nicht die Trainingslast.</div>`
 if(dayGap(today(),last.d)>10)return result+'<p>Die letzte Messung liegt über zehn Tage zurück. Für eine Vorschau fehlt ein aktueller Wert.</p>'
 if(means.includes(null)||dayGap(last.d,first.d)<21)return result+'<p>Für die Vorschau brauche ich mindestens eine Messung pro Woche über vier Wochen. Bis dahin zählen auch Fortschritte wie leichteres Treppensteigen.</p>'
 let slope=(means[0]-means[3])/3
 let noisy=means.slice(1).some((n,i)=>Math.abs(means[i]-n)>1||Math.abs(means[i]-n-slope)>.8)
 if(noisy||Math.abs(slope)>.9||Math.abs(slope)/means[0]>.01)return result+'<p>Der Verlauf ist zu schnell oder zu unregelmäßig für eine sinnvolle Vorschau. Bei anhaltender unerklärlicher Veränderung bitte ärztlich abklären.</p>'
 return result+`<div class=estimate><b>Wenn der Trend anhält</b><p>${signed(slope)} pro Woche im Mittel</p>In 2 Wochen · ca. ${kgText(means[0]+2*slope)}<br>In 4 Wochen · ca. ${kgText(means[0]+4*slope)}<small>Rechenbeispiel ab dem letzten Wochenmittel, kein Ziel. Schlaf, Kraft und Wohlbefinden lassen sich daraus nicht vorhersagen.</small></div><p>${Math.abs(slope)<.15?'Stabiles Gewicht schließt Fortschritte beim Krafttraining nicht aus. Vergleiche bei gleicher Belastung deine sauberen Wiederholungen.':slope<0?'Achte auf deine Kraft und Erholung. Bei anhaltender Müdigkeit gönn dir mehr Pause, statt den Gewichtsverlust zu beschleunigen.':'Mehr Gewicht kann unterschiedliche Ursachen haben. Betrachte auch deine Alltagsausdauer und vergleiche unter ähnlichen Bedingungen.'}</p>`
}
function weightPanel(){
 let items=weighIns(),d=date<=today()?date:today()
 return `<details id=weights><summary>Mein Gewicht · ${items.length?kgText(items.at(-1).w):'Eintragen'}</summary>
 <div class=row>${field('Messtag','weighDate',d,'date','max="'+today()+'" onchange="setWeighDate(this.value)"')}${field('Gewicht in kg','kg',entry(d).weight||'','text','inputmode="decimal" maxlength="6"')}</div>
 <button class=primary onclick="storeWeight()">Gewicht speichern</button>
 <div role=status id=weightHint></div>${weightInsight(items)}
 <details><summary>Messungen bearbeiten (${items.length})</summary>${items.reverse().map(x=>`<div class=row><button onclick="setWeighDate('${x.d}');$('#kg').focus()">${de(x.d)} · ${kgText(x.w)}</button><button onclick="dropWeight('${x.d}')">Löschen</button></div>`).join('')}</details>
 <small>Verglichen wird der Messwert, der einer Woche am nächsten liegt, sonst der vorherige. Änderungen des Körpergewichts sagen allein wenig über die Fitness aus. Die Vorschau verwendet vorsichtige App-Regeln und ist keine medizinische Prognose.</small>
 <a href="https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html" rel=noreferrer target=_blank>CDC · Gewichtsverlauf</a> · <a href="https://www.nhs.uk/symptoms/unintentional-weight-loss/" rel=noreferrer target=_blank>NHS · Ungewollte Abnahme</a></details>`
}
function setWeighDate(d){
 $('#weighDate').value=d
 $('#kg').value=entry(d).weight||''
}
async function refreshWeight(d){
 await save()
 if(!$('#weights'))return
 $('#weights').open=true;setWeighDate(d)
 $('#weights').scrollIntoView({block:'start'})
}
function storeWeight(){
 let d=val('weighDate'),s=val('kg').trim().replace(',','.'),w=Number(s)
 if(!d||!validDate(d)||d>today()||!/^\d{1,3}(\.\d)?$/.test(s)||w<20||w>600){$('#weightHint').textContent='Bitte einen gültigen Messtag und 20 bis 600 kg mit höchstens einer Nachkommastelle eingeben.';return}
 if(entry(d).weight&&+entry(d).weight!==w&&!confirm('Messung vom '+de(d)+' ersetzen?'))return
 ;(db.days[d]??={}).weight=String(w)
 refreshWeight(d)
}
function dropWeight(d){
 if(!confirm('Gewicht vom '+de(d)+' löschen?'))return
 delete db.days[d].weight;refreshWeight(d)
}
