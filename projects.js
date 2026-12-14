const dividers = [...document.querySelectorAll('[data-wires]')];

function drawConnector(context, x, y, direction, pin) {
  context.save();
  context.translate(x, y);
  context.scale(direction, 1);

  context.fillStyle = '#49372d';
  context.fillRect(-6, -3.5, 7, 7);
  context.fillStyle = '#261c1a';
  context.fillRect(-24, -5, 20, 10);
  context.fillStyle = '#54403a';
  context.fillRect(-23, -4, 17, 2);

  if (pin) {
    context.fillStyle = '#a38263';
    context.fillRect(-35, -1.4, 12, 2.8);
    context.fillStyle = '#e3c5a3';
    context.fillRect(-34, -1, 9, 1);
  } else {
    context.fillStyle = '#100d0b';
    context.fillRect(-24, -2.7, 4, 5.4);
  }

  context.restore();
}

function drawCable(context, width, inset, curve, color, reversed) {
  const [start, left, middle, right, end] = curve;
  const finish = width - inset;
  context.beginPath();
  context.moveTo(inset, start);
  context.bezierCurveTo(width * 0.22, start, width * 0.27, left, width * 0.49, middle);
  context.bezierCurveTo(width * 0.67, right, width * 0.78, end, finish, end);
  context.lineCap = 'round';
  context.strokeStyle = '#48212b46';
  context.lineWidth = 5.3;
  context.stroke();
  context.strokeStyle = color;
  context.lineWidth = 3.3;
  context.stroke();
  drawConnector(context, inset, start, 1, reversed);
  drawConnector(context, finish, end, -1, !reversed);
}

function drawDivider(canvas, index) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;

  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const context = canvas.getContext('2d');
  if (!context) return;

  context.scale(scale, scale);
  const flipped = index % 2 === 1;
  const first = flipped ? [34, 9, 25, 44, 19] : [16, 11, 35, 43, 26];
  const second = flipped ? [17, 43, 30, 10, 35] : [34, 43, 27, 9, 19];

  drawCable(context, width, 41, first, '#8a2941', flipped);
  drawCable(context, width, 57, second, '#92834a', !flipped);
}

const dividerIndexes = new Map(dividers.map((divider, index) => [divider, index]));
const dividerObserver = new ResizeObserver((entries) => {
  for (const { target } of entries) drawDivider(target, dividerIndexes.get(target));
});

for (const divider of dividers) dividerObserver.observe(divider);
