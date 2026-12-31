/**
 * Central constants and pure scroll/bloom choreography math for
 * Ankita — An Interactive 3D Love Letter.
 *
 * Uses the exact locally bundled, unmodified uploaded video files.
 */

export const LOVE_LETTER_VIDEO_SRC = '/assets/aistudio/love_letter_ankita__2__a0ccf4c9.mp4';
export const LOVE_LETTER_POSTER_SRC = '/media/love_letter_poster.jpg';

export const COPY = {
  openingTitle: 'A little something for you, Ankita ❤️',
  openingSubtitle: 'A story made with love, just for you.',
  openingButton: 'Begin the experience',
  interludeMessage: 'Every word in every language, still says you.',
  confessionLines: [
    'I’ve fallen for you.',
    'Somewhere between our conversations, little moments and all those ordinary days, I started feeling something more.',
    'Would you like to be more than friends?',
  ] as const,
  finalSignature: 'With a little courage and a lot of honesty — Suraj.',
} as const;

export interface RosePose {
  /** World X offset for the rose group */
  x: number;
  /** World Y offset for the rose group */
  y: number;
  /** World Z offset for the rose group */
  z: number;
  /** Uniform rose scale */
  scale: number;
  /** Pitch tilt in radians */
  rotX: number;
  /** Roll tilt in radians */
  rotZ: number;
  /** Camera Z distance */
  camZ: number;
  /** Camera Y target */
  camY: number;
  /** Target petal bloom openness (0 = lush semi-open, 1 = wide radiant bloom) */
  bloom: number;
  /** Ambient rose light intensity multiplier */
  glow: number;
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPose(a: RosePose, b: RosePose, t: number): RosePose {
  const s = smoothstep(t);
  return {
    x: lerp(a.x, b.x, s),
    y: lerp(a.y, b.y, s),
    z: lerp(a.z, b.z, s),
    scale: lerp(a.scale, b.scale, s),
    rotX: lerp(a.rotX, b.rotX, s),
    rotZ: lerp(a.rotZ, b.rotZ, s),
    camZ: lerp(a.camZ, b.camZ, s),
    camY: lerp(a.camY, b.camY, s),
    bloom: lerp(a.bloom, b.bloom, s),
    glow: lerp(a.glow, b.glow, s),
  };
}

/**
 * Keyframed rose poses across normalized scroll progress [0..1]:
 * 0.00 — OpeningScene: heroic floating rose right above the opening words
 * 0.36 — LoveLetterAnimation: steps gracefully aside so the exact 9:16 video stays unobstructed
 * 0.68 — Interlude & ConfessionScene: drifts warmly beside the compact quotes sanctuary
 * 1.00 — FinalScene: glides serene and luminous back to center stage
 */
const POSE_KEYS: ReadonlyArray<{ at: number; pose: RosePose }> = [
  {
    at: 0.0,
    pose: { x: 0.0, y: 0.85, z: -0.35, scale: 1.02, rotX: 0.68, rotZ: -0.10, camZ: 6.4, camY: 0.15, bloom: 0.14, glow: 1.08 },
  },
  {
    at: 0.36,
    pose: { x: -3.2, y: 0.18, z: -1.8, scale: 0.86, rotX: 0.60, rotZ: 0.18, camZ: 7.4, camY: 0.0, bloom: 0.22, glow: 0.82 },
  },
  {
    at: 0.68,
    pose: { x: -3.8, y: 0.25, z: -2.2, scale: 0.88, rotX: 0.60, rotZ: 0.14, camZ: 7.5, camY: 0.05, bloom: 0.24, glow: 0.82 },
  },
  {
    at: 1.0,
    pose: { x: -3.7, y: 0.35, z: -1.6, scale: 0.94, rotX: 0.60, rotZ: 0.10, camZ: 7.2, camY: 0.08, bloom: 0.30, glow: 0.98 },
  },
];

export function getRoseStagePose(scrollProgress: number, isNarrowViewport: boolean): RosePose {
  const p = clamp01(scrollProgress);
  let base = POSE_KEYS[POSE_KEYS.length - 1].pose;

  for (let i = 0; i < POSE_KEYS.length - 1; i++) {
    const a = POSE_KEYS[i];
    const b = POSE_KEYS[i + 1];
    if (p <= b.at) {
      const span = b.at - a.at || 1;
      base = lerpPose(a.pose, b.pose, (p - a.at) / span);
      break;
    }
  }

  if (!isNarrowViewport) {
    return base;
  }

  // On narrow mobile screens, pull the rose slightly deeper and center its horizontal drift
  // so it frames the vertical experience gracefully without crowding the portrait videos.
  return {
    ...base,
    x: base.x * 0.38,
    y: base.y + 0.12,
    z: base.z - 0.9,
    scale: base.scale * 0.82,
    camZ: base.camZ + 0.9,
  };
}

/**
 * Computes per-petal radial tilt as a function of bloom pulse [0..1].
 * Innermost bud petals unfurl subtly while outer velvet petals open gracefully.
 */
export function computeRoseBloomTilt(
  baseTilt: number,
  layerRatio: number,
  bloomAmount: number
): number {
  const layer = clamp01(layerRatio);
  const bloom = clamp01(bloomAmount);
  const spread = 0.08 + layer * 0.34;
  return baseTilt + bloom * spread;
}
