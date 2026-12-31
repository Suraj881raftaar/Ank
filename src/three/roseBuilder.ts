import * as THREE from 'three';
import { computeRoseBloomTilt } from '../data/experienceData';
import type { RoseTextureSet } from './roseTextures';

export interface AnimatedPetal {
  pivot: THREE.Group;
  baseTilt: number;
  layerRatio: number;
  phase: number;
}

export interface RoseAssembly {
  root: THREE.Group;
  hitProxy: THREE.Mesh;
  petals: AnimatedPetal[];
  companions: THREE.Group[];
  setBloom: (bloom: number, elapsed: number) => void;
  dispose: () => void;
}

/**
 * Generates a plush, rounded, cupped velvet rose petal with a smooth rolled
 * outer rim (no jagged spikes or flat umbrella shape).
 * Base sits at (0, 0, 0); rotating +X tilts the petal gracefully outward.
 */
function buildPetalGeometry(
  width: number,
  height: number,
  cupDepth: number,
  lipCurl: number
): THREE.BufferGeometry {
  const segU = 18;
  const segV = 20;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base attached at receptacle, 1 = rounded soft upper rim
    // True plush obovate rose petal silhouette:
    // Narrow base -> wide full rounded shoulders around v=0.68 -> broad semicircular crown (never a sharp point!)
    const lowerTaper = 0.44 + 0.56 * Math.sin(Math.min(1, v / 0.64) * Math.PI * 0.5);
    const crownRound = v > 0.64 ? Math.sqrt(Math.max(0.01, 1 - Math.pow((v - 0.64) / 0.36, 2))) : 1;
    const widthProfile = lowerTaper * crownRound;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2; // -1..1

      const x = s * width * 0.52 * widthProfile;

      // Broad soft curved upper edge like a classic Damask / garden rose
      const arch = (1 - s * s) * 0.04 * height * Math.pow(v, 1.4);
      const y = v * height + arch;

      // Deep inward cup (-Z faces the heart of the rose)
      // Gentle outward roll strictly near the top 22% edge so underside never flips awkwardly down
      const cup = -cupDepth * (1 - s * s * 0.85) * Math.sin(v * Math.PI * 0.92);
      const rimRoll = lipCurl * Math.pow(Math.max(0, v - 0.72) / 0.28, 2.0) * (0.65 + 0.35 * (1 - s * s));
      const sideWrap = -cupDepth * 0.26 * (s * s) * Math.pow(v, 0.75);
      const softWave = Math.sin(s * Math.PI * 1.5) * 0.008 * width * Math.pow(v, 2.0);

      const z = cup + rimRoll + sideWrap + softWave;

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

function buildSepalGeometry(): THREE.BufferGeometry {
  const segU = 8;
  const segV = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const widthProfile = Math.sin(Math.pow(v, 0.55) * Math.PI) * (1 - v * 0.6);
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2;
      const x = s * 0.14 * widthProfile;
      const y = v * 0.82;
      const z = 0.06 * Math.sin(v * Math.PI) + 0.42 * Math.pow(v, 2.2) - 0.02 * (1 - s * s);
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

function buildLeafGeometry(length: number, width: number): THREE.BufferGeometry {
  const segU = 10;
  const segV = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const serration = v > 0.15 && v < 0.92 ? 1 + Math.sin(v * Math.PI * 14) * 0.05 : 1;
    const w = Math.sin(Math.pow(v, 0.7) * Math.PI) * width * 0.5 * serration;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2;
      const x = s * w;
      const y = v * length;
      const z = -0.18 * v * v * length + Math.abs(s) * 0.05 * width;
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

export function createSculptedRose(
  textures: RoseTextureSet,
  isSoftwareGl: boolean
): RoseAssembly {
  const root = new THREE.Group();
  root.name = 'HeroRose';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // Deep crimson/burgundy velvet materials (calibrated envMapIntensity + sheen so folds stay rich and moody!)
  const innerPetalMat = new THREE.MeshPhysicalMaterial({
    map: textures.petalMap,
    bumpMap: textures.petalBumpMap,
    bumpScale: 0.022,
    roughness: 0.86,
    metalness: 0.01,
    envMapIntensity: 0.24,
    sheen: 0.36,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color('#9e2646'),
    emissive: new THREE.Color('#1d0209'),
    emissiveIntensity: 0.12,
    side: THREE.DoubleSide,
  });

  const outerPetalMat = new THREE.MeshPhysicalMaterial({
    map: textures.petalOuterMap,
    bumpMap: textures.petalBumpMap,
    bumpScale: 0.026,
    roughness: 0.78,
    metalness: 0.01,
    envMapIntensity: 0.28,
    sheen: 0.40,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color('#b83d5e'),
    emissive: new THREE.Color('#22030c'),
    emissiveIntensity: 0.10,
    side: THREE.DoubleSide,
  });

  // Waxy botanical stem & leaf contrast (roughness 0.34 vs 0.80 velvet petals!)
  const stemMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1c3320'),
    roughness: 0.48,
    metalness: 0.04,
    envMapIntensity: 0.55,
  });

  const leafMat = new THREE.MeshPhysicalMaterial({
    map: textures.leafMap,
    bumpMap: textures.leafBumpMap,
    bumpScale: 0.03,
    roughness: 0.34,
    metalness: 0.03,
    envMapIntensity: 0.65,
    clearcoat: 0.35,
    clearcoatRoughness: 0.34,
    side: THREE.DoubleSide,
  });

  const thornMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3d191e'),
    roughness: 0.42,
    metalness: 0.08,
  });

  const stamenMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dfc08b'),
    emissive: new THREE.Color('#805824'),
    emissiveIntensity: 0.55,
    roughness: 0.45,
    metalness: 0.55,
  });

  materials.push(innerPetalMat, outerPetalMat, stemMat, leafMat, thornMat, stamenMat);

  // Three graduated rounded rose petal shells
  const petalBudGeo = buildPetalGeometry(0.64, 0.84, 0.30, 0.08);
  const petalMidGeo = buildPetalGeometry(0.92, 0.96, 0.36, 0.14);
  const petalOuterGeo = buildPetalGeometry(1.16, 1.06, 0.34, 0.20);
  geometries.push(petalBudGeo, petalMidGeo, petalOuterGeo);

  const bloomHead = new THREE.Group();
  bloomHead.position.set(0, 0.48, 0);
  root.add(bloomHead);

  // Warm champagne-gold stamen glow tucked deep inside the tight bud spiral
  const stamenGeo = new THREE.SphereGeometry(0.095, 12, 10);
  geometries.push(stamenGeo);
  const stamenCore = new THREE.Mesh(stamenGeo, stamenMat);
  stamenCore.scale.set(1, 0.78, 1);
  stamenCore.position.set(0, 0.28, 0);
  bloomHead.add(stamenCore);

  // 36 tightly spiral-layered petals forming a true upright cupped garden rose
  const totalPetals = 36;
  const goldenAngle = 2.399963229728653;
  const petals: AnimatedPetal[] = [];

  for (let i = 0; i < totalPetals; i++) {
    const ratio = i / (totalPetals - 1); // 0 = innermost heart, 1 = outermost guard petal
    const theta = i * goldenAngle;

    const ring = new THREE.Group();
    ring.rotation.y = theta;

    const pivot = new THREE.Group();
    const radius = 0.04 + Math.pow(ratio, 1.24) * 0.24;
    const heightOffset = 0.08 - ratio * 0.12;
    pivot.position.set(0, heightOffset, radius);

    // Crucial rose silhouette fix:
    // Inner petals cup gently INWARD (-0.18 rad) around the heart;
    // Outer petals open progressively upward into a lush velvety chalice (never splaying flat!)
    const baseTilt = -0.18 + Math.pow(ratio, 1.38) * 0.68;
    pivot.rotation.x = baseTilt;

    const geo = ratio < 0.30 ? petalBudGeo : ratio < 0.68 ? petalMidGeo : petalOuterGeo;
    const mat = ratio < 0.48 ? innerPetalMat : outerPetalMat;
    const petalMesh = new THREE.Mesh(geo, mat);
    const scale = 0.72 + ratio * 0.38;
    petalMesh.scale.set(scale, scale * (0.96 + Math.sin(i * 1.7) * 0.04), scale);
    petalMesh.castShadow = !isSoftwareGl && ratio > 0.45;
    petalMesh.receiveShadow = !isSoftwareGl;
    petalMesh.rotation.z = Math.sin(i * 2.7) * 0.035;
    pivot.add(petalMesh);

    ring.add(pivot);
    bloomHead.add(ring);

    petals.push({
      pivot,
      baseTilt,
      layerRatio: ratio,
      phase: i * 0.47,
    });
  }

  // Sculpted calyx receptacle cradling the rounded base of the rose
  const calyxPoints = [
    new THREE.Vector2(0.055, -0.56),
    new THREE.Vector2(0.075, -0.34),
    new THREE.Vector2(0.15, -0.18),
    new THREE.Vector2(0.28, -0.02),
    new THREE.Vector2(0.30, 0.06),
    new THREE.Vector2(0.22, 0.10),
  ];
  const calyxGeo = new THREE.LatheGeometry(calyxPoints, 20);
  geometries.push(calyxGeo);
  const calyx = new THREE.Mesh(calyxGeo, stemMat);
  bloomHead.add(calyx);

  // 5 graceful curved sepals hugging under the outer chalice
  const sepalGeo = buildSepalGeometry();
  geometries.push(sepalGeo);
  for (let s = 0; s < 5; s++) {
    const sg = new THREE.Group();
    sg.rotation.y = (s / 5) * Math.PI * 2 + 0.3;
    const sepal = new THREE.Mesh(sepalGeo, leafMat);
    sepal.position.set(0, -0.04, 0.23);
    sepal.rotation.x = 1.48 + (s % 2) * 0.08;
    sepal.scale.setScalar(0.95 + (s % 3) * 0.07);
    sg.add(sepal);
    bloomHead.add(sg);
  }

  // Gently curving S-shaped botanical stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.0, 0),
    new THREE.Vector3(-0.07, -0.82, 0.04),
    new THREE.Vector3(0.11, -1.85, -0.07),
    new THREE.Vector3(0.02, -3.0, -0.16),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 28, 0.062, 12, false);
  geometries.push(stemGeo);
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.castShadow = !isSoftwareGl;
  root.add(stem);

  const thornGeo = new THREE.ConeGeometry(0.032, 0.13, 8);
  geometries.push(thornGeo);
  const thornConfigs = [
    { t: 0.24, angle: 0.8 },
    { t: 0.46, angle: 3.1 },
    { t: 0.69, angle: 5.0 },
    { t: 0.85, angle: 1.9 },
  ];
  for (const cfg of thornConfigs) {
    const pt = stemCurve.getPoint(cfg.t);
    const thorn = new THREE.Mesh(thornGeo, thornMat);
    thorn.position.copy(pt);
    thorn.rotation.z = -Math.PI * 0.55;
    thorn.rotation.y = cfg.angle;
    thorn.translateY(0.05);
    root.add(thorn);
  }

  const leafGeoLarge = buildLeafGeometry(0.88, 0.48);
  const leafGeoSmall = buildLeafGeometry(0.62, 0.36);
  geometries.push(leafGeoLarge, leafGeoSmall);

  const buildLeafBranch = (tOnStem: number, yaw: number, scale: number) => {
    const branch = new THREE.Group();
    branch.position.copy(stemCurve.getPoint(tOnStem));
    branch.rotation.y = yaw;
    branch.scale.setScalar(scale);

    const petioleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.30, 0.14, 0.06),
      new THREE.Vector3(0.56, 0.06, 0.12),
    ]);
    const petioleGeo = new THREE.TubeGeometry(petioleCurve, 10, 0.02, 6, false);
    geometries.push(petioleGeo);
    branch.add(new THREE.Mesh(petioleGeo, stemMat));

    const tipLeaf = new THREE.Mesh(leafGeoLarge, leafMat);
    tipLeaf.position.set(0.54, 0.06, 0.12);
    tipLeaf.rotation.set(0.34, 0.1, -1.26);
    branch.add(tipLeaf);

    const leftLeaf = new THREE.Mesh(leafGeoSmall, leafMat);
    leftLeaf.position.set(0.31, 0.12, 0.08);
    leftLeaf.rotation.set(0.42, 0.55, -0.76);
    branch.add(leftLeaf);

    const rightLeaf = new THREE.Mesh(leafGeoSmall, leafMat);
    rightLeaf.position.set(0.33, 0.11, 0.05);
    rightLeaf.rotation.set(0.42, -0.55, -1.90);
    branch.add(rightLeaf);

    return branch;
  };

  root.add(buildLeafBranch(0.36, 0.52, 0.96));
  root.add(buildLeafBranch(0.58, -2.55, 0.88));

  const proxyGeo = new THREE.SphereGeometry(1.4, 12, 12);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  geometries.push(proxyGeo);
  materials.push(proxyMat);
  const hitProxy = new THREE.Mesh(proxyGeo, proxyMat);
  hitProxy.position.set(0, 0.65, 0);
  hitProxy.layers.set(1);
  root.add(hitProxy);

  // Distant companion rosebuds reusing shared geometries & materials for atmospheric garden depth
  const buildCompanionBud = (
    x: number,
    y: number,
    z: number,
    scale: number,
    tiltX: number,
    tiltZ: number
  ): THREE.Group => {
    const bud = new THREE.Group();
    bud.position.set(x, y, z);
    bud.rotation.set(tiltX, 0, tiltZ);
    bud.scale.setScalar(scale);

    const budHead = new THREE.Group();
    budHead.position.set(0, 0.36, 0);
    bud.add(budHead);

    const budPetals = 14;
    for (let i = 0; i < budPetals; i++) {
      const r = i / (budPetals - 1);
      const ring = new THREE.Group();
      ring.rotation.y = i * goldenAngle;
      const pv = new THREE.Group();
      pv.position.set(0, 0.06 - r * 0.08, 0.04 + r * 0.14);
      pv.rotation.x = -0.14 + Math.pow(r, 1.35) * 0.52;
      const m = new THREE.Mesh(r < 0.5 ? petalBudGeo : petalMidGeo, r < 0.45 ? innerPetalMat : outerPetalMat);
      m.scale.setScalar(0.68 + r * 0.24);
      pv.add(m);
      ring.add(pv);
      budHead.add(ring);
    }

    const budCalyx = new THREE.Mesh(calyxGeo, stemMat);
    budCalyx.scale.setScalar(0.76);
    budHead.add(budCalyx);

    const budStem = new THREE.Mesh(stemGeo, stemMat);
    budStem.scale.set(0.72, 0.85, 0.72);
    bud.add(budStem);

    return bud;
  };

  const companions = [
    buildCompanionBud(-2.95, -0.55, -2.5, 0.62, 0.48, 0.22),
    buildCompanionBud(3.1, -0.78, -2.9, 0.56, 0.46, -0.24),
  ];

  const setBloom = (bloom: number, elapsed: number) => {
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const breathe = Math.sin(elapsed * 0.95 + p.phase) * 0.018 * (0.35 + p.layerRatio);
      p.pivot.rotation.x = computeRoseBloomTilt(p.baseTilt, p.layerRatio, bloom) + breathe;
    }
  };

  return {
    root,
    hitProxy,
    petals,
    companions,
    setBloom,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
