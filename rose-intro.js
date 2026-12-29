(function(){
 const SEEN_KEY='viana_rose_intro_seen'
 const data=window.ROSE_DATA
 if(!data||!Array.isArray(data.pixels)||!data.pixels.length)return

 // Only show when opening the site fresh on the first page (not deep links like /#7)
 const hash=location.hash.replace('#','')
 if(hash&&hash!=='1')return
 try{
  if(sessionStorage.getItem(SEEN_KEY)==='1')return
 }catch{}

 const overlay=document.createElement('div')
 overlay.id='rose-intro'
 overlay.setAttribute('role','dialog')
 overlay.setAttribute('aria-label','Blooming roses for Viana')

 const glow=document.createElement('div')
 glow.className='ri-glow'
 const canvas=document.createElement('canvas')
 canvas.id='rose-canvas'
 const cell=6
 canvas.width=data.w*cell
 canvas.height=data.h*cell
 glow.append(canvas)

 const caption=document.createElement('div')
 caption.className='ri-caption'
 const codeLine=document.createElement('div')
 codeLine.className='ri-code'
 const dot=document.createElement('span')
 dot.className='ri-dot'
 const status=document.createElement('span')
 const total=data.pixels.length
 status.textContent=`drawing rose… 0 / ${total} px`
 codeLine.append(dot,status)

 const title=document.createElement('p')
 title.className='ri-title'
 title.innerHTML='For <em>Viana</em> · New Year 2027'
 caption.append(codeLine,title)

 const skip=document.createElement('button')
 skip.className='ri-skip'
 skip.type='button'
 skip.textContent='Skip →'

 overlay.append(glow,caption,skip)
 document.body.append(overlay)

 const ctx=canvas.getContext('2d')
 const palette=data.palette
 const pixels=data.pixels
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

 let finished=false, loopId=0, holdTimer=0, removeTimer=0

 function closeIntro(){
  if(finished)return
  finished=true
  clearInterval(loopId)
  clearTimeout(holdTimer)
  try{sessionStorage.setItem(SEEN_KEY,'1')}catch{}
  overlay.classList.add('done')
  removeTimer=setTimeout(()=>overlay.remove(),920)
 }

 function drawPixel(i){
  const [x,y,ci]=pixels[i]
  ctx.fillStyle=palette[ci]
  ctx.fillRect(x*cell,y*cell,cell,cell)
 }

 function burstSparkles(){
  if(reduced)return
  const r=canvas.getBoundingClientRect()
  const syms=['♥','✦','🌸','✨']
  for(let i=0;i<22;i++){
   const b=document.createElement('b')
   b.textContent=syms[i%syms.length]
   b.style.cssText=`position:fixed;z-index:10000;pointer-events:none;font-size:${15+Math.random()*12}px;color:${['#ffbace','#ffe5a8','#ffd4e5','#fff6eb'][i%4]};left:${r.left+r.width*(0.2+Math.random()*0.6)}px;top:${r.top+r.height*(0.16+Math.random()*0.45)}px`
   document.body.append(b)
   const dx=(Math.random()-0.5)*150
   const dy=-(55+Math.random()*120)
   b.animate([{transform:'translate(0,0) scale(.9)',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${(Math.random()-0.5)*160}deg) scale(.6)`,opacity:0}],1100).onfinish=()=>b.remove()
  }
 }

 skip.onclick=closeIntro

 if(reduced){
  for(let i=0;i<total;i++)drawPixel(i)
  status.textContent=`${total} / ${total} px ♥`
  overlay.classList.add('bloomed')
  holdTimer=setTimeout(closeIntro,1200)
  return
 }

 // Paint pixel-by-pixel smoothly over ~4.2 seconds (resilient even if rAF throttles)
 const duration=4200
 const startTime=Date.now()
 let drawn=0

 function frame(){
  if(finished)return
  const t=Math.min(1,(Date.now()-startTime)/duration)
  // Smooth pacing: gentle stems/leaves, lively bloom across petals
  const eased=t<0.15?(t/0.15)*0.14:0.14+((t-0.15)/0.85)*0.86
  const target=Math.floor(eased*total)
  while(drawn<target){
   drawPixel(drawn)
   drawn++
  }
  status.textContent=drawn<total?`drawing rose… ${drawn} / ${total} px`:`${total} / ${total} px · bloomed ♥`
  if(drawn>=total){
   clearInterval(loopId)
   status.textContent='Tap the bouquet to enter 🎀'
   overlay.classList.add('bloomed')
   glow.style.cursor='pointer'
   glow.onclick=closeIntro
   burstSparkles()
   holdTimer=setTimeout(closeIntro,2200)
  }
 }
 frame()
 loopId=setInterval(frame,20)
})()
