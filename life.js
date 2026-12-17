const canvas = document.querySelector('canvas')
const context = canvas.getContext('2d')
const play = document.querySelector('#play')
const playIcon = play.firstElementChild // the ▶/Ⅱ glyph, hidden from screen readers
const playLabel = play.lastElementChild
const counter = document.querySelector('#generation')
const status = document.querySelector('#life-status')
const width = 48
const height = 28
// The canvas markup sets the drawing resolution; CSS sets the live-cell color.
const size = canvas.width / width
const liveColor = getComputedStyle(canvas).color
let cells, generation, timer

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = liveColor
  context.beginPath()
  cells.forEach((alive, i) => {
    if (!alive) return
    const x = (i % width + 0.5) * size
    const y = (Math.floor(i / width) + 0.5) * size
    context.moveTo(x + size * 0.36, y)
    context.arc(x, y, size * 0.36, 0, 2 * Math.PI)
  })
  context.fill()
  counter.textContent = generation
}

function reset(announce = false) {
  pause()
  generation = 0
  cells = new Uint8Array(width * height)
  // Gosper glider gun: a proven, continuously evolving Life pattern.
  const gun = [
    [1, 5], [1, 6], [2, 5], [2, 6], [11, 5], [11, 6], [11, 7],
    [12, 4], [12, 8], [13, 3], [13, 9], [14, 3], [14, 9], [15, 6],
    [16, 4], [16, 8], [17, 5], [17, 6], [17, 7], [18, 6],
    [21, 3], [21, 4], [21, 5], [22, 3], [22, 4], [22, 5],
    [23, 2], [23, 6], [25, 1], [25, 2], [25, 6], [25, 7],
    [35, 3], [35, 4], [36, 3], [36, 4]
  ]
  gun.forEach(([x, y]) => {
    cells[(y + 9) * width + x + 5] = 1
  })
  draw()
  if (announce) status.textContent = 'Simulation reset.'
}

function step() {
  cells = cells.map((alive, i) => {
    let neighbors = 0
    const x = i % width
    const y = Math.floor(i / width)
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx || dy) {
          const neighborX = x + dx
          const neighborY = y + dy
          if (neighborX >= 0 && neighborX < width && neighborY >= 0 && neighborY < height) {
            neighbors += cells[neighborY * width + neighborX]
          }
        }
      }
    }
    return Number(neighbors === 3 || (alive && neighbors === 2))
  })
  generation++
  draw()
}

function pause(announce = false) {
  clearInterval(timer)
  timer = null
  playIcon.textContent = '▶︎' // ▶, shown as text rather than emoji
  playLabel.textContent = 'Play'
  play.setAttribute('aria-pressed', 'false')
  if (announce) status.textContent = 'Simulation paused.'
}

play.onclick = () => {
  if (timer) return pause(true)
  playIcon.textContent = 'Ⅱ'
  playLabel.textContent = 'Pause'
  play.setAttribute('aria-pressed', 'true')
  status.textContent = 'Simulation playing.'
  timer = setInterval(step, 240)
}
document.querySelector('#step').onclick = () => {
  pause()
  step()
  status.textContent = `Generation ${generation}.`
}
document.querySelector('#reset').onclick = () => reset(true)
document.addEventListener('visibilitychange', () => pause())
reset(false)
