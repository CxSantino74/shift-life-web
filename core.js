const day=86400000,iso=t=>new Date(t).toISOString().slice(0,10),add=(d,n)=>iso(Date.parse(d)+n*day),cycle=d=>((Date.parse(d)-Date.parse(db.anchor))/day%10+10)%10
const names=['Frühschicht','Spätschicht','Nachtschicht','Frei','Urlaub','Krank','Betriebsfrei'],times=['05:00 – 13:00','13:00 – 21:00','21:00 – 05:00 (+1)'],base=d=>Math.min(3,Math.floor(cycle(d)/2))
function holiday(d){
 let y=+d.slice(0,4),a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,
 e=add(y+'-03-22',h+l-7*Math.floor((a+11*h+22*l)/451))
 return {'01-01':'Neujahr','05-01':'Tag der Arbeit','10-03':'Deutsche Einheit','11-01':'Allerheiligen','12-25':'1. Weihnachtstag','12-26':'2. Weihnachtstag'}[d.slice(5)]||{'-2':'Karfreitag',1:'Ostermontag',39:'Christi Himmelfahrt',50:'Pfingstmontag',60:'Fronleichnam'}[(Date.parse(d)-Date.parse(e))/day]||''
}
const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',dateStyle:'short',timeStyle:'medium'}),berlin=t=>fmt.format(t)
function bounds(d,k){
 function instant(n){let t=Date.parse(d)+n*3600000;return 2*t-Date.parse(berlin(t).replace(' ','T')+'Z')}
 return [instant(5+8*k),instant(13+8*k)]
}
function optimize(start,end,budget,work){
 let results=[],left=start,cost=0
 for(let r=start;r<=end;r=add(r,1)){
 cost+=+work(r)
 while(cost>budget){cost-=+work(left);left=add(left,1)}
 if(cost && (r===end||work(add(r,1))))results.push({left,r,cost,len:1+(Date.parse(r)-Date.parse(left))/day})
 }
 return results.sort((a,b)=>b.len-a.len||a.cost-b.cost).slice(0,4)
}
