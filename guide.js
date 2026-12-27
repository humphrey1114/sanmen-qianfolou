const $=id=>document.getElementById(id)
const inWeChat=/MicroMessenger/i.test(navigator.userAgent)
const appleTouch=/iPhone|iPad|iPod/i.test(navigator.userAgent)||
 (/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1)
if(appleTouch){
 for(const label of document.querySelectorAll('.saveOption'))label.textContent='「保存到“照片”」'
}
const qrSource=$('qrImage').src
$('qrDownload').href=qrSource
if(inWeChat)$('qrDownload').hidden=true
let qrFile
if(!inWeChat&&navigator.canShare&&navigator.share){
 fetch(qrSource).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>{
 const file=new File([blob],'广润寺千佛楼二维码.png',{type:'image/png'})
 if(navigator.canShare({files:[file]}))qrFile=file
 }).catch(()=>{})
}
function enlargeQR(){if(!$('qrPanel').open)$('qrPanel').showModal()}
$('closeQR').onclick=()=>$('qrPanel').close()
$('largeQR').onclick=$('qrImage').onclick=enlargeQR
$('saveQR').onclick=async()=>{
 if(inWeChat){enlargeQR();return}
 if(qrFile&&navigator.maxTouchPoints>0){try{await navigator.share({files:[qrFile]});return}catch(e){if(e.name==='AbortError')return}}
 if(navigator.maxTouchPoints>0){enlargeQR();return}
 $('qrDownload').click()
}
async function copyShare(full){
const value=(full?$('intro').textContent+'\n':'')+'https://qianfolou.cn/'
try{await navigator.clipboard.writeText(value);$('notice').textContent='已复制，请到微信聊天框粘贴。'}catch{prompt('请长按复制',value)}}
$('copylink').onclick=()=>copyShare(false)
$('copytext').onclick=()=>copyShare(true)

