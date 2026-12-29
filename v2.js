// v2 Cozy Dreamy Scrapbook Engine:
// - Pixel sticker renderer + Heart-Sticker Passport & Love Coupons
// - Soft Web Audio music-box chimes (toggleable)
// - Live 2D ambient canvas (floating lanterns, purple aurora, fireworks, bokeh, tap trail)
// - 3D flip-card polaroids with secret handwritten backs
// - Spinning vinyl player decoration & hidden Easter eggs

const PASSPORT_KEY = 'viana_passport_v2'
const SFX_KEY = 'viana_sfx_v2'

const STICKER_META = [
    ['ch1', '2027 Sparks'],
    ['ch2', 'First Hello'],
    ['ch3', 'Saved Seat'],
    ['ch4', 'Admit Two'],
    ['ch5', 'Tiffin Love'],
    ['ch6', '4:30 Forever'],
    ['ch7', 'Pink Ribbon'],
    ['ch8', 'The Ring'],
    ['ch9', 'Last Bite'],
    ['ch10', 'Team of Two'],
    ['ch11', 'Hot Pot Duel'],
    ['ch12', 'I Purple You'],
    ['ch13', 'Japan Leaf'],
    ['ch14', 'Seven Lives']
]

const SECRET_BACK_NOTES = [
    'Countdown to 2027 with my favorite person ♥',
    'I still remember smiling at that very first message.',
    'Every Day is better when Im you.',
    'Too shy to look at you… still fell completely.',
    'Thank you for caring about me every single morning.',
    'Five more minutes turned into wanting a lifetime.',
    'Roses tied in pink, and my whole heart with them.',
    'My favorite ring, on my favorite ride home.',
    'Laughing through mouthfuls — I’d always give you the last bite.',
    'Best teammate in hackathons, and in life.',
    '100% demanding a hot pot rematch next trip!',
    'One day: purple ocean, front row, watching you cheer for Jimin 💜',
    'I’ll press every single red maple leaf you stop for.',
    'In all seven lives, I still pick you. Always.'
]

const COUPONS = [
    { need: 3, title: 'Unlimited 4:30 Dates', desc: 'Good for burgers, fries & five more minutes forever.' },
    { need: 6, title: 'Hot Pot Rematch', desc: 'Next chilly night trip — loser buys dessert!' },
    { need: 10, title: 'Autumn in Japan', desc: 'Red maples, warm lanterns & zero rushing.' },
    { need: 14, title: 'Front-Row BTS Someday', desc: 'Standing right beside you under a purple sky 💜' }
]

// Helper to draw any Python pixel sprite onto a crisp <canvas>
function drawSpriteCanvas(key, scale = 3) {
    const sp = window.PIXEL_STICKERS?.[key]
    const cv = document.createElement('canvas')
    if (!sp) { cv.width = cv.height = 12 * scale; return cv }
    cv.width = sp.w * scale
    cv.height = sp.h * scale
    const ctx = cv.getContext('2d')
    for (const [x, y, col] of sp.pts) {
        ctx.fillStyle = col
        ctx.fillRect(x * scale, y * scale, scale, scale)
    }
    return cv
}

// --- Passport state ---
function getUnlocked() {
    try {
        const arr = JSON.parse(localStorage.getItem(PASSPORT_KEY) || '[]')
        return new Set(Array.isArray(arr) ? arr : [])
    } catch { return new Set() }
}
function saveUnlocked(set) {
    try { localStorage.setItem(PASSPORT_KEY, JSON.stringify([...set])) } catch { }
}
let toastTimer = 0
function showV2Toast(text, spriteKey) {
    let t = document.querySelector('#v2-toast')
    if (!t) {
        t = document.createElement('div')
        t.id = 'v2-toast'
        document.body.append(t)
    }
    t.innerHTML = ''
    if (spriteKey && window.PIXEL_STICKERS?.[spriteKey]) t.append(drawSpriteCanvas(spriteKey, 2))
    const sp = document.createElement('span')
    sp.textContent = text
    t.append(sp)
    t.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => t.classList.remove('show'), 2700)
}
function unlockSticker(n, customMsg) {
    const key = 'ch' + (n + 1)
    const set = getUnlocked()
    const isNew = !set.has(key)
    if (isNew) {
        set.add(key)
        saveUnlocked(set)
        updatePassportFab()
        playChime('unlock')
        const meta = STICKER_META[n]
        showV2Toast(customMsg || `Sticker unlocked: ${meta ? meta[1] : 'Memory'}! (${set.size}/14)`, key)
    } else if (customMsg) {
        showV2Toast(customMsg, key)
    }
}
function updatePassportFab() {
    const fab = document.querySelector('#passport-fab')
    if (!fab) return
    const count = getUnlocked().size
    fab.textContent = `💌 ${count}/14`
    fab.classList.remove('pop')
    void fab.offsetWidth
    fab.classList.add('pop')
}

