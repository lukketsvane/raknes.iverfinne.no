// vercel køyrer dette når sida blir publisert. public/index.html er éi stor fil, og her blir ho delt, så teksten kjem fyrst og arkivet etterpå:
// eit lett skal med framsida, ei lita ferdig teikna fil for kvar person, soge og kart, og så koden og arkivet.
// rediger berre public/index.html. ho verkar åleine òg, og blir publisert som ho er om dette skriptet stoggar
// node pakk.js <utmappe>
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto')
const inn=path.join(__dirname,'public'),ut=path.resolve(process.argv[2])
if(ut===inn&&!process.env.VERCEL)throw Error('index.html i public er kjelda. skriv til ei anna mappe')
const h=fs.readFileSync(path.join(inn,'index.html'),'utf8')
const mellom=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i+a.length);if(i<0||j<0)throw Error('fann ikkje '+a);return h.slice(i+a.length,j)}
const byt=(s,a,b)=>{if(s.split(a).length!==2)throw Error('ikkje nøyaktig éin '+a.slice(0,60));return s.replace(a,()=>b)}
const merke=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,10)
const data=mellom('<script id="data" type="application/json">','</script>'),app=mellom(data+'</script>\n<script>\n','</script>')

// ei etterlikning av nettlesaren, stor nok til at koden på sida kan skrive sidene som tekst
class El{
 constructor(){Object.assign(this,{style:{setProperty(){}},dataset:{},classList:{toggle(){},add(){},remove(){},contains(){}},innerHTML:'',textContent:'',value:'',children:[],delar:{}})}
 // overskriftene står med små bokstavar på sida, og innerText gjev det ein ser
 get innerText(){return this.innerHTML.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').toLowerCase()}
 // h1 og fyrste valet i ei liste står alt i teksten. dei andre er stader som koden fyller etterpå
 querySelector(s){
  if(s==='h1')return Object.assign(new El,{innerHTML:this.innerHTML.match(/<h1[^>]*>(.*?)<\/h1>/s)[1]})
  return this.delar[s]??=Object.assign(new El,{value:this.innerHTML.match(RegExp('<select[^>]* id="'+s.slice(1)+'".*?<option value="([^"]*)"','s'))?.[1]||''})
 }
 querySelectorAll(){return []}
 getBoundingClientRect(){return {}}
 getContext(){return {}}
}
for(const f of ['addEventListener','setAttribute','removeAttribute','insertAdjacentHTML','appendChild','dispatchEvent'])El.prototype[f]=()=>{}
const main=new El,dokument=new El
let breidd=390
const verd={
 document:Object.assign(dokument,{documentElement:new El,body:new El,fonts:{ready:{then(){}}},createElement:()=>new El,getElementById:()=>null}),
 location:{hash:''},history:{state:null},navigator:{},localStorage:{getItem:()=>null},
 get innerWidth(){return breidd},matchMedia:s=>({get matches(){const [,m,n]=s.match(/(min|max)-width: *(\d+)px/)||[];return m==='min'?breidd>=n:m==='max'&&breidd<=n},addEventListener(){}}),
 scrollY:0,scrollTo(){},addEventListener(){},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},Event:class{}
}
verd.window=verd
dokument.delar={main,'#data':Object.assign(new El,{textContent:data})}
vm.createContext(verd)
const kall=s=>vm.runInContext(s,verd)
// same innhald skal gje same filnamn kva dag det enn er. lastaren set inn den rette lina frå kjeldene
kall('Date.now=()=>0')
vm.runInContext(app,verd,{filename:'app.js'})
const lant=kall(`[getLocal,scaleText,setNav,strek].join('\\n')`)
verd.strek=()=>{}
// det same som readerLinks() gjer i nettlesaren: knappar med namn blir lenkjer
verd.readerLinks=()=>{main.innerHTML=main.innerHTML.replace(/<button([^>]*) data-(guest|i)="([^"]*)"([^>]*)>(.*?)<\/button>/gs,(alt,a,slag,k,b,inni)=>
 slag==='i'&&!kall('P')[k]?alt:'<a href="#person/'+k+'" data-'+slag+'="'+k+'"'+(slag==='i'?' class="'+((a+b).match(/ class="([^"]*)"/)?.[1]||'')+'"':'')+' aria-haspopup="dialog">'+inni+'</a>')}
function teikn(rute,w){
 breidd=w;main.innerHTML='';main.delar={};dokument.delar={}
 verd.location.hash='#'+rute
 dokument.querySelector('#canopy').clientWidth=w-24
 kall('readHere.clear()');verd.navigate(rute,false)
 let s=main.innerHTML
 for(const [k,e] of Object.entries({...main.delar,...dokument.delar}))if(e.innerHTML){
  const opning=s.match(RegExp(' id="'+k.slice(1)+'"[^>]*>(?=</div>)'))[0]
  s=byt(s,opning,opning+e.innerHTML)
 }
 if(s.length<200)throw Error('tom side: '+rute)
 return s
}
// [tittel,[0,html]], og eitt par til for kvar breidd der koden på sida skriv noko anna. breiddene står i koden, som innerWidth>=1150 eller (min-width:1150px)
const breidder=[0,...new Set([...app.matchAll(/(?:innerWidth *([<>]=?)|(min|max)-width:) *(\d{3,4})/g)].map(([,t,m,n])=>+n+(t==='>'||t==='<='||m==='max')))].sort((a,b)=>a-b)
function side(rute){
 const ark=[]
 for(const w of breidder){const s=teikn(rute,w||390);if(s!==ark.at(-1)?.[1])ark.push([w,s])}
 return [dokument.title,...ark]
}
const ruter=kall(`['palmar','palmar/holjenes',...Object.keys(gRad).map(k=>'palmar/holjenes/'+k),'palmar/fire',...prRV.flatMap(z=>[0,1,2,3,4,5,6,7,'anne'].map(k=>rvUrl(z.id,k))),'palmar/hest',...Object.keys(rvLut).map(k=>'palmar/hest/'+k),'palmar/elleve',...plGarn.map((_,i)=>'palmar/elleve/'+(i+1)),'palmar/heilsyster',...Object.keys(plFamilie).map(k=>'palmar/heilsyster/'+k),'palmar/synnev',...Object.keys(plNamn).map(k=>'palmar/synnev/'+k),'palmar/likelut','palmar/toole','palmar/verje',...Object.keys(plSysken).map(k=>'palmar/likelut/'+k),...Object.keys(plVerjer).map(k=>'palmar/verje/'+k),...Object.keys(plOlar).map(k=>'palmar/toole/'+k),'palmar/fem','palmar/par',...Object.keys(palParVis).map(k=>'palmar/par/'+k),...palFemLiner.flatMap(a=>[...a.seq.map((_,j)=>'palmar/fem/'+a.id+'-'+j),'palmar/fem/'+a.id+'-kari']),'palmar/skoyte','palmar/huse',...Object.keys(palHuseVal).map(k=>'palmar/huse/'+k),'palmar/orta',...Object.keys(palOrtaKap).map(k=>'palmar/orta/'+k),...Object.entries(palLesHegg).flatMap(([id,d])=>['palmar/'+id,...Object.keys(d.rows).map(k=>'palmar/'+id+'/'+k)]),'palmar/ane','palmar/hans',...Object.keys(palAneFunn).map(k=>'palmar/ane/'+k),...Object.keys(palHansFunn).map(k=>'palmar/hans/'+k),'palmar/peder','palmar/loyve','palmar/ingeleiv',...Object.keys(palPederFunn).map(k=>'palmar/peder/'+k),...Object.keys(palMorFunn).map(k=>'palmar/ingeleiv/'+k),'palmar/systrer','palmar/paul','palmar/tinn','palmar/jens','palmar/stader','palmar/ledd','palmar/soger','palmar/anar','palmar/brev','palmar/brev/finn',
 ...Object.keys(pal.brev).map(k=>'palmar/brev/'+k),
 ...Object.keys(palGreiner).map(k=>'palmar/anar/'+k),
 ...palRuter.flatMap(k=>['palmar/'+k,...pal.vegar[k].seq.slice(1).map(i=>'palmar/'+k+'/'+i)]),
 'soger','tidslinje','kart',...Object.keys(chapters),...notes.map((n,i)=>n.ch+'/'+i),...S.map((_,i)=>'soge/'+i),...[...all,...Object.keys(guests)].map(i=>'person/'+i),
 ...Object.entries(stadgrunn.series).flatMap(([k,m])=>['',...m.keys.map(s=>'/'+s)].map(s=>'kart/'+k+s))]`)
const sider=ruter.map(r=>[r,JSON.stringify(side(r))]),framside=['slektstre · raknes',[0,teikn('tre',390)]]
teikn('tre',1150)
const breitt=dokument.querySelector('#stage').innerHTML

// dette køyrer i nettlesaren: viser sida som er teikna på førehand, hentar arkivet bak henne og gjev så over til koden
function lastar(filer,framside,breitt,funn){
 const main=document.querySelector('main'),rot=document.documentElement,her=()=>location.hash.slice(1)||'tre'
 let teikna,breidd,trykt,forsok=0
 async function vis(){
  const r=her(),[k,,bolk]=r.split('/'),side=r==='tre'?framside:await hentside(r)
  if(window.arkivet||her()!==r)return
  merk()
  tab=/^(soge|viking|aga|stork|tidslinje|bokmerke|topp5)$/.test(k)?'soger':k==='namn'?'sok':k
  setNav()
  rot.classList.toggle('ventar',!side)
  teikna=side&&r
  if(!side)return
  document.title=side[0]
  main.innerHTML=side.slice(1).filter(([w])=>matchMedia('(min-width:'+w+'px)').matches).pop()[1]
  if(r==='tre')treet()
  const {y,details=[]}=history.state||{},lister=main.querySelectorAll('details'),til=k==='person'&&bolk&&!y&&document.getElementById('passage'+bolk)
  for(const i of details)if(lister[i])lister[i].open=true
  if(til){til.classList.add('target');til.scrollIntoView({block:'start',behavior:'instant'})}
  else scrollTo(0,y||0)
  synleg()
  // ikkje innerWidth: han minkar i safari når ein zoomar med to fingrar
  breidd=rot.clientWidth
 }
 // bileta i synsfeltet blir henta med ein gong. dei andre står på plassen sin, men er skuva ut av synet (.hentar) og ventar til arkivet er her
 function synleg(){
  for(const i of main.querySelectorAll('[loading=lazy]')){const b=i.getBoundingClientRect();if(b.bottom>0&&b.top<Math.max(innerHeight,rot.clientHeight))i.loading='eager'}
 }
 function treet(){
  const stage=main.querySelector('#stage'),w=main.querySelector('#canopy').clientWidth
  if(w>830)stage.innerHTML=breitt
  stage.style.width=w+'px'
  for(const rad of stage.querySelectorAll('.generation'))rad.classList.toggle('compact',w/rad.children.length<152)
  strek()
  document.fonts.ready.then(strek)
  const [til,tid,tittel]=funn[Math.floor(Date.now()/864e5)%funn.length],a=main.querySelector('[data-tabto="'+funn[0][0]+'"]')
  a.href='#'+til;a.dataset.tabto=til;a.textContent=tittel;a.nextSibling.textContent=tid
 }
 const merk=b=>{trykt?.removeAttribute('data-ventar');trykt=b;b?.setAttribute('data-ventar','')}
 const hugs=()=>{if(teikna===her())history.replaceState({...history.state,y:scrollY,details:[...main.querySelectorAll('details')].map((d,i)=>d.open?i:-1).filter(i=>i>=0)},'')}
 onpopstate=vis
 onscroll=synleg
 main.addEventListener('toggle',synleg,true)
 // fram til koden er her, går namn og lenkjer rett til sida. andre knappar ventar, og det siste trykket får svar
 document.onclick=e=>{
  const b=e.target.closest('button,a[data-img],a[href^="#"]')
  if(!b||b.closest('#brot')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  const x=b.dataset,til=x.tabto||x.guest&&'person/'+x.guest||/^\d+$/.test(x.i)&&'person/'+x.i||x.tab&&(x.tab==='soger'?'tidslinje':x.tab)
  merk(b)
  if(til){
   hugs()
   if(til!==her())history.pushState({back:true},'','#'+til)
   vis()
  }
  else if(x.tool==='back'&&history.state?.back)history.back()
 }
 async function hent(){
  document.querySelector('#brot')?.remove()
  window.ononline=null
  try{
   const [kode,arkiv]=await Promise.all(filer.map(f=>fetch(f,{cache:forsok?'reload':'default'}).then(s=>s.ok?s.text():Promise.reject(s.status))))
   window.arkivet=JSON.parse(arkiv)
   document.onclick=onscroll=null
   const {text,group='alle'}=history.state||{}
   // er sida ikkje heilt slik koden ville ha teikna henne no, teiknar han henne sjølv
   window.teikna=teikna===her()&&breidd===rot.clientWidth&&!text&&group==='alle'
   hugs()
   rot.className=''
   document.head.append(Object.assign(document.createElement('script'),{textContent:kode}))
   const b=trykt
   merk()
   b?.click()
   if(her()==='sok'&&history.state?.back)main.querySelector('#find')?.focus()
  }catch(feil){
   // ei fil er borte når ei ny utgåve nett er lagd ut
   if(feil===404&&!(Date.now()-history.state?.ny<6e4)){hugs();history.replaceState({...history.state,ny:Date.now()},'');location.reload();return}
   if(forsok++<3){setTimeout(hent,800*2**forsok);return}
   document.body.insertAdjacentHTML('beforeend','<div id="brot" role="alert">fekk ikkje henta heile arkivet <button>prøv att</button></div>')
   document.querySelector('#brot button').onclick=window.ononline=hent
  }
 }
 history.scrollRestoration='manual'
 scaleText(getLocal('size',2))
 // teksten, skrifta og bileta ein ser, kjem fyrst. arkivet er tungt og ventar på dei, men ikkje lenger enn to sekund
 const framme=vis().then(()=>Promise.all([document.fonts.ready,...[...main.querySelectorAll('img:not([loading=lazy])')].map(i=>i.decode().catch(()=>0))]))
 Promise.race([framme,new Promise(f=>setTimeout(f,2000))]).finally(hent)
}

const js=o=>JSON.stringify(o).replaceAll('<','\\u003c')
const filer=['/a/app-'+merke(app)+'.js','/a/arkiv-'+merke(data)+'.json'],mappe='/a/'+merke(JSON.stringify(sider))+'/'
let skal=h.slice(0,h.indexOf('<script id="data"'))
skal=byt(skal,'location.pathname+location.hash)</script>',`location.pathname+location.hash)</script>
<script>
document.documentElement.className='hentar ventar'
const henta={},hentside=r=>henta[r]??=/^(person|soger?|tidslinje|viking|aga|stork|kart|palmar)\\b/.test(r)?fetch('${mappe}'+r.replace(/^(person\\/\\w+)\\/\\d+$/,'$1')+'.json').then(s=>s.ok?s.json():0).catch(()=>0):Promise.resolve(0)
hentside(location.hash.slice(1))
</script>`)
skal=byt(skal,'</style>',`
.ventar main{visibility:hidden}
.ventar::after{content:'hentar arkivet …';position:fixed;top:40%;left:0;right:0;text-align:center;color:var(--mut);font:16px/1.5 var(--ui);opacity:0;animation:hentar .3s 1s forwards}
.ventar:has(#brot)::after{content:none}
@keyframes hentar{to{opacity:1}}
[data-ventar]{opacity:.55}
.hentar main [loading=lazy]{transform:translate(-99999px)}
#brot{position:fixed;z-index:9;left:0;right:0;bottom:calc(var(--bar,0px) + 22px);width:max-content;max-width:calc(100% - 30px);margin:auto;padding:9px 16px;background:var(--paper);border:1px solid var(--rule);border-radius:12px;font:15px/1.4 var(--ui);color:var(--mut)}
#brot button{color:var(--green);margin-left:.4em;min-height:32px}
</style>`)
skal=byt(skal,'</nav></header>',kall(`toolIcon('sok').replace('<button','<button data-tab="sok"')+toolIcon('type')`)+'</nav></header>')
skal+=`<script>
(()=>{
const textSteps=${js(kall('textSteps'))},shelves=${js(kall('shelves'))}
let sizeStep,tab
${lant}
;(${lastar})(${[filer,framside,breitt,kall('smallFinds')].map(js)})
})()
</script>
</html>
`
const sw=byt(byt(fs.readFileSync(path.join(inn,'sw.js'),'utf8'),"'v1'","'"+merke(skal)+"'"),"core = ['/',",`core = ['/', '${filer[0]}', '${filer[1]}',`)
// skalet til slutt, så ei halvskriven utgåve aldri blir teken i bruk
for(const [f,s] of [[filer[0],app],[filer[1],data],...sider.map(([r,s])=>[mappe+r+'.json',s]),['sw.js',sw],['index.html',skal]]){
 fs.mkdirSync(path.dirname(path.join(ut,f)),{recursive:true})
 fs.writeFileSync(path.join(ut,f),s)
}
console.log(ruter.length+' sider, skalet er '+Math.round(skal.length/1000)+' kB')
