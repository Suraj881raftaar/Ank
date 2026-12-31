import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COPY,
  LOVE_LETTER_VIDEO_SRC,
  computeRoseBloomTilt,
  getRoseStagePose,
} from './experienceData';

test('exact required video path is wired locally', () => {
  assert.equal(LOVE_LETTER_VIDEO_SRC, '/assets/aistudio/love_letter_ankita__2__a0ccf4c9.mp4');
});

test('confession text matches exact wording and omits forbidden pressure copy', () => {
  assert.equal(COPY.openingTitle, 'A little something for you, Ankita ❤️');
  assert.equal(COPY.openingSubtitle, 'A story made with love, just for you.');
  assert.equal(COPY.openingButton, 'Begin the experience');
  assert.equal(COPY.interludeMessage, 'Every word in every language, still says you.');
  assert.deepEqual(COPY.confessionLines, [
    'I’ve fallen for you.',
    'Somewhere between our conversations, little moments and all those ordinary days, I started feeling something more.',
    'Would you like to be more than friends?',
  ]);
  const joined = COPY.confessionLines.join(' ').toLowerCase();
  assert.equal(joined.includes('no pressure'), false);
  assert.equal(COPY.finalSignature, 'With a little courage and a lot of honesty — Suraj.');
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
