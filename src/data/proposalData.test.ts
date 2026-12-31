import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FILM_CHAPTERS,
  FILM_DURATION,
  LOVE_LANGUAGES,
  TOTAL_LANGUAGES,
  filterLanguages,
  formatTimecode,
  getActiveChapter,
} from './proposalData';

test('LOVE_LANGUAGES matches the exact 56 rendered languages', () => {
  assert.equal(LOVE_LANGUAGES.length, TOTAL_LANGUAGES);
  const uniqueNames = new Set(LOVE_LANGUAGES.map((l) => l.name));
  assert.equal(uniqueNames.size, TOTAL_LANGUAGES);
});

test('FILM_CHAPTERS cover 0..22s monotonically without gaps or overlaps', () => {
  assert.equal(FILM_CHAPTERS[0].start, 0);
  assert.equal(FILM_CHAPTERS[FILM_CHAPTERS.length - 1].end, FILM_DURATION);
  for (let i = 1; i < FILM_CHAPTERS.length; i++) {
    assert.equal(FILM_CHAPTERS[i].start, FILM_CHAPTERS[i - 1].end);
    assert.ok(FILM_CHAPTERS[i].end > FILM_CHAPTERS[i].start);
  }
});

test('getActiveChapter resolves chapter boundaries cleanly', () => {
  assert.equal(getActiveChapter(-5).id, 'opening');
  assert.equal(getActiveChapter(0).id, 'opening');
  assert.equal(getActiveChapter(4.8).id, 'portrait');
  assert.equal(getActiveChapter(8.8).id, 'eyes');
  assert.equal(getActiveChapter(11.2).id, 'lips');
  assert.equal(getActiveChapter(13.2).id, 'detail');
  assert.equal(getActiveChapter(15.2).id, 'hair');
  assert.equal(getActiveChapter(21.9).id, 'closing');
  assert.equal(getActiveChapter(99).id, 'closing');
});

test('formatTimecode formats valid and invalid seconds safely', () => {
  assert.equal(formatTimecode(0), '00:00');
  assert.equal(formatTimecode(5.8), '00:05');
  assert.equal(formatTimecode(22), '00:22');
  assert.equal(formatTimecode(75), '01:15');
  assert.equal(formatTimecode(-3), '00:00');
  assert.equal(formatTimecode(Number.NaN), '00:00');
});

test('filterLanguages filters by script group and search query', () => {
  const indic = filterLanguages(LOVE_LANGUAGES, 'indic', '');
  assert.equal(indic.length, 12);
  assert.ok(indic.some((l) => l.name === 'Hindi'));
  assert.ok(indic.some((l) => l.name === 'Gujarati'));
  assert.ok(indic.some((l) => l.name === 'Telugu'));

  const searchHindi = filterLanguages(LOVE_LANGUAGES, 'all', 'gujarati');
  assert.equal(searchHindi.length, 1);
  assert.equal(searchHindi[0].phrase, 'હું તને પ્રેમ કરું છું');

  const searchScript = filterLanguages(LOVE_LANGUAGES, 'other', 'arabic');
  assert.equal(searchScript.length, 3);
});