// --- Optional gentle Web Audio music-box chimes ---
let sfxOn = true
try { sfxOn = localStorage.getItem(SFX_KEY) !== '0' } catch { }
let audioCtx = null
function playChime(type = 'tap') {
    if (!sfxOn) return
    try {
        const AC = window.AudioContext || window.webkitAudioContext
        if (!AC) return
        if (!audioCtx) audioCtx = new AC()
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => { })
        const now = audioCtx.currentTime
        const notes = type === 'unlock' ? [523.25, 659.25, 783.99, 1046.5] : type === 'secret' ? [659.25, 880, 1046.5] : [783.99]
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator()
            const gain = audioCtx.createGain()
            osc.type = 'sine'
            osc.frequency.value = freq
            gain.gain.setValueAtTime(0.0001, now + i * 0.075)
            gain.gain.exponentialRampToValueAtTime(0.045, now + i * 0.075 + 0.02)
            gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.075 + 0.42)
            osc.connect(gain); gain.connect(audioCtx.destination)
            osc.start(now + i * 0.075); osc.stop(now + i * 0.075 + 0.45)
        })
    } catch { }
}

// --- Upgrade #player with spinning vinyl & dancing equalizer ---
; (function decoratePlayer() {
    const player = document.querySelector('#player')
    if (!player || player.querySelector('.v2-vinyl')) return
    const vinyl = document.createElement('span')
    vinyl.className = 'v2-vinyl'; vinyl.setAttribute('aria-hidden', 'true')
    const eq = document.createElement('span')
    eq.className = 'v2-eq'; eq.setAttribute('aria-hidden', 'true')
    eq.innerHTML = '<span></span><span></span><span></span>'
    player.prepend(vinyl, eq)
    if (typeof voice !== 'undefined') {
        const syncPlaying = () => player.classList.toggle('playing', !voice.paused)
        voice.addEventListener('play', syncPlaying)
        voice.addEventListener('playing', syncPlaying)
        voice.addEventListener('pause', syncPlaying)
        syncPlaying()
    }
})()

    // --- Floating Passport & SFX buttons + Chapters/Stickers dual-tab modal ---
    ; (function initChrome() {
        const dock = document.createElement('div')
        dock.id = 'v2-dock'
        const fab = document.createElement('button')
        fab.id = 'passport-fab'; fab.type = 'button'; fab.ariaLabel = 'Open sticker passport'
        updatePassportFab()

        const sfxBtn = document.createElement('button')
        sfxBtn.id = 'sfx-toggle'; sfxBtn.type = 'button'
        const syncSfx = () => {
            sfxBtn.textContent = sfxOn ? '🔔' : '🔕'
            sfxBtn.title = sfxOn ? 'Mute cute sound chimes' : 'Enable cute sound chimes'
            sfxBtn.ariaLabel = sfxBtn.title
        }
        syncSfx()
        sfxBtn.onclick = () => {
            sfxOn = !sfxOn
            try { localStorage.setItem(SFX_KEY, sfxOn ? '1' : '0') } catch { }
            syncSfx()
            if (sfxOn) playChime('tap')
        }
        dock.append(sfxBtn, fab)
        const footerEl = document.querySelector('footer')
        if (footerEl) document.body.insertBefore(dock, footerEl)
        else document.body.append(dock)
        updatePassportFab()

        // Enhance Chapters <dialog> with a Stickers & Coupons tab
        const dlg = document.querySelector('dialog')
        if (dlg && !dlg.querySelector('.dlg-tabs')) {
            const closeBtn = dlg.firstElementChild
            const tabs = document.createElement('div')
            tabs.className = 'dlg-tabs'
            const tCh = document.createElement('button'); tCh.type = 'button'; tCh.className = 'active'; tCh.textContent = '☰ Chapters'
            const tSt = document.createElement('button'); tSt.type = 'button'; tSt.textContent = '💌 Stickers'
            tabs.append(tCh, tSt)
            const stPanel = document.createElement('div')
            stPanel.style.display = 'none'

            function renderStickers() {
                const set = getUnlocked()
                stPanel.innerHTML = ''
                const grid = document.createElement('div')
                grid.className = 'stk-grid'
                STICKER_META.forEach(([key, name], i) => {
                    const cell = document.createElement('button')
                    cell.type = 'button'
                    cell.className = 'stk-cell' + (set.has(key) ? ' unlocked' : '')
                    cell.append(drawSpriteCanvas(key, 3))
                    const lbl = document.createElement('span')
                    lbl.textContent = set.has(key) ? name : `Ch ${i + 1}`
                    cell.append(lbl)
                    cell.onclick = () => { dlg.close(); jump(i) }
                    grid.append(cell)
                })
                stPanel.append(grid)
                const cList = document.createElement('div')
                cList.className = 'coupon-list'
                for (const c of COUPONS) {
                    const open = set.size >= c.need
                    const card = document.createElement('div')
                    card.className = 'coupon-card' + (open ? '' : ' locked')
                    card.innerHTML = `<div><b>${open ? '🎁 ' + c.title : `🔒 ${c.need} stickers to unlock`}</b><span>${open ? c.desc : 'Play chapter games to collect more!'}</span></div><span>${open ? '✓' : `${set.size}/${c.need}`}</span>`
                    cList.append(card)
                }
                stPanel.append(cList)
            }

            function showTab(mode) {
                const chButtons = [...dlg.children].filter(el => el !== closeBtn && el !== tabs && el !== stPanel)
                tCh.classList.toggle('active', mode === 'ch')
                tSt.classList.toggle('active', mode === 'st')
                chButtons.forEach(el => el.style.display = mode === 'ch' ? '' : 'none')
                stPanel.style.display = mode === 'st' ? 'block' : 'none'
                if (mode === 'st') renderStickers()
            }
            tCh.onclick = () => showTab('ch')
            tSt.onclick = () => showTab('st')
            closeBtn.insertAdjacentElement('afterend', tabs)
            dlg.append(stPanel)
            fab.onclick = () => { dlg.showModal(); showTab('st') }
        }

        // Hidden Easter Egg: Tap "☾ Viana" 3 times!
        const brand = document.querySelector('header>span')
        if (brand) {
            brand.style.cursor = 'pointer'
            let taps = 0, tapReset = 0
            brand.onclick = () => {
                taps++
                clearTimeout(tapReset)
                tapReset = setTimeout(() => taps = 0, 1200)
                if (taps >= 3) {
                    taps = 0
                    playChime('secret')
                    showV2Toast('Secret found: Still smiling at my phone since day 1 ♥', 'ch12')
                    if (typeof miniBurst === 'function') miniBurst(brand, ['♥', '💜', '✦'], 20)
                }
            }
        }
    })()

