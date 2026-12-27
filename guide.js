const $=id=>document.getElementById(id)
const qrSource=$('qrImage').src
$('qrDownload').href=qrSource
let qrFile
if(navigator.canShare&&navigator.share){
 fetch(qrSource).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>{
 const file=new File([blob],'广润寺千佛楼二维码.png',{type:'image/png'})
 if(navigator.canShare({files:[file]}))qrFile=file
 }).catch(()=>{})
}
function enlargeQR(){if(!$('qrPanel').open)$('qrPanel').showModal()}
$('closeQR').onclick=()=>$('qrPanel').close()
$('largeQR').onclick=$('qrImage').onclick=enlargeQR
$('saveQR').onclick=async()=>{
 if(qrFile&&navigator.maxTouchPoints>0){try{await navigator.share({files:[qrFile]});return}catch(e){if(e.name==='AbortError')return}}
 if(/MicroMessenger/i.test(navigator.userAgent)||navigator.maxTouchPoints>0){enlargeQR();return}
 $('qrDownload').click()
}
async function copyShare(full){
const value=(full?$('intro').textContent+'\n':'')+'https://qianfolou.cn/'
try{await navigator.clipboard.writeText(value);$('notice').textContent='已复制，请到微信聊天框粘贴。'}catch{prompt('请长按复制',value)}}
$('copylink').onclick=()=>copyShare(false)
$('copytext').onclick=()=>copyShare(true)

