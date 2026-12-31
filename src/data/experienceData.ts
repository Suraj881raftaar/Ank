/**
 * Central constants and pure scroll/bloom choreography math for
 * Ankita — An Interactive 3D Love Letter.
 *
 * Uses the exact locally bundled, unmodified uploaded video files.
 */

export const LOVE_LETTER_VIDEO_SRC = '/media/love_letter_ankita.mp4';
export const LOVE_LETTER_POSTER_SRC = '/media/love_letter_poster.jpg';
export const MOSAIC_PORTRAIT_FALLBACK_SRC = '/media/ankita-mosaic-poster.jpg';
export const ORIGINAL_PORTRAIT_SRC = '/assets/aistudio/ankita_4d5a5fe2.jpg';

export const MULTILINGUAL_LOVE_PHRASES: ReadonlyArray<string> = [
  'I love you',
  'मैं तुमसे प्यार करता हूँ',
  'Te amo',
  'Je t’aime',
  'Ti amo',
  'Ich liebe dich',
  'Eu te amo',
  '愛してる',
  '사랑해',
  'أحبك',
  'আমি তোমায় ভালোবাসি',
  'मी तुझ्यावर प्रेम करतो',
  'நான் உன்னை காதலிக்கிறேன்',
  'నేను నిన్ను ప్రేమిస్తున్నాను',
  'Seni seviyorum',
  'Я тебя люблю',
  'Σ’ αγαπώ',
  'Ik hou van jou',
  'Kocham cię',
  'Jag älskar dig',
  'Aku cinta kamu',
  'میں تم سے پیار کرتا ہوں',
  'Nakupenda',
  'Mahal kita',
  'Anh yêu em',
];

export const COPY = {
  openingName: 'Ankita',
  openingTitle: 'A little something for you, Ankita',
  openingSubtitle: 'A quiet story made with warmth and honesty.',
  openingButton: 'Begin',
  gardenCaption: 'Every quiet moment, blooming slowly.',
  portraitCaption: 'Every word in every language, still says you.',
  confessionOpening: 'I like you.',
  confessionParagraphs: [
    "You don't have to feel the same, and I won't love you any less for it.",
    "I just think you're too beautiful a soul to leave these words unsaid.",
    'Maybe God brought you into my life for a reason.',
    "I don't know what tomorrow holds.",
    "But if you'd like, we could get to know each other a little more, spend some time together, and see where life takes us.",
    "There's no pressure and no expectations. I'd just love the chance to discover what this could become, one moment at a time.",
  ] as const,
  confessionClosingPrefix:
    "So before tomorrow arrives, I just wanted you to know that you've become ",
  confessionClosingHighlight: 'someone my heart is grateful to have met.',
  confessionSignature: '— Suraj',
  closingNote: 'With a little courage and full honesty.',
  closingSignature: 'Suraj.',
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
 * 0.00 — Opening: heroic floating rose above Ankita's name
 * 0.42 — Love Letter Video: steps gracefully left, keeping exact 9:16 film unobstructed
 * 0.76 — Quote & Confession: flanks softly left beside the heartfelt letter
 * 1.00 — Ending: luminous rose framing Suraj's closing signature
 */
const POSE_KEYS: ReadonlyArray<{ at: number; pose: RosePose }> = [
  {
    at: 0.0,
    pose: { x: 0.0, y: 0.82, z: -0.35, scale: 1.02, rotX: 0.66, rotZ: -0.10, camZ: 6.4, camY: 0.15, bloom: 0.12, glow: 1.05 },
  },
  {
    at: 0.42,
    pose: { x: -3.2, y: 0.18, z: -1.8, scale: 0.86, rotX: 0.60, rotZ: 0.18, camZ: 7.4, camY: 0.0, bloom: 0.22, glow: 0.84 },
  },
  {
    at: 0.76,
    pose: { x: -3.7, y: 0.24, z: -2.0, scale: 0.88, rotX: 0.60, rotZ: 0.12, camZ: 7.4, camY: 0.05, bloom: 0.26, glow: 0.88 },
  },
  {
    at: 1.0,
    pose: { x: -3.7, y: 0.34, z: -1.6, scale: 0.94, rotX: 0.60, rotZ: 0.10, camZ: 7.2, camY: 0.08, bloom: 0.32, glow: 1.04 },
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
