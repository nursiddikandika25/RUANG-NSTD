import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { AspectRating } from '../types/curriculum';
import { WORKSHEETS } from '../data/curriculum';

export interface CloudSchoolSettings {
  centerName: string;
  tagline: string;
  principalName: string;
  defaultTeacherName: string;
  cityName: string;
  ownerUid: string;
}

export interface CloudTeacherInvite {
  code: string;
  teacherName: string;
  active: boolean;
  createdByUid: string;
}

export interface CloudTeacherProfile {
  uid: string;
  name: string;
  inviteCode: string;
  active: boolean;
}

export interface CloudStudent {
  id: string;
  parentUid: string;
  parentName: string;
  name: string;
  ageGroup: string;
  unlockedIndex: number; // 0..72
  unlockedLevel: number; // 1..6
  completedCount: number;
  totalScoreSum: number;
  certificateNumber: string;
  graduationDate: string;
  graduationPredicate: string;
}

export interface CloudSubmission {
  id: string;
  studentId: string;
  parentUid: string;
  worksheetId: string;
  worksheetIndex: number;
  mode: 'upload' | 'interactive' | 'offline';
  status: 'submitted' | 'graded';
  fileName: string;
  attachmentDataUrl: string;
  studentNote: string;
  autoScore: number;
  score: number;
  stars: number;
  kerapian: AspectRating['kerapian'];
  ketepatan: AspectRating['ketepatan'];
  kemandirian: AspectRating['kemandirian'];
  teacherNote: string;
  teacherName: string;
  gradedByUid: string;
}

export type LevelAttitudeCode = 'BSB' | 'BSH' | 'MB';

export interface CloudLevelReport {
  id: string;
  studentId: string;
  parentUid: string;
  levelId: number; // 1..6
  status: 'issued' | 'signed_uploaded';
  readingScore: number;
  mathScore: number;
  logicScore: number;
  motorikScore: number;
  averageScore: number;
  attitudeDiscipline: LevelAttitudeCode;
  attitudeSocial: LevelAttitudeCode;
  attitudeConfidence: LevelAttitudeCode;
  attendancePresent: number;
  attendanceExcused: number;
  promotionDecision: string;
  teacherNote: string;
  teacherName: string;
  issuedByUid: string;
  issuedDate: string;
  signedFileName: string;
  signedAttachmentDataUrl: string;
  parentSignedName: string;
  parentNote: string;
  signedAt: string;
}

