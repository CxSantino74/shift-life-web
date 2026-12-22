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
