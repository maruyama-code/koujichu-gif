import { constructionLabel, pickNext } from "./pick.js"

const STORAGE_KEY = "kojichu-seen-v1"

const screen = document.querySelector(".screen")
const hint = document.querySelector(".hint")
const stage = document.querySelector(".stage")
const image = document.querySelector(".stage img")
const meta = document.querySelector(".meta")
const period = document.querySelector(".period")
const note = document.querySelector(".note")
const source = document.querySelector(".source")

let items = []
let seen = new Set()
let currentId = null
let flashTimer = 0

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
    seen = new Set(Array.isArray(raw.seen) ? raw.seen : [])
    currentId = typeof raw.current === "string" ? raw.current : null
  } catch {
    seen = new Set()
    currentId = null
  }
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ seen: [...seen], current: currentId })
  )
}

function placeMeta() {
  if (stage.hidden) return
  const height = stage.getBoundingClientRect().height
  meta.style.top = `calc(50% + ${Math.round(height / 2) + 12}px)`
}

function render(item) {
  hint.hidden = true
  stage.hidden = false
  image.width = item.width
  image.height = item.height
  image.alt = "工事中"
  image.src = item.file

  const hasPeriod = Boolean(item.date)
  const hasNote = Boolean(item.caption)
  const hasUrl = Boolean(item.page_url)
  period.hidden = !hasPeriod
  note.hidden = !hasNote
  source.hidden = !hasUrl
  meta.hidden = !(hasPeriod || hasNote || hasUrl)
  if (hasPeriod) period.textContent = constructionLabel(item.date, new Date())
  if (hasNote) note.textContent = item.caption
  if (hasUrl) {
    source.href = item.page_url
    source.textContent = item.page_url
  }
  requestAnimationFrame(placeMeta)
}

function showNext() {
  const item = pickNext(items, seen)
  seen.add(item.id)
  currentId = item.id
  saveState()
  render(item)
}

function isLink(event) {
  return event.target instanceof Element && event.target.closest("a")
}

function onDown(event) {
  if (isLink(event)) return
  screen.classList.add("flash")
}

function onUp(event) {
  if (isLink(event)) {
    screen.classList.remove("flash")
    return
  }
  if (event.pointerType === "mouse" && event.button !== 0) return
  showNext()
  window.clearTimeout(flashTimer)
  flashTimer = window.setTimeout(() => screen.classList.remove("flash"), 280)
}

window.addEventListener("pointerdown", onDown)
window.addEventListener("pointerup", onUp)
window.addEventListener("pointercancel", () => screen.classList.remove("flash"))
window.addEventListener("resize", placeMeta)
image.addEventListener("load", placeMeta)

loadState()

const response = await fetch("gifs/sources.json")
if (!response.ok) throw new Error("sources")
const data = await response.json()
items = data.items

const known = new Set(items.map((item) => item.id))
seen = new Set([...seen].filter((id) => known.has(id)))
const current = items.find((item) => item.id === currentId)
if (current) {
  seen.add(current.id)
  render(current)
} else {
  currentId = null
  hint.hidden = false
}
saveState()
