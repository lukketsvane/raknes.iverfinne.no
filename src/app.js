const {people:P,refs:R,photos:F,mar:M,stories:S}=JSON.parse(document.querySelector('#data').textContent),main=document.querySelector('main'),dlg=document.querySelector('dialog'),all=Object.keys(P).map(Number)
const years=i=>{const {b,d}=P[i],fmt=x=>(x.startsWith('~')?'ca. ':x.startsWith('<')?'før ':'')+x.replace(/^[~<]/,'').split('.').pop().replace('/',' til ');return b?(d?fmt(b)+' til '+fmt(d):'f. '+fmt(b)):(d?'d. '+fmt(d):'')}
const date=x=>x.replace(/^~/,'kring ').replace(/^</,'før ').replace('/',' til ')

const link=(i,s=P[i].n)=>'<button data-i="'+i+'">'+s+'</button>'
const ref=k=>ispage(k)?'<button class="ref" data-img="'+k+'">'+R[k][0]+'</button>':R[k][1]?'<a class="ref" rel="noreferrer" target="_blank" href="'+R[k][1]+'">'+R[k][0]+'</a>':'<span class="ref">'+R[k][0]+'</span>'
const section=(t,s)=>s?'<section class="block"><small>'+t+'</small>'+s+'</section>':''
const ispage=k=>/^pr\d+$/.test(k)
const pages=Object.keys(F).filter(ispage).sort((a,b)=>+a.slice(2)-b.slice(2))
const archive=Object.keys(F).filter(k=>!ispage(k)).reverse()
const hero=(k,cls='')=>'<button class="visual '+cls+'" data-img="'+k+'"><img src="'+F[k][2]+'" alt="'+F[k][0]+'"></button>'
const taleLink=j=>'<button class="storylink" data-story="'+j+'">'+S[j].title+'</button>'
const strip=k=>'<div class="jump">'+k.map(i=>link(i)).join('')+'</div>'

function storiesTab(){
 main.innerHTML='<div class="headline"><h1>forteljingar</h1>'+issueHeader()+S.map((s,j)=>'<button data-story="'+j+'">'+s.title+'<small>'+s.place+'</small></button>').join('')+'</div></div>'
}
function story(j){
 if(!S[j])return
 tab='soger';setNav()
 const s=S[j]
 main.innerHTML='<div class="story"><div class="row"><button data-tabto="soger">alle forteljingane</button>'+(j?'<button data-story="'+(j-1)+'">førre</button>':'')+(j+1<S.length?'<button data-story="'+(j+1)+'">neste</button>':'')+'</div><div class="reading"><div><small>'+s.place+'</small><h1>'+s.title+'</h1>'+s.paras.map(t=>'<p>'+t+'</p>').join('')+storyExtra(j)+section('i slektstreet',strip(s.ids))+section('kjelder',s.refs.map(ref).join(''))+'</div><div>'+s.imgs.map(figure).join('')+'</div></div></div>'
 scrollTo(0,0)
}

function clippings(){
 main.innerHTML='<div class="headline"><h1>utklipp</h1><button data-tabto="hefte">bla i familieheftet</button></div><input id="clipsearch" type="search" placeholder="søk i utklipp og kjelder" aria-label="søk i utklipp og kjelder"><div id="photos"></div>'
 const q=document.querySelector('#clipsearch')
 const update=()=>document.querySelector('#photos').innerHTML=archive.filter(k=>norm([F[k][0],R[k][0],...F[k][1].map(i=>P[i].n)].join(' ')).includes(norm(q.value.trim()))).map(figure).join('')||'<p>ingen treff</p>'
 q.oninput=update;update()
}
function personLinks(){
 const list=S.map((a,j)=>a.ids.includes(id)?taleLink(j):'').join('')
 return (list?section('forteljingar',list):'')+personExtra(id)
}
function relations(v,others){
 const ids=[...new Set([...others,...Object.keys(v.union||{}).map(Number)])]
 if(!ids.length)return ''
 return section(v.union?'familieband':'medforeldre',ids.map(i=>{const y=M[v.sex==='M'?id:i];return '<div class="pair">'+link(i)+'<small>'+(v.union?.[i]||(y&&others.length===1?'vigde '+date(y):''))+'</small></div>'}).join(''))
}
function setNav(){
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab))
}
function navigate(dest,push=true){
 if(dlg.open)dlg.close()
 if(push&&location.hash!=='#'+dest)history.pushState({},'','#'+dest)
 const [k,v]=dest.split('/')
 if(k==='person'&&P[v])go(+v)
 else if(k==='soge'&&S[+v])story(+v)
 else if(['tre','namn','utklipp','hefte','soger','om','spor','filer'].includes(k))show(k)
 else go(1)
}
window.onpopstate=()=>navigate(location.hash.slice(1)||'person/1',false)

