const app = document.querySelector('#app')
const progressKey = 'vocabulary-progress-v1'
const languageKey = 'vocabulary-languages-v1'

app.innerHTML = `<main class="shell"><header><div><p class="eyebrow">VOCABULARY LAB</p><h1>每日單字練習</h1><p class="muted">從 Oxford 3000/5000 精選資料開始學習。</p></div><label class="goal">每日目標 <select id="goal"><option value="5">5 個</option><option value="10">10 個</option><option value="20">20 個</option></select></label></header><section class="stats"><div><span id="seen">0</span><small>今日已學</small></div><div><span id="total">—</span><small>資料集單字</small></div><div><span id="level">—</span><small>目前級別</small></div></section><section id="card" class="card"><p>正在載入資料…</p></section><p id="status" class="status"></p><footer>資料來源：<a href="https://github.com/dnizfor/vocabulary-flashcard-dataset" target="_blank" rel="noreferrer">Vocabulary Flashcard Dataset</a> · MIT License</footer></main>`

const defaultProgress = { seen: 0, goal: 5, ids: [], hardIds: [], categoryPositions: {} }
let progress = defaultProgress
try {
  progress = JSON.parse(localStorage.getItem(progressKey) || JSON.stringify(defaultProgress))
  progress = { ...defaultProgress, ...progress, hardIds: progress.hardIds || [], categoryPositions: progress.categoryPositions || {} }
} catch (error) {
  console.warn('LocalStorage unavailable; progress will not be persisted.', error)
}
let languages = { en: true, 'zh-CN': true, ko: true, ja: true }
try { languages = { ...languages, ...JSON.parse(localStorage.getItem(languageKey) || '{}') } } catch (error) { console.warn('Language settings unavailable.', error) }
const goal = document.querySelector('#goal')
goal.value = String(progress.goal)
goal.addEventListener('change', () => { progress.goal = Number(goal.value); save() })

