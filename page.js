const root = document.documentElement
const zh = root.lang.startsWith('zh')
const theme = document.querySelector('.theme')
const preference = matchMedia('(prefers-color-scheme: dark)')
function setTheme(mode) {
  root.dataset.theme = mode
  const light = zh ? '切换到浅色模式' : 'Use light theme'
  const dark = zh ? '切换到深色模式' : 'Use dark theme'
  theme.setAttribute('aria-label', mode === 'dark' ? light : dark)
}
function systemTheme() {
  setTheme(preference.matches ? 'dark' : 'light')
}
if (root.dataset.theme) setTheme(root.dataset.theme)
else {
  systemTheme()
  preference.addEventListener('change', systemTheme)
}
theme.hidden = false
theme.addEventListener('click', () => {
  preference.removeEventListener('change', systemTheme)
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')
  try { localStorage.setItem('theme', root.dataset.theme) } catch {}
})

const menu = document.querySelector('.menu')
const isOpen = () => menu.getAttribute('aria-expanded') === 'true'
const closeMenu = () => menu.setAttribute('aria-expanded', 'false')
menu.hidden = false
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(!isOpen())))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) closeMenu()
})
document.addEventListener('keydown', e => {
  if (isOpen() && e.key === 'Escape') {
    closeMenu()
    menu.focus()
  }
})
document.addEventListener('focusin', e => {
  if (!e.target.closest('header')) closeMenu()
})

const togglePapers = document.querySelector('#toggle-papers')
const heading = document.querySelector('#papers-title')
const papers = [...document.querySelectorAll('.paper')]
function displayPapers(all) {
  papers.forEach(paper => { paper.hidden = !all && !paper.classList.contains('selected') })
  togglePapers.setAttribute('aria-expanded', String(all))
  const viewAll = zh ? '查看全部 ' + papers.length + ' 篇' : 'View all ' + papers.length
  togglePapers.textContent = all ? (zh ? '仅看近期' : 'Show recent') : viewAll
  heading.textContent = zh
    ? (all ? '全部论文' : '近期论文')
    : (all ? 'All publications' : 'Recent publications')
}
togglePapers.hidden = false
togglePapers.addEventListener('click', () => {
  displayPapers(togglePapers.getAttribute('aria-expanded') === 'false')
})
function revealPaper(hash) {
  const target = document.getElementById(hash.slice(1))
  if (target?.matches('.paper')) {
    if (target.hidden) displayPapers(true)
    target.querySelector('details').open = true
    target.scrollIntoView()
  }
}
displayPapers(false)
revealPaper(location.hash)
window.addEventListener('hashchange', () => revealPaper(location.hash))
document.querySelectorAll('.refs a').forEach(link => {
  link.addEventListener('click', () => revealPaper(link.hash))
})

const nav = [...document.querySelectorAll('nav a')]
const sections = nav.map(link => document.querySelector(link.hash))
function highlightSection() {
  let current = 0
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 110) current = i
  })
  if (innerHeight + scrollY >= root.scrollHeight - 2) {
    // On tall screens several anchors can share the last scroll position.
    const requested = nav.findIndex(a => a.hash === location.hash)
    const top = sections[requested]?.getBoundingClientRect().top
    current = top >= parseFloat(getComputedStyle(root).scrollPaddingTop) - 1 ? requested : nav.length - 1
  }
  nav.forEach((a,i) => {
    if (i === current) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
}
highlightSection()
window.addEventListener('scroll', highlightSection, {passive:true})
window.addEventListener('resize', highlightSection)
window.addEventListener('hashchange', highlightSection)

// Retain a shared section or a specific paper when switching languages.
const language = document.querySelector('.language')
const counterpart = language.getAttribute('href')
function updateLanguageLink() {
  const hash = location.hash
  const target = document.getElementById(hash.slice(1))
  const shared = ['#research', '#publications', '#activities'].includes(hash) || target?.matches('.paper')
  language.href = counterpart + (shared ? hash : '')
}
updateLanguageLink()
window.addEventListener('hashchange', updateLanguageLink)
