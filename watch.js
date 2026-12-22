importScripts('fflate.js')
let sources=new Map(),seen=new Set(),tail='',total=0,done=false,start,until
const nights=new Map()
const decoder=new TextDecoder()
function read(chunk){
 total+=chunk.length
 if(total>1500000000)throw Error()
 let text=tail+decoder.decode(chunk,{stream:true}),cut=text.lastIndexOf('>')
 tail=text.slice(cut+1)
 if(tail.length>1000000)throw Error()
 for(let m of text.slice(0,cut+1).matchAll(/<Record\s[^>]+>/g)){
 let row=m[0],get=k=>row.match(new RegExp('\\s'+k+'="([^"]*)"'))?.[1]||''
 let type=get('type'),id=({HKQuantityTypeIdentifierBodyMass:'weight',HKQuantityTypeIdentifierStepCount:'steps',HKQuantityTypeIdentifierRestingHeartRate:'pulse',HKCategoryTypeIdentifierSleepAnalysis:'sleep'})[type]
 if(typeof id!=='string')continue
 let t=get('endDate'),d=t.slice(0,10)
 if(d<start||d>until||!/^\d{4}-\d\d-\d\d$/.test(d))continue
 let source=get('sourceName')||'Unbekannt',v=get('value'),a=get('startDate')
 if(id==='sleep'&&!v.startsWith('HKCategoryValueSleepAnalysisAsleep'))continue
 if(id==='pulse'&&get('unit')!=='count/min'||id==='steps'&&get('unit')!=='count')continue
 let hash=JSON.stringify([source,id,a,t,v])
 if(seen.has(hash))continue
 seen.add(hash)
 if(seen.size>500000)throw Error()
 if(!sources.has(source))sources.set(source,{})
 let obj=sources.get(source),x=obj[d]??={}
 if(id==='sleep'){
 let ms=s=>Date.parse(s.replace(' ','T').replace(' ','').replace(/([+-][0-9]{2})([0-9]{2})$/,'$1:$2'))
 let b=ms(t),begin=ms(a)
 if(!nights.has(source))nights.set(source,[]);if(b>begin&&b-begin<=86400000)nights.get(source).push([begin,b,d])
 }else if(Number.isFinite(+v)&&+v>=0){
 if(id==='weight'){let kg=+v*({kg:1,g:.001,lb:.45359237}[get('unit')]);if(kg>=20&&kg<=600)x.weight=Math.round(kg*10)/10}
 else if(id==='steps')x.steps=(x.steps||0)+Number(v)
 else if(+v>0&&+v<300)x.pulse=Math.round(+v)
 }
 }
}
onmessage=async({data})=>{
 try{
 let file=data.file;start=data.start;until=data.until
 let zip=/\.zip$/i.test(file.name),found=false
 let u=new fflate.Unzip(f=>{
 if(found||!/\.xml$/i.test(f.name)||/cda|clinical/i.test(f.name))return
 found=true
 f.ondata=(err,b,last)=>{if(err)throw err;read(b);done=last}
 f.start()
 })
 u.register(fflate.UnzipInflate)
 for(let i=0;i<file.size&&!done;i+=65536){
 let b=new Uint8Array(await file.slice(i,i+65536).arrayBuffer())
 if(zip)u.push(b,i+b.length===file.size);else read(b)
 if(i%1048576===0)postMessage({progress:Math.floor(100*i/file.size)})
 }
 if(zip&&!done)throw Error()
 for(let [source,intervals] of nights){
 let groups=[]
 for(let [a,b,d] of intervals.sort((x,y)=>x[0]-y[0])){
 let g=groups[groups.length-1]
 if(!g||a>g.end+5400000){g={end:b,d,parts:[]};groups.push(g)}
 if(b>=g.end){g.end=b;g.d=d}
 g.parts.push([a,b])
 }
 for(let g of groups){
 let target=sources.get(source)[g.d]
 target.sleep=(target.sleep||[]).concat(g.parts)
 }
 }
 for(let obj of sources.values())for(let x of Object.values(obj)){
 if(x.sleep){
 let end=0,sum=0
 for(let [a,b] of x.sleep.sort((a,b)=>a[0]-b[0])){sum+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b)}
 x.sleep=Math.round(sum/360000)/10;if(!x.sleep||x.sleep>24)delete x.sleep
 }
 if(x.steps!=null)x.steps=Math.round(x.steps);if(x.steps>200000)delete x.steps
 }
 postMessage({sources:[...sources].filter(([,obj])=>Object.values(obj).some(x=>Object.keys(x).length))})
 }catch{postMessage({error:true})}
}
