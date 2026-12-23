# Advanced Biology — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: All unmatched paths are denied read and write access.
2. **Verified Identity**: All write operations require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Admin Authorization**: Admin privilege is granted strictly when `request.auth.token.email_verified == true` AND either `request.auth.token.email == 'safisalmann@gmail.com'` OR an `/admins/{request.auth.uid}` document exists. No client claim or self-assigned role field is ever trusted.
4. **Exam Publishing Gate**: Non-admin users may only `get` or `list` `/exams/{examId}` documents where `resource.data.isPublished == true`. Unpublished draft exams remain strictly hidden from students and public visitors.
5. **Exam Integrity**: Every exam must contain 5 to 100 questions (`questions.size() >= 5 && questions.size() <= 100`), matching `questionCount == questions.size()`, valid timer (`durationMinutes >= 1 && durationMinutes <= 180`), and valid negative mark bounds (`0 <= negativeMarkValue <= 5`).
6. **Student Result Ownership & Immutability**: A student can only create a result for their own `request.auth.uid`, referencing an existing published `/exams/{examId}` document via `exists()`. Once submitted, student results are immutable to non-admins (only admins may delete/manage results).
7. **Result Privacy (PII & Scores)**: Students may only `get` or `list` `/results/{resultId}` documents where `resource.data.userId == request.auth.uid`. Only admins can list all student results for the Results Sheet and CSV/Excel export.
8. **Admin Settings Isolation**: `/settings/{settingId}` (containing optional secondary PIN hash) is readable and writable exclusively by admins.
9. **Temporal Integrity**: `createdAt`, `updatedAt`, and `submittedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Exam Creation**: Anonymous client attempts `create` on `/exams/fake1` -> `PERMISSION_DENIED`.
2. **Non-Admin Exam Modification**: Signed-in student attempts `update` on `/exams/exam1` to set `isPublished: false` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email: 'safisalmann@gmail.com'` and `email_verified: false` attempts `delete` on `/exams/exam1` -> `PERMISSION_DENIED`.
4. **Self-Assigned Admin Grant**: Student attempts `create` on `/admins/{theirUid}` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.
5. **Oversized Exam ID Poisoning**: Admin attempts `create` on `/exams/${'a'.repeat(300)}` -> `PERMISSION_DENIED`.
6. **Under-Minimum Question Exam**: Admin creates exam with `questions: [q1, q2]` (size 2 < 5) -> `PERMISSION_DENIED`.
7. **Shadow Field Injection on Result**: Student creates result with extra field `{ isVerified: true, bonusScore: 50 }` -> `PERMISSION_DENIED`.
8. **Result UserId Spoofing**: Student A creates result with `userId: 'student_b_uid'` -> `PERMISSION_DENIED`.
9. **Orphaned Result Submission**: Student creates result referencing non-existent `examId: 'does_not_exist'` -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Student creates result with backdated `submittedAt: new Date('2020-01-01')` -> `PERMISSION_DENIED`.
11. **Result Tampering After Submit**: Student attempts `update` on their own `/results/res1` to raise `score` -> `PERMISSION_DENIED`.
12. **Blanket Results Scraping**: Student attempts `list` on `/results` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