// --- Live 2D Ambient Canvas (lanterns, bokeh, sparkles, fireworks, tap trail) ---
const fxCanvas = document.createElement('canvas')
fxCanvas.id = 'fx2d'
fxCanvas.setAttribute('aria-hidden', 'true')
document.body.prepend(fxCanvas)
const fxCtx = fxCanvas.getContext('2d')
let fxW = 0, fxH = 0, fxPage = 0, fxParticles = [], fxSparks = [], fxLanterns = [], fxOcean = false

function sizeFx() {
    fxW = fxCanvas.width = window.innerWidth
    fxH = fxCanvas.height = window.innerHeight
}
sizeFx()
window.addEventListener('resize', sizeFx)

function seedFx(n) {
    fxPage = n
    fxLanterns = []
    fxParticles = []
    fxOcean = false
    if (n === 12) {
        // Warm floating Japanese paper lanterns
        for (let i = 0; i < 9; i++) {
            fxLanterns.push({
                x: Math.random() * fxW,
                y: Math.random() * fxH,
                r: 10 + Math.random() * 12,
                vy: 0.22 + Math.random() * 0.32,
                sway: Math.random() * Math.PI * 2
            })
        }
    } else if (n === 7) {
        // Dreamy evening rickshaw streetlamp bokeh
        for (let i = 0; i < 14; i++) {
            fxParticles.push({
                x: Math.random() * fxW,
                y: fxH * 0.2 + Math.random() * fxH * 0.7,
                r: 8 + Math.random() * 22,
                vx: -0.35 - Math.random() * 0.45,
                col: i % 2 ? 'rgba(255,220,150,0.09)' : 'rgba(255,180,210,0.08)'
            })
        }
    } else if (n === 6) {
        // Soft rose bokeh
        for (let i = 0; i < 12; i++) {
            fxParticles.push({
                x: Math.random() * fxW,
                y: Math.random() * fxH,
                r: 10 + Math.random() * 24,
                vx: (Math.random() - 0.5) * 0.22,
                vy: -0.12 - Math.random() * 0.18,
                col: 'rgba(255,166,204,0.09)'
            })
        }
    }
}