export async function fetchSchoolSettings(): Promise<CloudSchoolSettings | null> {
  const path = 'school_settings/main';
  try {
    const snap = await getDoc(doc(db, 'school_settings', 'main'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      centerName: String(d.centerName || 'RUANG NSTD'),
      tagline: String(d.tagline || 'Bimbingan Belajar Anak Pra-Sekolah · Ceria, Cerdas, Mandiri'),
      principalName: String(d.principalName || 'Nursiddik Andika, S.Pd.'),
      defaultTeacherName: String(d.defaultTeacherName || 'Ibu Siti Aminah, S.Pd.'),
      cityName: String(d.cityName || 'Jakarta'),
      ownerUid: String(d.ownerUid || ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSchoolSettings(payload: Omit<CloudSchoolSettings, 'ownerUid'>): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('User not authenticated');
  const path = 'school_settings/main';
  try {
    await setDoc(doc(db, 'school_settings', 'main'), {
      centerName: payload.centerName.slice(0, 80),
      tagline: payload.tagline.slice(0, 160),
      principalName: payload.principalName.slice(0, 80),
      defaultTeacherName: payload.defaultTeacherName.slice(0, 80),
      cityName: payload.cityName.slice(0, 60),
      ownerUid: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchTeacherProfile(uid: string): Promise<CloudTeacherProfile | null> {
  const path = `teachers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'teachers', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid),
      name: String(d.name),
      inviteCode: String(d.inviteCode),
      active: Boolean(d.active),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function activateTeacherWithCode(inviteCodeRaw: string, teacherName: string): Promise<CloudTeacherProfile> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan masuk ke akun Anda terlebih dahulu.');
  const code = inviteCodeRaw.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_-]{4,40}$/.test(code)) {
    throw new Error('Format kode guru tidak valid (hanya huruf, angka, - atau _).');
  }
  const invitePath = `teacher_invites/${code}`;
  let inviteSnap;
  try {
    inviteSnap = await getDoc(doc(db, 'teacher_invites', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, invitePath);
  }
  if (!inviteSnap.exists() || !inviteSnap.data().active) {
    throw new Error('Kode undangan guru tidak ditemukan atau belum dibuat/diaktifkan oleh Owner di tab Kelola Sekolah.');
  }

  const finalName = (teacherName.trim() || String(inviteSnap.data().teacherName || 'Guru RUANG NSTD')).slice(0, 80);
  const teacherPath = `teachers/${uid}`;
  try {
    await setDoc(doc(db, 'teachers', uid), {
      uid,
      name: finalName,
      inviteCode: code,
      active: true,
      createdAt: serverTimestamp(),
    });
    return { uid, name: finalName, inviteCode: code, active: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, teacherPath);
  }
}

export async function createTeacherInvite(codeRaw: string, teacherName: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Harus login sebagai Owner.');
  const code = codeRaw.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_-]{4,40}$/.test(code)) {
    throw new Error('Kode guru harus 4–40 karakter (huruf, angka, strip, atau garis bawah).');
  }
  const path = `teacher_invites/${code}`;
  try {
    await setDoc(doc(db, 'teacher_invites', code), {
      code,
      teacherName: teacherName.trim().slice(0, 80) || 'Guru RUANG NSTD',
      active: true,
      createdByUid: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleTeacherInviteActive(code: string, active: boolean): Promise<void> {
  const path = `teacher_invites/${code}`;
  try {
    await updateDoc(doc(db, 'teacher_invites', code), { active });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleTeacherActive(teacherUid: string, active: boolean): Promise<void> {
  const path = `teachers/${teacherUid}`;
  try {
    await updateDoc(doc(db, 'teachers', teacherUid), { active });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchOwnerInvitesAndTeachers(): Promise<{
  invites: CloudTeacherInvite[];
  teachers: CloudTeacherProfile[];
}> {
  try {
    const [invSnap, tSnap] = await Promise.all([
      getDocs(query(collection(db, 'teacher_invites'), limit(50))),
      getDocs(query(collection(db, 'teachers'), limit(50))),
    ]);
    return {
      invites: invSnap.docs.map((d) => ({
        code: String(d.data().code),
        teacherName: String(d.data().teacherName),
        active: Boolean(d.data().active),
        createdByUid: String(d.data().createdByUid),
      })),
      teachers: tSnap.docs.map((d) => ({
        uid: String(d.data().uid),
        name: String(d.data().name),
        inviteCode: String(d.data().inviteCode),
        active: Boolean(d.data().active),
      })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'teacher_invites|teachers');
  }
}

export async function enrollNewStudent(params: {
  childName: string;
  ageGroup: string;
  parentName: string;
  whatsapp: string;
  parentEmail: string;
}): Promise<CloudStudent> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan masuk ke akun Anda terlebih dahulu.');
  const studentId = `stu_${uid.slice(0, 8)}_${Date.now().toString(36)}`;
  const today = new Date().toISOString().slice(0, 10);
  const certSuffix = Math.floor(100 + Math.random() * 900);

  const studentDoc: CloudStudent = {
    id: studentId,
    parentUid: uid,
    parentName: params.parentName.trim().slice(0, 80) || 'Orang Tua Siswa',
    name: params.childName.trim().slice(0, 80),
    ageGroup: params.ageGroup.slice(0, 50),
    unlockedIndex: 0,
    unlockedLevel: 1,
    completedCount: 0,
    totalScoreSum: 0,
    certificateNumber: `NSTD/CERT/2026/${certSuffix}`,
    graduationDate: today,
    graduationPredicate: 'Sangat Memuaskan · Bintang Emas (Siap Masuk SD)',
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', studentId), {
      ...studentDoc,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'students', studentId, 'private', 'contact'), {
      whatsapp: params.whatsapp.trim().slice(0, 30),
      parentEmail: params.parentEmail.trim().slice(0, 120),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return studentDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `students/${studentId}`);
  }
}

export async function fetchStudentsForRole(isStaffRole: boolean, uid: string): Promise<CloudStudent[]> {
  const path = 'students';
  try {
    const q = isStaffRole
      ? query(collection(db, 'students'), orderBy('createdAt', 'desc'), limit(100))
      : query(collection(db, 'students'), where('parentUid', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        parentUid: String(data.parentUid),
        parentName: String(data.parentName),
        name: String(data.name),
        ageGroup: String(data.ageGroup),
        unlockedIndex: Number(data.unlockedIndex ?? 0),
        unlockedLevel: Number(data.unlockedLevel ?? 1),
        completedCount: Number(data.completedCount ?? 0),
        totalScoreSum: Number(data.totalScoreSum ?? 0),
        certificateNumber: String(data.certificateNumber || ''),
        graduationDate: String(data.graduationDate || ''),
        graduationPredicate: String(data.graduationPredicate || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSubmissionsForRole(isStaffRole: boolean, uid: string): Promise<CloudSubmission[]> {
  const path = 'submissions';
  try {
    const q = isStaffRole
      ? query(collection(db, 'submissions'), orderBy('updatedAt', 'desc'), limit(200))
      : query(collection(db, 'submissions'), where('parentUid', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        studentId: String(data.studentId),
        parentUid: String(data.parentUid),
        worksheetId: String(data.worksheetId),
        worksheetIndex: Number(data.worksheetIndex ?? 0),
        mode: (data.mode as CloudSubmission['mode']) || 'upload',
        status: (data.status as CloudSubmission['status']) || 'submitted',
        fileName: String(data.fileName || ''),
        attachmentDataUrl: String(data.attachmentDataUrl || ''),
        studentNote: String(data.studentNote || ''),
        autoScore: Number(data.autoScore ?? 0),
        score: Number(data.score ?? 0),
        stars: Number(data.stars ?? 5),
        kerapian: (data.kerapian as AspectRating['kerapian']) || 'Baik',
        ketepatan: (data.ketepatan as AspectRating['ketepatan']) || 'Baik',
        kemandirian: (data.kemandirian as AspectRating['kemandirian']) || 'Baik',
        teacherNote: String(data.teacherNote || ''),
        teacherName: String(data.teacherName || ''),
        gradedByUid: String(data.gradedByUid || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeSchoolSettings(
  onData: (settings: CloudSchoolSettings | null) => void
): Unsubscribe {
  const path = 'school_settings/main';
  return onSnapshot(
    doc(db, 'school_settings', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        centerName: String(d.centerName || 'RUANG NSTD'),
        tagline: String(d.tagline || 'Bimbingan Belajar Anak Pra-Sekolah · Ceria, Cerdas, Mandiri'),
        principalName: String(d.principalName || 'Nursiddik Andika, S.Pd.'),
        defaultTeacherName: String(d.defaultTeacherName || 'Ibu Siti Aminah, S.Pd.'),
        cityName: String(d.cityName || 'Jakarta'),
        ownerUid: String(d.ownerUid || ''),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeStudentsForRole(
  isStaffRole: boolean,
  uid: string,
  onData: (students: CloudStudent[]) => void
): Unsubscribe {
  const path = 'students';
  const q = isStaffRole
    ? query(collection(db, 'students'), orderBy('createdAt', 'desc'), limit(100))
    : query(collection(db, 'students'), where('parentUid', '==', uid), limit(20));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          parentUid: String(data.parentUid),
          parentName: String(data.parentName),
          name: String(data.name),
          ageGroup: String(data.ageGroup),
          unlockedIndex: Number(data.unlockedIndex ?? 0),
          unlockedLevel: Number(data.unlockedLevel ?? 1),
          completedCount: Number(data.completedCount ?? 0),
          totalScoreSum: Number(data.totalScoreSum ?? 0),
          certificateNumber: String(data.certificateNumber || ''),
          graduationDate: String(data.graduationDate || ''),
          graduationPredicate: String(data.graduationPredicate || ''),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeSubmissionsForRole(
  isStaffRole: boolean,
  uid: string,
  onData: (subs: CloudSubmission[]) => void
): Unsubscribe {
  const path = 'submissions';
  const q = isStaffRole
    ? query(collection(db, 'submissions'), orderBy('updatedAt', 'desc'), limit(200))
    : query(collection(db, 'submissions'), where('parentUid', '==', uid), limit(100));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          studentId: String(data.studentId),
          parentUid: String(data.parentUid),
          worksheetId: String(data.worksheetId),
          worksheetIndex: Number(data.worksheetIndex ?? 0),
          mode: (data.mode as CloudSubmission['mode']) || 'upload',
          status: (data.status as CloudSubmission['status']) || 'submitted',
          fileName: String(data.fileName || ''),
          attachmentDataUrl: String(data.attachmentDataUrl || ''),
          studentNote: String(data.studentNote || ''),
          autoScore: Number(data.autoScore ?? 0),
          score: Number(data.score ?? 0),
          stars: Number(data.stars ?? 5),
          kerapian: (data.kerapian as AspectRating['kerapian']) || 'Baik',
          ketepatan: (data.ketepatan as AspectRating['ketepatan']) || 'Baik',
          kemandirian: (data.kemandirian as AspectRating['kemandirian']) || 'Baik',
          teacherNote: String(data.teacherNote || ''),
          teacherName: String(data.teacherName || ''),
          gradedByUid: String(data.gradedByUid || ''),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeOwnerInvites(
  onData: (invites: CloudTeacherInvite[]) => void
): Unsubscribe {
  const path = 'teacher_invites';
  return onSnapshot(
    query(collection(db, 'teacher_invites'), limit(50)),
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          code: String(d.data().code),
          teacherName: String(d.data().teacherName),
          active: Boolean(d.data().active),
          createdByUid: String(d.data().createdByUid),
        }))
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeOwnerTeachers(
  onData: (teachers: CloudTeacherProfile[]) => void
): Unsubscribe {
  const path = 'teachers';
  return onSnapshot(
    query(collection(db, 'teachers'), limit(50)),
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          uid: String(d.data().uid),
          name: String(d.data().name),
          inviteCode: String(d.data().inviteCode),
          active: Boolean(d.data().active),
        }))
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function submitStudentWorksheet(params: {
  student: CloudStudent;
  worksheetId: string;
  worksheetIndex: number;
  mode: 'upload' | 'interactive';
  fileName: string;
  attachmentDataUrl: string;
  studentNote: string;
  autoScore: number;
  existingSubmission?: CloudSubmission;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login terlebih dahulu.');
  const submissionId = `${params.student.id}_${params.worksheetId}`;
  const path = `submissions/${submissionId}`;

  try {
    if (params.existingSubmission) {
      await updateDoc(doc(db, 'submissions', submissionId), {
        mode: params.mode,
        fileName: params.fileName.slice(0, 120),
        attachmentDataUrl: params.attachmentDataUrl.slice(0, 150000),
        studentNote: params.studentNote.slice(0, 300),
        autoScore: Math.max(0, Math.min(100, Math.round(params.autoScore))),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'submissions', submissionId), {
        id: submissionId,
        studentId: params.student.id,
        parentUid: uid,
        worksheetId: params.worksheetId,
        worksheetIndex: params.worksheetIndex,
        mode: params.mode,
        status: 'submitted',
        fileName: params.fileName.slice(0, 120),
        attachmentDataUrl: params.attachmentDataUrl.slice(0, 150000),
        studentNote: params.studentNote.slice(0, 300),
        autoScore: Math.max(0, Math.min(100, Math.round(params.autoScore))),
        score: 0,
        stars: 5,
        kerapian: 'Baik',
        ketepatan: 'Baik',
        kemandirian: 'Baik',
        teacherNote: '',
        teacherName: '',
        gradedByUid: '',
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function gradeSubmissionAndUnlockNext(params: {
  student: CloudStudent;
  worksheetId: string;
  worksheetIndex: number;
  existingSubmission?: CloudSubmission;
  allStudentSubmissions: CloudSubmission[];
  score: number;
  stars: number;
  aspects: AspectRating;
  teacherNote: string;
  teacherName: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login terlebih dahulu.');

  const submissionId = `${params.student.id}_${params.worksheetId}`;
  const clampedScore = Math.max(0, Math.min(100, Math.round(params.score)));
  const clampedStars = Math.max(1, Math.min(5, Math.round(params.stars)));

  // Recompute student's completedCount, totalScoreSum, and unlockedIndex cleanly
  const otherGraded = params.allStudentSubmissions.filter(
    (s) => s.worksheetId !== params.worksheetId && s.status === 'graded'
  );
  const newCompletedCount = Math.min(WORKSHEETS.length, otherGraded.length + 1);
  const newTotalScoreSum = Math.min(
    7200,
    otherGraded.reduce((sum, s) => sum + s.score, 0) + clampedScore
  );
  const nextUnlocked = Math.min(
    WORKSHEETS.length,
    Math.max(params.student.unlockedIndex, params.worksheetIndex + 1)
  );

  try {
    const batch = writeBatch(db);
    if (params.existingSubmission) {
      batch.update(doc(db, 'submissions', submissionId), {
        status: 'graded',
        score: clampedScore,
        stars: clampedStars,
        kerapian: params.aspects.kerapian,
        ketepatan: params.aspects.ketepatan,
        kemandirian: params.aspects.kemandirian,
        teacherNote: params.teacherNote.slice(0, 400),
        teacherName: params.teacherName.slice(0, 80),
        gradedByUid: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'submissions', submissionId), {
        id: submissionId,
        studentId: params.student.id,
        parentUid: params.student.parentUid,
        worksheetId: params.worksheetId,
        worksheetIndex: params.worksheetIndex,
        mode: 'offline',
        status: 'graded',
        fileName: 'Penilaian Langsung Guru',
        attachmentDataUrl: '',
        studentNote: 'Dikerjakan langsung bersama guru pembimbing.',
        autoScore: clampedScore,
        score: clampedScore,
        stars: clampedStars,
        kerapian: params.aspects.kerapian,
        ketepatan: params.aspects.ketepatan,
        kemandirian: params.aspects.kemandirian,
        teacherNote: params.teacherNote.slice(0, 400),
        teacherName: params.teacherName.slice(0, 80),
        gradedByUid: uid,
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.update(doc(db, 'students', params.student.id), {
      unlockedIndex: nextUnlocked,
      completedCount: newCompletedCount,
      totalScoreSum: newTotalScoreSum,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `submissions/${submissionId}`);
  }
}

export function subscribeLevelReportsForRole(
  isStaffRole: boolean,
  uid: string,
  onData: (reports: CloudLevelReport[]) => void
): Unsubscribe {
  const path = 'level_reports';
  const q = isStaffRole
    ? query(collection(db, 'level_reports'), orderBy('updatedAt', 'desc'), limit(200))
    : query(collection(db, 'level_reports'), where('parentUid', '==', uid), limit(100));

  return onSnapshot(
    q,
    (snap) => {
      const list: CloudLevelReport[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          studentId: String(data.studentId),
          parentUid: String(data.parentUid),
          levelId: Number(data.levelId ?? 1),
          status: (data.status as CloudLevelReport['status']) || 'issued',
          readingScore: Number(data.readingScore ?? 0),
          mathScore: Number(data.mathScore ?? 0),
          logicScore: Number(data.logicScore ?? 0),
          motorikScore: Number(data.motorikScore ?? 0),
          averageScore: Number(data.averageScore ?? 0),
          attitudeDiscipline: (data.attitudeDiscipline as LevelAttitudeCode) || 'BSH',
          attitudeSocial: (data.attitudeSocial as LevelAttitudeCode) || 'BSH',
          attitudeConfidence: (data.attitudeConfidence as LevelAttitudeCode) || 'BSH',
          attendancePresent: Number(data.attendancePresent ?? 12),
          attendanceExcused: Number(data.attendanceExcused ?? 0),
          promotionDecision: String(data.promotionDecision || ''),
          teacherNote: String(data.teacherNote || ''),
          teacherName: String(data.teacherName || ''),
          issuedByUid: String(data.issuedByUid || ''),
          issuedDate: String(data.issuedDate || ''),
          signedFileName: String(data.signedFileName || ''),
          signedAttachmentDataUrl: String(data.signedAttachmentDataUrl || ''),
          parentSignedName: String(data.parentSignedName || ''),
          parentNote: String(data.parentNote || ''),
          signedAt: String(data.signedAt || ''),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveLevelReport(params: {
  student: CloudStudent;
  levelId: number;
  existingReport?: CloudLevelReport;
  readingScore: number;
  mathScore: number;
  logicScore: number;
  motorikScore: number;
  attitudeDiscipline: LevelAttitudeCode;
  attitudeSocial: LevelAttitudeCode;
  attitudeConfidence: LevelAttitudeCode;
  attendancePresent: number;
  attendanceExcused: number;
  promotionDecision: string;
  teacherNote: string;
  teacherName: string;
  issuedDate: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login terlebih dahulu.');
  const reportId = `${params.student.id}_L${params.levelId}`;
  const path = `level_reports/${reportId}`;

  const clamp100 = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  const r = clamp100(params.readingScore);
  const m = clamp100(params.mathScore);
  const l = clamp100(params.logicScore);
  const mot = clamp100(params.motorikScore);
  const avg = Math.round((r + m + l + mot) / 4);

  const safeFields = {
    readingScore: r,
    mathScore: m,
    logicScore: l,
    motorikScore: mot,
    averageScore: avg,
    attitudeDiscipline: params.attitudeDiscipline,
    attitudeSocial: params.attitudeSocial,
    attitudeConfidence: params.attitudeConfidence,
    attendancePresent: clamp100(params.attendancePresent),
    attendanceExcused: clamp100(params.attendanceExcused),
    promotionDecision: params.promotionDecision.trim().slice(0, 100) || `Naik ke Level ${Math.min(6, params.levelId + 1)}`,
    teacherNote: params.teacherNote.trim().slice(0, 600),
    teacherName: params.teacherName.trim().slice(0, 80) || 'Guru RUANG NSTD',
    issuedByUid: uid,
    issuedDate: params.issuedDate.trim().slice(0, 20) || new Date().toISOString().slice(0, 10),
    updatedAt: serverTimestamp(),
  };

  try {
    if (params.existingReport) {
      await updateDoc(doc(db, 'level_reports', reportId), safeFields);
    } else {
      await setDoc(doc(db, 'level_reports', reportId), {
        id: reportId,
        studentId: params.student.id,
        parentUid: params.student.parentUid,
        levelId: params.levelId,
        status: 'issued',
        ...safeFields,
        signedFileName: '',
        signedAttachmentDataUrl: '',
        parentSignedName: '',
        parentNote: '',
        signedAt: '',
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function uploadSignedLevelReportAndUnlockNext(params: {
  student: CloudStudent;
  report: CloudLevelReport;
  signedFileName: string;
  signedAttachmentDataUrl: string;
  parentSignedName: string;
  parentNote: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login terlebih dahulu.');
  const reportId = params.report.id;
  const path = `level_reports/${reportId}`;
  const today = new Date().toISOString().slice(0, 10);

  const safeAttachment = params.signedAttachmentDataUrl.slice(0, 150000);
  const safeSignedName = params.parentSignedName.trim().slice(0, 80);
  if (!safeAttachment && safeSignedName.length < 2) {
    throw new Error('Silakan gambar tanda tangan digital atau unggah foto raport yang telah ditandatangani.');
  }

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'level_reports', reportId), {
      status: 'signed_uploaded',
      signedFileName: (params.signedFileName || 'Tanda Tangan Digital Wali Murid').slice(0, 120),
      signedAttachmentDataUrl: safeAttachment,
      parentSignedName: safeSignedName || params.student.parentName.slice(0, 80),
      parentNote: params.parentNote.trim().slice(0, 300),
      signedAt: today,
      updatedAt: serverTimestamp(),
    });

    const currentUnlockedLevel = params.student.unlockedLevel || 1;
    if (currentUnlockedLevel === params.report.levelId && params.report.levelId < 6) {
      const nextLevel = params.report.levelId + 1;
      const minNextIdx = params.report.levelId * 12;
      const clampedIdx = Math.min(nextLevel * 12, Math.max(params.student.unlockedIndex, minNextIdx));
      batch.update(doc(db, 'students', params.student.id), {
        unlockedLevel: nextLevel,
        unlockedIndex: clampedIdx,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateStudentCertificateMeta(
  studentId: string,
  patch: Partial<Pick<CloudStudent, 'certificateNumber' | 'graduationDate' | 'graduationPredicate'>>
): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await updateDoc(doc(db, 'students', studentId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentRecord(studentId: string): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'students', studentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    return '';
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let quality = 0.65;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 135000 && quality > 0.25) {
          quality -= 0.12;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl.length <= 145000 ? dataUrl : '');
      };
      img.onerror = () => resolve('');
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}
