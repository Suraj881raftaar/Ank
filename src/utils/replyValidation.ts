export type ReplyChoice = 'yes' | 'talk';

export const REPLY_MESSAGE_MAX_LENGTH = 500;
export const SENDER_NAME_MAX_LENGTH = 60;
export const DEFAULT_SENDER_NAME = 'Ankita';
export const SENT_REPLY_STORAGE_KEY = 'for-ankita-sent-reply-v2';

export interface ReplyPayload {
  answer: ReplyChoice;
  message: string;
  senderName: string;
}

export interface StoredReplyRecord extends ReplyPayload {
  id: string;
  createdAtMs: number;
}

export function sanitizeReplyInput(
  answer: ReplyChoice,
  rawMessage: string,
  rawSenderName: string = DEFAULT_SENDER_NAME
): ReplyPayload {
  const cleanMessage = rawMessage.trim().slice(0, REPLY_MESSAGE_MAX_LENGTH);
  const cleanSender = (rawSenderName.trim() || DEFAULT_SENDER_NAME).slice(
    0,
    SENDER_NAME_MAX_LENGTH
  );
  return {
    answer,
    message: cleanMessage,
    senderName: cleanSender,
  };
}

export function formatReplyDate(ms: number | null): string {
  if (!ms || !Number.isFinite(ms)) return 'Just now';
  try {
    return new Date(ms).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Just now';
  }
}

export function createReplyId(now: number = Date.now(), randomHex?: string): string {
  const suffix = randomHex ?? Math.random().toString(36).slice(2, 10);
  const clean = `reply_${now}_${suffix}`.replace(/[^a-zA-Z0-9_-]/g, '');
  return clean.slice(0, 128);
}

export function isInboxMode(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('replies') === '1';
}