let entries = []
let current = null
const isLearned = (entry) => progress.ids.includes(entry.id)
const partOfSpeech = (type) => ({ noun: '名詞', verb: '動詞', adjective: '形容詞', adverb: '副詞', pronoun: '代名詞', preposition: '介系詞', conjunction: '連接詞', interjection: '感嘆詞', determiner: '限定詞' }[String(type).toLowerCase()] || type)
const toTraditional = (text) => { try { if (window.OpenCC) return OpenCC.Converter({ from: 'cn', to: 'tw' })(text) } catch (error) {} return text }
const speak = (text, lang = 'en-US') => { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = lang; utterance.rate = 0.85; speechSynthesis.speak(utterance) }
const getExamples = (entry) => {
  const examples = entry.examples ?? entry.example ?? []
  return (Array.isArray(examples) ? examples : [examples]).filter(Boolean)
}
async function init() {
  try {
    let response = await fetch('/dataset/data/data-with-kk.json')
    if (!response.ok) response = await fetch('/dataset/data/data.json')
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    entries = await response.json()
    document.querySelector('#total').textContent = entries.length.toLocaleString()
    const list = document.createElement('section'); list.id = 'list'; list.className = 'word-list'; list.hidden = true; document.querySelector('#card').after(list)
    list.hidden = false
    renderList()
    nextCard()
  } catch (error) {
    document.querySelector('#card').innerHTML = '<p>資料集載入失敗，請確認部署後的 /dataset 路徑。</p>'
    console.error(error)
  }
}
let selectedLevel = null
let loadedCount = 0
let observer
function renderList() {
  const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  const list = document.querySelector('#list')
  list.innerHTML = `<h2 class="all-words-title">所有分類單字</h2><div class="category-buttons">${levels.map((level) => { const group = entries.filter((entry) => entry.level === level && !isLearned(entry)); const cover = group[0]; const count = group.length; return `<button class="secondary category-button" data-level="${level}"><img src="/dataset/${cover?.image || ''}" alt="${level} 分類代表圖" loading="lazy"><span>${level}</span><small>${count} 個單字</small></button>` }).join('')}<button class="secondary category-button learned-category" data-level="learned"><span>💛</span><span>我學會了</span><small>${progress.ids.length} 個單字</small></button><button class="secondary category-button hard-category" data-level="hard"><span>🧠</span><span>難記單字</span><small>${progress.hardIds.length} 個單字</small></button></div><div id="selected-list"></div>`
  list.querySelectorAll('.category-button').forEach((button) => { button.onclick = () => selectLevel(button.dataset.level) })
  if (selectedLevel) selectLevel(selectedLevel)
}
function selectLevel(level) {
  selectedLevel = level; loadedCount = 0
  if (observer) observer.disconnect()
  const selected = document.querySelector('#selected-list')
  selected.innerHTML = `<h2>${level === 'learned' ? '我學會了' : level === 'hard' ? '難記單字' : level}</h2><div class="word-grid" id="word-grid"></div><div id="load-sentinel" class="load-sentinel">載入中…</div>`
  loadMore()
  observer = new IntersectionObserver((items) => { if (items[0].isIntersecting) { observer.unobserve(items[0].target); loadMore(); setTimeout(() => observer.observe(items[0].target), 250) } }, { rootMargin: '120px' })
  observer.observe(document.querySelector('#load-sentinel'))
}
function loadMore() {
  if (!selectedLevel) return
  const group = selectedLevel === 'learned' ? entries.filter(isLearned) : selectedLevel === 'hard' ? entries.filter((entry) => progress.hardIds.includes(entry.id)) : entries.filter((entry) => entry.level === selectedLevel && !isLearned(entry))
  const start = ['learned', 'hard'].includes(selectedLevel) ? loadedCount : (loadedCount === 0 ? (progress.categoryPositions[selectedLevel] || 0) : loadedCount)
  const next = group.slice(start, start + 10)
  const translation = (entry, code) => toTraditional(entry.translations.find((item) => item.language === code)?.translation || '—')
  document.querySelector('#word-grid').insertAdjacentHTML('beforeend', next.map((entry, index) => { const ko = translation(entry, 'ko'); const ja = translation(entry, 'ja'); const position = start + index + 1; const action = selectedLevel === 'learned' ? `<button class="secondary remove-learned learn-list" data-id="${entry.id}">移除</button>` : selectedLevel === 'hard' ? '' : `<button class="cute-learn learn-list" data-id="${entry.id}">學會了！</button>`; const hardAction = `<button class="hard-toggle" data-id="${entry.id}">${progress.hardIds.includes(entry.id) ? '取消難記' : '難記'}</button>`; return `<article class="word-card" data-position="${position}"><img src="/dataset/${entry.image}" alt="${entry.word}" loading="lazy"><strong>${entry.word} <button class="speak list-speak" data-word="${entry.word}" aria-label="播放發音">🔊</button></strong><span class="kk-list">KK：${entry.kk || '尚未補上'}</span><span>中文：${translation(entry, 'zh-CN')}</span><span>한국어：${ko} <button class="speak translation-speak" data-text="${ko}" data-lang="ko-KR" aria-label="播放韓文">🔊</button></span><span>日本語：${ja} <button class="speak translation-speak" data-text="${ja}" data-lang="ja-JP" aria-label="播放日文">🔊</button></span><small>詞性：${partOfSpeech(entry.type)}</small><div class="word-actions">${action}${hardAction}</div></article>` }).join(''))
  document.querySelectorAll('.list-speak').forEach((button) => { button.onclick = () => speak(button.dataset.word) })
  document.querySelectorAll('.translation-speak').forEach((button) => { button.onclick = () => speak(button.dataset.text, button.dataset.lang) })
  document.querySelectorAll('.word-card').forEach((card) => { card.onclick = (event) => { if (event.target.closest('button')) return; progress.categoryPositions[selectedLevel] = Number(card.dataset.position); save(); document.querySelectorAll('.word-card').forEach((item) => item.classList.remove('is-reading')); card.classList.add('is-reading') } })
  document.querySelectorAll('.learn-list').forEach((button) => { button.onclick = () => { const id = Number(button.dataset.id); if (selectedLevel === 'learned') progress.ids = progress.ids.filter((item) => item !== id); else if (!progress.ids.includes(id)) progress.ids.push(id); progress.seen = progress.ids.length; save(); renderList() } })
  document.querySelectorAll('.hard-toggle').forEach((button) => { button.onclick = () => { const id = Number(button.dataset.id); progress.hardIds = progress.hardIds.includes(id) ? progress.hardIds.filter((item) => item !== id) : [...progress.hardIds, id]; save(); renderList() } })
  loadedCount = start + next.length
  const sentinel = document.querySelector('#load-sentinel')
  sentinel.textContent = loadedCount < group.length ? '繼續往下滑載入更多…' : '已載入全部'
  if (loadedCount >= group.length && observer) observer.disconnect()
}

