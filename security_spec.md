# Security Specification — Proposal Reply Dropbox

## Data Invariants
1. A document in `/replies/{replyId}` must use an ID matching `^[a-zA-Z0-9_\-]+$` with length `1..128`.
2. Incoming `create` payloads must contain **only** and **all** of: `answer`, `message`, `senderName`, `createdAt`.
3. `answer` must be strictly `'yes'` or `'talk'`.
4. `message` must be a string with length `0..500`.
5. `senderName` must be a string with length `0..60`.
6. `createdAt` must equal server `request.time`.
7. No unauthenticated or non-owner user may `get`, `list`, `update`, or `delete` any reply.
8. Only the verified owner (`request.auth.token.email_verified == true && request.auth.token.email == 'suraj8881raftaar@gmail.com'`) may `get`, `list`, or `delete` replies.
9. Replies are immutable (`allow update: if false;`) to prevent tampering after submission.

## Red Team Checks (Dirty Dozen)
1. Shadow field injection (`{ answer: 'yes', message: '', senderName: 'Ankita', createdAt: serverTime, isAdmin: true }`) -> **DENIED** by `hasOnly`.
2. Missing required field (`{ answer: 'yes', message: '' }`) -> **DENIED** by `hasAll`.
3. Invalid enum (`{ answer: 'maybe', ... }`) -> **DENIED** by `in ['yes', 'talk']`.
4. Oversized message (501 chars) -> **DENIED** by `message.size() <= 500`.
5. Oversized senderName (61 chars) -> **DENIED** by `senderName.size() <= 60`.
6. Spoofed client timestamp (`createdAt: '2020-01-01'`) -> **DENIED** by `createdAt == request.time`.
7. ID poisoning (invalid characters or > 128 chars in `replyId`) -> **DENIED** by `isValidId(replyId)`.
8. Public `get` attempt -> **DENIED** by `isOwnerInbox()`.
9. Public `list` attempt -> **DENIED** by `isOwnerInbox()`.
10. Email spoofing (`email == owner`, `email_verified == false`) -> **DENIED** by `email_verified == true`.
11. Unauthorized `delete` attempt -> **DENIED** by `isOwnerInbox()`.
12. Tampering `update` attempt (even as owner) -> **DENIED** by `allow update: if false`.
