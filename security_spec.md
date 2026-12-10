# Security Specification — RUANG NSTD

## 1. Data Invariants
1. **Owner Sovereignty**: Only the verified Owner (`nursiddikandika@gmail.com` with `email_verified == true`) can configure `school_settings`, manage `teacher_invites`, deactivate `teachers`, or delete records.
2. **Verified Teacher Activation**: A signed-in user can only activate a `teachers/{uid}` profile with an active `teacher_invites/{inviteCode}` created by the Owner. Self-assignment without a valid invite code is rejected.
3. **Parent Enrollment Integrity**: A signed-in parent can create a `students/{studentId}` record only with `parentUid == request.auth.uid`, `unlockedIndex == 0`, `completedCount == 0`, and `totalScoreSum == 0`.
4. **Sequential Task Unlocking**: A parent can only create a `submissions/{submissionId}` for their own student (`get(students/studentId).parentUid == request.auth.uid`), with `status == 'submitted'`, and only when `worksheetIndex <= student.unlockedIndex`.
5. **Teacher-Only Grading**: Only the Owner or an active Teacher (`teachers/{uid}.active == true`) can set `submission.status = 'graded'` and advance `student.unlockedIndex`.
6. **PII Isolation**: Parent WhatsApp and email reside strictly in `students/{studentId}/private/contact`, readable only by that student's parent, active teachers, or the Owner.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Writing to `students/stu1` with `request.auth == null`.
2. **Unverified Email Spoof**: Writing with `email == 'nursiddikandika@gmail.com'` and `email_verified == false`.
3. **Self-Assigned Teacher Escalation**: Creating `/teachers/{uid}` with `inviteCode: 'FAKE'` that does not exist in `teacher_invites`.
4. **Parent Skips Unlock Gate on Signup**: Creating `/students/stu1` with `unlockedIndex: 18` instead of `0`.
5. **Parent Self-Grading**: Creating `/submissions/sub1` with `status: 'graded'` and `score: 100`.
6. **Parent Updates Grade**: Updating `/submissions/sub1` to change `score` or `status` to `'graded'`.
7. **Locked Worksheet Submission**: Parent submitting `worksheetIndex: 5` when `student.unlockedIndex == 0`.
8. **Cross-Parent Impersonation**: Parent B reading or submitting for Parent A's `studentId`.
9. **Shadow Field Injection**: Updating `students/stu1` with extra field `isGraduatedOverride: true`.
10. **ID Poisoning**: Creating `/students/invalid$id_with_1500_chars` exceeding 128 chars or invalid regex.
11. **Attachment Blob Abuse**: Creating `/submissions/sub1` with `attachmentDataUrl` > 150,000 chars.
12. **Timestamp Spoofing**: Creating `/students/stu1` with client-forged `createdAt` not equal to `request.time`.
