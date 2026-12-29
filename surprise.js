// Post-Chapter-14 Surprise Finale:
// 1. Pixel-by-pixel sakura garden & cute teddies backdrop
// 2. Swipeable & zoomable photo gallery (all 46 photos from old_pic.zip) with gallery.mp3
// 3. Two short memory video clips (clip1.mp4 -> clip2.mp4)
// 4. Final surprise video (Google Drive) with Pause/Play and Turn-off-lights cinema mode

const SURPRISE_DRIVE_ID='1oherw5Qky68yZH9hRlHf4rev1x1lr4Rc'
const SURPRISE_DIRECT_MP4=''
const SURPRISE_CLIPS=['media/clip1.mp4','media/clip2.mp4']
const SURPRISE_CLOSURE_MP4='media/closure.mp4'
const OUTRO_TEXT='VINAY WILL RETURN , IN 2027 BLEEEE'
const GALLERY_BG_SONG='media/gallery.mp3'
const CLIPS_BG_SONG='media/bairan.mp3'
const SURPRISE_DRIVE_VIEW=`https://drive.google.com/file/d/${SURPRISE_DRIVE_ID}/view?usp=drivesdk`
const SURPRISE_DRIVE_PREVIEW=`https://drive.google.com/file/d/${SURPRISE_DRIVE_ID}/preview`

function syncSurpriseButton(n){
 const existing=document.querySelector('#surprise-cta')
 if(n!==13){
  if(existing)existing.remove()
  return
 }
 if(existing)return
 const nextBtn=document.querySelector('#next')
 if(!nextBtn)return
 const cta=document.createElement('button')
 cta.id='surprise-cta'
 cta.type='button'
 cta.textContent='✨ Wait… it’s not over yet →'
 cta.onclick=openSurprise
 nextBtn.insertAdjacentElement('afterend',cta)
}

