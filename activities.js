const ambientLayer=document.querySelector('#ambient')
let miniTimers=[]
function clearMiniTimers(){
 while(miniTimers.length)clearTimeout(miniTimers.pop())
}
function spawnAmbient(n){
 if(!ambientLayer)return
 ambientLayer.innerHTML=''
 const configs={
  0:[['flake',16],['snow-glyph',6,'❄']],
  6:[['petal',16]],
  10:[['flake',20],['snow-glyph',7,'❄']],
  11:[['twinkle',14,'✦']],
  12:[['petal',14],['leaf',9,'🍁']],
  13:[['petal',10]]
 }
 const list=configs[n]
 if(!list)return
 for(const [cls,count,glyph] of list){
  for(let i=0;i<count;i++){
   const el=document.createElement('span')
   el.className='amb '+cls
   if(glyph)el.textContent=glyph
   const dur=(cls==='twinkle'?6:9)+Math.random()*(cls==='petal'?8:7)
   const size=cls==='flake'?(4+Math.random()*5)+'px':cls==='petal'?(9+Math.random()*6)+'px':(11+Math.random()*8)+'px'
   el.style.cssText=`--x:${(Math.random()*98).toFixed(1)}%;--s:${size};--d:${dur.toFixed(1)}s;--delay:-${(Math.random()*dur).toFixed(1)}s;--drift:${((Math.random()-.5)*90).toFixed(0)}px;--o:${(0.42+Math.random()*0.42).toFixed(2)}`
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
function enhancePage(n){
 clearMiniTimers()
 spawnAmbient(n)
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
  let count=3
  const st=status('Tap to count down to 2027')
  const row=mk('div','m-row')
  const btn=mk('button','m-btn','3 · Countdown ✦')
  btn.onclick=()=>{
   if(count>1){
    count--
    btn.textContent=count+' · Almost midnight…'
    miniBurst(btn,['✦','❄'],8)
   }else if(count===1){
    count=0
    btn.textContent='↺ Replay countdown'
    st.textContent='Happy 2027, my love! 🎆'
    miniBurst(btn,['🎆','✦','♥','❄'],26)
   }else{
    count=3
    st.textContent='Tap to count down to 2027'
    btn.textContent='3 · Countdown ✦'
   }
  }
  row.append(btn); box.append(row)
 }else if(n===1){
  const msgs=['Hey Shorty 👀','Still so glad I sent that first hi','Happy New Year, my love ♥']
  let i=0
  const st=status('✉ 1 new message')
  const row=mk('div','m-row')
  const btn=mk('button','m-btn','Read message')
  btn.onclick=()=>{
   if(i>=msgs.length){
    i=0
    row.querySelector('.m-bubble')?.remove()
    st.textContent='✉ 1 new message'
    btn.textContent='Read message'
    return
   }
   btn.disabled=true
   st.textContent='typing •••'
   const t=setTimeout(()=>{
    let bub=row.querySelector('.m-bubble')
    if(!bub){bub=mk('span','m-bubble');row.prepend(bub)}
    bub.textContent=msgs[i]
    miniBurst(bub,['♥','✉'],8)
    i++
    btn.disabled=false
    if(i<msgs.length){st.textContent=`Message ${i}/${msgs.length}`;btn.textContent='Next text'}
    else{st.textContent='All read ♥';btn.textContent='↺ Read again'}
   },320)
   miniTimers.push(t)
  }
  row.append(btn); box.append(row)
 }else if(n===2){
  let dodges=0
  const st=status('Pick your seat for class:')
  const row=mk('div','m-row')
  const front=mk('button','m-btn alt dodge','Front row')
  const beside=mk('button','m-btn','Beside you ♥')
  front.onclick=()=>{
   dodges++
   const shift=dodges%2?18:-18
   front.style.transform=`translateX(${shift}px)`
   st.textContent=['Oops, that seat is taken 😅','Too far from me!','Okay fine, pick beside me →'][Math.min(dodges-1,2)]
  }
  beside.onclick=()=>{
   front.style.transform=''
   front.disabled=true
   beside.className='m-btn done'
   beside.textContent='Seat saved ♥'
   st.textContent='Best seat in the whole college.'
   miniBurst(beside,['♥','✦'],16)
  }
  row.append(front,beside); box.append(row)
 }else if(n===3){
  const items=[['🎟','Ticket'],['🍿','Popcorn'],['🥤','Drink']]
  let got=0
  const st=status('Movie night checklist (0/3)')
  const row=mk('div','m-row')
  for(const [icon,name] of items){
   const c=mk('button','m-chip',icon)
   c.ariaLabel=name
   c.onclick=()=>{
    if(c.classList.contains('picked'))return
    c.classList.add('picked')
    got++
    miniBurst(c,[icon,'✦'],6)
    if(got<3)st.textContent=`${name} ready! (${got}/3)`
    else{
     st.textContent='Everything ready for our movie!'
     box.append(mk('span','m-stamp','Admit Two · Us ✓'))
     miniBurst(row,['♥','✦'],18)
    }
   }
   row.append(c)
  }
  box.append(row)
 }else if(n===4){
  const boxes=[['🍱','Warm rice'],['🍮','Sweet treat'],['💌','Love note']]
  let opened=0
  const st=status('Open all 3 tiffin surprises (0/3)')
  const row=mk('div','m-row')
  for(const [icon,noteText] of boxes){
   const c=mk('button','m-chip','🎁')
   c.ariaLabel='Open '+noteText
   c.onclick=()=>{
    if(c.classList.contains('picked'))return
    c.classList.add('picked')
    c.textContent=icon
    opened++
    miniBurst(c,[icon,'♥'],8)
    if(opened<3)st.textContent=`${noteText} (${opened}/3)`
    else{
     st.textContent='Best lunch ever — my turn tomorrow! ♥'
     miniBurst(row,['♥','✦'],18)
    }
   }
   row.append(c)
  }
  box.append(row)
 }else if(n===5){
  let mins=30, done=false
  const st=status('Want to stay a little longer?')
  const row=mk('div','m-row')
  const clock=mk('span','m-clock','4:30')
  const btn=mk('button','m-btn','+5 more min')
  btn.onclick=()=>{
   if(done){
    enhancePage(5)
    return
   }
   if(mins<55){
    mins+=5
    clock.textContent='4:'+mins
    st.textContent=mins===50?'Still not ready to go…':'Five more minutes!'
    miniBurst(clock,['♥','✦'],8)
   }else{
    done=true
    clock.textContent='∞'
    st.textContent='A lifetime with you, Shorty. ♥'
    btn.textContent='↺ Reset 4:30'
    miniBurst(clock,['♥','🍔','✦'],22)
   }
  }
  row.append(clock,btn); box.append(row)
 }else if(n===6){
  let knots=3
  const st=status('Untie the pink ribbon (3 knots left)')
  const row=mk('div','m-row')
  const btn=mk('button','m-btn','🎀 Untie knot')
  btn.onclick=()=>{
   if(knots>1){
    knots--
    st.textContent=`${knots} knot${knots>1?'s':''} left…`
    miniBurst(btn,['🌸','🌹'],10)
   }else if(knots===1){
    knots=0
    btn.textContent='🌹 Ribbon untied'
    btn.className='m-btn done'
    st.textContent='I’d ask you all over again. ♥'
    miniBurst(btn,['🌹','🌸','♥'],24)
   }else{
    enhancePage(6)
   }
  }
  row.append(btn); box.append(row)
 }else if(n===7){
  let shine=0
  const st=status('Polish the ring (0/5)')
  const meter=mk('div','m-meter')
  const stars=Array.from({length:5},()=>{const s=mk('span','','✦');meter.append(s);return s})
  const row=mk('div','m-row')
  const btn=mk('button','m-btn','💍 Shine ring')
  btn.onclick=()=>{
   if(shine<5){
    stars[shine].className='on'
    shine++
    miniBurst(btn,['✦','💍'],8)
    if(shine<5)st.textContent=`Sparkling… (${shine}/5)`
    else{
     st.textContent='Shining just like that rickshaw ride ✨'
     btn.textContent='↺ Polish again'
     miniBurst(meter,['✨','♥','✦'],22)
    }
   }else{
    enhancePage(7)
   }
  }
  box.append(meter); row.append(btn); box.append(row)
 }else if(n===8){
  let bites=0
  const turns=['Your bite!','My bite!','Your bite!','Last bite: YOU! Obviously ♥']
  const st=status('Share the seafood plate (4 left)')
  const row=mk('div','m-row')
  for(let i=0;i<4;i++){
   const c=mk('button','m-chip','🍤')
   c.ariaLabel='Take bite '+(i+1)
   c.onclick=()=>{
    if(c.classList.contains('picked'))return
    c.classList.add('picked')
    c.textContent='✓'
    st.textContent=turns[bites]
    bites++
    miniBurst(c,['🍤','♥'],bites===4?18:7)
   }
   row.append(c)
  }
  box.append(row)
 }else if(n===9){
  const gear=[['💻','Laptop'],['📸','Camera'],['🍪','Snacks']]
  let packed=0
  const st=status('Pack for Bangalore (0/3)')
  const row=mk('div','m-row')
  for(const [icon,name] of gear){
   const c=mk('button','m-chip',icon)
   c.ariaLabel='Pack '+name
   c.onclick=()=>{
    if(c.classList.contains('picked'))return
    c.classList.add('picked')
    packed++
    miniBurst(c,[icon,'✦'],6)
    if(packed<3)st.textContent=`Packed ${name} (${packed}/3)`
    else{
     st.textContent='Team of two ready for Bangalore! 🎒'
     miniBurst(row,['🎒','♥','✦'],18)
    }
   }
   row.append(c)
  }
  box.append(row)
 }else if(n===10){
  let sips=0
  const states=[
   ['Hot Pot 1 – 0 Us','Still spicy…'],
   ['Hot Pot 1 – 1 Us','Getting braver!'],
   ['Hot Pot 2 – 1 Us','Okay whoa, hot!'],
   ['2 – 2 · Rematch next trip!','Hot pot won this round 🍲']
  ]
  const st=status('Us vs. Hot Pot')
  const row=mk('div','m-row')
  const score=mk('span','m-score','Hot Pot 0 – 0 Us')
  const steam=mk('span','m-steam','♨')
  const btn=mk('button','m-btn','One more sip')
  btn.onclick=()=>{
   if(sips<states.length){
    score.textContent=states[sips][0]
    st.textContent=states[sips][1]
    sips++
    miniBurst(score,['♨','❄','✦'],8)
    if(sips===states.length)btn.textContent='↺ Rematch'
   }else{
    enhancePage(10)
   }
  }
  row.append(score,steam,btn); box.append(row)
 }else if(n===11){
  const st=status('Light all 7 purple stars above 💜')
  const seven=document.querySelector('#seven')
  if(seven){
   seven.addEventListener('click',()=>{
    const lit=seven.querySelectorAll('.lit').length
    if(lit===7){
     seven.classList.add('all-lit')
     st.textContent='Apobangpo — front row one day! 💜'
     miniBurst(seven,['💜','✦','★'],28)
    }else{
     st.textContent=`${lit}/7 purple lights glowing`
    }
   })
  }
 }else if(n===12){
  const tokens=['🌸','🍁','🌸','🍁','🌸']
  let caught=0
  const st=status('Pressed in our book (0/5)')
  const row=mk('div','m-row')
  for(const sym of tokens){
   const c=mk('button','m-chip',sym)
   c.ariaLabel='Catch '+sym
   c.onclick=()=>{
    if(c.classList.contains('picked'))return
    c.classList.add('picked')
    caught++
    miniBurst(c,[sym,'✦'],8)
    if(caught<5)st.textContent=`Pressed in our book (${caught}/5)`
    else{
     st.textContent='Saved for our autumn in Japan! 🍁'
     box.append(mk('span','m-stamp','Japan · Five More Minutes'))
     miniBurst(row,['🌸','🍁','♥'],22)
    }
   }
   row.append(c)
  }
  box.append(row)
 }else if(n===13){
  let lit=0
  const st=status('Light all 7 hearts (0/7)')
  const row=mk('div','m-row')
  for(let i=0;i<7;i++){
   const c=mk('button','m-chip heart','♡')
   c.ariaLabel='Life '+(i+1)
   c.onclick=()=>{
    if(c.classList.contains('lit'))return
    c.classList.add('lit')
    c.textContent='♥'
    lit++
    miniBurst(c,['♥','🌸'],7)
    if(lit<7)st.textContent=`Life ${lit} of 7 · I choose you`
    else{
     st.textContent='In all seven lives, always you. ♥'
     box.append(mk('span','m-stamp','Forever Yours · 2027'))
     miniBurst(row,['♥','🌸','✦'],28)
    }
   }
   row.append(c)
  }
  box.append(row)
 }
}
