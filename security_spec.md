# Security Specification — RUANG NSTD

## 1. Data Invariants
1. **Owner Sovereignty**: Only the verified Owner (`nursiddikandika@gmail.com` with `email_verified == true`) can configure `school_settings`, manage `teacher_invites`, deactivate `teachers`, or delete records.
2. **Verified Teacher Activation**: A signed-in user can only activate a `teachers/{uid}` profile with an active `teacher_invites/{inviteCode}` created by the Owner. Self-assignment without a valid invite code is rejected.
3. **Parent Enrollment Integrity**: A signed-in parent can create a `students/{studentId}` record only with `parentUid == request.auth.uid`, `unlockedIndex == 0`, `unlockedLevel == 1`, `completedCount == 0`, and `totalScoreSum == 0`.
4. **Sequential Task & Level Unlocking**: A parent can only create a `submissions/{submissionId}` for their own student (`get(students/studentId).parentUid == request.auth.uid`), with `status == 'submitted'`, only when `worksheetIndex <= student.unlockedIndex` AND `worksheetIndex < student.unlockedLevel * 12`.
5. **Teacher-Only Grading & Report Issuance**: Only the Owner or an active Teacher (`teachers/{uid}.active == true`) can set `submission.status = 'graded'`, advance `student.unlockedIndex`, or issue/update `level_reports/{reportId}`.
6. **Signed Report Level Gate**: A parent can advance `student.unlockedLevel` to `L + 1` only via an atomic batch that concurrently sets `level_reports/{studentId}_L{L}.status = 'signed_uploaded'`.
7. **PII Isolation**: Parent WhatsApp and email reside strictly in `students/{studentId}/private/contact`, readable only by that student's parent, active teachers, or the Owner.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Writing to `students/stu1` with `request.auth == null`.
2. **Unverified Email Spoof**: Writing with `email == 'nursiddikandika@gmail.com'` and `email_verified == false`.
3. **Self-Assigned Teacher Escalation**: Creating `/teachers/{uid}` with `inviteCode: 'FAKE'` that does not exist in `teacher_invites`.
4. **Parent Skips Unlock Gate on Signup**: Creating `/students/stu1` with `unlockedIndex: 72` or `unlockedLevel: 6`.
5. **Parent Self-Grading / Self-Issuing Report**: Creating `/submissions/sub1` with `status: 'graded'` or creating `/level_reports/stu1_L1` as parent.
6. **Parent Updates Grade**: Updating `/submissions/sub1` to change `score` or `status` to `'graded'`.
7. **Locked Worksheet / Locked Level Submission**: Parent submitting `worksheetIndex: 12` (Level 2) when `student.unlockedLevel == 1`.
8. **Cross-Parent Impersonation**: Parent B reading or submitting for Parent A's `studentId` or `level_reports`.
9. **Level Unlock Without Signed Report**: Parent updating `students/stu1.unlockedLevel` to `2` without batch-updating `level_reports/stu1_L1` to `'signed_uploaded'`.
10. **ID Poisoning**: Creating `/students/invalid$id_with_1500_chars` exceeding 128 chars or invalid regex.
11. **Attachment Blob Abuse**: Creating `/submissions/sub1` or `/level_reports/r1` with `attachmentDataUrl`/`signedAttachmentDataUrl` > 150,000 chars.
12. **Timestamp Spoofing**: Creating `/students/stu1` or `/level_reports/r1` with client-forged `createdAt` not equal to `request.time`.
