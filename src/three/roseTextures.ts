import * as THREE from 'three';

export interface RoseTextureSet {
  petalMap: THREE.CanvasTexture;
  petalOuterMap: THREE.CanvasTexture;
  petalBumpMap: THREE.CanvasTexture;
  leafMap: THREE.CanvasTexture;
  leafBumpMap: THREE.CanvasTexture;
  bokehMap: THREE.CanvasTexture;
  dispose: () => void;
}

function createPetalAlbedoCanvas(outer: boolean): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Rich dramatic velvet gradient: deep obsidian-burgundy throat -> crimson velvet -> muted dusty rose rim
  const grad = ctx.createLinearGradient(0, size, 0, 0);
  if (outer) {
    grad.addColorStop(0.0, '#120105');
    grad.addColorStop(0.28, '#380412');
    grad.addColorStop(0.58, '#660c24');
    grad.addColorStop(0.84, '#8f1f3d');
    grad.addColorStop(1.0, '#ab3c5a');
  } else {
    grad.addColorStop(0.0, '#0d0104');
    grad.addColorStop(0.32, '#29020c');
    grad.addColorStop(0.66, '#52081b');
    grad.addColorStop(0.90, '#781530');
    grad.addColorStop(1.0, '#962b48');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Soft warm darkening in the cupped belly for natural 3D depth between petals
  const pocket = ctx.createRadialGradient(
    size * 0.5,
    size * 0.68,
    size * 0.06,
    size * 0.5,
    size * 0.55,
    size * 0.62
  );
  pocket.addColorStop(0.0, 'rgba(14, 1, 5, 0.52)');
  pocket.addColorStop(0.58, 'rgba(62, 7, 22, 0.14)');
  pocket.addColorStop(1.0, 'rgba(220, 128, 152, 0.14)');
  ctx.fillStyle = pocket;
  ctx.fillRect(0, 0, size, size);

  // Ultra-fine botanical radial veins
  ctx.save();
  ctx.translate(size * 0.5, size * 1.03);
  ctx.lineWidth = 1.0;
  for (let i = -14; i <= 14; i++) {
    const spread = i / 14;
    ctx.beginPath();
    ctx.moveTo(spread * 10, 0);
    ctx.bezierCurveTo(
      spread * 52,
      -size * 0.35,
      spread * 95,
      -size * 0.72,
      spread * 138,
      -size * 1.08
    );
    ctx.strokeStyle =
      i % 2 === 0
        ? 'rgba(232, 160, 178, 0.08)'
        : 'rgba(18, 2, 7, 0.24)';
    ctx.stroke();
  }
  ctx.restore();

  // Velvety micro-grain
  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    ctx.fillStyle =
      i % 2 === 0
        ? 'rgba(240, 180, 196, 0.025)'
        : 'rgba(16, 1, 5, 0.05)';
    ctx.fillRect(x, y, 2, 2);
  }

  return canvas;
}

function createPetalBumpCanvas(): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(size * 0.5, size * 1.03);
  for (let i = -16; i <= 16; i++) {
    const s = i / 16;
    ctx.beginPath();
    ctx.moveTo(s * 10, 0);
    ctx.bezierCurveTo(s * 48, -size * 0.38, s * 96, -size * 0.74, s * 140, -size * 1.08);
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 0.9;
    ctx.strokeStyle = 'rgba(215, 215, 215, 0.24)';
    ctx.stroke();
  }
  ctx.restore();

  return canvas;
}

function createLeafCanvas(isBump: boolean): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  if (isBump) {
    ctx.fillStyle = '#787878';
    ctx.fillRect(0, 0, size, size);
  } else {
    const g = ctx.createLinearGradient(0, size, 0, 0);
    g.addColorStop(0.0, '#0d1a11');
    g.addColorStop(0.55, '#172e1e');
    g.addColorStop(0.90, '#243d24');
    g.addColorStop(1.0, '#3e1e23');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  ctx.beginPath();
  ctx.moveTo(size * 0.5, size);
  ctx.lineTo(size * 0.5, size * 0.04);
  ctx.lineWidth = isBump ? 4 : 2.8;
  ctx.strokeStyle = isBump ? '#d4d4d4' : 'rgba(84, 118, 78, 0.58)';
  ctx.stroke();

  for (let i = 1; i <= 8; i++) {
    const y = size - i * (size * 0.11);
    const reach = Math.sin((i / 9) * Math.PI) * size * 0.44;
    ctx.lineWidth = isBump ? 2 : 1.2;
    ctx.strokeStyle = isBump ? '#bebebe' : 'rgba(98, 132, 88, 0.36)';

    ctx.beginPath();
    ctx.moveTo(size * 0.5, y);
    ctx.quadraticCurveTo(size * 0.5 - reach * 0.5, y - 10, size * 0.5 - reach, y - 28);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(size * 0.5, y);
    ctx.quadraticCurveTo(size * 0.5 + reach * 0.5, y - 10, size * 0.5 + reach, y - 28);
    ctx.stroke();
  }

  return canvas;
}

function createBokehSpriteCanvas(): HTMLCanvasElement {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0.0, 'rgba(255, 240, 220, 0.96)');
  g.addColorStop(0.24, 'rgba(235, 192, 146, 0.58)');
  g.addColorStop(0.55, 'rgba(184, 91, 117, 0.18)');
  g.addColorStop(1.0, 'rgba(184, 91, 117, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export function createRoseTextures(maxAnisotropy: number): RoseTextureSet {
  const petalMap = new THREE.CanvasTexture(createPetalAlbedoCanvas(false));
  petalMap.colorSpace = THREE.SRGBColorSpace;
  petalMap.anisotropy = maxAnisotropy;

  const petalOuterMap = new THREE.CanvasTexture(createPetalAlbedoCanvas(true));
  petalOuterMap.colorSpace = THREE.SRGBColorSpace;
  petalOuterMap.anisotropy = maxAnisotropy;

  const petalBumpMap = new THREE.CanvasTexture(createPetalBumpCanvas());
  petalBumpMap.colorSpace = THREE.NoColorSpace;
  petalBumpMap.anisotropy = maxAnisotropy;

  const leafMap = new THREE.CanvasTexture(createLeafCanvas(false));
  leafMap.colorSpace = THREE.SRGBColorSpace;
  leafMap.anisotropy = maxAnisotropy;

  const leafBumpMap = new THREE.CanvasTexture(createLeafCanvas(true));
  leafBumpMap.colorSpace = THREE.NoColorSpace;
  leafBumpMap.anisotropy = maxAnisotropy;

  const bokehMap = new THREE.CanvasTexture(createBokehSpriteCanvas());
  bokehMap.colorSpace = THREE.SRGBColorSpace;

  return {
    petalMap,
    petalOuterMap,
    petalBumpMap,
    leafMap,
    leafBumpMap,
    bokehMap,
    dispose: () => {
      petalMap.dispose();
      petalOuterMap.dispose();
      petalBumpMap.dispose();
      leafMap.dispose();
      leafBumpMap.dispose();
      bokehMap.dispose();
    },
  };
}