function launchFirework2D(cx, cy) {
    const colors = ['#ffd4e5', '#ffe89e', '#d7b5ff', '#fff7eb', '#ff9eb9']
    for (let i = 0; i < 28; i++) {
        const a = (Math.PI * 2 * i) / 28 + (Math.random() - .5) * .2
        const spd = 1.8 + Math.random() * 3.4
        fxSparks.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, decay: 0.015 + Math.random() * 0.01, col: colors[i % colors.length], sz: 2.2 + Math.random() * 2 })
    }
}
window.launchFirework2D = launchFirework2D

// Subtle tap sparkle trail anywhere on screen
document.addEventListener('pointerdown', e => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cols = ['#ffd4e5', '#ffe5a8', '#dfc2ff', '#fff8eb']
    for (let i = 0; i < 5; i++) {
        fxSparks.push({
            x: e.clientX + (Math.random() - .5) * 10,
            y: e.clientY + (Math.random() - .5) * 10,
            vx: (Math.random() - .5) * 1.4,
            vy: -0.6 - Math.random() * 1.4,
            life: 0.9,
            decay: 0.028 + Math.random() * 0.012,
            col: cols[i % 4],
            sz: 2 + Math.random() * 1.8
        })
    }
}, { passive: true })

let fxT = 0
function loopFx() {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fxT += 0.016
        fxCtx.clearRect(0, 0, fxW, fxH)

        // Ch 12 Purple Ocean Wave when all 7 BTS stars are lit
        if (fxPage === 11 && fxOcean) {
            const grad = fxCtx.createLinearGradient(0, fxH * 0.55, 0, fxH)
            grad.addColorStop(0, 'rgba(195,120,255,0)')
            grad.addColorStop(1, 'rgba(195,120,255,0.28)')
            fxCtx.fillStyle = grad
            fxCtx.beginPath()
            fxCtx.moveTo(0, fxH)
            for (let x = 0; x <= fxW; x += 24) {
                const y = fxH * 0.72 + Math.sin(x * 0.015 + fxT * 2.2) * 20 + Math.cos(x * 0.028 - fxT * 1.4) * 10
                fxCtx.lineTo(x, y)
            }
            fxCtx.lineTo(fxW, fxH); fxCtx.closePath(); fxCtx.fill()
        }

        // Ch 13 floating paper lanterns
        for (const l of fxLanterns) {
            l.y -= l.vy
            const lx = l.x + Math.sin(fxT + l.sway) * 10
            if (l.y < -40) { l.y = fxH + 30; l.x = Math.random() * fxW }
            const g = fxCtx.createRadialGradient(lx, l.y, 2, lx, l.y, l.r * 2.4)
            g.addColorStop(0, 'rgba(255,220,148,0.45)')
            g.addColorStop(0.5, 'rgba(255,150,95,0.16)')
            g.addColorStop(1, 'rgba(255,150,95,0)')
            fxCtx.fillStyle = g
            fxCtx.beginPath(); fxCtx.arc(lx, l.y, l.r * 2.4, 0, Math.PI * 2); fxCtx.fill()
            fxCtx.fillStyle = 'rgba(255,214,142,0.82)'
            fxCtx.beginPath(); fxCtx.roundRect(lx - l.r * 0.55, l.y - l.r * 0.7, l.r * 1.1, l.r * 1.4, 4); fxCtx.fill()
        }

        // Bokeh orbs (Ch 7, Ch 8)
        for (const p of fxParticles) {
            p.x += (p.vx || 0); p.y += (p.vy || 0)
            if (p.x < -40) p.x = fxW + 40
            if (p.x > fxW + 40) p.x = -40
            if (p.y < -40) p.y = fxH + 40
            fxCtx.fillStyle = p.col
            fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); fxCtx.fill()
        }

        // Fireworks & tap sparkle sparks
        for (let i = fxSparks.length - 1; i >= 0; i--) {
            const s = fxSparks[i]
            s.x += s.vx; s.y += s.vy; s.vy += 0.035; s.life -= s.decay
            if (s.life <= 0) { fxSparks.splice(i, 1); continue }
            fxCtx.globalAlpha = Math.max(0, s.life)
            fxCtx.fillStyle = s.col
            fxCtx.beginPath(); fxCtx.arc(s.x, s.y, s.sz, 0, Math.PI * 2); fxCtx.fill()
        }
        fxCtx.globalAlpha = 1
    }
    requestAnimationFrame(loopFx)
}
loopFx()