// The standalone edition supplies the same files here as data URLs.
const embedded = {}
const mobile=matchMedia('(max-width:740px)')
const src=path=>embedded[path]||path
const audio=$('narrator')
let playing
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>'
function prepareSound(el){
 el.dataset.label=el.textContent
 el.innerHTML=icon('soundIcon')+el.dataset.label
}
document.querySelectorAll('.listen').forEach(prepareSound)
function stopSound(){
 audio.pause()
 if(playing){
  playing.innerHTML=icon('soundIcon')+playing.dataset.label
  playing=null
 }
}
function listen(el){
 if(playing===el&&!audio.paused){
  audio.pause()
  el.innerHTML=icon('soundIcon')+'继续'
  return
 }
 if(playing!==el){
  stopSound()
  playing=el
  audio.src=src('voice/'+el.dataset.track+'.mp3')
 }
 el.innerHTML=icon('pauseIcon')+'暂停'
 const play=audio.play()
 if(play)play.catch(e=>{
  if(e.name==='AbortError'||playing!==el)return
  stopSound()
  el.textContent='重试听'
  $('soundStatus').textContent='语音暂时无法播放，请稍后再试'
 })
}
audio.onended=stopSound
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound()})
function thumb(i,t=''){
 return '<img loading="lazy" src="'+src('thumb/'+i+'.webp')+'" alt="'+t+'">'
}
// Frame these three prints above their lower margin. Keep the sources intact.
function frame(i,img){
 return [3,4,5].includes(i)?'<span class="printFrame print-'+i+'">'+img+'</span>':img
}
function pic(i,t){
 const path='img/'+i+(i===11?'.png':'.jpg')
 return frame(i,'<img src="'+(embedded[path]||path)+'" alt="'+t+'">')
}
const boxEl=$('box'), view=$('view')
let list=photos, pos=0, active='全部', start, lastFocus
function photoNote(text,couplet){
 const paragraphs=text.split('\n').map(x=>'<p>'+x+'</p>').join('')
 if(!couplet)return paragraphs
 const {upper,lower,simpleUpper,simpleLower,credit,role,meaning}=couplet
 return `<div class="lian">
  <div class="verses">
   <div class="verse"><span>上联</span><b lang="zh-Hant">${upper}</b><small aria-label="简体上联">${simpleUpper}</small></div>
   <div class="verse"><span>下联</span><b lang="zh-Hant">${lower}</b><small aria-label="简体下联">${simpleLower}</small></div>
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
 stopSound()
 reading(false)
 pos=(n+list.length)%list.length
 const [i,t,c,d,couplet]=list[pos]
 $('hearPhoto').dataset.track='p'+i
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
 stopSound()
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
let selected=0
function switchPhoto(n){
 const items=galleryItems()
 selected=(n+items.length)%items.length
 const [id,title,category,description,lian]=items[selected]
 stopSound()
 const button=$('mainPhoto')
 button.dataset.index=selected
 button.setAttribute('aria-label','放大看'+title)
 button.innerHTML=frame(id,thumb(id,title).replace('loading="lazy"','loading="eager"'))+'<span class="enlarge">'+icon('zoomIcon')+'放大</span>'
 $('whichPic').textContent='第'+(selected+1)+'张'
 $('photoText').innerHTML='<div class="row captionLine"><h3>'+title+'</h3><button class="listen" data-track="p'+id+'">听图说</button></div>'+photoNote(description,lian)
 prepareSound($('photoText').querySelector('.listen'))
 for(const b of $('grid').querySelectorAll('button')) {
  if(+b.dataset.index===selected&&mobile.matches)b.setAttribute('aria-current','true')
  else b.removeAttribute('aria-current')
 }
}
function filterBy(c,pick=0){
 active=c
 $('grid').innerHTML=galleryItems().map(([i,t,category,d,couplet],n)=>
  `<div class="photocard" ${couplet?'id="yinglian"':''}>
    <button data-index="${n}" aria-label="${mobile.matches?'查看':'放大看'}${t}"><span class="thumb pic-${i}">${thumb(i)}${icon('zoomIcon')}</span><strong>${t}</strong></button>
    <div class="desktop">${photoNote(d,couplet)}</div>
   </div>`).join('')
 for(const b of $('filters').children)markPressed(b,b.textContent===c)
 switchPhoto(pick)
}
$('backPic').onclick=()=>switchPhoto(selected-1)
$('forwardPic').onclick=()=>switchPhoto(selected+1)
let finger
$('mainPhoto').ontouchstart=e=>finger=e.touches.length===1?e.touches[0]:null
$('mainPhoto').ontouchend=e=>{
 if(!finger)return
 const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY
 finger=null
 if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.5)switchPhoto(selected+(dx<0?1:-1))
}
for(const c of ['全部','建筑','造像','碑记']){
 const b=document.createElement('button')
 b.textContent=c
 b.onclick=()=>filterBy(c)
 $('filters').append(b)
}
filterBy('全部')
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.matches('.listen'))return listen(b)
 if(b.dataset.index!=null){
  if(mobile.matches&&b.closest('#grid')){
   switchPhoto(+b.dataset.index)
   $('mainPhoto').focus({preventScroll:true})
   $('mainPhoto').scrollIntoView({block:'start'})
  }else{list=galleryItems();show(Number(b.dataset.index))}
 }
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
// Normal JPEGs with an explicit retry for image errors in embedded browsers.
for(const img of $('paper').querySelectorAll('img')){
 const initial=img.src
 const retry=document.createElement('button')
 retry.hidden=true
 retry.textContent='重新加载第'+(img===img.parentNode.firstElementChild?1:2)+'页'
 img.after(retry)
 img.onerror=()=>{img.hidden=true; retry.hidden=false}
 img.onload=()=>{img.hidden=false; retry.hidden=true}
 retry.onclick=()=>{
  retry.hidden=true
  img.hidden=false
  img.src=initial.startsWith('data:')?initial:initial+'?retry='+Date.now()
 }
 if(img.complete&&!img.naturalWidth)img.onerror()
}
const paper=$('paper')
reply.ontoggle=()=>{
 if(reply.open){
  reply.scrollIntoView({block:'start'})
 }else{
  paper.classList.remove('zoom')
  paper.scrollLeft=0
  $('zoomScans').textContent='放大原件'
  markPressed($('zoomScans'),false)
 }
}
$('zoomScans').onclick=()=>{
 // Keep the same line of the scan below the controls, including on page two.
 const top=paper.getBoundingClientRect().top
 const toolbar=reply.querySelector('.actions')
 const readFrom=toolbar.getBoundingClientRect().bottom
 const progress=Math.max(0,readFrom-top)/paper.offsetHeight
 const zoom=paper.classList.toggle('zoom')
 markPressed($('zoomScans'),zoom)
 $('zoomScans').textContent=zoom?'还原大小':'放大原件'
 paper.scrollLeft=0
 const mast=$('masthead')
 const bar=getComputedStyle(mast).position==='sticky'?mast.offsetHeight:0
 const y=paper.getBoundingClientRect().top+scrollY+progress*paper.offsetHeight
 window.scrollTo(0,y-bar-toolbar.offsetHeight)
}
$('closeRecord').onclick=()=>{
 reply.open=false
 reply.querySelector('summary').focus({preventScroll:true})
 repair.scrollIntoView({block:'start'})
}
const links=[...document.querySelectorAll('nav a')]
const pages=['building','gallery','history','culture','share']
const special={'reply-2004':'history','repair-2004':'history','yinglian':'gallery','visit':'share',place:'building'}
const sectionFor=id=>special[id]||(pages.includes(id)?id:'building')
function markActive(section){
 for(const a of links){
  if(a.hash==='#'+section)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
}
function route(){
 const id=location.hash.slice(1)
 const page=sectionFor(id)
 stopSound()
 $('home').hidden=mobile.matches&&page!=='building'
 for(const k of pages)$(k).hidden=mobile.matches&&page!==k
 markActive(page)
 if(id==='reply-2004'||id==='repair-2004'){
  repair.open=true
  reply.open=id==='reply-2004'
 }else if(id==='yinglian')filterBy('全部',photos.findIndex(p=>p[0]===2))
 if(mobile.matches&&(!special[id]||id==='yinglian'))window.scrollTo(0,0)
 else if($(id))$(id).scrollIntoView({block:'start'})
}
addEventListener('hashchange',route)
for(const a of links)a.addEventListener('click',e=>{
 if(a.hash===location.hash){e.preventDefault();route()}
})
function highlight(){
 if(mobile.matches)return
 let current='building'
 for(const k of pages)if($(k).getBoundingClientRect().top<innerHeight*.35)current=k
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)current='share'
 markActive(current)
}
addEventListener('scroll',highlight,{passive:true})
const adapt=()=>{filterBy(active,selected);route()}
if(mobile.addEventListener)mobile.addEventListener('change',adapt)
else mobile.addListener(adapt)
route()
if(mobile.matches&&['#gallery','#yinglian','#share','#history','#culture','#building'].includes(location.hash))addEventListener('load',()=>window.scrollTo(0,0),{once:true})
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
  const status=()=>$('state').textContent=navigator.onLine?'':'正在离线浏览'
  status();for(const e of ['online','offline'])addEventListener(e,status)
 }).catch(()=>$('state').textContent='离线保存不可用')
}
