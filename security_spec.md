# STUDIO SHAKTI Security Specification

## 1. Data Invariants
1. **Admin Authority**: Only verified primary owner (`adityabartwal1204@gmail.com` with `email_verified == true`) or UIDs present in `/admins/{uid}` may read all member PII, modify membership plans, record attendance, mark payments paid, or manage workout/diet catalogs.
2. **PII Isolation**: Member records (`/members`), avatars (`/memberAvatars`), payments (`/payments`), attendance (`/attendance`), and inquiries (`/inquiries`) are never readable via blanket `isSignedIn()` rules; non-admins can only read records where `authUid`/`memberUid` equals `request.auth.uid` or verified `email` equals `request.auth.token.email`.
3. **Anti-Privilege-Escalation on Member Self-Update**: Members may update only basic profile fields (`fullName`, `phone`, `address`, `emergencyContact`, `goal`, `photoUrl`, `updatedAt`, and initial `authUid` claim when empty) and are strictly blocked from altering `planId`, `planName`, `startDate`, `expiryDate`, `enrollmentState`, `assignedWorkoutId`, or `assignedDietId`.
4. **Immutable Audit & Temporal Integrity**: `createdAt` is immutable on update and must equal `request.time` on creation; `updatedAt` must equal `request.time` on writes.
5. **Terminal Payment Protection**: Refunded payment records cannot be altered by non-admins.
6. **Path ID & Payload Bounds**: Every document ID matches `^[a-zA-Z0-9_-]+$` (`<= 128` chars) and every string/array field enforces explicit `.size()` boundaries.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Member Read**: `GET /members/m1` with `auth == null`.
2. **Cross-Member PII Scrape**: Authenticated member A (`uidA`) executes `LIST /members` or `GET /members/memberB`.
3. **Self-Assigned Admin Escalation**: Member A (`uidA`) writes `CREATE /admins/uidA`.
4. **Shadow Field Injection on Member Update**: Member A updates `/members/uidA` with `{ fullName: "Valid", enrollmentState: "approved", isAdmin: true }`.
5. **Plan Price Tampering by Member**: Member A executes `UPDATE /plans/monthly` with `{ price: 1 }`.
6. **Forged Membership Expiry Extension**: Member A updates `/members/uidA` with `{ expiryDate: "2099-12-31" }`.
7. **Email Spoofing Bypass**: User with `{ email: "adityabartwal1204@gmail.com", email_verified: false }` attempts `LIST /members`.
8. **Self-Marked Paid Payment**: Member A creates `/payments/p1` with `{ status: "paid" }`.
9. **Self-Marked Attendance**: Member A creates `/attendance/a1` directly.
10. **ID Poisoning Attack**: Attacker creates `/inquiries/../../evil` or 500-char document ID.
11. **Timestamp Forgery**: User creates `/members/uidA` with backdated `createdAt` instead of `request.time`.
12. **Inquiry PII Harvesting**: Authenticated non-admin executes `LIST /inquiries` to read visitor leads.
