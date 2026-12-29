const $=s=>document.querySelector(s), modal=$('dialog'), art=$('#art')
function cat(x,y,color,flip){
return `<g transform="translate(${x} ${y}) scale(${flip} 1)" stroke="#44314e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="${color}">
<path d="M-50 120 Q-130 152 -119 98 Q-113 81 -101 97 Q-98 123 -45 92"/>
<path d="M-61 46 Q-112 153 -32 140 L49 140 Q90 140 60 45"/>
<ellipse cy="102" rx="38" ry="36" fill="#fff8ed" stroke="none"/>
<path d="M-82 -22 Q-84 -98 -67 -87 L-28 -56 Q0 -62 32 -54 L70 -83 Q83 -88 82 -16 C109 95 -108 89 -82 -22"/>
<path fill="#efa2a4" stroke="none" d="M-69 -35 L-68 -70 L-45 -49 M48 -47 L69 -67 L70 -33"/>
<g fill="#f3979c" stroke="none"><ellipse cx="-46" cy="20" rx="14" ry="8"/><ellipse cx="53" cy="20" rx="14" ry="8"/></g>
<path fill="none" d="M-40 6 q9 12 18 0 M30 6 q9 12 18 0 M-5 18 q5 8 10 0 q5 8 10 0 M-57 125 q18 -20 32 0 M24 125 q18 -20 32 0"/>
</g>`}
function scene(n){
let heart=['♥','✦','♡','♫'][n%4]
return `<button id="hug" aria-label="Give the cats a hug"><svg viewBox="0 0 600 530">
<defs><linearGradient id="cloud" x2="0" y2="1"><stop stop-color="#fff6ec"/><stop offset="1" stop-color="#ceafde"/></linearGradient><radialGradient id="halo"><stop stop-color="#ffc877" stop-opacity=".5"/><stop offset="1" stop-color="#ffd480" stop-opacity="0"/></radialGradient></defs>
<circle cx="310" cy="243" r="325" fill="url(#halo)"/>
<path d="M400 58 A218 218 0 1 0 506 322 A184 184 0 0 1 400 58" fill="#ffdc91" stroke="#fff2bc" stroke-width="8"/>
<g fill="#fff1b9" font-size="52"><text x="49" y="171">✦</text><text x="448" y="152">✦</text><text x="511" y="243">✧</text><text x="174" y="61" font-size="26">✧</text></g>
<path fill="url(#cloud)" d="M70 432 C-23 424 2 332 81 350 Q100 279 180 338 Q348 297 430 356 C481 282 543 332 539 365 C620 353 607 448 521 444 Q454 522 372 471 Q285 549 196 475 Q105 506 70 432"/>
${cat(218,259,'#f8af78',1)}${cat(380,261,'#fff1dc',-1)}
<text x="300" y="169" text-anchor="middle" fill="#ff899e" stroke="#fff3df" stroke-width="2" font-size="70">${heart}</text>
<path d="M95 426 Q117 381 173 414 Q215 369 263 416 M349 441 Q404 385 441 421 Q475 392 503 416" stroke="#fff9ef" fill="none" stroke-width="8" stroke-linecap="round"/>
<text x="303" y="479" font-size="26" fill="#986eac" text-anchor="middle">✦　♡　✦</text></svg></button>`
}
function burst(el){
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return
const r=el.getBoundingClientRect()
for(let i=0;i<16;i++){
const h=document.createElement('b')
h.textContent=i%2?'♥':'✦'
h.style.cssText='position:fixed;pointer-events:none;color:#ffbace;font-size:24px;left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px'
document.body.append(h)
h.animate([{},{transform:'translate('+(Math.random()-.5)*280+'px,-'+(80+Math.random()*210)+'px)',opacity:0}],900).onfinish=()=>h.remove()
}}
let current=0
function jump(i){modal.close();location.hash=i+1}
pages.forEach(([title],i)=>{
for(const parent of [modal,$('#dots')]){
const btn=document.createElement('button')
btn.ariaLabel=title
if(parent===modal)btn.textContent=String(i+1).padStart(2,'0')+'　'+title
btn.onclick=()=>jump(i)
parent.append(btn)
}})
for(let i=0;i<115;i++)$('#sky').insertAdjacentHTML('beforeend',`<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;font-size:${i%8?9:18}px;animation-delay:-${Math.random()*5}s">${i%8?'·':'✦'}</i>`)
function render(){
let n=Number(location.hash.slice(1))-1
current=n=Number.isInteger(n)&&pages[n]?n:0
const [title,verse,photo]=pages[n]
$('small').textContent=n?'CHAPTER '+String(n+1).padStart(2,'0'):'✦　 MIDNIGHT · 2027'
$('h1').textContent=title
if(!n)$('h1').insertAdjacentHTML('beforeend','<br><em>Shorty.</em>')
$('p').textContent=verse.replaceAll('/','\n')
$('#next').textContent=n===13?'Read again  ↺':n?'Next chapter　 →':'Begin our story　 →'
$('#back').disabled=!n
$('#back').style.opacity=n?1:.35
$('#count').textContent=String(n+1).padStart(2,'0')+' / 14'
Array.from($('#dots').children).forEach((b,i)=>b.className=i===n?'here':'')
memory(n,scene(n)); soundtrack(n)
if(n===11){
art.insertAdjacentHTML('beforeend','<div id="seven"></div><span aria-live="polite" id="hint">Light seven stars for BTS</span>')
for(const name of ['RM','Jin','SUGA','j-hope','Jimin','V','Jung Kook']){
const star=document.createElement('button')
star.textContent='☆'
star.ariaLabel=name
star.onclick=()=>{
star.className='lit';star.textContent='★';burst(star)
$('#hint').textContent=$('#seven').querySelectorAll('.lit').length===7?'Seven lights, one purple sky 💜':name+' 💜'
}
$('#seven').append(star)
}}
if(typeof enhancePage==='function')enhancePage(n)
if(typeof renderKeepsake==='function')renderKeepsake(n)
if(typeof syncSurpriseButton==='function')syncSurpriseButton(n)
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('main').animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],380)
scrollTo(0,0)
}
$('#menu').onclick=()=>modal.showModal()
$('#next').onclick=()=>jump((current+1)%14)
$('#back').onclick=()=>jump(current-1)
onhashchange=render
onkeydown=e=>{
const t=e.target
if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName)||t?.isContentEditable)return
if(document.querySelector('#surprise'))return
if(!modal.open&&!picker.open){
if(e.key==='ArrowRight')$('#next').click()
if(e.key==='ArrowLeft')$('#back').click()
}}
render()
