const root = document.documentElement
const theme = document.querySelector('.theme')
const preference = matchMedia('(prefers-color-scheme: dark)')
function setTheme(mode) {
  root.dataset.theme = mode
  theme.setAttribute('aria-label', mode === 'dark' ? 'Use light theme' : 'Use dark theme')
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

const filters = document.querySelector('.filter')
const showAll = document.querySelector('.show-all')
const publications = document.querySelector('#publications')
const papers = [...document.querySelectorAll('.paper')]
const controls = [...filters.querySelectorAll('button')]
filters.querySelector('span').textContent = papers.length
function displayPapers(all) {
  papers.forEach(paper => { paper.hidden = !all && !paper.classList.contains('selected') })
  controls.forEach(b => b.setAttribute('aria-pressed', String((b.dataset.view === 'all') === all)))
  showAll.hidden = all
}
filters.hidden = false
controls.forEach(button => button.addEventListener('click', () => {
  displayPapers(button.dataset.view === 'all')
}))
showAll.addEventListener('click', () => {
  displayPapers(true)
  publications.scrollIntoView()
  controls[1].focus({ preventScroll:true })
})
function revealPaper(hash) {
  const target = document.getElementById(hash.slice(1))
  if (target?.matches('.paper[hidden]')) {
    displayPapers(true)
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
  if (innerHeight + scrollY >= root.scrollHeight - 2) current = nav.length - 1
  nav.forEach((a,i) => {
    if (i === current) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
}
highlightSection()
window.addEventListener('scroll', highlightSection, {passive:true})
window.addEventListener('resize', highlightSection)
