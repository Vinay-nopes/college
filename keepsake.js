const KEEPSAKE_KEY='viana_keepsake_v1'
// Swap these load/save methods later if connecting a shared cloud backend (Supabase/Firebase).
const keepsakeStore={
 load(){
  try{
   const raw=localStorage.getItem(KEEPSAKE_KEY)
   const parsed=raw?JSON.parse(raw):[]
   return Array.isArray(parsed)?parsed:[]
  }catch{
   return []
  }
 },
 save(items){
  try{
   localStorage.setItem(KEEPSAKE_KEY,JSON.stringify(items))
   return true
  }catch{
   return false
  }
 }
}

let ksAuthor='Viana'
let ksTab='write'
let ksConfirmDelete=null

function ksTime(ts){
 try{
  const d=new Date(ts)
  return d.toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
 }catch{
  return ''
 }
}

function ksEl(tag,cls,text){
 const el=document.createElement(tag)
 if(cls)el.className=cls
 if(text!==undefined)el.textContent=text
 return el
}

function ksId(){
 return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7)
}

function renderKeepsake(n){
 const old=document.querySelector('#keepsake')
 const oldWax=document.querySelector('#wax-gate')
 if(n!==13){
  if(old)old.remove()
  if(oldWax)oldWax.remove()
  return
 }
 if(old)old.remove()
 if(oldWax)oldWax.remove()

 const footer=document.querySelector('footer')
 const section=ksEl('section')
 section.id='keepsake'
 section.setAttribute('aria-label','Our keepsake writing and drawing space')

 // Header & author switcher
 const head=ksEl('div','ks-head')
 const titleWrap=ksEl('div')
 titleWrap.append(ksEl('h2','ks-title','Leave me a little note or doodle'))
 titleWrap.append(ksEl('span','ks-sub','Write, draw, save, and reply right here ♥'))

 const role=ksEl('div','ks-role')
 role.setAttribute('aria-label','Who is writing')
 const btnViana=ksEl('button',ksAuthor==='Viana'?'active':'','Viana')
 const btnMe=ksEl('button',ksAuthor==='Me'?'active':'','Me')
 const setAuthor=name=>{
  ksAuthor=name
  btnViana.classList.toggle('active',name==='Viana')
  btnMe.classList.toggle('active',name==='Me')
  section.querySelectorAll('.ks-reply-input').forEach(inp=>{
   inp.placeholder=`Reply as ${ksAuthor}…`
  })
 }
 btnViana.onclick=()=>setAuthor('Viana')
 btnMe.onclick=()=>setAuthor('Me')
 role.append(btnViana,btnMe)
 head.append(titleWrap,role)
 section.append(head)

 // Tabs
 const tabs=ksEl('div','ks-tabs')
 const tabWrite=ksEl('button',ksTab==='write'?'active':'','✍  Write a note')
 const tabDraw=ksEl('button',ksTab==='draw'?'active':'','🎨  Draw something')
 tabs.append(tabWrite,tabDraw)
 section.append(tabs)

 // Write panel
 const writePanel=ksEl('div','ks-panel'+(ksTab==='write'?' active':''))
 const prompts=ksEl('div','ks-prompts')
 const textarea=ksEl('textarea')
 textarea.placeholder='Write anything for us — a wish, a memory, or a message for 2027…'
 textarea.maxLength=1200
 for(const p of ['My favorite moment…','One wish for 2027…','Tell me something sweet ♥']){
  const chip=ksEl('button','',p)
  chip.type='button'
  chip.onclick=()=>{
   textarea.value=(textarea.value?textarea.value.trimEnd()+' ':'')+p.replace('…',': ')
   textarea.focus()
   updateWriteBtn()
  }
  prompts.append(chip)
 }
 const writeActions=ksEl('div','ks-actions')
 const saveNoteBtn=ksEl('button','ks-save','Save note ♥')
 saveNoteBtn.type='button'
 saveNoteBtn.disabled=true
 const writeHint=ksEl('span','ks-hint','Saved on this device')
 const updateWriteBtn=()=>{saveNoteBtn.disabled=!textarea.value.trim()}
 textarea.oninput=updateWriteBtn
 saveNoteBtn.onclick=()=>{
  const text=textarea.value.trim()
  if(!text)return
  const items=keepsakeStore.load()
  items.unshift({id:ksId(),type:'note',author:ksAuthor,text,ts:Date.now(),replies:[]})
  if(!keepsakeStore.save(items)){
   writeHint.textContent='Storage is full — delete an old item first.'
   return
  }
  textarea.value=''
  updateWriteBtn()
  writeHint.textContent='Saved! ♥'
  if(typeof miniBurst==='function')miniBurst(saveNoteBtn,['♥','✦'],16)
  drawWall()
 }
 writeActions.append(saveNoteBtn,writeHint)
 writePanel.append(prompts,textarea,writeActions)
 section.append(writePanel)

 // Draw panel
 const drawPanel=ksEl('div','ks-panel'+(ksTab==='draw'?' active':''))
 const canvasWrap=ksEl('div','ks-canvas-wrap')
 const canvas=document.createElement('canvas')
 canvasWrap.append(canvas)
 const ctx=canvas.getContext('2d')
 let ink='#392340', brush=4, drawing=false, strokes=[], currentStroke=null, sized=false, stampKey=null

 function paintCanvas(){
  const w=canvas.width, h=canvas.height
  ctx.fillStyle='#fffaf2'
  ctx.fillRect(0,0,w,h)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  for(const st of strokes){
   if(st.sticker&&window.PIXEL_STICKERS?.[st.sticker]){
    const sp=window.PIXEL_STICKERS[st.sticker]
    const px=Math.max(2,Math.round(3*st.dpr))
    const ox=Math.round(st.x*w-(sp.w*px)/2)
    const oy=Math.round(st.y*h-(sp.h*px)/2)
    for(const [sx,sy,col] of sp.pts){
     ctx.fillStyle=col
     ctx.fillRect(ox+sx*px,oy+sy*px,px,px)
    }
    continue
   }
   if(!st.pts||!st.pts.length)continue
   ctx.strokeStyle=st.color
   ctx.fillStyle=st.color
   ctx.lineWidth=st.size*st.dpr
   if(st.pts.length===1){
    ctx.beginPath()
    ctx.arc(st.pts[0].x*w,st.pts[0].y*h,(st.size*st.dpr)/2,0,Math.PI*2)
    ctx.fill()
   }else{
    ctx.beginPath()
    ctx.moveTo(st.pts[0].x*w,st.pts[0].y*h)
    for(let i=1;i<st.pts.length;i++)ctx.lineTo(st.pts[i].x*w,st.pts[i].y*h)
    ctx.stroke()
   }
  }
 }
 function sizeCanvas(){
  const rect=canvasWrap.getBoundingClientRect()
  const cssW=Math.max(240,Math.floor(rect.width||320))
  const cssH=window.innerWidth<=760?230:260
  const dpr=Math.min(window.devicePixelRatio||1,2)
  canvas.width=Math.floor(cssW*dpr)
  canvas.height=Math.floor(cssH*dpr)
  canvas.style.height=cssH+'px'
  sized=true
  paintCanvas()
 }
 function pointFromEvent(e){
  const r=canvas.getBoundingClientRect()
  return {
   x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),
   y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))
  }
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!sized)sizeCanvas()
  e.preventDefault()
  const pt=pointFromEvent(e)
  const dpr=Math.min(window.devicePixelRatio||1,2)
  if(stampKey){
   strokes.push({sticker:stampKey,x:pt.x,y:pt.y,dpr})
   if(typeof window.playChime==='function')window.playChime('tap')
   updateDrawBtn()
   paintCanvas()
   return
  }
  try{canvas.setPointerCapture(e.pointerId)}catch{}
  drawing=true
  currentStroke={color:ink,size:brush,dpr,pts:[pt]}
  strokes.push(currentStroke)
  updateDrawBtn()
  paintCanvas()
 })
 canvas.addEventListener('pointermove',e=>{
  if(!drawing||!currentStroke)return
  e.preventDefault()
  currentStroke.pts.push(pointFromEvent(e))
  paintCanvas()
 })
 const endStroke=()=>{drawing=false;currentStroke=null}
 canvas.addEventListener('pointerup',endStroke)
 canvas.addEventListener('pointercancel',endStroke)

 const tools=ksEl('div','ks-tools')
 const colors=ksEl('div','ks-colors')
 const palette=['#392340','#e86f8c','#ff9db2','#8f6ad6','#5a9bd5','#e6a944']
 palette.forEach((col,i)=>{
  const sw=ksEl('button','ks-swatch'+(i===0?' active':''))
  sw.type='button'
  sw.style.background=col
  sw.ariaLabel='Ink color '+col
  sw.onclick=()=>{
   ink=col
   colors.querySelectorAll('.ks-swatch').forEach(b=>b.classList.toggle('active',b===sw))
  }
  colors.append(sw)
 })
 const sizes=ksEl('div','ks-sizes')
 for(const sz of [3,6,11]){
  const sb=ksEl('button','ks-size'+(sz===4||sz===3?' active':''))
  sb.type='button'
  sb.ariaLabel='Brush size '+sz
  const dot=ksEl('span')
  dot.style.width=Math.min(sz+4,16)+'px'
  dot.style.height=Math.min(sz+4,16)+'px'
  sb.onclick=()=>{
   brush=sz
   sizes.querySelectorAll('.ks-size').forEach(b=>b.classList.toggle('active',b===sb))
  }
  sb.append(dot)
  sizes.append(sb)
 }
 brush=3
 const drawBtns=ksEl('div')
 drawBtns.style.display='flex'
 drawBtns.style.gap='6px'
 const undoBtn=ksEl('button','ks-tool-btn','↶ Undo')
 undoBtn.type='button'
 undoBtn.onclick=()=>{strokes.pop();updateDrawBtn();paintCanvas()}
 const clearBtn=ksEl('button','ks-tool-btn','Clear')
 clearBtn.type='button'
 clearBtn.onclick=()=>{strokes=[];updateDrawBtn();paintCanvas()}
 drawBtns.append(undoBtn,clearBtn)
 tools.append(colors,sizes,drawBtns)

 const drawActions=ksEl('div','ks-actions')
 const saveDrawBtn=ksEl('button','ks-save','Save drawing 🎨')
 saveDrawBtn.type='button'
 saveDrawBtn.disabled=true
 const drawHint=ksEl('span','ks-hint','Use your finger or mouse to draw')
 const updateDrawBtn=()=>{saveDrawBtn.disabled=!strokes.length}
 saveDrawBtn.onclick=()=>{
  if(!strokes.length)return
  // Compact JPEG export keeps localStorage light
  const dataUrl=canvas.toDataURL('image/jpeg',0.78)
  const items=keepsakeStore.load()
  items.unshift({id:ksId(),type:'drawing',author:ksAuthor,image:dataUrl,ts:Date.now(),replies:[]})
  if(!keepsakeStore.save(items)){
   drawHint.textContent='Storage is full — delete an old item first.'
   return
  }
  strokes=[]
  updateDrawBtn()
  paintCanvas()
  drawHint.textContent='Drawing saved! ♥'
  if(typeof miniBurst==='function')miniBurst(saveDrawBtn,['🎨','♥','✦'],18)
  drawWall()
 }
 const stickerBar=ksEl('div','ks-sticker-bar')
 const sChoices=['ch12','teddy','ch7','ch13','ch8','ch14','ch1']
 const pickSticker=(key,btn)=>{
  if(stampKey===key){
   stampKey=null
   btn.classList.remove('active')
   drawHint.textContent='Drawing mode · finger or mouse'
  }else{
   stampKey=key
   stickerBar.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===btn))
   drawHint.textContent='Tap canvas to stamp sticker! (Tap again to draw)'
  }
 }
 if(window.drawSpriteCanvas){
  for(const key of sChoices){
   if(!window.PIXEL_STICKERS?.[key])continue
   const sb=ksEl('button')
   sb.type='button'
   sb.ariaLabel='Stamp '+key
   sb.append(window.drawSpriteCanvas(key,2))
   sb.onclick=()=>pickSticker(key,sb)
   stickerBar.append(sb)
  }
 }
 drawActions.append(saveDrawBtn,drawHint)
 drawPanel.append(canvasWrap,tools)
 if(stickerBar.children.length)drawPanel.append(stickerBar)
 drawPanel.append(drawActions)
 section.append(drawPanel)

 const onResize=()=>{
  if(!canvas.isConnected){window.removeEventListener('resize',onResize);return}
  if(ksTab==='draw')sizeCanvas()
 }
 window.addEventListener('resize',onResize)

 // Tab switch behavior
 const switchTab=tab=>{
  ksTab=tab
  tabWrite.classList.toggle('active',tab==='write')
  tabDraw.classList.toggle('active',tab==='draw')
  writePanel.classList.toggle('active',tab==='write')
  drawPanel.classList.toggle('active',tab==='draw')
  if(tab==='draw'&&!sized)sizeCanvas()
 }
 tabWrite.onclick=()=>switchTab('write')
 tabDraw.onclick=()=>switchTab('draw')

 // Saved wall
 const wall=ksEl('div','ks-wall')
 const wallHead=ksEl('div','ks-wall-head')
 const wallCount=ksEl('span','','Saved memories')
 const wallSync=ksEl('span','','Local saves · same device')
 wallHead.append(wallCount,wallSync)
 const list=ksEl('div','ks-list')
 wall.append(wallHead,list)
 section.append(wall)

 function drawWall(){
  const items=keepsakeStore.load()
  wallCount.textContent=items.length===1?'1 saved memory':`${items.length} saved memories`
  list.innerHTML=''
  if(!items.length){
   list.append(ksEl('div','ks-empty','Nothing here yet — write a sweet note or draw something cute above ♥'))
   return
  }
  for(const item of items){
   const card=ksEl('article','ks-card'+(item.author==='Me'?' from-me':''))
   const meta=ksEl('div','ks-meta')
   const who=ksEl('span')
   who.append(ksEl('span','ks-author',item.author==='Me'?'Me':'Viana'))
   who.append(document.createTextNode(ksTime(item.ts)))
   const del=ksEl('button','ks-del',ksConfirmDelete===item.id?'Confirm?':'Delete')
   del.type='button'
   del.onclick=()=>{
    if(ksConfirmDelete!==item.id){
     ksConfirmDelete=item.id
     drawWall()
     return
    }
    ksConfirmDelete=null
    const next=keepsakeStore.load().filter(x=>x.id!==item.id)
    keepsakeStore.save(next)
    drawWall()
   }
   meta.append(who,del)
   card.append(meta)

   if(item.type==='drawing'&&item.image){
    const img=document.createElement('img')
    img.className='ks-drawing'
    img.src=item.image
    img.alt='Drawing by '+item.author
    card.append(img)
   }else{
    card.append(ksEl('p','ks-text',item.text||''))
   }

   if(Array.isArray(item.replies)&&item.replies.length){
    const rWrap=ksEl('div','ks-replies')
    for(const rep of item.replies){
     const ri=ksEl('div','ks-reply-item')
     const rm=ksEl('div','ks-meta')
     const rwho=ksEl('span')
     rwho.append(ksEl('span','ks-author',rep.author==='Me'?'Me':'Viana'))
     rwho.append(document.createTextNode(ksTime(rep.ts)))
     rm.append(rwho)
     ri.append(rm,ksEl('span','',rep.text))
     rWrap.append(ri)
    }
    card.append(rWrap)
   }

   const foot=ksEl('div','ks-card-foot')
   const replyToggle=ksEl('button','ks-reply-toggle','↩ Reply')
   replyToggle.type='button'
   card.append(foot)
   foot.append(replyToggle)

   replyToggle.onclick=()=>{
    let form=card.querySelector('.ks-reply-form')
    if(form){form.remove();return}
    form=ksEl('form','ks-reply-form')
    const input=ksEl('input','ks-reply-input')
    input.type='text'
    input.maxLength=400
    input.placeholder=`Reply as ${ksAuthor}…`
    const send=ksEl('button','','Send')
    send.type='submit'
    form.onsubmit=e=>{
     e.preventDefault()
     const text=input.value.trim()
     if(!text)return
     const all=keepsakeStore.load()
     const target=all.find(x=>x.id===item.id)
     if(target){
      target.replies=Array.isArray(target.replies)?target.replies:[]
      target.replies.push({id:ksId(),author:ksAuthor,text,ts:Date.now()})
      keepsakeStore.save(all)
     }
     drawWall()
    }
    form.append(input,send)
    card.append(form)
    input.focus()
   }

   list.append(card)
  }
 }

 // Cute wax-seal cover once per visit before opening the keepsake journal
 const sealBroken=(()=>{try{return sessionStorage.getItem('viana_wax_broken')==='1'}catch{return false}})()
 if(!sealBroken&&window.drawSpriteCanvas){
  section.style.display='none'
  const gate=ksEl('section')
  gate.id='wax-gate'
  const btn=ksEl('button')
  btn.type='button'
  btn.append(window.drawSpriteCanvas('ch14',5))
  btn.append(ksEl('span','','Tap the wax seal to open our keepsake journal'))
  btn.onclick=()=>{
   try{sessionStorage.setItem('viana_wax_broken','1')}catch{}
   if(typeof window.playChime==='function')window.playChime('secret')
   if(typeof miniBurst==='function')miniBurst(btn,['♥','🌸','✨'],22)
   gate.remove()
   section.style.display=''
   if(ksTab==='draw'&&!sized)sizeCanvas()
  }
  gate.append(btn,ksEl('p','','Write a note, draw with cute stickers, and leave replies right here ♥'))
  document.body.insertBefore(gate,footer)
 }
 document.body.insertBefore(section,footer)
 if(ksTab==='draw')requestAnimationFrame(sizeCanvas)
 drawWall()
}
