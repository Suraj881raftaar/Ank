import * as THREE from 'three';
import type { RoseTextureSet } from './roseTextures';

export interface PetalFieldSystem {
  group: THREE.Group;
  triggerBurst: (originX: number, originY: number, originZ: number, strength?: number) => void;
  update: (delta: number, elapsed: number) => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

interface DriftingPetalState {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  swayPhase: number;
  swayAmp: number;
  scale: number;
}

function buildFloatingPetalGeometry(): THREE.BufferGeometry {
  const segU = 6;
  const segV = 7;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const widthProfile = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.96);
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2;
      const x = s * 0.14 * widthProfile;
      const y = (v - 0.5) * 0.24;
      const z = 0.045 * Math.sin(v * Math.PI) - 0.032 * s * s;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createPetalField(
  textures: RoseTextureSet,
  lowPower = false
): PetalFieldSystem {
  const group = new THREE.Group();
  group.name = 'AmbientPetalAndBokehField';

  // 1. Instanced tumbling 3D rose petals (lightweight for mid-range Android)
  const petalCount = lowPower ? 18 : 28;
  const petalGeo = buildFloatingPetalGeometry();
  const petalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.80,
    metalness: 0.02,
    envMapIntensity: 0.36,
    sheen: 0.32,
    sheenColor: new THREE.Color('#d87c94'),
    emissive: new THREE.Color('#20040d'),
    emissiveIntensity: 0.16,
    side: THREE.DoubleSide,
  });

  const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  petalMesh.frustumCulled = false;

  const palette = ['#4b091c', '#6e142f', '#8f2242', '#ab3e5e', '#c66882'];
  const states: DriftingPetalState[] = [];

  for (let i = 0; i < petalCount; i++) {
    const seed = (i + 1) * 1.6180339;
    const frac = (n: number) => ((Math.sin(seed * n) * 43758.5453) % 1 + 1) % 1;

    states.push({
      x: (frac(12.7) - 0.5) * 11.5,
      y: (frac(41.3) - 0.5) * 8.2,
      z: (frac(73.9) - 0.5) * 6.5 - 1.2,
      rx: frac(19.2) * Math.PI * 2,
      ry: frac(29.8) * Math.PI * 2,
      rz: frac(53.4) * Math.PI * 2,
      vx: (frac(31.5) - 0.5) * 0.12,
      vy: -(0.12 + frac(17.1) * 0.15),
      vz: (frac(61.9) - 0.5) * 0.06,
      spinX: (frac(23.3) - 0.5) * 0.58,
      spinY: (frac(47.7) - 0.5) * 0.62,
      spinZ: (frac(83.1) - 0.5) * 0.42,
      swayPhase: frac(11.3) * Math.PI * 2,
      swayAmp: 0.22 + frac(37.2) * 0.30,
      scale: 0.58 + frac(67.4) * 0.48,
    });

    _color.set(palette[i % palette.length]);
    petalMesh.setColorAt(i, _color);
  }
  if (petalMesh.instanceColor) {
    petalMesh.instanceColor.needsUpdate = true;
  }
  group.add(petalMesh);

  // 2. Soft floating champagne-gold & dusty-rose bokeh particles
  const dustCount = lowPower ? 64 : 108;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustColors = new Float32Array(dustCount * 3);
  const dustBaseY = new Float32Array(dustCount);
  const dustSpeed = new Float32Array(dustCount);
  const dustPhase = new Float32Array(dustCount);

  const dustPalette = ['#f2d6a6', '#f7f1ea', '#e8a8bb', '#d97693'];
  for (let i = 0; i < dustCount; i++) {
    const f = (n: number) => ((Math.sin((i + 7) * n) * 29341.123) % 1 + 1) % 1;
    dustPositions[i * 3] = (f(11.7) - 0.5) * 14.0;
    const y = (f(23.9) - 0.5) * 9.5;
    dustPositions[i * 3 + 1] = y;
    dustBaseY[i] = y;
    dustPositions[i * 3 + 2] = (f(37.1) - 0.5) * 8.5 - 1.4;
    dustSpeed[i] = 0.08 + f(43.3) * 0.16;
    dustPhase[i] = f(59.7) * Math.PI * 2;

    _color.set(dustPalette[i % dustPalette.length]);
    dustColors[i * 3] = _color.r;
    dustColors[i * 3 + 1] = _color.g;
    dustColors[i * 3 + 2] = _color.b;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));

  const dustMat = new THREE.PointsMaterial({
    size: 0.24,
    map: textures.bokehMap,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    sizeAttenuation: true,
  });

  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.frustumCulled = false;
  group.add(dustPoints);

  // 3. Interactive click-to-bloom burst particle ring
  const burstCount = 48;
  const burstPos = new Float32Array(burstCount * 3);
  const burstCol = new Float32Array(burstCount * 3);
  const burstVel = new Float32Array(burstCount * 3);
  let burstLife = 0;

  for (let i = 0; i < burstCount; i++) {
    burstPos[i * 3] = 0;
    burstPos[i * 3 + 1] = -99;
    burstPos[i * 3 + 2] = 0;
    _color.set(i % 2 === 0 ? '#f4d39b' : '#f1b3c4');
    burstCol[i * 3] = _color.r;
    burstCol[i * 3 + 1] = _color.g;
    burstCol[i * 3 + 2] = _color.b;
  }

  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));

  const burstMat = new THREE.PointsMaterial({
    size: 0.28,
    map: textures.bokehMap,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    sizeAttenuation: true,
  });

  const burstPoints = new THREE.Points(burstGeo, burstMat);
  burstPoints.frustumCulled = false;
  group.add(burstPoints);

  const triggerBurst = (originX: number, originY: number, originZ: number, strength = 1) => {
    burstLife = 1.0;
    const posAttr = burstGeo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < burstCount; i++) {
      const phi = (i / burstCount) * Math.PI * 2;
      const elev = Math.sin(i * 2.1) * 0.65;
      const spd = (0.75 + (i % 5) * 0.24) * strength;
      arr[i * 3] = originX;
      arr[i * 3 + 1] = originY;
      arr[i * 3 + 2] = originZ;
      burstVel[i * 3] = Math.cos(phi) * spd;
      burstVel[i * 3 + 1] = (0.45 + elev) * spd;
      burstVel[i * 3 + 2] = Math.sin(phi) * spd;
    }
    posAttr.needsUpdate = true;
    burstMat.opacity = 0.95;
  };

  const update = (delta: number, elapsed: number) => {
    const dt = Math.min(delta, 0.05);

    // Update instanced tumbling petals
    for (let i = 0; i < petalCount; i++) {
      const p = states[i];
      p.x += (p.vx + Math.sin(elapsed * 0.55 + p.swayPhase) * 0.09 * p.swayAmp) * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rx += p.spinX * dt;
      p.ry += p.spinY * dt;
      p.rz += p.spinZ * dt;

      if (p.y < -4.6) {
        p.y = 4.6;
        p.x = ((Math.sin((elapsed + i) * 19.3) * 0.5) * 11.2);
      }
      if (p.x > 6.2) p.x = -6.2;
      if (p.x < -6.2) p.x = 6.2;

      _dummy.position.set(p.x, p.y, p.z);
      _dummy.rotation.set(p.rx, p.ry, p.rz);
      _dummy.scale.setScalar(p.scale);
      _dummy.updateMatrix();
      petalMesh.setMatrixAt(i, _dummy.matrix);
    }
    petalMesh.instanceMatrix.needsUpdate = true;

    // Update gentle bokeh particles
    const dAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    const dArr = dAttr.array as Float32Array;
    for (let i = 0; i < dustCount; i++) {
      dArr[i * 3 + 1] += dustSpeed[i] * dt;
      dArr[i * 3] += Math.sin(elapsed * 0.35 + dustPhase[i]) * 0.04 * dt;
      if (dArr[i * 3 + 1] > 4.9) {
        dArr[i * 3 + 1] = -4.9;
      }
    }
    dAttr.needsUpdate = true;

    // Update click bloom burst
    if (burstLife > 0) {
      burstLife = Math.max(0, burstLife - dt * 0.52);
      const bAttr = burstGeo.getAttribute('position') as THREE.BufferAttribute;
      const bArr = bAttr.array as Float32Array;
      for (let i = 0; i < burstCount; i++) {
        bArr[i * 3] += burstVel[i * 3] * dt;
        bArr[i * 3 + 1] += burstVel[i * 3 + 1] * dt;
        bArr[i * 3 + 2] += burstVel[i * 3 + 2] * dt;
        burstVel[i * 3] *= 0.965;
        burstVel[i * 3 + 1] = burstVel[i * 3 + 1] * 0.965 - 0.16 * dt;
        burstVel[i * 3 + 2] *= 0.965;
      }
      bAttr.needsUpdate = true;
      burstMat.opacity = burstLife * 0.92;
    }
  };

  return {
    group,
    triggerBurst,
    update,
    dispose: () => {
      petalGeo.dispose();
      petalMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      burstGeo.dispose();
      burstMat.dispose();
    },
  };
}