// --- 3D Flip-Card Polaroid Wrapper (adds secret note behind photo pages!) ---
function attachFlipPolaroid(n) {
    const hug = document.querySelector('#hug')
    if (!hug || !pages[n]?.[2]) return
    if (hug.closest('.polaroid-wrap')) return

    const wrap = document.createElement('div')
    wrap.className = 'polaroid-wrap'
    const inner = document.createElement('div')
    inner.className = 'polaroid-inner'
    const front = document.createElement('div')
    front.className = 'polaroid-front'
    const back = document.createElement('div')
    back.className = 'polaroid-back'
    const sm = document.createElement('small')
    sm.textContent = `Secret note · Ch ${String(n + 1).padStart(2, '0')}`
    const msg = document.createElement('p')
    msg.textContent = SECRET_BACK_NOTES[n] || 'Always you ♥'
    const sticker = drawSpriteCanvas('ch' + (n + 1), 4)
    back.append(sm, msg, sticker)

    hug.parentNode.insertBefore(wrap, hug)
    front.append(hug)
    inner.append(front, back)
    wrap.append(inner)

    const flipBtn = document.createElement('button')
    flipBtn.id = 'flip-btn'; flipBtn.type = 'button'; flipBtn.textContent = '↻ Flip for secret note'
    flipBtn.onclick = () => {
        const flipped = wrap.classList.toggle('flipped')
        flipBtn.textContent = flipped ? '↺ Back to photo' : '↻ Flip for secret note'
        playChime('tap')
    }
    back.onclick = () => flipBtn.click()
    wrap.insertAdjacentElement('afterend', flipBtn)
}

window.v2EnhancePage = function (n) {
    seedFx(n)
    attachFlipPolaroid(n)
    // Add cute nose/purr Easter egg on cat scene (Ch 1)
    const hug = document.querySelector('#hug')
    if (hug && !pages[n]?.[2]) {
        hug.addEventListener('dblclick', () => {
            playChime('secret')
            showV2Toast('Meow! The cats say I love you too ♥', 'ch1')
        })
    }
}
window.setPurpleOcean = function (on) {
    fxOcean = !!on
    document.body.classList.toggle('purple-ocean', !!on)
}
window.unlockSticker = unlockSticker
window.playChime = playChime
window.drawSpriteCanvas = drawSpriteCanvas
window.showV2Toast = showV2Toast
