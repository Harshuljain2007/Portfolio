# Security Specification & Threat Model

## 1. Data Invariants
1. Default-deny catch-all at root (`match /{document=**} { allow read, write: if false; }`).
2. Public visitors may ONLY read `projects` where `resource.data.published == true`, the single `profile/public` document, `skills`, `experience`, and `achievements`.
3. Draft projects (`published == false`) are strictly invisible to unauthenticated and non-admin users in both `get` and `list`.
4. Only a verified admin (`request.auth.token.email_verified == true` AND either `/admins/{request.auth.uid}` exists OR verified email matches the owner email) can create, update, or delete portfolio data or read/delete `contactMessages`.
5. Public `contactMessages` submissions are write-only, strictly schema-validated, bounded in length, and require `createdAt == request.time`.
6. No user can create, update, or list `/admins/{uid}` from a client SDK.
7. Every mutation validates schema types, allowed/required keys (`hasAll`/`hasOnly`), bounded strings and arrays, `updatedBy == request.auth.uid`, and server timestamps (`request.time`).

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated Draft Read**: `GET /projects/rise-llm` (where `published: false`) -> `PERMISSION_DENIED`.
2. **Unauthenticated Collection Scrape**: `LIST /projects` (without `where('published', '==', true)`) -> `PERMISSION_DENIED`.
3. **Unverified Email Spoof**: Signed-in token with `email: "iam.harshuljain@gmail.com"`, `email_verified: false` writing `/projects/test` -> `PERMISSION_DENIED`.
4. **Privilege Self-Escalation**: Authenticated non-admin writing `/admins/{uid}` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Admin creating `/projects/test` with extra field `isVerified: true` -> `PERMISSION_DENIED`.
6. **Oversized Document ID Poisoning**: Requesting `GET /projects/<129+ chars>` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Admin creating `/projects/test` with client `createdAt` != `request.time` -> `PERMISSION_DENIED`.
8. **Immutable `createdAt` Tampering**: Admin updating `/projects/test` and mutating `createdAt` -> `PERMISSION_DENIED`.
9. **Spoofed `updatedBy` UID**: Admin updating `/skills/s1` with `updatedBy: "other-uid"` -> `PERMISSION_DENIED`.
10. **PII / Contact Inbox Read Leak**: Unauthenticated or non-admin `GET /contactMessages` -> `PERMISSION_DENIED`.
11. **Oversized Array / Payload Flood**: Writing `/projects/test` with `technologies.size() > 20` or `shortDescription.size() > 320` -> `PERMISSION_DENIED`.
12. **Contact Message Tampering**: Public `UPDATE /contactMessages/m1` -> `PERMISSION_DENIED`.

## 3. Red Team Audit Notes
- All `allow update` blocks begin with `isValid[Entity](incoming())` and constrain `affectedKeys().hasOnly(...)`.
- No `incoming()` / `request.resource` references appear inside `allow read` or `allow delete`.
- All `list` operations enforce explicit authorization (`existing().published == true || isAdmin()`, or `isAdmin()` for private collections).
- To lock admin strictly to a single Firebase UID after first sign-in: create `/admins/<YOUR_UID>` in Firebase Console and remove the email fallback line in `isAdmin()`.
