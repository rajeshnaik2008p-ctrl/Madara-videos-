# CineStream Security Spec

## Data Invarients
- Only authenticated admins can create, update, or delete videos.
- Anyone can read/list videos.
- Admins are defined in a strictly locked `/admins/` collection.
- Video URLs and Titles must be valid strings with size constraints.

## The Dirty Dozen Payloads (Rejected)
1. Unauthenticated Create: `{ title: 'Hack', videoUrl: '...' }` -> DENIED
2. Unauthorized Admin Hack: Authenticated but not in `/admins/` -> `{ title: 'Hack' }` -> DENIED
3. Identity Spoofing: Trying to set `ownerId` to someone else -> DENIED
4. Payload Poisoning: Title > 200 chars -> DENIED
5. Payload Poisoning: Junk chars in videoId -> DENIED
6. Admin Collection Write: Self-assigning admin role -> DENIED
7. Admin Collection Read: Listing all admin IDs -> DENIED
8. State Shortcutting: Injecting `createdAt` from client (must be server timestamp) -> DENIED
9. Shadow Update: Adding `isFeatured: true` when not allowed -> DENIED
10. PII Leak: If users had profiles, reading another user's PII -> DENIED
11. Orphaned Record: Creating a video without a title -> DENIED
12. Temporal Hack: Attempting to backdate `createdAt` -> DENIED
