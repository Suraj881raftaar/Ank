import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SENDER_NAME,
  REPLY_MESSAGE_MAX_LENGTH,
  SENDER_NAME_MAX_LENGTH,
  createReplyId,
  formatReplyDate,
  isInboxMode,
  sanitizeReplyInput,
} from './replyValidation';

test('sanitizeReplyInput enforces blueprint length limits and default sender', () => {
  const longMessage = 'a'.repeat(REPLY_MESSAGE_MAX_LENGTH + 45);
  const longName = 'n'.repeat(SENDER_NAME_MAX_LENGTH + 20);
  const result = sanitizeReplyInput('yes', `  ${longMessage}  `, `  ${longName}  `);
  assert.equal(result.answer, 'yes');
  assert.equal(result.message.length, REPLY_MESSAGE_MAX_LENGTH);
  assert.equal(result.senderName.length, SENDER_NAME_MAX_LENGTH);

  const defaulted = sanitizeReplyInput('talk', '  Coffee soon?  ', '   ');
  assert.equal(defaulted.answer, 'talk');
  assert.equal(defaulted.message, 'Coffee soon?');
  assert.equal(defaulted.senderName, DEFAULT_SENDER_NAME);
});

test('createReplyId matches Firestore ID regex rules', () => {
  const id = createReplyId(1735600000000, 'ab12cd34');
  assert.match(id, /^[a-zA-Z0-9_-]+$/);
  assert.ok(id.length >= 1 && id.length <= 128);
});

test('isInboxMode detects ?replies=1 cleanly', () => {
  assert.equal(isInboxMode('?replies=1'), true);
  assert.equal(isInboxMode('?foo=bar&replies=1'), true);
  assert.equal(isInboxMode(''), false);
  assert.equal(isInboxMode('?replies=0'), false);
});

test('formatReplyDate handles null/invalid timestamps safely', () => {
  assert.equal(formatReplyDate(null), 'Just now');
  assert.equal(formatReplyDate(Number.NaN), 'Just now');
  assert.ok(formatReplyDate(1735600000000).length > 0);
});
