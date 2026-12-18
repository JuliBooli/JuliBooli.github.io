import { edit, seed, step } from './model.mjs';

const byId = id => document.getElementById(id);
const board = byId('board');
const context = board.getContext('2d');
const play = byId('play');
const editor = byId('editor');
const x = byId('x');
const y = byId('y');
const status = byId('status');
let width, height, cells, timer, stroke;
let generation = 0;

function draw() {
  context.clearRect(0, 0, width, height);
  context.fillStyle = 'white';
  context.beginPath();
  for (const index of cells) {
    const cx = index % width + 0.5;
    const cy = Math.floor(index / width) + 0.5;
    context.moveTo(cx + 0.34, cy);
    context.arc(cx, cy, 0.34, 0, Math.PI * 2);
  }
  context.fill();
  byId('stats').textContent = `Gen ${generation} · ${cells.size} live`;
}

function resize() {
  const rect = board.getBoundingClientRect();
  const pitch = Math.max(10, Math.min(16, rect.width / 90));
  const columns = Math.max(3, 2 * Math.floor(rect.width / pitch / 2) + 1);
  const rows = Math.max(3, 2 * Math.floor(rect.height / pitch / 2) + 1);
  // Keep the center fixed and crop only cells outside the new bounds.
  if (cells) {
    const resized = new Set();
    for (const index of cells) {
      const col = index % width + (columns - width) / 2;
      const row = Math.floor(index / width) + (rows - height) / 2;
      if (col >= 0 && col < columns && row >= 0 && row < rows) {
        resized.add(row * columns + col);
      }
    }
    cells = resized;
  } else {
    cells = seed(columns, rows);
  }
  stroke = null;
  width = columns;
  height = rows;
  x.max = width;
  y.max = height;
  byId('range').textContent = `From top left · X 1–${width} · Y 1–${height}`;
  const scale = Math.min(devicePixelRatio, 2);
  board.width = Math.round(rect.width * scale);
  board.height = Math.round(rect.height * scale);
  context.setTransform(board.width / width, 0, 0, board.height / height, 0, 0);
  draw();
}

function pause() {
  clearInterval(timer);
  timer = null;
  play.textContent = 'Play';
}

function advance() {
  cells = step(cells, width, height);
  generation++;
  draw();
}

play.onclick = () => {
  if (timer) {
    pause();
    status.textContent = `Paused at generation ${generation}.`;
  } else {
    timer = setInterval(advance, 150);
    play.textContent = 'Pause';
    status.textContent = 'Playing.';
  }
};

byId('step').onclick = () => {
  pause();
  advance();
  status.textContent = `Generation ${generation}, ${cells.size} live.`;
};

function restart(clear) {
  pause();
  stroke = null;
  generation = 0;
  cells = clear ? new Set() : seed(width, height);
  status.textContent = clear ? 'Field cleared.' : 'R-pentomino restored.';
  draw();
}

byId('clear').onclick = () => restart(true);
byId('reset').onclick = () => restart(false);

byId('edit').onclick = () => {
  editor.hidden = !editor.hidden;
  byId('edit').setAttribute('aria-expanded', String(!editor.hidden));
  if (!editor.hidden) x.focus();
};

editor.addEventListener('invalid', () => {
  status.textContent = 'Enter whole numbers within the field.';
}, true);

function change(index, action) {
  pause();
  cells = edit(cells, index, action);
  const position = `X ${index % width + 1}, Y ${Math.floor(index / width) + 1}`;
  status.textContent = `${position} is ${cells.has(index) ? 'alive' : 'dead'}.`;
  draw();
}

editor.onsubmit = event => {
  event.preventDefault();
  change((y.valueAsNumber - 1) * width + x.valueAsNumber - 1, event.submitter.value);
};

function point(event) {
  const rect = board.getBoundingClientRect();
  return {
    col: Math.floor((event.clientX - rect.left) * width / rect.width),
    row: Math.floor((event.clientY - rect.top) * height / rect.height)
  };
}

board.onpointerdown = event => {
  if (stroke || event.button !== 0 || !event.isPrimary) return;
  board.setPointerCapture(event.pointerId);
  if (timer) status.textContent = 'Paused for editing.';
  pause();
  stroke = { ...point(event), id: event.pointerId, dragged: false };
};

function paint(event) {
  if (stroke?.id !== event.pointerId) return;
  const { col, row } = point(event);
  if (col < 0 || col >= width || row < 0 || row >= height) return;
  const dx = col - stroke.col;
  const dy = row - stroke.row;
  const distance = Math.max(Math.abs(dx), Math.abs(dy));
  if (!distance) return;
  // Fill gaps between pointer samples, including the original press.
  for (let i = 0; i <= distance; i++) {
    const cx = stroke.col + Math.round(dx * i / distance);
    const cy = stroke.row + Math.round(dy * i / distance);
    cells.add(cy * width + cx);
  }
  stroke = { col, row, id: event.pointerId, dragged: true };
  draw();
}

board.onpointermove = paint;
board.onpointerup = event => {
  if (stroke?.id !== event.pointerId) return;
  paint(event);
  if (stroke.dragged) status.textContent = `Painted. ${cells.size} live.`;
  else change(stroke.row * width + stroke.col, 'toggle');
  stroke = null;
};
board.onlostpointercapture = board.onpointercancel = event => {
  if (stroke?.id === event.pointerId) stroke = null;
};

resize();
window.addEventListener('resize', resize);
