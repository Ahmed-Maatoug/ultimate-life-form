const { createCanvas } = require('canvas');
const fs = require('fs');

function generateIcon(size, filename) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#0a0a1a');
  grad.addColorStop(0.5, '#0d1b2a');
  grad.addColorStop(1, '#1a0a2e');

  // Rounded rect
  const r = size * 0.2;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Glow circle
  const glowGrad = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size * 0.4);
  glowGrad.addColorStop(0, 'rgba(0, 212, 255, 0.15)');
  glowGrad.addColorStop(1, 'rgba(123, 47, 247, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, size, size);

  // ULF text
  ctx.fillStyle = '#00d4ff';
  ctx.font = `bold ${size * 0.25}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ULF', size/2, size * 0.38);

  // DNA symbol
  ctx.font = `${size * 0.35}px serif`;
  ctx.fillText('🧬', size/2, size * 0.68);

  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(filename, buf);
  console.log(`Created ${filename}`);
}

try {
  generateIcon(192, 'icons/icon-192.png');
  generateIcon(512, 'icons/icon-512.png');
} catch(e) {
  // canvas module not available, create simple placeholder PNGs
  console.log('canvas not available, using fallback approach');
  process.exit(1);
}
