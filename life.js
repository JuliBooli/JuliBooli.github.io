const canvas = document.querySelector('canvas')
const context = canvas.getContext('2d')
const play = document.querySelector('#play')
const counter = document.querySelector('#generation')
const status = document.querySelector('#life-status')
const width = 48
const height = 28
let cells, generation, timer

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#c2fc60'
  cells.forEach((alive, i) => {
    if (alive) context.fillRect(i % width * 20 + 1, Math.floor(i / width) * 20 + 1, 18, 18)
  })
  counter.textContent = String(generation).padStart(4, '0')
}

function reset(announce = false) {
  pause()
  generation = 0
  cells = new Uint8Array(width * height)
  // Mirror one wing across the vertical axis.
  const wing = [
    '##............#.',
    '.####.........#.',
    '.######........#',
    '..#######.......',
    '..####.####....#',
    '...###..####..##',
    '...##########.##',
    '....###########.',
    '......##########',
    '.........#######',
    '......##########',
    '....#########.##',
    '....####..###.##',
    '...####..###...#',
    '...########....#',
    '....######......',
    '....###.........',
    '...##...........'
  ]
  wing.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === '#') {
      const start = (y + 5) * width
      cells[start + 8 + x] = cells[start + 39 - x] = 1
    }
  }))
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
        if (dx || dy) neighbors += cells[((y + dy + height) % height) * width + (x + dx + width) % width]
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
  play.textContent = '▶ Play'
  play.setAttribute('aria-pressed', 'false')
  if (announce) status.textContent = 'Simulation paused.'
}

play.onclick = () => {
  if (timer) return pause(true)
  play.textContent = 'Ⅱ Pause'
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
