// Painting one fish so it looks like its species: body depth, snout,
// tail shape and flank pattern all come from the species record.

const SHAPE = {
  glass:  { depth: 0.20, snout: 0.10, tail: 0.16 },
  bars:   { depth: 0.34, snout: 0.12, tail: 0.20 },
  plain:  { depth: 0.27, snout: 0.13, tail: 0.22 },
  scales: { depth: 0.38, snout: 0.10, tail: 0.20 },
  spots:  { depth: 0.21, snout: 0.30, tail: 0.18 },
  eel:    { depth: 0.13, snout: 0.08, tail: 0.05 },
  patch:  { depth: 0.36, snout: 0.10, tail: 0.24 },
  plates: { depth: 0.26, snout: 0.22, tail: 0.26 },
};

export function drawFish(ctx, sp, x, y, len, dir, bend = 0, alpha = 1) {
  const shape = SHAPE[sp.pattern] || SHAPE.plain;
  const d = len * shape.depth;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  ctx.rotate(bend * 0.18);

  // tail fin, forked except the eel's ribbon
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  if (sp.pattern === 'eel') {
    ctx.moveTo(-len * 0.42, 0);
    ctx.quadraticCurveTo(-len * 0.62, -d * 0.5, -len * 0.72, Math.sin(bend * 3) * d * 0.4);
    ctx.quadraticCurveTo(-len * 0.6, d * 0.5, -len * 0.42, d * 0.25);
  } else {
    ctx.moveTo(-len * 0.36, 0);
    ctx.lineTo(-len * (0.36 + shape.tail), -d * 0.85);
    ctx.quadraticCurveTo(-len * 0.44, 0, -len * (0.36 + shape.tail), d * 0.85);
  }
  ctx.closePath();
  ctx.fill();

  // body: a tapered lens, longer in the snout for the pike and sturgeon
  const grad = ctx.createLinearGradient(0, -d, 0, d);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.55, sp.body);
  grad.addColorStop(1, shade(sp.body, -38));
  ctx.fillStyle = grad;
  if (sp.pattern === 'glass') ctx.globalAlpha = alpha * 0.72;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * (0.5 - shape.snout), -d * 0.95, -len * 0.05, -d, -len * 0.4, -d * 0.18);
  ctx.bezierCurveTo(-len * 0.05, d * 0.9, len * (0.5 - shape.snout), d * 0.8, len * 0.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = alpha;

  paintPattern(ctx, sp, len, d);

  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.05, -d * 0.82);
  ctx.quadraticCurveTo(len * 0.12, -d * 1.45, len * 0.3, -d * 0.6);
  ctx.quadraticCurveTo(len * 0.1, -d * 0.55, -len * 0.05, -d * 0.82);
  ctx.fill();
  ctx.save();
  ctx.translate(len * 0.16, d * 0.3);
  ctx.rotate(0.7 + bend * 0.5);
  ctx.beginPath();
  ctx.ellipse(0, d * 0.28, len * 0.05, d * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // gill curve, eye, mouth
  ctx.strokeStyle = 'rgba(20,30,35,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.012);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, d * 0.62, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = '#10181d';
  ctx.beginPath();
  ctx.arc(len * 0.37, -d * 0.22, Math.max(1.6, len * 0.028), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(len * 0.385, -d * 0.3, Math.max(0.7, len * 0.011), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,35,0.5)';
  ctx.beginPath();
  ctx.moveTo(len * 0.5, d * 0.06);
  ctx.quadraticCurveTo(len * 0.42, d * 0.16, len * 0.36, d * 0.12);
  ctx.stroke();
  ctx.restore();
}

function paintPattern(ctx, sp, len, d) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.3, -d * 0.95, -len * 0.05, -d, -len * 0.4, -d * 0.18);
  ctx.bezierCurveTo(-len * 0.05, d * 0.9, len * 0.3, d * 0.8, len * 0.5, 0);
  ctx.closePath();
  ctx.clip();
  if (sp.pattern === 'bars') {
    ctx.fillStyle = 'rgba(90,40,14,0.55)';
    for (let i = 0; i < 5; i++) {
      const bx = len * (0.28 - i * 0.15);
      ctx.beginPath();
      ctx.moveTo(bx, -d);
      ctx.quadraticCurveTo(bx - len * 0.05, 0, bx, d);
      ctx.lineTo(bx - len * 0.055, d);
      ctx.quadraticCurveTo(bx - len * 0.1, 0, bx - len * 0.055, -d);
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(226,238,196,0.55)';
    for (let i = 0; i < 30; i++) {
      const px = len * (0.42 - ((i * 37) % 80) / 100);
      const py = d * (((i * 53) % 140) / 100 - 0.7);
      ctx.beginPath();
      ctx.ellipse(px, py, len * 0.024, d * 0.09, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(40,60,28,0.45)';
    ctx.lineWidth = Math.max(1, len * 0.01);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        ctx.beginPath();
        ctx.arc(len * (0.34 - col * 0.11), d * (-0.55 + row * 0.36), len * 0.055, 0.15 * Math.PI, 0.95 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'patch') {
    ctx.fillStyle = '#d96f3c';
    const blobs = [[0.3, -0.35, 0.16], [0.02, 0.25, 0.2], [-0.24, -0.3, 0.15], [0.42, 0.3, 0.1]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(len * bx, d * by, len * br, d * br * 1.9, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'plates') {
    ctx.fillStyle = 'rgba(225,230,235,0.8)';
    for (let i = 0; i < 6; i++) {
      const px = len * (0.34 - i * 0.13);
      ctx.beginPath();
      ctx.moveTo(px, -d * 0.55);
      ctx.lineTo(px - len * 0.045, 0);
      ctx.lineTo(px, d * 0.55);
      ctx.lineTo(px + len * 0.045, 0);
      ctx.closePath();
      ctx.fill();
    }
  } else if (sp.pattern === 'eel') {
    ctx.strokeStyle = 'rgba(200,215,255,0.65)';
    ctx.lineWidth = Math.max(1.2, len * 0.014);
    ctx.beginPath();
    ctx.moveTo(len * 0.46, -d * 0.25);
    ctx.quadraticCurveTo(0, -d * 0.7, -len * 0.55, -d * 0.1);
    ctx.stroke();
  } else if (sp.pattern === 'glass') {
    ctx.strokeStyle = 'rgba(70,130,130,0.7)';
    ctx.lineWidth = Math.max(1, len * 0.012);
    ctx.beginPath();
    ctx.moveTo(len * 0.44, 0);
    ctx.lineTo(-len * 0.4, 0);
    ctx.stroke();
  }
  // pale belly light
  const belly = ctx.createLinearGradient(0, 0, 0, d);
  belly.addColorStop(0, 'rgba(255,255,255,0)');
  belly.addColorStop(1, 'rgba(255,255,255,0.28)');
  ctx.fillStyle = belly;
  ctx.fillRect(-len * 0.5, 0, len, d);
  ctx.restore();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}