function nextCard() {
  const available = entries.filter((entry) => !isLearned(entry))
  if (!available.length) { document.querySelector('#card').innerHTML = '<p>太棒了！目前單字都已學會。</p>'; return }
  current = available[Math.floor(Math.random() * available.length)]
  document.querySelector('#level').textContent = current.level
  const translation = (code) => toTraditional(current.translations.find((item) => item.language === code)?.translation || '—')
  const examples = getExamples(current)
  const exampleMarkup = examples.length ? `<div class="examples"><small>例句</small>${examples.map((example) => `<p>${example}</p>`).join('')}</div>` : ''
  const cardSpeakText = examples[0] || current.word
  const rows = [['en', 'English', current.mean], ['zh-CN', '中文', translation('zh-CN')], ['ko', '한국어', translation('ko')], ['ja', '日本語', translation('ja')]]
  document.querySelector('#card').innerHTML = `<img src="/dataset/${current.image}" alt="${current.word}" loading="eager"><div class="card-copy"><span class="tag">${current.level} · 詞性：${partOfSpeech(current.type)}</span><h2>${current.word} <button class="speak" id="speak-word" aria-label="播放發音">🔊</button></h2><p class="kk-pronunciation">KK：${current.kk || '尚未補上'}</p>${exampleMarkup}<div class="language-switches">${rows.map(([code, label]) => `<label><input type="checkbox" data-language="${code}" ${languages[code] ? 'checked' : ''}> ${label}</label>`).join('')}</div><div class="translations">${rows.map(([code, label, value]) => `<p class="translation" data-translation="${code}" ${languages[code] ? '' : 'hidden'}><small>${label}</small>${value}${code === 'en' ? ' <button class="speak translation-speak" data-text="' + value + '" data-lang="en-US" aria-label="播放英文">🔊</button>' : ''}${code === 'ko' ? ' <button class="speak translation-speak" data-text="' + value + '" data-lang="ko-KR" aria-label="播放韓文">🔊</button>' : ''}${code === 'ja' ? ' <button class="speak translation-speak" data-text="' + value + '" data-lang="ja-JP" aria-label="播放日文">🔊</button>' : ''}</p>`).join('')}</div><button id="learn">我學會了</button><button id="hard-toggle-card" class="secondary">${progress.hardIds.includes(current.id) ? '取消難記' : '難記'}</button><button id="skip" class="secondary">換一題</button></div>`
  document.querySelector('#speak-word').onclick = () => speak(cardSpeakText)
  document.querySelectorAll('.translation-speak').forEach((button) => { button.onclick = () => speak(button.dataset.text, button.dataset.lang) })
  document.querySelector('#hard-toggle-card').onclick = () => { progress.hardIds = progress.hardIds.includes(current.id) ? progress.hardIds.filter((item) => item !== current.id) : [...progress.hardIds, current.id]; save(); nextCard(); renderList() }
  document.querySelectorAll('[data-language]').forEach((input) => input.addEventListener('change', () => { languages[input.dataset.language] = input.checked; document.querySelector(`[data-translation="${input.dataset.language}"]`).hidden = !input.checked; localStorage.setItem(languageKey, JSON.stringify(languages)) }))
  document.querySelector('#learn').addEventListener('click', () => { if (!progress.ids.includes(current.id)) { progress.ids.push(current.id); progress.seen = progress.ids.length; save(); if (document.querySelector('#list')) renderList() } nextCard() })
  document.querySelector('#skip').addEventListener('click', nextCard)
}
function save() {
  try { localStorage.setItem(progressKey, JSON.stringify(progress)) } catch (error) { console.warn('Progress could not be saved.', error) }
  document.querySelector('#seen').textContent = progress.seen
}
save(); init()
