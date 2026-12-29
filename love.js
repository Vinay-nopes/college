const voice = new Audio(), playButton = document.querySelector('#play'), swap = document.querySelector('#swap')
const tracks = { voice1: 'Viana · 1', voice2: 'Viana · 2', ishq: 'Ishq Bulaava', gehra: 'Gehra Hua', dhun: 'Dhun', bairan: 'Bairan', sahiba: 'Sahiba', shehzade: 'Shehzade', hosh: 'Hosh', kajal: 'Kajal', tereliye: 'Tere Liye', intro: 'BTS intro', promise: 'Promise', letter: 'Letter' }
const picker = document.createElement('dialog')
picker.id = 'tracks'
picker.innerHTML = '<button autofocus>×　 Choose a track</button>'
picker.firstChild.onclick = () => picker.close()
document.body.append(picker)
swap.textContent = '♫ ▾'
swap.ariaLabel = 'Change track'
const pageSongs = ['voice1', 'ishq', 'bairan', 'voice2', 'dhun', 'sahiba', 'gehra', 'shehzade', 'hosh', 'kajal', 'tereliye', 'intro', 'promise', 'letter']
let active, currentSongPage, stopped = false, loadToken = 0
voice.loop = true
voice.volume = .75
function label() {
    const action = voice.paused ? 'Play' : 'Stop'
    playButton.textContent = (voice.paused ? '▶ ' : '■ ') + tracks[active]
    playButton.ariaLabel = action + ' ' + tracks[active]
    playButton.title = playButton.ariaLabel
}
let fadeTimer = 0
function fadeInVolume(token) {
    clearInterval(fadeTimer)
    voice.volume = 0.1
    let v = 0.1
    fadeTimer = setInterval(() => {
        if (token !== loadToken || voice.paused) { clearInterval(fadeTimer); return }
        v = Math.min(0.75, v + 0.08)
        voice.volume = v
        if (v >= 0.75) clearInterval(fadeTimer)
    }, 55)
}
function start(token = loadToken) {
    if (!stopped && voice.paused) {
        const p = voice.play()
        if (p) p.then(() => { if (token === loadToken) { fadeInVolume(token); label() } }).catch(() => { if (token === loadToken) label() })
    }
}
function loadTrack(id) {
    const token = ++loadToken
    voice.pause()
    if (voice.readyState > 0) voice.currentTime = 0
    active = id
    voice.src = 'media/' + id + '.mp3'
    voice.load()
    label()
    start(token)
}
function soundtrack(n) {
    if (currentSongPage === n) return
    currentSongPage = n
    const song = pageSongs[n] || 'voice1'
    if (active === song && !voice.error) return
    loadTrack(song)
}
voice.onplay = voice.onplaying = voice.onpause = label
voice.onerror = () => { playButton.textContent = 'Retry audio' }
for (const [id, name] of Object.entries(tracks)) {
    const btn = document.createElement('button')
    btn.textContent = name
    btn.onclick = () => {
        stopped = false
        loadTrack(id)
        picker.close()
    }
    picker.append(btn)
}
swap.onclick = () => {
    for (const btn of picker.children) btn.classList.toggle('selected', btn.textContent === tracks[active])
    picker.showModal()
}
playButton.onclick = () => {
    stopped = !voice.paused
    if (stopped) {
        ++loadToken
        voice.pause()
        if (voice.readyState > 0) voice.currentTime = 0
        label()
    }
    else if (voice.error) loadTrack(active)
    else start()
}
document.addEventListener('click', e => { if (!e.target.closest('#player,#tracks')) start() }, true)
document.addEventListener('keydown', e => {
    const t = e.target
    if (t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable)) return
    if (e.key.startsWith('Arrow') && !picker.open) start()
})
function memory(n, fallback) {
    const [title, , photos, symbol, action, msg] = pages[n]
    document.body.dataset.page = n
    art.innerHTML = fallback + '<button id="note"></button>'
    const hug = $('#hug'), note = $('#note')
    note.textContent = symbol + '  ' + action
    let index = 0
    const ids = [photos].flat()
    function load() {
        if (!photos) return
        const pic = new Image()
        pic.alt = ['', 'Viana in lavender', 'A kiss from Viana', 'Smiling by the window', 'Viana in class', 'Us with the bouquet', 'Holding hands beside the roses', 'Our hands and a ring', 'Viana smiling', 'Walking together with backpacks', 'Viana smiling in blue', 'Viana at the Tibetan monastery', 'BTS', 'Lantern-lit alley in Japan with sakura blossoms'][ids[index]]
        pic.onload = () => hug.replaceChildren(pic)
        pic.src = 'media/' + ids[index] + '.jpg'
    }
    load()
    function reveal() {
        note.textContent = note.textContent === msg ? symbol + '  ' + action : msg
        if (ids.length > 1) { index = 1 - index; load() }
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        burst(hug)
        const box = hug.getBoundingClientRect()
        for (let j = 0; j < 24; j++) {
            const dot = document.createElement('span'), a = j * Math.PI / 12
            dot.textContent = n === 12 ? '🍁' : n === 11 ? '💜' : n === 6 ? '🌹' : '✦'
            dot.style.cssText = 'position:fixed;pointer-events:none;left:' + (box.x + box.width / 2) + 'px;top:' + (box.y + box.height * .4) + 'px;color:' + ['pink', 'gold', 'ivory'][j % 3]
            document.body.append(dot)
            dot.animate([{}, { transform: 'translate(' + Math.cos(a) * 170 + 'px,' + Math.sin(a) * 140 + 'px) rotate(180deg)', opacity: 0 }], 1200).onfinish = () => dot.remove()
        }
    }
    hug.onclick = note.onclick = reveal
    hug.ariaLabel = action
}