// The standalone edition supplies the same files here as data URLs.
const embedded = {}
function pic(i,t){
 const path='img/'+i+(i===11?'.png':'.jpg')
 return '<img src="'+(embedded[path]||path)+'" alt="'+t+'">'
}
const boxEl=$('box'), view=$('view')
let list=photos, pos=0, active='全部', start, lastFocus
function photoNote(text,couplet){
 const paragraphs=text.split('\n').map(x=>'<p>'+x+'</p>').join('')
 if(!couplet)return paragraphs
 const {upper,lower,credit,role,meaning}=couplet
 return `<div class="lian">
  <div class="verses">
   <div class="verse"><span>上联</span><b lang="zh-Hant">${upper}</b></div>
   <div class="verse"><span>下联</span><b lang="zh-Hant">${lower}</b></div>
  </div>
  <div class="credit"><b>${credit}</b><span>${role}</span></div>
 </div>${paragraphs}<p>${meaning}</p>`
}
function markPressed(node,yes){node.setAttribute('aria-pressed',String(yes))}
function big(v){
 document.body.classList.toggle('big',v)
 $('size').querySelector('strong').textContent=v?'正常文字':'放大文字'
 $('storySize').textContent=v?'标准':'大字'
 for(const id of ['size','storySize'])markPressed($(id),v)
 try{localStorage.large=String(v)}catch{}
}
$('storySize').onclick=$('size').onclick=()=>big(!document.body.classList.contains('big'))
try{big(localStorage.large==='true')}catch{big(false)}
function reading(value){
 boxEl.classList.toggle('reading',value)
 $('reading').textContent=value?'看照片':'读全文'
 markPressed($('reading'),value)
 $('zoom').disabled=value
 $('story').scrollTop=0
}
$('reading').onclick=()=>reading(!boxEl.classList.contains('reading'))
function show(n){
 reading(false)
 pos=(n+list.length)%list.length
 const [i,t,c,d,couplet]=list[pos]
 view.className=''
 $('zoom').textContent='放大'
 $('zoom').setAttribute('aria-label','放大照片')
 markPressed($('zoom'),false)
 view.innerHTML=pic(i,t)
 $('count').textContent=(pos+1)+' / '+list.length
 $('caption').textContent=t
 $('desc').innerHTML=photoNote(d,couplet)
 if(!boxEl.open){
  lastFocus=document.activeElement
  boxEl.showModal()
  document.documentElement.classList.add('locked')
 }
 view.scrollTo(0,0)
 $('story').scrollTop=0
}
$('closePhoto').onclick=()=>boxEl.close()
boxEl.onclose=()=>{
 document.documentElement.classList.remove('locked')
 if(lastFocus&&lastFocus.isConnected){
  lastFocus.focus({preventScroll:true})
  const b=lastFocus.getBoundingClientRect()
  if(b.bottom<70||b.top>innerHeight)lastFocus.scrollIntoView({block:'center'})
 }
}
$('prev').onclick=()=>show(pos-1)
$('next').onclick=()=>show(pos+1)
$('zoom').onclick=()=>{
 const zoom=view.classList.toggle('zoom')
 $('zoom').textContent=zoom?'缩小':'放大'
 markPressed($('zoom'),zoom)
 $('zoom').setAttribute('aria-label',zoom?'缩小照片':'放大照片')
 view.scrollTo(zoom?(view.scrollWidth-view.clientWidth)/2:0,zoom?(view.scrollHeight-view.clientHeight)/2:0)
}
boxEl.onkeydown=e=>{
 if(!view.classList.contains('zoom')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  show(pos+(e.key==='ArrowRight'?1:-1))
 }
}
view.ontouchstart=e=>{start=e.touches.length===1&&!view.classList.contains('zoom')?e.touches[0]:null}
view.ontouchend=e=>{
 if(!start)return
 const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY
 start=null
 if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.6)show(pos+(x<0?1:-1))
}
function galleryItems(){return photos.filter(p=>active==='全部'||p[2]===active)}
function filterBy(c,expanded=false){
 active=c
 const items=galleryItems()
 const compact=!expanded&&active==='全部'&&matchMedia('(max-width:740px)').matches
 $('grid').innerHTML=items.map(([i,t,category,d,couplet],n)=>
  `<div class="photocard" ${couplet?'id="yinglian"':''} ${compact&&n>=3?'hidden':''}>
    <button data-index="${n}" aria-label="放大看${t}"><span class="thumb pic-${i}">${pic(i,'')}<svg class="ico" aria-hidden="true"><use href="#zoomIcon"/></svg></span><strong>${t}</strong></button>
    ${photoNote(d,couplet)}
   </div>`).join('')
 $('more').hidden=!compact
 for(let b of $('filters').children)markPressed(b,b.textContent===c)
}
function expandPhotos(){
 for(const el of document.querySelectorAll('.photocard[hidden]'))el.hidden=false
 $('more').hidden=true
}
$('more').onclick=()=>{
 const next=document.querySelector('.photocard[hidden] button')
 expandPhotos()
 if(next)next.focus({preventScroll:true})
}
for(let c of ['全部','建筑','造像','碑记']){
 const b=document.createElement('button')
 b.textContent=c
 b.onclick=()=>filterBy(c,true)
 $('filters').append(b)
}
filterBy('全部')
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.index!=null){list=galleryItems();show(Number(b.dataset.index))}
 else if(b.dataset.photo!=null||b.dataset.shrine!=null){
  list=b.dataset.shrine!=null?photos.filter(p=>p[2]==='造像'):photos
  show(list.findIndex(p=>p[0]===Number(b.dataset.photo||b.dataset.shrine)))
 }
})
const years=$('years')
years.innerHTML=events.map(([y,t,d])=>'<details><summary><span>'+y+'</span>'+t+'</summary><p>'+d+'</p></details>').join('')
const entries=[...years.children]
const repair=entries[events.findIndex(([y])=>y==='2004—2005')]
repair.id='repair-2004'
repair.append($('record').content)
const reply=$('reply-2004')
const allOpen=()=>entries.every(el=>el.open)
entries.forEach(el=>el.addEventListener('toggle',()=>{
 $('expand').textContent=allOpen()?'全部收起':'全部展开'
 if(el===repair&&!el.open)reply.open=false
}))
$('expand').onclick=()=>{
 const open=!allOpen()
 entries.forEach(el=>el.open=open)
}
function showScans(scan){
 $('transcript').hidden=scan
 $('scans').hidden=!scan
 markPressed($('readText'),!scan)
 markPressed($('readScans'),scan)
 $('switchRecord').textContent=scan?'读批复全文':'看两页原件'
}
$('readText').onclick=()=>showScans(false)
$('readScans').onclick=()=>showScans(true)
$('switchRecord').onclick=()=>{
 showScans($('scans').hidden)
 const button=$('scans').hidden?$('readText'):$('readScans')
 button.focus({preventScroll:true})
 button.scrollIntoView({block:'start'})
}
$('zoomScans').onclick=()=>{
 const zoom=$('paper').classList.toggle('zoom')
 markPressed($('zoomScans'),zoom)
 $('zoomScans').textContent=zoom?'还原大小':'放大原件'
 $('paper').scrollLeft=0
}
$('closeRecord').onclick=()=>{
 reply.open=false
 reply.querySelector('summary').focus({preventScroll:true})
 repair.scrollIntoView({block:'start'})
}
function openAnchor(){
 const id=location.hash.slice(1)
 if(id==='reply-2004'||id==='repair-2004'){
  repair.open=true
  reply.open=id==='reply-2004'
 }else if(id==='yinglian'){
  if(!$('yinglian'))filterBy('全部',true)
  expandPhotos()
 }else return
 $(id).scrollIntoView({block:'start'})
}
addEventListener('hashchange',openAnchor)
openAnchor()
const links=[...document.querySelectorAll('nav a')]
function highlight(){
 let current=''
 for(const a of links)if($(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.35)current=a.hash
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)current='#share'
 for(const a of links){
  if(a.hash===current)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 }
}
addEventListener('scroll',highlight,{passive:true})
addEventListener('resize',()=>{
 if(innerWidth>740&&!$('more').hidden)expandPhotos()
 highlight()
})
highlight()
if(location.protocol==='file:')$('state').innerHTML='离线导览 · <a href="https://qianfolou.cn/">联网查看最新版</a>'
else if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 let controlled=!!sw.controller
 sw.addEventListener('controllerchange',()=>{if(controlled)$('refresh').hidden=false;controlled=true})
 sw.register('./sw.js',{updateViaCache:'none'}).then(async reg=>{
  const update=()=>{if(navigator.onLine)reg.update().catch(()=>{})}
  addEventListener('online',update)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()})
  await sw.ready
  const status=()=>$('state').textContent=navigator.onLine?'图文已保存，可离线浏览':'正在离线浏览'
  status();for(const e of ['online','offline'])addEventListener(e,status)
 }).catch(()=>$('state').textContent='离线保存不可用')
}
