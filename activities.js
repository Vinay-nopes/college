const ambientLayer=document.querySelector('#ambient')
let miniTimers=[]
function clearMiniTimers(){
 while(miniTimers.length)clearTimeout(miniTimers.pop())
}
function spawnAmbient(n,onCatchLeaf){
 if(!ambientLayer)return
 ambientLayer.innerHTML=''
 const configs={
  0:[['flake',16],['snow-glyph',6,'❄']],
  6:[['petal',18]],
  10:[['flake',20],['snow-glyph',7,'❄']],
  11:[['twinkle',18,'✦']],
  12:[['petal',12],['leaf',10,'🍁']],
  13:[['petal',12]]
 }
 const list=configs[n]
 if(!list)return
 for(const [cls,count,glyph] of list){
  for(let i=0;i<count;i++){
   const el=document.createElement('span')
   const catchable=n===12&&onCatchLeaf&&(cls==='leaf'||i<4)
   el.className='amb '+cls+(catchable?' catchable':'')
   if(glyph)el.textContent=glyph
   const dur=(cls==='twinkle'?6:9)+Math.random()*(cls==='petal'?8:7)
   const size=cls==='flake'?(4+Math.random()*5)+'px':cls==='petal'?(9+Math.random()*6)+'px':(11+Math.random()*8)+'px'
   el.style.cssText=`--x:${(Math.random()*94+2).toFixed(1)}%;--s:${size};--d:${dur.toFixed(1)}s;--delay:-${(Math.random()*dur).toFixed(1)}s;--drift:${((Math.random()-.5)*90).toFixed(0)}px;--o:${(0.45+Math.random()*0.42).toFixed(2)}`
   if(catchable){
    el.setAttribute('role','button')
    el.setAttribute('aria-label','Catch falling '+(glyph||'petal'))
    el.onclick=e=>{
     e.stopPropagation()
     onCatchLeaf(el,glyph||'🌸')
     el.style.opacity='0'
     el.style.pointerEvents='none'
     setTimeout(()=>{el.style.opacity='';el.style.pointerEvents=''},2600)
    }
   }
   ambientLayer.append(el)
  }
 }
}
function miniBurst(target,symbols=['♥','✦'],count=14){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!target)return
 const r=target.getBoundingClientRect()
 for(let i=0;i<count;i++){
  const s=document.createElement('b')
  s.textContent=symbols[i%symbols.length]
  s.style.cssText=`position:fixed;pointer-events:none;z-index:20;font-size:${16+Math.random()*12}px;color:${['#ffbace','#ffe5a8','#e5c8ff','#fff6eb'][i%4]};left:${r.left+r.width/2}px;top:${r.top+r.height/2}px`
  document.body.append(s)
  const angle=(Math.PI*2*i)/count+(Math.random()-.5)*.4
  const dist=65+Math.random()*120
  s.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist-45}px) rotate(${(Math.random()-.5)*220}deg) scale(.6)`,opacity:0}],950).onfinish=()=>s.remove()
 }
}
function unlock(n,msg){
 if(typeof window.unlockSticker==='function')window.unlockSticker(n,msg)
}
function chime(t){
 if(typeof window.playChime==='function')window.playChime(t)
}

function enhancePage(n){
 clearMiniTimers()
 if(typeof window.setPurpleOcean==='function')window.setPurpleOcean(false)
 if(n!==12)spawnAmbient(n)
 const old=document.querySelector('#mini')
 if(old)old.remove()
 const box=document.createElement('div')
 box.id='mini'
 art.append(box)

 const mk=(tag,cls,text)=>{
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text!==undefined)el.textContent=text
  return el
 }
 const status=(t)=>{
  const s=mk('span','m-status',t)
  s.setAttribute('aria-live','polite')
  box.append(s)
  return s
 }

 if(n===0){
  // 2D Pastel Fireworks Countdown
  let count=3
  const st=status('Tap to launch midnight fireworks!')
  const row=mk('div','m-row')
  const btn=mk('button','m-btn','3 · Light the sky ✦')
  btn.onclick=()=>{
   const r=btn.getBoundingClientRect()
   if(count>1){
    count--
    btn.textContent=count+' · Almost 2027…'
    chime('tap')
    if(window.launchFirework2D)window.launchFirework2D(window.innerWidth*(0.25+Math.random()*0.5),window.innerHeight*(0.18+Math.random()*0.25))
    miniBurst(btn,['✦','❄'],10)
   }else if(count===1){
    count=0
    btn.textContent='🎆 Launch more fireworks!'
    st.textContent='Happy 2027, my love! ♥'
    if(window.launchFirework2D){
     for(let k=0;k<3;k++){
      miniTimers.push(setTimeout(()=>window.launchFirework2D(window.innerWidth*(0.2+k*0.3),window.innerHeight*(0.2+Math.random()*0.2)),k*220))
     }
    }
    miniBurst(btn,['🎆','✦','♥','❄'],26)
    unlock(0,'2027 Sparks unlocked! ✨')
   }else{
    chime('tap')
    if(window.launchFirework2D)window.launchFirework2D(r.left+r.width/2,window.innerHeight*(0.15+Math.random()*0.3))
    miniBurst(btn,['🎆','♥','✦'],16)
   }
  }
  row.append(btn); box.append(row)
 }else if(n===1){
  // Interactive mini DM simulator
  const st=status('✉ 1 unread message from him')
  const thread=mk('div','m-row')
  thread.style.flexDirection='column'
  const row=mk('div','m-row')
  let step=0
  const choices=[
   ['Who’s this? 👀','Heyy!'],
   ['Still smiling?','Really? ♥']
  ]
  const replies=[
   'The guy who’s about to fall so hard for you.',
   'Still glad I never deleted that first chat. Happy New Year ♥'
  ]
  function renderStep(){
   row.innerHTML=''
   if(step>=choices.length){
    const replay=mk('button','m-btn alt','↺ Replay chat')
    replay.onclick=()=>{step=0;thread.innerHTML='';st.textContent='✉ 1 unread message';renderStep()}
    row.append(replay)
    return
   }
   for(const labelTxt of choices[step]){
    const b=mk('button','m-btn'+(step?'':' alt'),labelTxt)
    b.onclick=()=>{
     chime('tap')
     row.innerHTML=''
     st.textContent='typing •••'
     const meBub=mk('span','m-bubble','You: '+labelTxt)
     meBub.style.background='#ffd0c62b'
     thread.append(meBub)
     miniTimers.push(setTimeout(()=>{
      const him=mk('span','m-bubble',replies[step])
      thread.append(him)
      miniBurst(him,['♥','✉'],10)
      step++
      if(step>=choices.length){
       st.textContent='Read ♥ · My favorite hello ever'
       unlock(1,'First Hello sticker unlocked! 💌')
      }else{
       st.textContent='He replied!'
      }
      renderStep()
     },420))
    }
    row.append(b)
   }
  }
  renderStep()
  box.append(thread,row)
 }else if(n===2){
  // Classroom note unfold + playful dodging seat
  let phase=0, dodges=0
  const st=status('A folded note slid onto your desk…')
  const row=mk('div','m-row')
  const unfold=mk('button','m-btn','📄 Unfold note')
  unfold.onclick=()=>{
   chime('tap')
   if(phase===0){
    phase=1
    st.textContent='“Can I save you a seat today?”'
    unfold.textContent='Choose your seat →'
   }else{
    row.innerHTML=''
    const front=mk('button','m-btn alt dodge','Front row')
    const beside=mk('button','m-btn','Beside you ♥')
    front.onclick=()=>{
     dodges++
     front.style.transform=`translateX(${dodges%2?22:-22}px)`
     st.textContent=['Oops, taken 😅','Too far from me!','Just sit beside me!'][Math.min(dodges-1,2)]
    }
    beside.onclick=()=>{
     front.disabled=true;front.style.transform=''
     beside.className='m-btn done';beside.textContent='Seat saved ♥'
     st.textContent='Best seat in the whole college.'
     miniBurst(beside,['♥','✦'],18)
     unlock(2,'Saved Seat sticker unlocked!')
    }
    row.append(front,beside)
   }
  }
  row.append(unfold); box.append(row)
 }else if(n===3){
  // Real touch scratch-off foil movie ticket!
  const st=status('Scratch the foil to reveal your ticket!')
  const wrap=mk('div','v2-scratch-wrap')
  const secret=mk('div','v2-scratch-secret')
  secret.innerHTML='<small>ADMIT TWO · ROW 07</small>Seat: Beside Me Forever ♥'
  const cv=document.createElement('canvas')
  cv.className='v2-scratch-canvas'
  cv.width=260;cv.height=78
  const ctx=cv.getContext('2d')
  const g=ctx.createLinearGradient(0,0,260,78)
  g.addColorStop(0,'#d8b4e2');g.addColorStop(0.5,'#f7c6d4');g.addColorStop(1,'#c7b8ea')
  ctx.fillStyle=g;ctx.fillRect(0,0,260,78)
  ctx.fillStyle='#4a2c54';ctx.font='600 13px sans-serif';ctx.textAlign='center'
  ctx.fillText('✦ SCRATCH HERE ✦',130,44)

  let scratching=false, revealed=false
  function scratchAt(e){
   if(revealed)return
   const r=cv.getBoundingClientRect()
   const x=(e.clientX-r.left)*(cv.width/r.width)
   const y=(e.clientY-r.top)*(cv.height/r.height)
   ctx.globalCompositeOperation='destination-out'
   ctx.beginPath();ctx.arc(x,y,19,0,Math.PI*2);ctx.fill()
   // Sample how much foil is cleared
   const data=ctx.getImageData(0,0,260,78).data
   let clear=0, total=0
   for(let i=3;i<data.length;i+=40){total++;if(data[i]===0)clear++}
   if(clear/total>0.42){
    revealed=true
    cv.classList.add('cleared')
    st.textContent='First movie unlocked! 🍿'
    miniBurst(wrap,['🎬','🍿','♥','✦'],20)
    unlock(3,'Admit Two sticker unlocked! 🎟')
   }
  }
  cv.addEventListener('pointerdown',e=>{scratching=true;try{cv.setPointerCapture(e.pointerId)}catch{};scratchAt(e)})
  cv.addEventListener('pointermove',e=>{if(scratching)scratchAt(e)})
  cv.addEventListener('pointerup',()=>scratching=false)
  cv.addEventListener('pointercancel',()=>scratching=false)
  wrap.append(secret,cv); box.append(wrap)
 }else if(n===4){
  // 3-layer pastel tiffin stack
  const layers=[['🍱','Top box: Warm rice & care'],['🍮','Middle: Sweetest treat'],['💌','Bottom note: Thank you for every morning ♥']]
  let opened=0
  const st=status('Unpack all 3 tiffin layers (0/3)')
  const col=mk('div','m-row')
  col.style.flexDirection='column'
  for(const [icon,labelTxt] of layers){
   const b=mk('button','m-btn alt','🎁 Open layer')
   b.style.width='min(100%, 260px)'
   b.onclick=()=>{
    if(b.classList.contains('done'))return
    b.className='m-btn done'
    b.textContent=`${icon}  ${labelTxt}`
    opened++
    chime('tap')
    miniBurst(b,[icon,'♥'],8)
    if(opened<3)st.textContent=`Opened ${opened}/3 layers`
    else{
     st.textContent='My turn tomorrow, Shorty! ♥'
     unlock(4,'Tiffin Love sticker unlocked! 🍱')
    }
   }
   col.append(b)
  }
  box.append(col)
 }else if(n===5){
  // Sneaky 4:30 clock that refuses to leave
  let mins=30, done=false
  const st=status('Try to stop at 4:30…')
  const row=mk('div','m-row')
  const clock=mk('span','m-clock','4:30')
  const btn=mk('button','m-btn','Go home?')
  btn.onclick=()=>{
   if(done){enhancePage(5);return}
   chime('tap')
   if(mins<55){
    mins+=5
    clock.textContent='4:'+mins
    st.textContent=['Nope, +5 more min!','Still eating your burger…','Just five more minutes!','Not ready to let go yet…','Almost…'][Math.min((mins-35)/5,4)]
    miniBurst(clock,['🍔','♥'],8)
   }else{
    done=true
    clock.textContent='∞'
    st.textContent='I wanted a lifetime with you, Shorty. ♥'
    btn.textContent='↺ Reset 4:30'
    miniBurst(clock,['♥','✦','🍔'],24)
    unlock(5,'4:30 Forever sticker unlocked! ⏰')
   }
  }
  row.append(clock,btn); box.append(row)
 }else if(n===6){
  // Untie 3 satin ribbon knots + swap photos
  let knots=3
  const st=status('Untie all 3 pink ribbon knots')
  const row=mk('div','m-row')
  const btn=mk('button','m-btn','🎀 Untie knot (3 left)')
  btn.onclick=()=>{
   chime('tap')
   if(knots>1){
    knots--
    btn.textContent=`🎀 Untie knot (${knots} left)`
    st.textContent=knots===2?'Soft satin slipping loose…':'One last knot!'
    miniBurst(btn,['🌸','🌹'],12)
   }else if(knots===1){
    knots=0
    btn.textContent='🌹 Untied! Tap photo to swap'
    btn.className='m-btn done'
    st.textContent='I’d ask you all over again. ♥'
    miniBurst(btn,['🌹','🌸','♥'],26)
    unlock(6,'Pink Ribbon sticker unlocked! 🌹')
   }else{
    enhancePage(6)
   }
  }
  row.append(btn); box.append(row)
 }else if(n===7){
  // Real touch rub-to-shine ring pad!
  let polish=0, done=false
  const st=status('Rub your finger over the ring to shine it!')
  const pad=mk('div','v2-shine-pad')
  const ring=mk('span','v2-ring-glow','💍')
  pad.append(ring)
  const meter=mk('div','m-meter')
  const stars=Array.from({length:5},()=>{const s=mk('span','','✦');meter.append(s);return s})

  let rubbing=false, lastX=0, lastY=0
  function rub(dx,dy){
   if(done)return
   polish=Math.min(100,polish+Math.hypot(dx,dy)*0.55)
   ring.style.filter=`brightness(${0.55+polish/80}) saturate(${0.4+polish/85}) drop-shadow(0 0 ${Math.round(polish/6)}px #ffe49c)`
   ring.style.transform=`scale(${1+polish/700})`
   const lit=Math.min(5,Math.floor(polish/20))
   stars.forEach((s,i)=>s.className=i<lit?'on':'')
   if(polish>=100){
    done=true
    st.textContent='Sparkling just like that rickshaw ride ✨'
    miniBurst(pad,['✨','💍','♥'],26)
    unlock(7,'The Ring sticker unlocked! 💍')
   }else{
    st.textContent=`Shining… ${Math.round(polish)}%`
   }
  }
  pad.addEventListener('pointerdown',e=>{rubbing=true;lastX=e.clientX;lastY=e.clientY;rub(18,18)})
  pad.addEventListener('pointermove',e=>{
   if(!rubbing)return
   rub(e.clientX-lastX,e.clientY-lastY)
   lastX=e.clientX;lastY=e.clientY
  })
  pad.addEventListener('pointerup',()=>rubbing=false)
  pad.addEventListener('pointercancel',()=>rubbing=false)
  box.append(pad,meter)
 }else if(n===8){
  // Share the plate banter
  let bites=0
  const turns=['Your bite! 😋','My bite!','Your bite again!','Last bite: YOU! Obviously ♥']
  const st=status('Share the seafood plate (4 left)')
  const row=mk('div','m-row')
  for(let i=0;i<4;i++){
   const c=mk('button','m-chip','🍤')
   c.ariaLabel='Take bite '+(i+1)
   c.onclick=()=>{
    if(c.classList.contains('picked'))return
    c.classList.add('picked');c.textContent='✓'
    st.textContent=turns[bites]
    bites++
    chime('tap')
    miniBurst(c,['🍤','♥'],bites===4?20:7)
    if(bites===4)unlock(8,'Last Bite sticker unlocked! 🍤')
   }
   row.append(c)
  }
  box.append(row)
 }else if(n===9){
  // Zip-up Bangalore backpack
  const gear=[['💻','Laptop'],['📸','Camera'],['🍪','Snacks'],['🎧','Music']]
  let packed=0
  const st=status('Pack our Bangalore backpack (0/4)')
  const row=mk('div','m-row')
  for(const [icon,name] of gear){
   const c=mk('button','m-chip',icon)
   c.ariaLabel='Pack '+name
   c.onclick=()=>{
    if(c.classList.contains('picked'))return
    c.classList.add('picked')
    packed++
    chime('tap')
    miniBurst(c,[icon,'✦'],7)
    if(packed<4)st.textContent=`Packed ${name} (${packed}/4)`
    else{
     st.textContent='Zipped up & ready for Bangalore! 🎒'
     box.append(mk('span','m-stamp','Team First · Ready ✓'))
     miniBurst(row,['🎒','♥','✦'],20)
     unlock(9,'Team of Two sticker unlocked! 🎒')
    }
   }
   row.append(c)
  }
  box.append(row)
 }else if(n===10){
  // Interactive bubbling hot pot simmer
  const adds=[['🍜','Noodles',1],['🥬','Veggies',1],['🌶','Spice drop',2]]
  let heat=0, done=false
  const st=status('Drop ingredients into the hot pot!')
  const row=mk('div','m-row')
  const score=mk('span','m-score','Spice: 0 / 4')
  const steam=mk('span','m-steam','♨')
  const btnRow=mk('div','m-row')
  for(const [icon,name,pts] of adds){
   const b=mk('button','m-btn alt',`${icon} ${name}`)
   b.onclick=()=>{
    if(done)return
    heat+=pts
    chime('tap')
    score.textContent=`Spice: ${Math.min(heat,4)} / 4`
    miniBurst(score,[icon,'♨','❄'],9)
    if(heat>=4){
     done=true
     st.textContent='Hot pot won this round… rematch! 🍲'
     box.append(mk('span','m-stamp','Final Score: Hot Pot Won'))
     unlock(10,'Hot Pot Duel sticker unlocked! 🍲')
    }else{
     st.textContent=pts>1?'WHOA that was spicy!':'Bubbling nicely…'
    }
   }
   btnRow.append(b)
  }
  row.append(score,steam); box.append(row,btnRow)
 }else if(n===11){
  // BTS Showcase: 7 stars, Jimin extra glow, purple ocean wave & pixel ARMY Bomb lightstick!
  const whispers={
   'RM':'Leader vibes & quiet strength 💜',
   'Jin':'Worldwide Handsome smile 💜',
   'SUGA':'Music that heals late nights 💜',
   'j-hope':'Pure sunshine energy 💜',
   'Jimin':'Your cinema cheer moment ✨💛',
   'V':'Deep voice & warm soul 💜',
   'Jung Kook':'Golden maknae magic 💜'
  }
  const st=status('Light all 7 BTS stars above 💜')
  const stickWrap=mk('div')
  stickWrap.id='bts-stick-wrap'
  if(window.PIXEL_STICKERS?.lightstick){
   const sc=window.drawSpriteCanvas('lightstick',4)
   sc.id='bts-stick-canvas'
   stickWrap.append(sc)
  }
  const waveBtn=mk('button','m-btn','💜 Wave Lightstick')
  waveBtn.onclick=()=>{
   chime('secret')
   miniBurst(stickWrap,['💜','★','✨'],24)
   if(window.launchFirework2D)window.launchFirework2D(window.innerWidth*0.5,window.innerHeight*0.3)
  }
  stickWrap.append(waveBtn)
  box.append(stickWrap)

  const seven=document.querySelector('#seven')
  if(seven){
   // Mark Jimin's star specially!
   const jBtn=[...seven.querySelectorAll('button')].find(b=>b.ariaLabel==='Jimin')
   if(jBtn)jBtn.classList.add('jimin-star')
   seven.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(btn&&whispers[btn.ariaLabel])st.textContent=whispers[btn.ariaLabel]
    chime('tap')
    const lit=seven.querySelectorAll('.lit').length
    if(lit===7){
     seven.classList.add('all-lit')
     stickWrap.classList.add('show')
     if(typeof window.setPurpleOcean==='function')window.setPurpleOcean(true)
     st.textContent='Borahae — front row beside you one day 💜'
     miniBurst(seven,['💜','✦','★'],30)
     unlock(11,'I Purple You 💜 unlocked!')
    }
   })
  }
 }else if(n===12){
  // Live tappable falling sakura & maple leaves in the sky + backup chips
  let caught=0
  const st=status('Tap falling petals/leaves in the sky (0/5)')
  const row=mk('div','m-row')
  const registerCatch=(target,sym)=>{
   if(caught>=5)return
   caught++
   chime('tap')
   miniBurst(target,[sym,'✦'],10)
   if(caught<5)st.textContent=`Pressed in our book (${caught}/5)`
   else{
    st.textContent='Saved for our autumn in Japan! 🍁'
    box.append(mk('span','m-stamp','Japan · Five More Minutes'))
    miniBurst(row,['🌸','🍁','♥'],22)
    unlock(12,'Japan Leaf sticker unlocked! 🍁')
   }
  }
  spawnAmbient(12,registerCatch)
  for(const sym of ['🌸','🍁','🌸','🍁','🌸']){
   const c=mk('button','m-chip',sym)
   c.ariaLabel='Press '+sym
   c.onclick=()=>{
    if(c.classList.contains('picked'))return
    c.classList.add('picked')
    registerCatch(c,sym)
   }
   row.append(c)
  }
  box.append(row)
 }else if(n===13){
  // 7 Hearts for all seven lives
  let lit=0
  const st=status('Light all 7 hearts (0/7)')
  const row=mk('div','m-row')
  for(let i=0;i<7;i++){
   const c=mk('button','m-chip heart','♡')
   c.ariaLabel='Life '+(i+1)
   c.onclick=()=>{
    if(c.classList.contains('lit'))return
    c.classList.add('lit');c.textContent='♥'
    lit++
    chime('tap')
    miniBurst(c,['♥','🌸'],8)
    if(lit<7)st.textContent=`Life ${lit} of 7 · I choose you`
    else{
     st.textContent='In all seven lives, always you. ♥'
     box.append(mk('span','m-stamp','Forever Yours · 2027'))
     miniBurst(row,['♥','🌸','✦'],28)
     unlock(13,'Seven Lives wax seal unlocked! ♥')
    }
   }
   row.append(c)
  }
  box.append(row)
 }
 if(typeof window.v2EnhancePage==='function')window.v2EnhancePage(n)
}
