import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COPY,
  LOVE_LETTER_VIDEO_SRC,
  MOSAIC_PORTRAIT_FALLBACK_SRC,
  MULTILINGUAL_LOVE_PHRASES,
  ORIGINAL_PORTRAIT_SRC,
  computeRoseBloomTilt,
  getRoseStagePose,
} from './experienceData';

test('original preserved media assets are wired locally', () => {
  assert.equal(LOVE_LETTER_VIDEO_SRC, '/media/love_letter_ankita.mp4');
  assert.equal(MOSAIC_PORTRAIT_FALLBACK_SRC, '/media/ankita-mosaic-poster.jpg');
  assert.equal(ORIGINAL_PORTRAIT_SRC, '/assets/aistudio/ankita_4d5a5fe2.jpg');
  assert.ok(MULTILINGUAL_LOVE_PHRASES.length >= 20);
});

test('confession text matches exact Master Directive wording with zero pressure copy', () => {
  assert.equal(COPY.openingName, 'Ankita');
  assert.equal(COPY.openingButton, 'Begin');
  assert.equal(COPY.confessionGreeting, 'Ankita,');
  assert.equal(
    COPY.confessionBody,
    "Somewhere between our conversations, little moments and all the things left unsaid, I realised that you've become someone special to me."
  );
  assert.equal(COPY.confessionHighlight, "I've fallen for you.");
  assert.equal(COPY.confessionQuestion, 'Would you like to be more than friends?');
  assert.equal(COPY.confessionSignature, '— Suraj');
  assert.equal(COPY.closingSignature, 'Suraj.');
  const allCopy = Object.values(COPY).join(' ').toLowerCase();
  assert.equal(allCopy.includes('no pressure'), false);
});

test('getRoseStagePose clamps scroll bounds and adapts smoothly for mobile viewports', () => {
  const startDesktop = getRoseStagePose(-0.5, false);
  const exactStartDesktop = getRoseStagePose(0, false);
  assert.deepEqual(startDesktop, exactStartDesktop);

  const midDesktop = getRoseStagePose(0.24, false);
  const midMobile = getRoseStagePose(0.24, true);
  assert.ok(Math.abs(midMobile.x) < Math.abs(midDesktop.x));
  assert.ok(midMobile.camZ > midDesktop.camZ);

  const endDesktop = getRoseStagePose(2.0, false);
  assert.ok(endDesktop.bloom > exactStartDesktop.bloom);
  assert.ok(endDesktop.x < 0);
});

test('computeRoseBloomTilt opens outer petals more than inner bud petals', () => {
  const innerClosed = computeRoseBloomTilt(0.2, 0.1, 0);
  const innerOpen = computeRoseBloomTilt(0.2, 0.1, 1);
  const outerClosed = computeRoseBloomTilt(0.8, 0.95, 0);
  const outerOpen = computeRoseBloomTilt(0.8, 0.95, 1);

  assert.equal(innerClosed, 0.2);
  assert.ok(innerOpen > innerClosed);
  assert.ok(outerOpen - outerClosed > innerOpen - innerClosed);
});
