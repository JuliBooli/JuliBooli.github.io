export function seed(width, height) {
  const center = Math.floor(height / 2) * width + Math.floor(width / 2);
  return new Set([center - width, center - width + 1, center - 1, center, center + width]);
}

export function edit(cells, index, action) {
  const next = new Set(cells);
  if (action === 'remove' || (action === 'toggle' && cells.has(index))) {
    next.delete(index);
  } else {
    next.add(index);
  }
  return next;
}

export function step(cells, width, height) {
  const counts = new Map();
  for (const index of cells) {
    const x = index % width;
    const y = Math.floor(index / width);
    for (let row = Math.max(0, y - 1); row <= Math.min(height - 1, y + 1); row++) {
      for (let col = Math.max(0, x - 1); col <= Math.min(width - 1, x + 1); col++) {
        const neighbor = row * width + col;
        if (neighbor !== index) counts.set(neighbor, (counts.get(neighbor) ?? 0) + 1);
      }
    }
  }
  const next = new Set();
  for (const [index, count] of counts) {
    if (count === 3 || (count === 2 && cells.has(index))) next.add(index);
  }
  return next;
}