let id=1,tab='tre',historyIds=[],filter=0,q='',opened
function go(i,back=false){
 if(dlg.open)dlg.close()
 if(i!==id&&!back)historyIds.push(id)
 id=+i;show('tre')
}
function show(t){
 if(dlg.open)dlg.close();tab=t;document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t))
 if(t==='tre')tree()
 if(t==='namn')register()
 if(t==='utklipp')clippings()
 if(t==='soger')storiesTab()
 if(t==='hefte')booklet()
 if(t==='filer')main.innerHTML=downloads()
 if(t==='spor')trail()
 if(t==='om')about()
 scrollTo(0,0)
}
function figure(k){
 return '<figure><button class="thumb" data-img="'+k+'"><img loading="lazy" alt="'+F[k][0]+'" src="'+F[k][2]+'"><b>'+F[k][0]+'</b></button><figcaption>'+R[k][0]+'</figcaption></figure>'
}
function openImage(k){
 opened=k
 dlg.innerHTML='<div class="row"><button data-move="-1">førre</button><button data-close>lukk</button><button data-move="1">neste</button></div><figure><img data-zoom alt="'+F[k][0]+'" src="'+F[k][2]+'"><h3>'+(ispage(k)?'s. '+k.slice(2)+' · ':'')+F[k][0]+'</h3>'+(ispage(k)?bookCredit:ref(k))+'<div class="jump">'+(F[k][1].length?F[k][1].map(i=>link(i)).join(''):enterSpur)+'</div></figure>'
 if(!dlg.open)dlg.showModal()
 dlg.scrollTo(0,0)
}
const blockList=(t,a)=>section(t,'<div class="list">'+a.map(i=>link(i,'<span>'+P[i].n+'</span><small>'+years(i)+'</small>')).join('')+'</div>')
function tree(){
 const v=P[id],sibs=all.filter(i=>i!==id&&v.a.length&&P[i].a.join()==v.a.join()),others=[...new Set(v.c.flatMap(i=>P[i].a))].filter(i=>i!==id)
 const path=v.r.map(a=>'<li>'+a.map((k,j)=>link(k,j===a.length-1||a.filter(t=>P[t].n.split(' ')[0]===P[k].n.split(' ')[0]).length>1?P[k].n:P[k].n.split(' ')[0])).join('')+'</li>').join('')
 const nav=id!==1&&historyIds.length?'<button data-back>tilbake</button>':''
 const first=id===1
 main.innerHTML='<div id="home"><div id="tree"><div class="tools">'+nav+rootLabel(first)+'<span><button data-tabto="namn">'+all.length+' personar</button></span></div><div id="stage"></div><p class="tip">trykk på eit namn for å følgje greina vidare</p><div id="quick"></div></div><article id="focus"><div><div class="meta">'+rel(id)+'<button data-tabto="namn">søk i treet</button></div><h2>'+v.n+'</h2><div>'+[v.b&&'fødd '+date(v.b),v.d&&'død '+date(v.d)].filter(Boolean).join(' · ')+'</div>'+notes(id)+(v.t?'<p class="note">'+v.t+'</p>':'')+personLinks()+(first?introduction:section(v.r.length>1?v.r.length+' vegar frå '+baseName:'frå '+baseName,'<ol class="paths">'+path+'</ol>'))+((v.photos||[]).length?section('frå arkivet',v.photos.map(figure).join('')):'')+'</div><div>'+(v.a.length?blockList(parentLabel(id),v.a):v.rel?'' :'<p class="note">her sluttar denne greina i kjeldene me har ført inn.</p>')+(sibs.length?blockList('sysken i treet',sibs):'')+relations(v,others)+(v.c.length?blockList('born i treet',v.c):'')+section('kjelder','<div class="refs">'+v.s.map(ref).join('')+'</div>')+'</div></article></div>'
 if(first)document.querySelector('#focus').insertAdjacentHTML('afterbegin',homePanel())
 if(first)document.querySelector('#focus').children[1].className='self'
 document.querySelector('#quick').innerHTML=shortcuts()
 draw()
}
function draw(){
 const stage=document.querySelector('#stage');if(!stage)return
 const w=stage.clientWidth,roots=rootIds.includes(id),focus=roots?focusId:id
 let tiers=[[focus]]
 const depth=roots?2:(w>795?3:2)
 for(let j=0;j<depth;j++){
 const next=tiers[0].flatMap(k=>{const a=P[k]?.a||[];return [a.find(i=>P[i].sex==='M')||0,a.find(i=>P[i].sex==='F')||0]})
 if(!next.some(Boolean))break
 tiers.unshift(next)
 }
 const center=tiers.length-1
 if(roots){tiers[center]=familyRow;tiers.push(rootIds)}
 else if(P[id].c.length<=4&&P[id].c.length)tiers.push(P[id].c)
 const line=i=>{let a=P[i].n.split(' ');return w<700&&a.length>2?a[0]+' '+a.at(-1):P[i].n}
 stage.innerHTML=tiers.map((a,j)=>'<div class="tier">'+a.map((i,k)=>{const tight=w/a.length,sz=Math.min(tight*.96,208),pos=j+'-'+k;return i?'<button id="n'+pos+'" class="node '+(i===id?'active ':'')+(tight<120?'dense ':'')+(tight<88?'tiny ':'')+(j>center&&i!==id?'child ':'')+(roots&&j===center&&i!==focusId?'soft':'')+'" style="width:'+sz+'px" data-i="'+i+'">'+line(i)+'<small>'+years(i)+'</small></button>':'<span class="node blank" style="width:'+sz+'px"></span>'}).join('')+'</div>').join('')
 const rect=stage.getBoundingClientRect()
 const pt=(j,k)=>{let e=document.querySelector('#n'+j+'-'+k);if(!e)return;let b=e.getBoundingClientRect();return [b.x-rect.x+b.width/2,b.y-rect.y,b.bottom-rect.y]}
 let d=''
 function connect(top,bot){
 top=top.filter(Boolean);bot=bot.filter(Boolean);if(!top.length||!bot.length)return
 let y=(Math.max(...top.map(a=>a[2]))+Math.min(...bot.map(a=>a[1])))/2
 const xs=[...top,...bot].map(a=>a[0])
 d+='M'+Math.min(...xs)+' '+y+'H'+Math.max(...xs)
 for(let a of top)d+='M'+a[0]+' '+a[2]+'V'+y
 for(let a of bot)d+='M'+a[0]+' '+a[1]+'V'+y
 }
 for(let j=0;j<center;j++){
 if(roots&&j===center-1){connect([pt(j,0),pt(j,1)],[0,1,2].map(k=>pt(center,k)));continue}
 tiers[j+1].forEach((i,k)=>{if(i)connect([pt(j,2*k),pt(j,2*k+1)],[pt(j+1,k)])})
 }
 if(tiers.length>center+1)connect([pt(center,roots?1:0)],tiers[center+1].map((_,k)=>pt(center+1,k)))
 stage.insertAdjacentHTML('afterbegin','<svg width="100%" height="100%" aria-hidden="true"><path fill="none" stroke="#96a49c" stroke-width="1" d="'+d+'"/></svg>')
}
function register(){
 main.innerHTML='<h1>namn</h1><input id="find" aria-label="søk etter namn eller årstal" type="search" autocomplete="off" placeholder="søk etter namn, gard, yrke eller årstal"><div class="filter"></div><small id="summary"></small><div class="matches" style="margin-top:16px"></div>'
 const input=document.querySelector('#find');input.value=q;input.oninput=()=>{q=input.value;results()};results()
}
function norm(t){return t.toLowerCase().replaceAll('ø','o').replaceAll('æ','ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function results(){
 document.querySelector('.filter').innerHTML=[0,...Object.keys(branch).map(Number),-1,-2].map(k=>'<button data-f="'+k+'" class="'+(k===filter?'on':'')+'">'+(k===0?'alle':k===-1?'fleire vegar':k===-2?'familieheftet':branch[k])+'</button>').join('')
 const matches=all.filter(i=>{let a=P[i];return (!filter||(filter===-1?a.r.length>1:filter===-2?a.s.some(ispage):a.r.some(t=>t[3]===filter)))&&norm(q).trim().split(/\s+/).every(s=>norm(a.n+' '+(a.job||'')+' '+(a.alias||'')+' '+a.b+' '+a.d+aliases(i)).includes(s))})
 matches.sort((a,b)=>P[a].n.localeCompare(P[b].n,'nn')||years(a).localeCompare(years(b)))
 document.querySelector('#summary').textContent=matches.length+' av '+all.length
 document.querySelector('.matches').innerHTML=matches.map(i=>link(i,P[i].n+'<small>'+[years(i),rel(i),P[i].r.length>1?P[i].r.length+' vegar':'',uncertain(i)?'tolka line':''].filter(Boolean).join(' · ')+'</small>')).join('')||'<p>ingen treff. prøv eit kortare namn eller vel alle.</p>'
 if(q.trim()&&oldLine.some(t=>norm(t.join(' ')).includes(norm(q.trim()))))document.querySelector('.matches').insertAdjacentHTML('afterbegin',oldLineMatch)
}

document.addEventListener('click',e=>{
 const b=e.target.closest('button, [data-zoom]');if(!b)return
 const x=b.dataset
 if(x.i)navigate('person/'+x.i)
 if('story' in x)navigate('soge/'+x.story)
 if(x.tab||x.tabto)navigate((x.tab||x.tabto)==='tre'?'person/'+id:(x.tab||x.tabto))
 if(x.img)openImage(x.img)
 if(x.move){let keys=ispage(opened)?pages:archive;openImage(keys[(keys.indexOf(opened)+Number(x.move)+keys.length)%keys.length])}
 if('zoom' in x)b.classList.toggle('big')
 if('back' in x){if(history.length>1)history.back();else go(historyIds.pop(),true)}
 if('close' in x)dlg.close()
 if('f' in x){filter=+x.f;results()}
})
let width=innerWidth
onresize=()=>{if(width!==innerWidth){width=innerWidth;draw()}}
