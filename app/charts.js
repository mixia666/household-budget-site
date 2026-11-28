// HearthLedger charts — small canvas helpers, no library.
// Both charts read their colours from the category list, so a slice in the
// donut is the same colour as its row in the budget table.

export function drawDonut(canvas, slices) {
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const centre = size / 2;
  const radius = size / 2 - 6;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  ctx.clearRect(0, 0, size, size);
  if (total <= 0) return;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(centre, centre);
    ctx.arc(centre, centre, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole and write the total in it.
  ctx.beginPath();
  ctx.arc(centre, centre, radius * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#2e2a25';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), centre, centre + 2);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#6d675c';
  ctx.fillText('spent so far', centre, centre + 22);
}

// Horizontal bars: one row per category, spent vs its budget line.
export function drawBudgetBars(canvas, rows) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const rowHeight = 30;
  const labelWidth = 118;
  canvas.height = rows.length * rowHeight + 8;
  ctx.clearRect(0, 0, width, canvas.height);
  const max = Math.max(...rows.map((r) => Math.max(r.spent, r.budget)), 1);
  const barArea = width - labelWidth - 64;
  ctx.font = '12px Georgia, serif';
  rows.forEach((row, i) => {
    const y = i * rowHeight + 6;
    ctx.fillStyle = '#2e2a25';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, 0, y + 14);
    const spentWidth = Math.max(2, (row.spent / max) * barArea);
    ctx.fillStyle = row.spent > row.budget ? '#b03a2e' : row.color;
    ctx.fillRect(labelWidth, y + 3, spentWidth, 13);
    // Budget marker: a dark tick where the month's budget runs out.
    const tickX = labelWidth + (row.budget / max) * barArea;
    ctx.fillStyle = '#2e2a25';
    ctx.fillRect(tickX, y, 2, 19);
    // Spent value sits in its own fixed column at the right, so it can
    // never collide with the bar or the budget tick.
    ctx.fillStyle = '#6d675c';
    ctx.fillText('$' + Math.round(row.spent), labelWidth + barArea + 8, y + 14);
  });
}