function openSurprise(){
 if(document.querySelector('#surprise'))return
 // Pause chapter music cleanly so it doesn't clash with the gallery song or video
 if(typeof voice!=='undefined'&&!voice.paused){
  try{stopped=true;voice.pause();if(typeof label==='function')label()}catch{}
 }

 const photos=Array.isArray(window.SURPRISE_PHOTOS)?window.SURPRISE_PHOTOS:[]
 const overlay=document.createElement('div')
 overlay.id='surprise'
 overlay.className='phase-photos'
 overlay.setAttribute('role','dialog')
 overlay.setAttribute('aria-label','A final surprise for Viana')

 // Pixel-by-pixel backdrop canvas
 const data=window.SURPRISE_DATA
 const canvas=document.createElement('canvas')
 canvas.id='surprise-canvas'
 const cell=6
 if(data){canvas.width=data.w*cell;canvas.height=data.h*cell}
 overlay.append(canvas)

 // Continuous falling sakura, flowers & snow
 const fx=document.createElement('div')
 fx.id='surprise-fx'
 fx.setAttribute('aria-hidden','true')
 for(const [cls,count,glyph] of [['petal',18],['flower',9,'🌸'],['flower',5,'🌷'],['snow',18],['snow-g',6,'❄']]){
  for(let i=0;i<count;i++){
   const el=document.createElement('span')
   el.className='s-fx '+cls
   if(glyph)el.textContent=glyph
   const dur=(cls==='snow'?9:10)+Math.random()*7
   const size=cls==='snow'?(4+Math.random()*4)+'px':cls==='petal'?(10+Math.random()*6)+'px':(13+Math.random()*8)+'px'
   el.style.cssText=`--x:${(Math.random()*98).toFixed(1)}%;--s:${size};--d:${dur.toFixed(1)}s;--delay:-${(Math.random()*dur).toFixed(1)}s;--drift:${((Math.random()-.5)*110).toFixed(0)}px;--o:${(0.55+Math.random()*0.4).toFixed(2)}`
   fx.append(el)
  }
 }
 overlay.append(fx)

 // Cute floating teddies in bottom corners
 const teddyL=document.createElement('span')
 teddyL.className='s-teddy-float left';teddyL.setAttribute('aria-hidden','true');teddyL.textContent='🧸'
 const teddyR=document.createElement('span')
 teddyR.className='s-teddy-float right';teddyR.setAttribute('aria-hidden','true');teddyR.textContent='🧸'
 overlay.append(teddyL,teddyR)

 // Foreground container
 const inner=document.createElement('div')
 inner.className='s-inner'

 const teaser=document.createElement('div')
 teaser.className='s-teaser'
 const kicker=document.createElement('span')
 kicker.className='s-kicker'
 kicker.textContent='✦  One last thing  ✦'
 const title=document.createElement('h2')
 title.className='s-title'
 title.innerHTML='Wait… it’s <em>not over yet.</em>'
 const prog=document.createElement('div')
 prog.className='s-progress'
 const progTxt=document.createElement('span')
 progTxt.textContent='painting garden…'
 prog.append(progTxt)
 teaser.append(kicker,title,prog)

 // Dedicated optional background audio for the photo gallery
 const galleryAudio=GALLERY_BG_SONG?new Audio(GALLERY_BG_SONG):null
 if(galleryAudio){galleryAudio.loop=true;galleryAudio.volume=.75}
 let gMuted=false
 function playGallerySong(){
  if(galleryAudio&&!gMuted)galleryAudio.play().catch(()=>{})
 }
 function pauseGallerySong(reset=false){
  if(!galleryAudio)return
  try{
   galleryAudio.pause()
   if(reset&&galleryAudio.readyState>0)galleryAudio.currentTime=0
  }catch{}
 }

 // Dedicated background audio for the 2 memory video clips (Bairan)
 const clipsAudio=CLIPS_BG_SONG?new Audio(CLIPS_BG_SONG):null
 if(clipsAudio){clipsAudio.loop=true;clipsAudio.volume=.75}
 let cMuted=false
 function playClipsSong(){
  if(clipsAudio&&!cMuted)clipsAudio.play().catch(()=>{})
 }
 function pauseClipsSong(reset=false){
  if(!clipsAudio)return
  try{
   clipsAudio.pause()
   if(reset&&clipsAudio.readyState>0)clipsAudio.currentTime=0
  }catch{}
 }

 // --- PHASE 1: Swipeable & Zoomable Photo Gallery ---
 const photosPanel=document.createElement('div')
 photosPanel.className='s-panel s-photos-panel'

 let pIdx=0, zoom=1, panX=0, panY=0
 const viewport=document.createElement('div')
 viewport.className='sg-viewport'
 const img=document.createElement('img')
 img.className='sg-img'
 img.alt='Our memory'
 const countBadge=document.createElement('span')
 countBadge.className='sg-count'
 const zoomBadge=document.createElement('span')
 zoomBadge.className='sg-zoom-badge'
 zoomBadge.textContent='1×'
 const prevBtn=document.createElement('button')
 prevBtn.className='sg-arrow prev';prevBtn.type='button';prevBtn.ariaLabel='Previous photo';prevBtn.textContent='‹'
 const nextBtn=document.createElement('button')
 nextBtn.className='sg-arrow next';nextBtn.type='button';nextBtn.ariaLabel='Next photo';nextBtn.textContent='›'
 viewport.append(img,countBadge,zoomBadge,prevBtn,nextBtn)

 function applyTransform(dragging=false){
  img.classList.toggle('dragging',dragging)
  img.style.transform=`translate3d(${panX}px,${panY}px,0) scale(${zoom})`
  zoomBadge.textContent=`${zoom.toFixed(zoom%1?1:0)}×`
  viewport.classList.toggle('zoomed',zoom>1.02)
 }
 function setZoom(z){
  zoom=Math.min(4,Math.max(1,Math.round(z*10)/10))
  if(zoom<=1){panX=0;panY=0}
  applyTransform()
 }
 function clampPan(){
  const maxX=Math.max(0,(zoom-1)*viewport.clientWidth*0.48)
  const maxY=Math.max(0,(zoom-1)*viewport.clientHeight*0.48)
  panX=Math.min(maxX,Math.max(-maxX,panX))
  panY=Math.min(maxY,Math.max(-maxY,panY))
 }
 function preload(i){
  if(i>=0&&i<photos.length){const pre=new Image();pre.src=photos[i]}
 }
 // Gliding heart progress ribbon
 const ribbon=document.createElement('div');ribbon.className='sg-ribbon'
 const ribbonFill=document.createElement('div');ribbonFill.className='sg-ribbon-fill'
 const ribbonHeart=document.createElement('span');ribbonHeart.className='sg-ribbon-heart';ribbonHeart.textContent='♥'
 ribbon.append(ribbonFill,ribbonHeart)

 function showPhoto(i){
  if(!photos.length)return
  if(i>=photos.length){
   // Swiping right (or clicking next) past the last photo opens the memory clips!
   goClips(0)
   return
  }
  pIdx=Math.min(photos.length-1,Math.max(0,i))
  const isLast=pIdx===photos.length-1
  const pct=photos.length>1?(pIdx/(photos.length-1))*100:100
  ribbonFill.style.width=pct+'%'
  ribbonHeart.style.left=pct+'%'
  if(typeof window.showV2Toast==='function'){
   if(pIdx===9)window.showV2Toast('10 memories in… already smiling ♥','ch7')
   else if(pIdx===Math.floor(photos.length/2))window.showV2Toast('Halfway through our favorite years!','ch13')
   else if(isLast)window.showV2Toast('Last photo — swipe right for a surprise!','ch14')
  }
  img.src=photos[pIdx]
  img.alt=`Memory ${pIdx+1} of ${photos.length}`
  countBadge.textContent=`${pIdx+1} / ${photos.length}`
  prevBtn.disabled=pIdx===0
  nextBtn.disabled=false
  nextBtn.ariaLabel=isLast?'Swipe for surprise':'Next photo'
  nextBtn.textContent=isLast?'✨':'›'
  nextBtn.classList.toggle('surprise-next',isLast)
  // Hide any video button until she reaches the last photo — no spoilers!
  watchVideoBtn.style.display=isLast?'inline-flex':'none'
  watchVideoBtn.classList.toggle('glow',isLast)
  gHint.textContent=isLast?'✨ Swipe right for one last surprise →':'Swipe right for next · Swipe left for back · Double-tap or pinch to zoom'
  gHint.classList.toggle('surprise-cue',isLast)
  zoom=1;panX=0;panY=0;applyTransform()
  preload(pIdx+1);preload(pIdx-1)
 }

 prevBtn.onclick=()=>showPhoto(pIdx-1)
 nextBtn.onclick=()=>showPhoto(pIdx+1)

 // Touch/pointer swipe (user requested: swipe right = next, swipe left = back) + pinch zoom + pan
 const activePtrs=new Map()
 let swipeStartX=0, swipeStartY=0, panning=false, panStartX=0, panStartY=0, origPanX=0, origPanY=0
 let pinchStartDist=0, pinchStartZoom=1, lastTap=0

 function dist2(){
  const pts=[...activePtrs.values()]
  return Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)
 }

 viewport.addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return
  try{viewport.setPointerCapture(e.pointerId)}catch{}
  activePtrs.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(activePtrs.size===2){
   pinchStartDist=dist2()
   pinchStartZoom=zoom
   panning=false
   return
  }
  swipeStartX=e.clientX;swipeStartY=e.clientY
  panStartX=e.clientX;panStartY=e.clientY
  origPanX=panX;origPanY=panY
  panning=zoom>1.02
 })
 viewport.addEventListener('pointermove',e=>{
  if(!activePtrs.has(e.pointerId))return
  activePtrs.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(activePtrs.size===2&&pinchStartDist>0){
   zoom=Math.min(4,Math.max(1,(dist2()/pinchStartDist)*pinchStartZoom))
   clampPan()
   applyTransform(true)
   return
  }
  if(panning&&zoom>1.02){
   panX=origPanX+(e.clientX-panStartX)
   panY=origPanY+(e.clientY-panStartY)
   clampPan()
   applyTransform(true)
  }
 })
 function endPtr(e){
  if(!activePtrs.has(e.pointerId))return
  const wasSingle=activePtrs.size===1
  const dx=e.clientX-swipeStartX
  const dy=e.clientY-swipeStartY
  activePtrs.delete(e.pointerId)
  if(activePtrs.size<2)pinchStartDist=0
  if(wasSingle&&zoom<=1.02&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2){
   // Swipe right -> next, swipe left -> back (never treat a swipe as a tap)
   lastTap=0
   if(dx>0)showPhoto(pIdx+1)
   else showPhoto(pIdx-1)
  }else if(wasSingle&&Math.abs(dx)<10&&Math.abs(dy)<10){
   const now=Date.now()
   if(now-lastTap<280){setZoom(zoom>1.1?1:2.2);lastTap=0}
   else lastTap=now
  }
  if(activePtrs.size===0){panning=false;applyTransform(false)}
 }
 viewport.addEventListener('pointerup',endPtr)
 viewport.addEventListener('pointercancel',endPtr)
 viewport.addEventListener('wheel',e=>{
  e.preventDefault()
  setZoom(zoom+(e.deltaY<0?0.3:-0.3))
 },{passive:false})

 // Gallery toolbar
 const gBar=document.createElement('div')
 gBar.className='sg-bar'
 const zGrp=document.createElement('div')
 zGrp.className='sg-zoom-grp'
 const zOut=document.createElement('button');zOut.type='button';zOut.ariaLabel='Zoom out';zOut.textContent='−'
 const zReset=document.createElement('button');zReset.type='button';zReset.ariaLabel='Reset zoom';zReset.textContent='Reset'
 const zIn=document.createElement('button');zIn.type='button';zIn.ariaLabel='Zoom in';zIn.textContent='+'
 zOut.onclick=()=>setZoom(zoom-0.5)
 zReset.onclick=()=>setZoom(1)
 zIn.onclick=()=>setZoom(zoom+0.5)
 zGrp.append(zOut,zReset,zIn)

 const gMuteBtn=document.createElement('button')
 gMuteBtn.className='s-btn';gMuteBtn.type='button'
 gMuteBtn.textContent='♫ Mute'
 gMuteBtn.style.display=galleryAudio?'inline-flex':'none'
 gMuteBtn.onclick=()=>{
  gMuted=!gMuted
  gMuteBtn.textContent=gMuted?'♫ Play song':'♫ Mute'
  if(gMuted)pauseGallerySong();else playGallerySong()
 }

 const watchVideoBtn=document.createElement('button')
 watchVideoBtn.className='s-btn glow'
 watchVideoBtn.type='button'
 watchVideoBtn.textContent='✨ Open surprise →'
 watchVideoBtn.style.display='none'

 const backFromPhotosBtn=document.createElement('button')
 backFromPhotosBtn.className='s-btn';backFromPhotosBtn.type='button';backFromPhotosBtn.textContent='← Back'

 gBar.append(zGrp,gMuteBtn,watchVideoBtn,backFromPhotosBtn)
 const gHint=document.createElement('span')
 gHint.className='sg-hint'
 gHint.textContent='Swipe right for next · Swipe left for back · Double-tap or pinch to zoom'
 photosPanel.append(viewport,ribbon,gBar,gHint)

 // --- PHASE 2: Two Memory Video Clips (clip1.mp4 -> clip2.mp4) ---
 const clipsPanel=document.createElement('div')
 clipsPanel.className='s-panel s-clips-panel'

 const clipStage=document.createElement('div')
 clipStage.className='s-stage'
 const clipBadge=document.createElement('span')
 clipBadge.className='sg-count s-clip-badge'
 let clipIdx=0, clipVideoEl=null, clipPaused=false

 function unmountClip(){
  if(clipVideoEl){
   try{clipVideoEl.pause()}catch{}
   clipVideoEl.onended=null;clipVideoEl.onplay=null;clipVideoEl.onpause=null
   clipVideoEl.remove();clipVideoEl=null
  }
 }
 function syncClipLabels(){
  clipPlayBtn.textContent=clipPaused?'▶ Play':'❚❚ Pause'
  clipBadge.textContent=`Video ${clipIdx+1} / ${SURPRISE_CLIPS.length}`
  clipPrevBtn.textContent=clipIdx===0?'← Photos':'← Prev video'
  clipNextBtn.textContent=clipIdx<SURPRISE_CLIPS.length-1?'Next video →':'✨ Final video →'
  clipNextBtn.classList.toggle('glow',clipIdx===SURPRISE_CLIPS.length-1)
 }
 function loadClip(idx){
  unmountClip()
  clipIdx=Math.min(SURPRISE_CLIPS.length-1,Math.max(0,idx))
  clipPaused=false
  clipVideoEl=document.createElement('video')
  clipVideoEl.src=SURPRISE_CLIPS[clipIdx]
  clipVideoEl.autoplay=true
  clipVideoEl.controls=true
  clipVideoEl.playsInline=true
  clipVideoEl.muted=true // Keep clip audio muted so Bairan plays cleanly underneath
  clipVideoEl.onplay=()=>{clipPaused=false;syncClipLabels();playClipsSong()}
  clipVideoEl.onpause=()=>{clipPaused=true;syncClipLabels();pauseClipsSong(false)}
  clipVideoEl.onended=()=>{
   if(clipIdx<SURPRISE_CLIPS.length-1)loadClip(clipIdx+1)
   else goVideo()
  }
  clipStage.innerHTML=''
  clipStage.append(clipVideoEl,clipBadge)
  clipVideoEl.play().catch(()=>{clipPaused=true;syncClipLabels()})
  syncClipLabels()
 }

 const cControls=document.createElement('div')
 cControls.className='s-controls'
 const clipPlayBtn=document.createElement('button')
 clipPlayBtn.className='s-btn primary';clipPlayBtn.type='button';clipPlayBtn.textContent='❚❚ Pause'
 clipPlayBtn.onclick=()=>{
  if(!clipVideoEl)return
  if(clipVideoEl.paused)clipVideoEl.play().catch(()=>{})
  else clipVideoEl.pause()
 }
 const clipLightsBtn=document.createElement('button')
 clipLightsBtn.className='s-btn lights';clipLightsBtn.type='button';clipLightsBtn.textContent='💡 Turn off lights'
 const toggleLights=()=>{
  const off=overlay.classList.toggle('lights-off')
  const txt=off?'💡 Turn on lights':'💡 Turn off lights'
  lightsBtn.textContent=txt;lightsBtn.setAttribute('aria-pressed',off?'true':'false')
  clipLightsBtn.textContent=txt;clipLightsBtn.setAttribute('aria-pressed',off?'true':'false')
 }
 clipLightsBtn.onclick=toggleLights
 const clipPrevBtn=document.createElement('button')
 clipPrevBtn.className='s-btn';clipPrevBtn.type='button';clipPrevBtn.textContent='← Photos'
 clipPrevBtn.onclick=()=>{
  if(clipIdx>0)loadClip(clipIdx-1)
  else goPhotos()
 }
 const clipNextBtn=document.createElement('button')
 clipNextBtn.className='s-btn';clipNextBtn.type='button';clipNextBtn.textContent='Next video →'
 clipNextBtn.onclick=()=>{
  if(clipIdx<SURPRISE_CLIPS.length-1)loadClip(clipIdx+1)
  else goVideo()
 }
 const cMuteBtn=document.createElement('button')
 cMuteBtn.className='s-btn';cMuteBtn.type='button';cMuteBtn.textContent='♫ Mute'
 cMuteBtn.style.display=clipsAudio?'inline-flex':'none'
 cMuteBtn.onclick=()=>{
  cMuted=!cMuted
  cMuteBtn.textContent=cMuted?'♫ Play song':'♫ Mute'
  if(cMuted)pauseClipsSong(false);else if(!clipPaused)playClipsSong()
 }
 const backFromClipsBtn=document.createElement('button')
 backFromClipsBtn.className='s-btn';backFromClipsBtn.type='button';backFromClipsBtn.textContent='← Story'

 cControls.append(clipPlayBtn,cMuteBtn,clipLightsBtn,clipPrevBtn,clipNextBtn,backFromClipsBtn)
 const cNote=document.createElement('span')
 cNote.className='s-note'
 cNote.textContent='Next clip plays automatically when this one ends ♥'
 clipsPanel.append(clipStage,cControls,cNote)

 // --- PHASE 3: Our Final Surprise Video (Google Drive) ---
 const videoPanel=document.createElement('div')
 videoPanel.className='s-panel s-video-panel'

 const stage=document.createElement('div')
 stage.className='s-stage'
 let isPaused=false, videoEl=null, iframeEl=null, veil=null

 function unmountVideo(){
  if(videoEl){try{videoEl.pause()}catch{};videoEl.remove();videoEl=null}
  if(iframeEl){iframeEl.remove();iframeEl=null}
  if(veil){veil.remove();veil=null}
 }
 function mountVideo(){
  unmountVideo()
  isPaused=false
  if(SURPRISE_DIRECT_MP4){
   videoEl=document.createElement('video')
   videoEl.src=SURPRISE_DIRECT_MP4
   videoEl.autoplay=true;videoEl.controls=true;videoEl.playsInline=true
   videoEl.onplay=()=>{isPaused=false;syncPlayLabel()}
   videoEl.onpause=()=>{isPaused=true;syncPlayLabel()}
   videoEl.onended=()=>goOutro()
   stage.append(videoEl)
   videoEl.play().catch(()=>{})
  }else{
   iframeEl=document.createElement('iframe')
   iframeEl.src=SURPRISE_DRIVE_PREVIEW
   iframeEl.allow='autoplay; fullscreen; encrypted-media'
   iframeEl.allowFullscreen=true
   iframeEl.title='Our surprise video'
   stage.append(iframeEl)
  }
  syncPlayLabel()
 }

 const vControls=document.createElement('div')
 vControls.className='s-controls'
 const playBtn=document.createElement('button')
 playBtn.className='s-btn primary';playBtn.type='button';playBtn.textContent='❚❚ Pause'
 const syncPlayLabel=()=>{playBtn.textContent=isPaused?'▶ Play':'❚❚ Pause'}

 playBtn.onclick=()=>{
  if(videoEl){
   if(videoEl.paused)videoEl.play().catch(()=>{})
   else videoEl.pause()
   return
  }
  if(!isPaused){
   isPaused=true
   if(iframeEl){iframeEl.remove();iframeEl=null}
   veil=document.createElement('div')
   veil.className='s-paused-veil'
   const pMsg=document.createElement('span');pMsg.textContent='Video paused'
   const resumeBtn=document.createElement('button');resumeBtn.type='button';resumeBtn.textContent='▶ Play video'
   resumeBtn.onclick=()=>playBtn.click()
   veil.append(pMsg,resumeBtn)
   stage.append(veil)
  }else{
   if(veil){veil.remove();veil=null}
   mountVideo()
   return
  }
  syncPlayLabel()
 }

 const lightsBtn=document.createElement('button')
 lightsBtn.className='s-btn lights';lightsBtn.type='button';lightsBtn.textContent='💡 Turn off lights'
 lightsBtn.onclick=toggleLights

 const toClipsBtn=document.createElement('button')
 toClipsBtn.className='s-btn';toClipsBtn.type='button';toClipsBtn.textContent='← Videos'

 const driveLink=document.createElement('a')
 driveLink.className='s-btn';driveLink.href=SURPRISE_DRIVE_VIEW;driveLink.target='_blank';driveLink.rel='noopener';driveLink.textContent='Open in Drive ↗'

 const doneWatchingBtn=document.createElement('button')
 doneWatchingBtn.className='s-btn';doneWatchingBtn.type='button';doneWatchingBtn.textContent='Done watching →'
 doneWatchingBtn.onclick=()=>goOutro()

 const backFromVideoBtn=document.createElement('button')
 backFromVideoBtn.className='s-btn';backFromVideoBtn.type='button';backFromVideoBtn.textContent='← Story'

 vControls.append(playBtn,lightsBtn,doneWatchingBtn,toClipsBtn)
 if(!SURPRISE_DIRECT_MP4)vControls.append(driveLink)
 vControls.append(backFromVideoBtn)

 const vNote=document.createElement('span')
 vNote.className='s-note'
 vNote.textContent=SURPRISE_DIRECT_MP4?'Enjoy our video ♥':'When you finish watching, tap “Done watching →” ♥'

 videoPanel.append(stage,vControls,vNote)

 // --- PHASE 4: Blackout Post-Credits Text -> Closure Video ---
 const outroPanel=document.createElement('div')
 outroPanel.className='s-panel s-outro-panel'
 const outroTextEl=document.createElement('div')
 outroTextEl.className='s-outro-text'
 outroTextEl.setAttribute('aria-live','polite')
 const outroStage=document.createElement('div')
 outroStage.className='s-stage s-outro-stage'
 const outroBackBtn=document.createElement('button')
 outroBackBtn.className='s-btn s-outro-back';outroBackBtn.type='button';outroBackBtn.textContent='← Back to story'
 const replayAllBtn=document.createElement('button')
 replayAllBtn.className='s-btn s-outro-back';replayAllBtn.type='button';replayAllBtn.textContent='↺ Replay from the rose'
 replayAllBtn.onclick=()=>{
  try{sessionStorage.removeItem('viana_rose_intro_seen')}catch{}
  location.hash='#1'
  location.reload()
 }
 const outroBtns=document.createElement('div');outroBtns.className='s-controls'
 outroBtns.append(outroBackBtn,replayAllBtn)
 outroPanel.append(outroTextEl,outroStage,outroBtns)

 let outroTimer=0, outroVideoEl=null
 function unmountOutro(){
  clearTimeout(outroTimer)
  outroTimer=0
  if(outroVideoEl){try{outroVideoEl.pause()}catch{};outroVideoEl.remove();outroVideoEl=null}
  outroTextEl.textContent=''
  outroTextEl.classList.remove('hide')
  outroStage.classList.remove('show')
 }
 function playClosureVideo(){
  if(closed)return
  outroTextEl.classList.add('hide')
  outroStage.innerHTML=''
  outroVideoEl=document.createElement('video')
  outroVideoEl.src=SURPRISE_CLOSURE_MP4
  outroVideoEl.autoplay=true
  outroVideoEl.controls=true
  outroVideoEl.playsInline=true
  outroStage.append(outroVideoEl)
  outroStage.classList.add('show')
  outroVideoEl.play().catch(()=>{})
 }
 function typeOutro(){
  outroTextEl.textContent=''
  outroTextEl.classList.remove('hide')
  outroStage.classList.remove('show')
  const words=OUTRO_TEXT.split(' ')
  let wi=0, ci=0, built=''
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(reduced){
   outroTextEl.textContent=OUTRO_TEXT
   outroTimer=setTimeout(playClosureVideo,1200)
   return
  }
  const step=()=>{
   if(closed||!overlay.classList.contains('phase-outro'))return
   if(wi>=words.length){
    outroTimer=setTimeout(playClosureVideo,1100)
    return
   }
   const w=words[wi]
   if(ci<w.length){
    built+=w[ci]
    ci++
    outroTextEl.textContent=built
    outroTimer=setTimeout(step,105)
   }else{
    wi++
    ci=0
    if(wi<words.length){
     built+=' '
     outroTextEl.textContent=built
     outroTimer=setTimeout(step,320)
    }else{
     outroTimer=setTimeout(playClosureVideo,1100)
    }
   }
  }
  outroTimer=setTimeout(step,650)
 }

 // Phase switchers
 function goClips(startAt=0){
  pauseGallerySong(true)
  unmountOutro()
  unmountVideo()
  overlay.classList.remove('lights-off','phase-photos','phase-video','phase-outro')
  overlay.classList.add('phase-clips')
  title.innerHTML='Little <em>moments.</em>'
  kicker.textContent='✦  Before the finale  ✦'
  playClipsSong()
  loadClip(startAt)
 }
 function goVideo(){
  pauseGallerySong(true)
  pauseClipsSong(true)
  unmountOutro()
  unmountClip()
  overlay.classList.remove('phase-photos','phase-clips','phase-outro')
  overlay.classList.add('phase-video')
  title.innerHTML='For <em>us.</em>'
  kicker.textContent='✦  Our video  ✦'
  mountVideo()
 }
 function goOutro(){
  pauseGallerySong(true)
  pauseClipsSong(true)
  unmountClip()
  unmountVideo()
  overlay.classList.remove('phase-photos','phase-clips','phase-video')
  overlay.classList.add('lights-off','phase-outro')
  typeOutro()
 }
 function goPhotos(){
  pauseClipsSong(true)
  unmountOutro()
  unmountClip()
  unmountVideo()
  overlay.classList.remove('lights-off','phase-clips','phase-video','phase-outro')
  overlay.classList.add('phase-photos')
  lightsBtn.textContent='💡 Turn off lights'
  clipLightsBtn.textContent='💡 Turn off lights'
  title.innerHTML='Through <em>the years.</em>'
  kicker.textContent='✦  Our memories  ✦'
  playGallerySong()
 }
 watchVideoBtn.onclick=()=>goClips(0)
 toClipsBtn.onclick=()=>goClips(SURPRISE_CLIPS.length-1)

 inner.append(teaser,photosPanel,clipsPanel,videoPanel,outroPanel)
 overlay.append(inner)
 document.body.append(overlay)

 // Keyboard arrows for photo gallery while open
 const onKey=e=>{
  if(!overlay.classList.contains('ready')||!overlay.classList.contains('phase-photos'))return
  if(e.key==='ArrowRight')showPhoto(pIdx+1)
  if(e.key==='ArrowLeft')showPhoto(pIdx-1)
  if(e.key==='+'||e.key==='=')setZoom(zoom+0.5)
  if(e.key==='-')setZoom(zoom-0.5)
  if(e.key==='0')setZoom(1)
 }
 document.addEventListener('keydown',onKey)

 // Pixel-by-pixel backdrop reveal (~2.6s), then open photos (or straight to video if no photos)
 let loopId=0, closed=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

 function revealFirst(){
  if(closed)return
  overlay.classList.add('ready')
  if(photos.length){
   showPhoto(0)
   title.innerHTML='Through <em>the years.</em>'
   kicker.textContent='✦  Our memories  ✦'
   playGallerySong()
  }else{
   goVideo()
  }
 }

 if(data&&data.pixels?.length){
  const ctx=canvas.getContext('2d')
  const {palette,pixels}=data
  const total=pixels.length
  const drawPx=i=>{
   const [x,y,ci]=pixels[i]
   ctx.fillStyle=palette[ci]
   ctx.fillRect(x*cell,y*cell,cell,cell)
  }
  if(reduced){
   for(let i=0;i<total;i++)drawPx(i)
   revealFirst()
  }else{
   const startTime=Date.now()
   const dur=2600
   let drawn=0
   const tick=()=>{
    if(closed)return
    const t=Math.min(1,(Date.now()-startTime)/dur)
    const target=Math.floor(t*total)
    while(drawn<target){drawPx(drawn);drawn++}
    progTxt.textContent=drawn<total?`painting garden… ${drawn} / ${total} px`:'ready ♥'
    if(drawn>=total){
     clearInterval(loopId)
     setTimeout(revealFirst,240)
    }
   }
   tick()
   loopId=setInterval(tick,20)
  }
 }else{
  revealFirst()
 }

 function close(){
  if(closed)return
  closed=true
  clearInterval(loopId)
  document.removeEventListener('keydown',onKey)
  pauseGallerySong(true)
  pauseClipsSong(true)
  unmountOutro()
  unmountClip()
  unmountVideo()
  overlay.style.opacity='0'
  setTimeout(()=>overlay.remove(),480)
 }
 backFromPhotosBtn.onclick=close
 backFromClipsBtn.onclick=close
 backFromVideoBtn.onclick=close
 outroBackBtn.onclick=close
}
