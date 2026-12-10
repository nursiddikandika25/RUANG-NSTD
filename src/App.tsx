import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Plus,
  Printer,
  Share2,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, googleProvider, OWNER_EMAIL } from './lib/firebase';
import {
  activateTeacherWithCode,
  CloudLevelReport,
  CloudSchoolSettings,
  CloudStudent,
  CloudSubmission,
  CloudTeacherInvite,
  CloudTeacherProfile,
  createTeacherInvite,
  deleteStudentRecord,
  enrollNewStudent,
  fetchTeacherProfile,
  gradeSubmissionAndUnlockNext,
  saveLevelReport,
  saveSchoolSettings,
  submitStudentWorksheet,
  subscribeLevelReportsForRole,
  subscribeOwnerInvites,
  subscribeOwnerTeachers,
  subscribeSchoolSettings,
  subscribeStudentsForRole,
  subscribeSubmissionsForRole,
  toggleTeacherActive,
  toggleTeacherInviteActive,
  updateStudentCertificateMeta,
  uploadSignedLevelReportAndUnlockNext,
} from './lib/firestoreService';
import { LEVELS, WORKSHEETS, getLevelById, getWorksheetsByLevel } from './data/curriculum';
import { ASSETS } from './data/defaultState';
import { AspectRating, CenterSettings, StudentProfile, WorksheetEvaluation } from './types/curriculum';
import { WorksheetPaper } from './components/WorksheetPaper';
import { InteractivePractice } from './components/InteractivePractice';
import { TeacherGradingPanel } from './components/TeacherGradingPanel';
import { CertificateSheet } from './components/CertificateSheet';
import { AuthGate, PortalChoice } from './components/AuthGate';
import { OwnerPanel } from './components/OwnerPanel';
import { TeacherQueuePanel } from './components/TeacherQueuePanel';
import { ParentUploadCard } from './components/ParentUploadCard';
import { ReportCardView } from './components/ReportCardView';

type AppTab = 'curriculum' | 'worksheets' | 'practice' | 'grading' | 'raport' | 'owner' | 'certificate';
type PrintScope = 'single' | 'level' | 'all';
type UserRole = 'owner' | 'teacher' | 'parent' | 'guest';

const PORTAL_STORAGE_KEY = 'ruang_nstd_portal_v1';

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Pendaftaran Email & Sandi belum diaktifkan di Firebase Console (Authentication -> Sign-in method -> Email/Password -> Enable). Untuk langsung masuk sekarang, gunakan tombol "Lanjutkan dengan Akun Google" di atas.';
    case 'auth/email-already-in-use':
      return 'Alamat email ini sudah terdaftar. Klik tab "Sudah Punya Akun" untuk masuk, atau masuk menggunakan Google.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi salah. Periksa kembali atau masuk menggunakan Akun Google.';
    case 'auth/popup-blocked':
      return 'Jendela login Google diblokir oleh browser. Izinkan pop-up untuk situs ini lalu coba lagi.';
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum selesai.';
    case 'auth/unauthorized-domain':
      return 'Domain situs ini belum diizinkan pada pengaturan Firebase Auth Authorized Domains.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.';
    default:
      return err instanceof Error ? err.message : 'Terjadi kesalahan autentikasi.';
  }
}

const DEFAULT_SETTINGS: CloudSchoolSettings = {
  centerName: 'RUANG NSTD',
  tagline: 'Bimbingan Belajar Anak Pra-Sekolah · Ceria, Cerdas, Mandiri',
  principalName: 'Nursiddik Andika, S.Pd.',
  defaultTeacherName: 'Ibu Siti Aminah, S.Pd.',
  cityName: 'Jakarta',
  ownerUid: '',
};

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [authError, setAuthError] = useState('');
  const [chosenPortal, setChosenPortal] = useState<PortalChoice>(() => {
    try {
      const saved = localStorage.getItem(PORTAL_STORAGE_KEY);
      if (saved === 'parent' || saved === 'teacher' || saved === 'owner') {
        return saved;
      }
    } catch {
      // ignore storage access issues
    }
    return 'parent';
  });
  const [teacherProfile, setTeacherProfile] = useState<CloudTeacherProfile | null>(null);

  const [schoolSettings, setSchoolSettings] = useState<CloudSchoolSettings>(DEFAULT_SETTINGS);
  const [students, setStudents] = useState<CloudStudent[]>([]);
  const [submissions, setSubmissions] = useState<CloudSubmission[]>([]);
  const [levelReports, setLevelReports] = useState<CloudLevelReport[]>([]);
  const [invites, setInvites] = useState<CloudTeacherInvite[]>([]);
  const [teachersList, setTeachersList] = useState<CloudTeacherProfile[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>('curriculum');
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);
  const [selectedWorksheetId, setSelectedWorksheetId] = useState<string>('L1-A');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [printScope, setPrintScope] = useState<PrintScope>('single');
  const [blankPrintMode, setBlankPrintMode] = useState<boolean>(false);
  const [showAddChildForm, setShowAddChildForm] = useState<boolean>(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildAge, setNewChildAge] = useState('Kelompok A (4–5 Tahun)');
  const [copiedShare, setCopiedShare] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const lastRouteKeyRef = React.useRef('');

  const isOwner = Boolean(
    user && isEmailVerified && user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()
  );
  const isTeacher = Boolean(user && teacherProfile && teacherProfile.active);
  const isStaff = isOwner || isTeacher;

  const userRole: UserRole = !user
    ? 'guest'
    : isOwner
    ? 'owner'
    : isTeacher
    ? 'teacher'
    : 'parent';

  // Subscribe to school settings in real-time
  useEffect(() => {
    const unsubSettings = subscribeSchoolSettings((cfg) => {
      if (cfg) setSchoolSettings(cfg);
    });
    return unsubSettings;
  }, []);

  // Auth state + teacher profile lookup
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setIsEmailVerified(Boolean(u?.emailVerified));
      if (!u) {
        setTeacherProfile(null);
        setStudents([]);
        setSubmissions([]);
        setLevelReports([]);
        setInvites([]);
        setTeachersList([]);
        setSelectedStudentId('');
        setLoadingData(false);
        setAuthReady(true);
        return;
      }

      const ownerCheck =
        Boolean(u.emailVerified) &&
        u.email?.toLowerCase() === OWNER_EMAIL.toLowerCase();
      if (ownerCheck) {
        setTeacherProfile(null);
      } else {
        try {
          const tProfile = await fetchTeacherProfile(u.uid);
          setTeacherProfile(tProfile);
        } catch (err) {
          console.error('Gagal memuat profil guru:', err);
          setTeacherProfile(null);
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid || '';

  // Real-time listeners for students, submissions & level reports (gated on authReady && uid)
  useEffect(() => {
    if (!authReady || !uid) {
      setLoadingData(false);
      return;
    }
    setLoadingData(true);
    let initialLoaded = false;

    const unsubStudents = subscribeStudentsForRole(isStaff, uid, (stuList) => {
      setStudents(stuList);
      if (stuList.length > 0) {
        setSelectedStudentId((prev) =>
          stuList.some((s) => s.id === prev) ? prev : stuList[0].id
        );
      } else {
        setSelectedStudentId('');
      }
      if (!initialLoaded) {
        initialLoaded = true;
        setLoadingData(false);
      }
    });

    const unsubSubmissions = subscribeSubmissionsForRole(isStaff, uid, (subList) => {
      setSubmissions(subList);
    });

    const unsubReports = subscribeLevelReportsForRole(isStaff, uid, (repList) => {
      setLevelReports(repList);
    });

    return () => {
      unsubStudents();
      unsubSubmissions();
      unsubReports();
    };
  }, [authReady, uid, isStaff]);

  // Real-time listeners for Owner invites & teachers
  useEffect(() => {
    if (!authReady || !uid || !isOwner) return;
    const unsubInvites = subscribeOwnerInvites(setInvites);
    const unsubTeachers = subscribeOwnerTeachers(setTeachersList);
    return () => {
      unsubInvites();
      unsubTeachers();
    };
  }, [authReady, uid, isOwner]);

  // Automatically route to the user's chosen portal landing tab when auth/role/portal changes
  useEffect(() => {
    if (!authReady || !uid) {
      lastRouteKeyRef.current = '';
      return;
    }
    const routeKey = `${uid}:${chosenPortal}:${isOwner}:${isTeacher}`;
    if (lastRouteKeyRef.current === routeKey) return;
    lastRouteKeyRef.current = routeKey;

    if (isOwner && chosenPortal === 'teacher') {
      setActiveTab('grading');
    } else if (isOwner) {
      setActiveTab('owner');
    } else if (isTeacher) {
      setActiveTab('grading');
    } else {
      setActiveTab('curriculum');
    }
  }, [authReady, uid, chosenPortal, isOwner, isTeacher]);

  const handleSelectPortal = (portal: PortalChoice) => {
    setChosenPortal(portal);
    try {
      localStorage.setItem(PORTAL_STORAGE_KEY, portal);
    } catch {
      // ignore
    }
    setAuthError('');
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    }
  };

  const handleEmailSignUp = async (email: string, password: string, fullName: string) => {
    setAuthError('');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (fullName.trim()) {
        await updateProfile(cred.user, { displayName: fullName.trim().slice(0, 80) });
      }
      // Best-effort background verification email without blocking student/teacher onboarding
      sendEmailVerification(cred.user).catch(() => {});
      setUser(auth.currentUser);
      setIsEmailVerified(Boolean(auth.currentUser?.emailVerified));
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setAuthError('');
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      setUser(cred.user);
      setIsEmailVerified(Boolean(cred.user.emailVerified));
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const handlePasswordReset = async (email: string) => {
    setAuthError('');
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      throw new Error(msg);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) throw new Error('Silakan masuk terlebih dahulu.');
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const handleRefreshVerification = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const verified = Boolean(auth.currentUser.emailVerified);
    setUser(auth.currentUser);
    setIsEmailVerified(verified);
    if (auth.currentUser.email?.toLowerCase() !== OWNER_EMAIL.toLowerCase()) {
      try {
        const tProfile = await fetchTeacherProfile(auth.currentUser.uid);
        setTeacherProfile(tProfile);
      } catch {
        setTeacherProfile(null);
      }
    }
    return verified;
  };

  const handleLogout = async () => {
    await signOut(auth);
    setActiveTab('curriculum');
  };

  const handleActivateTeacher = async (code: string, name: string) => {
    if (!user) return;
    const activated = await activateTeacherWithCode(code, name);
    setTeacherProfile(activated);
    setActiveTab('grading');
  };

  const handleEnrollStudent = async (params: {
    childName: string;
    ageGroup: string;
    parentName: string;
    whatsapp: string;
  }) => {
    if (!user) return;
    const created = await enrollNewStudent({
      ...params,
      parentEmail: user.email || '',
    });
    setSelectedStudentId(created.id);
    setToastMsg(`Pendaftaran ${created.name} berhasil! Lembar 1A sudah terbuka.`);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleAddAnotherChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newChildName.trim()) return;
    await handleEnrollStudent({
      childName: newChildName,
      ageGroup: newChildAge,
      parentName: user.displayName || 'Orang Tua Siswa',
      whatsapp: '',
    });
    setNewChildName('');
    setShowAddChildForm(false);
  };

  const activeCloudStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || students[0] || null,
    [students, selectedStudentId]
  );

  // Build map of evaluations for the active student for WorksheetPaper & CertificateSheet
  const activeStudentSubmissions = useMemo(() => {
    if (!activeCloudStudent) return [];
    return submissions.filter((s) => s.studentId === activeCloudStudent.id);
  }, [submissions, activeCloudStudent]);

  const activeEvaluationsMap = useMemo(() => {
    const map: Record<string, WorksheetEvaluation> = {};
    activeStudentSubmissions.forEach((sub) => {
      if (sub.status === 'graded') {
        map[sub.worksheetId] = {
          score: sub.score,
          stars: sub.stars,
          completed: true,
          evaluatedAt: new Date().toISOString().slice(0, 10),
          teacherNote: sub.teacherNote,
          aspects: {
            kerapian: sub.kerapian,
            ketepatan: sub.ketepatan,
            kemandirian: sub.kemandirian,
          },
        };
      }
    });
    return map;
  }, [activeStudentSubmissions]);

  const activeStudentAsProfile: StudentProfile = useMemo(() => {
    if (!activeCloudStudent) {
      return {
        id: 'preview',
        name: 'Belum Ada Murid',
        ageGroup: 'Kelompok A',
        joinedDate: new Date().toISOString().slice(0, 10),
        evaluations: {},
        certificateNumber: 'NSTD/CERT/2026/001',
        graduationDate: new Date().toISOString().slice(0, 10),
        graduationPredicate: 'Sangat Memuaskan · Bintang Emas',
      };
    }
    return {
      id: activeCloudStudent.id,
      name: activeCloudStudent.name,
      ageGroup: activeCloudStudent.ageGroup,
      joinedDate: activeCloudStudent.graduationDate,
      evaluations: activeEvaluationsMap,
      certificateNumber: activeCloudStudent.certificateNumber,
      graduationDate: activeCloudStudent.graduationDate,
      graduationPredicate: activeCloudStudent.graduationPredicate,
    };
  }, [activeCloudStudent, activeEvaluationsMap]);

  const activeTeacherDisplayName = isTeacher
    ? teacherProfile?.name || schoolSettings.defaultTeacherName
    : schoolSettings.defaultTeacherName;

  const centerSettingsAdapter: CenterSettings = {
    centerName: schoolSettings.centerName,
    tagline: schoolSettings.tagline,
    teacherName: activeTeacherDisplayName,
    principalName: schoolSettings.principalName,
    cityName: schoolSettings.cityName,
    activeDate: new Date().toISOString().slice(0, 10),
  };

  const selectedWorksheet = useMemo(
    () => WORKSHEETS.find((w) => w.id === selectedWorksheetId) || WORKSHEETS[0],
    [selectedWorksheetId]
  );

  const selectedWorksheetIndex = useMemo(
    () => WORKSHEETS.findIndex((w) => w.id === selectedWorksheet.id),
    [selectedWorksheet]
  );

  const levelWorksheets = useMemo(
    () => getWorksheetsByLevel(selectedLevelId),
    [selectedLevelId]
  );

  const worksheetsToPrint = useMemo(() => {
    if (printScope === 'all') return WORKSHEETS;
    if (printScope === 'level') return getWorksheetsByLevel(selectedLevelId);
    return [selectedWorksheet];
  }, [printScope, selectedLevelId, selectedWorksheet]);

  const handleSelectLevel = (levelId: number) => {
    setSelectedLevelId(levelId);
    const first = getWorksheetsByLevel(levelId)[0];
    if (first) setSelectedWorksheetId(first.id);
  };

  const handleParentUploadSubmit = async (params: {
    fileName: string;
    attachmentDataUrl: string;
    studentNote: string;
  }) => {
    if (!activeCloudStudent || !user) return;
    const existing = activeStudentSubmissions.find(
      (s) => s.worksheetId === selectedWorksheet.id
    );
    await submitStudentWorksheet({
      student: activeCloudStudent,
      worksheetId: selectedWorksheet.id,
      worksheetIndex: selectedWorksheetIndex,
      mode: 'upload',
      fileName: params.fileName,
      attachmentDataUrl: params.attachmentDataUrl,
      studentNote: params.studentNote,
      autoScore: existing?.autoScore || 0,
      existingSubmission: existing,
    });
    setToastMsg('Tugas berhasil dikirim ke Guru untuk dinilai!');
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleInteractiveComplete = async (
    worksheetId: string,
    evaluation: WorksheetEvaluation
  ) => {
    if (!activeCloudStudent || !user) return;
    const wsIdx = WORKSHEETS.findIndex((w) => w.id === worksheetId);
    const existing = activeStudentSubmissions.find(
      (s) => s.worksheetId === worksheetId
    );

    if (isStaff) {
      await gradeSubmissionAndUnlockNext({
        student: activeCloudStudent,
        worksheetId,
        worksheetIndex: wsIdx,
        existingSubmission: existing,
        allStudentSubmissions: activeStudentSubmissions,
        score: evaluation.score,
        stars: evaluation.stars,
        aspects: evaluation.aspects,
        teacherNote: evaluation.teacherNote,
        teacherName: activeTeacherDisplayName,
      });
      setToastMsg('Nilai tersimpan & tugas berikutnya terbuka!');
      setTimeout(() => setToastMsg(''), 3500);
    } else {
      await submitStudentWorksheet({
        student: activeCloudStudent,
        worksheetId,
        worksheetIndex: wsIdx,
        mode: 'interactive',
        fileName: 'Latihan Interaktif Online',
        attachmentDataUrl: '',
        studentNote: `Skor latihan online: ${evaluation.score}/100`,
        autoScore: evaluation.score,
        existingSubmission: existing,
      });
      setToastMsg('Hasil latihan dikirim ke Guru! Menunggu penilaian untuk membuka tugas berikutnya.');
      setTimeout(() => setToastMsg(''), 4000);
    }
  };

  const handleTeacherDirectGrade = async (
    worksheetId: string,
    evaluation: WorksheetEvaluation
  ) => {
    if (!activeCloudStudent || !user || !isStaff) return;
    const wsIdx = WORKSHEETS.findIndex((w) => w.id === worksheetId);
    const existing = activeStudentSubmissions.find(
      (s) => s.worksheetId === worksheetId
    );
    await gradeSubmissionAndUnlockNext({
      student: activeCloudStudent,
      worksheetId,
      worksheetIndex: wsIdx,
      existingSubmission: existing,
      allStudentSubmissions: activeStudentSubmissions,
      score: evaluation.score,
      stars: evaluation.stars,
      aspects: evaluation.aspects,
      teacherNote: evaluation.teacherNote,
      teacherName: activeTeacherDisplayName,
    });
    setToastMsg('Nilai disimpan & tugas berikutnya terbuka untuk murid!');
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleShareRegistrationLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const ownerNeedsVerification =
    Boolean(user) &&
    !isEmailVerified &&
    user?.email?.toLowerCase() === OWNER_EMAIL.toLowerCase();

  // Loading gate while Firebase checks auth state or initial student list for non-staff users
  if (!authReady || (user && !ownerNeedsVerification && !isStaff && loadingData && students.length === 0)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 px-6 py-5 text-center space-y-2">
          <p className="font-display font-bold text-lg text-slate-900">RUANG NSTD</p>
          <p className="text-xs text-slate-500">Memuat portal sekolah dan data akun Anda...</p>
        </div>
      </div>
    );
  }

  const needsAuthOrPortalStep =
    !user ||
    ownerNeedsVerification ||
    (chosenPortal === 'owner' && !isOwner) ||
    (chosenPortal === 'teacher' && !isStaff) ||
    (chosenPortal === 'parent' && !isStaff && students.length === 0);

  if (needsAuthOrPortalStep) {
    return (
      <AuthGate
        user={user}
        chosenPortal={chosenPortal}
        onSelectPortal={handleSelectPortal}
        schoolSettings={schoolSettings}
        authError={authError}
        onGoogleLogin={handleGoogleLogin}
        onEmailSignUp={handleEmailSignUp}
        onEmailSignIn={handleEmailSignIn}
        onPasswordReset={handlePasswordReset}
        onResendVerification={handleResendVerification}
        onRefreshVerification={handleRefreshVerification}
        onLogout={handleLogout}
        onActivateTeacher={handleActivateTeacher}
        onEnrollStudent={handleEnrollStudent}
        ownerEmail={OWNER_EMAIL}
        hasEnrolledStudents={students.length > 0}
      />
    );
  }

  const pendingGradingCount = submissions.filter((s) => s.status === 'submitted').length;
  const studentUnlockedLevel = activeCloudStudent?.unlockedLevel || 1;
  const isLevelUnlockedForStudent =
    isStaff || selectedWorksheet.levelId <= studentUnlockedLevel;
  const isParentWorksheetUnlocked =
    isStaff ||
    (activeCloudStudent
      ? isLevelUnlockedForStudent && selectedWorksheetIndex <= activeCloudStudent.unlockedIndex
      : false);

  const isStudentGraduated =
    activeCloudStudent !== null && activeCloudStudent.completedCount >= WORKSHEETS.length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* TOP BAR CONTRACT: 3 Zones, 1 Row, Single-Line Controls */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('curriculum');
            }}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {schoolSettings.centerName}
          </a>

          <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('curriculum')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                activeTab === 'curriculum'
                  ? 'text-sky-700 border-sky-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Kurikulum
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('worksheets')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                activeTab === 'worksheets'
                  ? 'text-sky-700 border-sky-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Lembar Soal
            </button>
            {!isStaff && (
              <button
                type="button"
                onClick={() => setActiveTab('practice')}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  activeTab === 'practice'
                    ? 'text-sky-700 border-sky-600'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Latihan Anak
              </button>
            )}
            {isStaff && (
              <button
                type="button"
                onClick={() => setActiveTab('grading')}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  activeTab === 'grading'
                    ? 'text-sky-700 border-sky-600'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Nilai Tugas ({pendingGradingCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('raport')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                activeTab === 'raport'
                  ? 'text-sky-700 border-sky-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Raport Siswa
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => setActiveTab('owner')}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  activeTab === 'owner'
                    ? 'text-sky-700 border-sky-600'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                Kelola Sekolah
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('certificate')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                activeTab === 'certificate'
                  ? 'text-sky-700 border-sky-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Sertifikat
            </button>
          </nav>

          <div className="shrink-0">
            {isStaff ? (
              <button
                type="button"
                onClick={() => {
                  setPrintScope('all');
                  setActiveTab('worksheets');
                  setTimeout(() => window.print(), 150);
                }}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" /> Cetak 72 Soal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('worksheets')}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4" /> Tugas Saya
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-1 overflow-x-auto bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('curriculum')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
              activeTab === 'curriculum' ? 'bg-sky-600 text-white' : 'text-slate-600'
            }`}
          >
            Kurikulum
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('worksheets')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
              activeTab === 'worksheets' ? 'bg-sky-600 text-white' : 'text-slate-600'
            }`}
          >
            Lembar Soal
          </button>
          {!isStaff && (
            <button
              type="button"
              onClick={() => setActiveTab('practice')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                activeTab === 'practice' ? 'bg-sky-600 text-white' : 'text-slate-600'
              }`}
            >
              Latihan Anak
            </button>
          )}
          {isStaff && (
            <button
              type="button"
              onClick={() => setActiveTab('grading')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                activeTab === 'grading' ? 'bg-sky-600 text-white' : 'text-slate-600'
              }`}
            >
              Nilai ({pendingGradingCount})
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('raport')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
              activeTab === 'raport' ? 'bg-sky-600 text-white' : 'text-slate-600'
            }`}
          >
            Raport
          </button>
          {isOwner && (
            <button
              type="button"
              onClick={() => setActiveTab('owner')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                activeTab === 'owner' ? 'bg-sky-600 text-white' : 'text-slate-600'
              }`}
            >
              Kelola Sekolah
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('certificate')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
              activeTab === 'certificate' ? 'bg-sky-600 text-white' : 'text-slate-600'
            }`}
          >
            Sertifikat
          </button>
        </div>
      </header>

      {/* ACCOUNT & STUDENT WORKSPACE BAR */}
      <section className="no-print max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Active User & Role Info */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 p-1 shrink-0 flex items-center justify-center">
                <img
                  src={ASSETS.logo}
                  alt="Logo RUANG NSTD"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="text-xs font-bold text-sky-700">
                  {userRole === 'owner'
                    ? 'Akun Owner Sekolah'
                    : userRole === 'teacher'
                    ? 'Akun Guru Pembimbing'
                    : 'Akun Orang Tua / Murid'}
                  {' · '}
                  {user.displayName || user.email}
                </div>
                <div className="text-xs text-slate-500">
                  {user.email}
                  {loadingData ? ' · Menyinkronkan data...' : ''}
                </div>
              </div>
            </div>

            {/* Student Selector + Share + Logout */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-600 shrink-0" />
                <select
                  value={activeCloudStudent?.id || ''}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900"
                >
                  {students.length === 0 ? (
                    <option value="">Belum ada murid terdaftar</option>
                  ) : (
                    students.map((stu) => (
                      <option key={stu.id} value={stu.id}>
                        {stu.name} ({stu.completedCount}/{WORKSHEETS.length} selesai)
                      </option>
                    ))
                  )}
                </select>
              </div>

              {!isStaff && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowAddChildForm((v) => !v)}
                    className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Daftarkan Anak Lain
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectPortal('teacher')}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> Masuk Portal Guru
                  </button>
                </>
              )}

              {isStaff && (
                <button
                  type="button"
                  onClick={handleShareRegistrationLink}
                  className="px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {copiedShare ? 'Link Pendaftaran Tersalin!' : 'Bagikan Link Daftar Murid'}
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Keluar
              </button>
            </div>
          </div>

          {showAddChildForm && (
            <form
              onSubmit={handleAddAnotherChild}
              className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
            >
              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Anak
                </label>
                <input
                  type="text"
                  required
                  value={newChildName}
                  onChange={(e) => setNewChildName(e.target.value)}
                  placeholder="Nama lengkap anak"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kelompok Usia
                </label>
                <select
                  value={newChildAge}
                  onChange={(e) => setNewChildAge(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                >
                  <option value="Kelompok Bermain (3–4 Tahun)">Kelompok Bermain (3–4 Tahun)</option>
                  <option value="Kelompok A (4–5 Tahun)">Kelompok A (4–5 Tahun)</option>
                  <option value="Kelompok B (5–6 Tahun)">Kelompok B (5–6 Tahun)</option>
                </select>
              </div>
              <div className="sm:col-span-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                >
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddChildForm(false)}
                  className="py-2 px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          {toastMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toastMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* MAIN WORKSPACE */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {/* TAB 1: KURIKULUM & STATUS TERBUKA/TERKUNCI */}
        {activeTab === 'curriculum' && (
          <div className="no-print space-y-6">
            {/* Compact Hero Overview */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-6 space-y-3 flex flex-col justify-center">
                <div className="text-xs font-bold text-sky-700">
                  {schoolSettings.centerName} · {schoolSettings.tagline}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight text-balance">
                  {isStaff
                    ? `Selamat Datang, ${isOwner ? 'Owner' : activeTeacherDisplayName}`
                    : `Semangat Belajar, ${activeCloudStudent?.name || 'Anak Hebat'}!`}
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isStaff
                    ? 'Kelola lembar soal titik-titik siap cetak, nilai tugas yang diunggah orang tua/siswa, dan terbitkan sertifikat kelulusan Level 1–6.'
                    : 'Unduh atau kerjakan tugas yang terbuka di bawah ini. Setelah diunggah atau dikerjakan dan dinilai oleh Guru, tugas berikutnya akan otomatis terbuka hingga meraih Sertifikat Kelulusan.'}
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {isStaff ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('grading')}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <UserCheck className="w-4 h-4" /> Buka Antrean Penilaian ({pendingGradingCount})
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const maxIdxByLevel = studentUnlockedLevel * 12 - 1;
                        const targetIdx = Math.min(
                          WORKSHEETS.length - 1,
                          maxIdxByLevel,
                          activeCloudStudent?.unlockedIndex ?? 0
                        );
                        const ws = WORKSHEETS[targetIdx];
                        setSelectedLevelId(ws.levelId);
                        setSelectedWorksheetId(ws.id);
                        setActiveTab('worksheets');
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <BookOpen className="w-4 h-4" /> Kerjakan Tugas Aktif Sekarang
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab('worksheets')}
                    className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold"
                  >
                    Lihat Semua Lembar Soal
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5 min-h-[200px] border-t lg:border-t-0 lg:border-l border-slate-200 bg-sky-50">
                <img
                  src={ASSETS.hero}
                  alt="Kelas ceria RUANG NSTD"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover lg:h-full"
                />
              </div>
            </div>

            {/* 6 Levels Grid (12 Soal per Level + Raport Gate) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {LEVELS.map((lvl) => {
                const sheets = getWorksheetsByLevel(lvl.id);
                const doneCount = sheets.filter(
                  (s) => activeEvaluationsMap[s.id]?.completed
                ).length;
                const levelUnlocked = isStaff || lvl.id <= studentUnlockedLevel;
                const rep = activeCloudStudent
                  ? levelReports.find(
                      (r) => r.studentId === activeCloudStudent.id && r.levelId === lvl.id
                    )
                  : undefined;

                return (
                  <div
                    key={lvl.id}
                    className="bg-white rounded-2xl border-2 overflow-hidden flex flex-col justify-between"
                    style={{ borderColor: lvl.theme.accentHex + '55' }}
                  >
                    <div>
                      <div
                        className="px-5 py-3 text-white flex items-center justify-between gap-3"
                        style={{ backgroundColor: lvl.theme.accentHex }}
                      >
                        <div>
                          <div className="text-xs font-semibold opacity-90">
                            Usia {lvl.ageRange} · {doneCount}/{sheets.length} Dinilai
                            {!levelUnlocked ? ' · Terkunci (Butuh Raport Bertandatangan)' : ''}
                          </div>
                          <h3 className="font-display text-lg font-extrabold">{lvl.name}</h3>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedLevelId(lvl.id);
                              setActiveTab('raport');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold whitespace-nowrap"
                          >
                            {rep?.status === 'signed_uploaded'
                              ? 'Raport Sah'
                              : rep
                              ? 'Tanda Tangan Raport'
                              : `Raport Lv.${lvl.id}`}
                          </button>
                          {isStaff && (
                            <button
                              type="button"
                              onClick={() => {
                                handleSelectLevel(lvl.id);
                                setPrintScope('level');
                                setActiveTab('worksheets');
                                setTimeout(() => window.print(), 150);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <Printer className="w-3.5 h-3.5" /> Cetak 12
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 space-y-3">
                        <p className="text-xs text-slate-600">{lvl.description}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {sheets.map((ws) => {
                            const globalIdx = WORKSHEETS.findIndex((w) => w.id === ws.id);
                            const unlocked =
                              isStaff ||
                              (activeCloudStudent
                                ? levelUnlocked && globalIdx <= activeCloudStudent.unlockedIndex
                                : false);
                            const sub = activeStudentSubmissions.find(
                              (s) => s.worksheetId === ws.id
                            );
                            const isGraded = sub?.status === 'graded';
                            const isPending = sub?.status === 'submitted';

                            return (
                              <div
                                key={ws.id}
                                className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 ${
                                  unlocked
                                    ? 'border-slate-200 bg-slate-50/70'
                                    : 'border-slate-200 bg-slate-100/80 opacity-75'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                    <span className="font-mono-num font-bold text-slate-700">
                                      #{ws.sheetNumber}
                                    </span>
                                    <span>·</span>
                                    {isGraded ? (
                                      <span className="text-emerald-700 font-bold inline-flex items-center gap-0.5">
                                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                        {sub?.score}
                                      </span>
                                    ) : isPending ? (
                                      <span className="text-amber-700 font-bold inline-flex items-center gap-0.5">
                                        <Clock className="w-3 h-3" /> Menunggu
                                      </span>
                                    ) : unlocked ? (
                                      <span className="text-sky-700 font-bold">Terbuka</span>
                                    ) : (
                                      <span className="text-slate-500 font-bold inline-flex items-center gap-0.5">
                                        <Lock className="w-3 h-3" /> Terkunci
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs font-bold text-slate-900 truncate mt-0.5">
                                    {ws.title}
                                  </div>
                                </div>

                                <div className="shrink-0">
                                  {unlocked ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedLevelId(lvl.id);
                                        setSelectedWorksheetId(ws.id);
                                        setPrintScope('single');
                                        setActiveTab('worksheets');
                                      }}
                                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-white whitespace-nowrap"
                                      style={{ backgroundColor: lvl.theme.accentHex }}
                                    >
                                      {isStaff ? 'Nilai' : 'Buka'}
                                    </button>
                                  ) : (
                                    <Lock className="w-3.5 h-3.5 text-slate-400 mr-1" />
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: LEMBAR SOAL SIAP CETAK + UPLOAD/PENILAIAN */}
        {activeTab === 'worksheets' && (
          <div className="space-y-6">
            <div className="no-print bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-slate-900">
                    Lembar Soal Titik-Titik Siap Cetak · {schoolSettings.centerName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    12 lembar soal per level (72 soal lengkap), huruf &amp; angka titik-titik kecil, serta kolom nilai guru.
                  </p>
                </div>

                {isStaff && (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={blankPrintMode}
                        onChange={(e) => setBlankPrintMode(e.target.checked)}
                        className="rounded border-slate-300 text-sky-600"
                      />
                      <span>Cetak Blanko Kosong</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Printer className="w-4 h-4" />
                      {printScope === 'single'
                        ? 'Cetak 1 Lembar'
                        : printScope === 'level'
                        ? `Cetak Level ${selectedLevelId} (12 Hal)`
                        : 'Cetak Semua (72 Hal)'}
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {LEVELS.map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => handleSelectLevel(lvl.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                          lvl.id === selectedLevelId
                            ? 'text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                        style={
                          lvl.id === selectedLevelId
                            ? { backgroundColor: lvl.theme.accentHex }
                            : undefined
                        }
                      >
                        Level {lvl.id}
                      </button>
                    ))}
                  </div>

                  {isStaff && (
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                      {(
                        [
                          ['single', '1 Hal'],
                          ['level', '1 Level (12)'],
                          ['all', 'Semua (72)'],
                        ] as const
                      ).map(([scope, label]) => (
                        <button
                          key={scope}
                          type="button"
                          onClick={() => setPrintScope(scope)}
                          className={`py-1.5 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                            printScope === scope
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 12-Sheet Selector Grid */}
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 bg-slate-100 p-1.5 rounded-xl">
                  {levelWorksheets.map((ws) => {
                    const isGraded = activeEvaluationsMap[ws.id]?.completed;
                    const isActive = selectedWorksheetId === ws.id && printScope === 'single';
                    return (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => {
                          setSelectedWorksheetId(ws.id);
                          setPrintScope('single');
                        }}
                        className={`py-1.5 px-1 rounded-lg text-xs font-bold font-mono-num whitespace-nowrap flex items-center justify-center gap-1 ${
                          isActive
                            ? 'bg-white text-slate-900 shadow-xs ring-2 ring-sky-500'
                            : isGraded
                            ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'text-slate-600 hover:bg-white/70'
                        }`}
                      >
                        <span>{ws.sheetNumber}</span>
                        {isGraded && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {!isParentWorksheetUnlocked && activeCloudStudent ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 max-w-xl mx-auto">
                <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
                  <Lock className="w-7 h-7" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-slate-900">
                  {!isLevelUnlockedForStudent
                    ? `Level ${selectedWorksheet.levelId} Menunggu Raport Bertandatangan`
                    : `Lembar Soal ${selectedWorksheet.code} Belum Terbuka`}
                </h3>
                <p className="text-sm text-slate-600">
                  {!isLevelUnlockedForStudent
                    ? `Untuk melanjutkan ke Level ${selectedWorksheet.levelId}, Guru perlu menerbitkan Raport Level ${
                        selectedWorksheet.levelId - 1
                      } dan Orang Tua/Wali Murid wajib menandatangani atau mengunggah raport tersebut.`
                    : `Ananda ${activeCloudStudent.name} perlu menyelesaikan atau mengunggah tugas sebelumnya dan mendapatkan penilaian dari Guru Pembimbing terlebih dahulu.`}
                </p>
                {!isLevelUnlockedForStudent ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLevelId(Math.max(1, selectedWorksheet.levelId - 1));
                      setActiveTab('raport');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold"
                  >
                    Buka Raport Level {selectedWorksheet.levelId - 1} untuk Tanda Tangan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const target =
                        WORKSHEETS[
                          Math.min(WORKSHEETS.length - 1, activeCloudStudent.unlockedIndex)
                        ];
                      setSelectedLevelId(target.levelId);
                      setSelectedWorksheetId(target.id);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold"
                  >
                    Buka Tugas yang Sedang Aktif
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-8 space-y-8 print-only-container">
                  {worksheetsToPrint.map((ws) => (
                    <WorksheetPaper
                      key={ws.id}
                      worksheet={ws}
                      student={activeStudentAsProfile}
                      settings={centerSettingsAdapter}
                      evaluation={activeEvaluationsMap[ws.id]}
                      blankMode={blankPrintMode}
                    />
                  ))}
                </div>

                <aside className="no-print xl:col-span-4 space-y-4 xl:sticky xl:top-20">
                  {isStaff && activeCloudStudent ? (
                    <TeacherGradingPanel
                      worksheet={selectedWorksheet}
                      student={activeStudentAsProfile}
                      evaluation={activeEvaluationsMap[selectedWorksheet.id]}
                      onSave={handleTeacherDirectGrade}
                    />
                  ) : activeCloudStudent ? (
                    <ParentUploadCard
                      worksheet={selectedWorksheet}
                      worksheetIndex={selectedWorksheetIndex}
                      student={activeCloudStudent}
                      submission={activeStudentSubmissions.find(
                        (s) => s.worksheetId === selectedWorksheet.id
                      )}
                      onDownloadWorksheet={() => window.print()}
                      onOpenInteractive={() => setActiveTab('practice')}
                      onSubmitUpload={handleParentUploadSubmit}
                    />
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 text-xs text-slate-600">
                      Pilih atau daftarkan murid terlebih dahulu untuk menilai atau mengunggah tugas.
                    </div>
                  )}
                </aside>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LATIHAN ANAK INTERAKTIF */}
        {activeTab === 'practice' && (
          <div className="no-print space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleSelectLevel(lvl.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                      selectedLevelId === lvl.id
                        ? 'text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                    style={
                      selectedLevelId === lvl.id
                        ? { backgroundColor: lvl.theme.accentHex }
                        : undefined
                    }
                  >
                    Level {lvl.id}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 bg-slate-100 p-1.5 rounded-xl">
                {levelWorksheets.map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => setSelectedWorksheetId(ws.id)}
                    className={`py-1.5 px-1 rounded-lg text-xs font-bold font-mono-num whitespace-nowrap ${
                      selectedWorksheetId === ws.id
                        ? 'bg-white text-slate-900 shadow-xs ring-2 ring-sky-500'
                        : 'text-slate-600'
                    }`}
                  >
                    Soal {ws.sheetNumber}
                  </button>
                ))}
              </div>
            </div>

            {!isParentWorksheetUnlocked && activeCloudStudent ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 max-w-xl mx-auto">
                <Lock className="w-8 h-8 text-slate-400 mx-auto" />
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  {!isLevelUnlockedForStudent
                    ? `Level ${selectedWorksheet.levelId} Menunggu Raport Bertandatangan`
                    : `Latihan ${selectedWorksheet.code} Masih Terkunci`}
                </h3>
                <p className="text-sm text-slate-600">
                  {!isLevelUnlockedForStudent
                    ? `Unggah tanda tangan Wali Murid pada Raport Level ${
                        selectedWorksheet.levelId - 1
                      } untuk membuka Level ${selectedWorksheet.levelId}.`
                    : 'Selesaikan tugas sebelumnya dan tunggu nilai dari Guru Pembimbing untuk membuka latihan ini.'}
                </p>
                {!isLevelUnlockedForStudent && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLevelId(Math.max(1, selectedWorksheet.levelId - 1));
                      setActiveTab('raport');
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold"
                  >
                    Buka Raport Level {selectedWorksheet.levelId - 1}
                  </button>
                )}
              </div>
            ) : (
              <InteractivePractice
                worksheet={selectedWorksheet}
                student={activeStudentAsProfile}
                onSaveEvaluation={handleInteractiveComplete}
                onOpenCertificate={() => setActiveTab('certificate')}
                submitLabel={isStaff ? 'Periksa & Simpan Nilai' : 'Kirim Hasil Latihan ke Guru'}
              />
            )}
          </div>
        )}

        {/* TAB 4: ANTREAN PENILAIAN GURU & OWNER */}
        {activeTab === 'grading' && isStaff && (
          <TeacherQueuePanel
            students={students}
            submissions={submissions}
            teacherDisplayName={activeTeacherDisplayName}
            onGradeSubmission={async (params) => {
              const allSubsForStudent = submissions.filter(
                (s) => s.studentId === params.student.id
              );
              await gradeSubmissionAndUnlockNext({
                ...params,
                allStudentSubmissions: allSubsForStudent,
              });
            }}
          />
        )}

        {/* TAB 5: RAPORT SISWA PER LEVEL */}
        {activeTab === 'raport' && (
          <ReportCardView
            student={activeCloudStudent}
            submissions={submissions}
            reports={levelReports}
            settings={centerSettingsAdapter}
            isStaff={isStaff}
            teacherDisplayName={activeTeacherDisplayName}
            selectedLevelId={selectedLevelId}
            onSelectLevelId={setSelectedLevelId}
            onSaveReport={async (params) => {
              await saveLevelReport(params);
              setToastMsg(`Raport Level ${params.levelId} berhasil diterbitkan!`);
              setTimeout(() => setToastMsg(''), 3500);
            }}
            onUploadSignedReport={async (params) => {
              await uploadSignedLevelReportAndUnlockNext(params);
              setToastMsg(
                params.report.levelId < 6
                  ? `Raport bertandatangan tersimpan! Level ${params.report.levelId + 1} kini terbuka.`
                  : 'Pengesahan Raport Level 6 tersimpan!'
              );
              setTimeout(() => setToastMsg(''), 4000);
            }}
          />
        )}

        {/* TAB 6: KELOLA SEKOLAH (KHUSUS OWNER) */}
        {activeTab === 'owner' && isOwner && (
          <OwnerPanel
            schoolSettings={schoolSettings}
            invites={invites}
            teachers={teachersList}
            students={students}
            onSaveSettings={async (payload) => {
              await saveSchoolSettings(payload);
            }}
            onCreateInvite={async (code, tName) => {
              await createTeacherInvite(code, tName);
            }}
            onToggleInvite={async (code, active) => {
              await toggleTeacherInviteActive(code, active);
            }}
            onToggleTeacher={async (tUid, active) => {
              await toggleTeacherActive(tUid, active);
            }}
            onSelectStudent={(stuId) => {
              setSelectedStudentId(stuId);
              setActiveTab('worksheets');
            }}
            onDeleteStudent={async (stuId) => {
              await deleteStudentRecord(stuId);
            }}
            onOpenCertificateForStudent={(stuId) => {
              setSelectedStudentId(stuId);
              setActiveTab('certificate');
            }}
          />
        )}

        {/* TAB 7: SERTIFIKAT KELULUSAN */}
        {activeTab === 'certificate' && (
          <>
            {!isStaff && !isStudentGraduated && activeCloudStudent ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-4">
                <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-200 text-amber-500 mx-auto flex items-center justify-center">
                  <Award className="w-8 h-8" />
                </div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900">
                  Sertifikat Kelulusan Menanti {activeCloudStudent.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Selesaikan seluruh {WORKSHEETS.length} lembar tugas dari Level 1 hingga Level 6 dan tunggu penilaian Guru Pembimbing. Saat ini Ananda telah menyelesaikan{' '}
                  <strong className="font-mono-num text-sky-700">
                    {activeCloudStudent.completedCount} dari {WORKSHEETS.length} tugas
                  </strong>
                  .
                </p>
                <div className="w-full max-w-md mx-auto h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-500 transition-all"
                    style={{
                      width: `${Math.round(
                        (activeCloudStudent.completedCount / WORKSHEETS.length) * 100
                      )}%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('curriculum')}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold inline-flex items-center gap-2"
                >
                  <Layers className="w-4 h-4" /> Lanjutkan Belajar
                </button>
              </div>
            ) : (
              <CertificateSheet
                student={activeStudentAsProfile}
                settings={centerSettingsAdapter}
                readOnly={!isStaff}
                onUpdateStudentCert={async (stuId, patch) => {
                  if (!isStaff) return;
                  await updateStudentCertificateMeta(stuId, {
                    certificateNumber: patch.certificateNumber,
                    graduationDate: patch.graduationDate,
                    graduationPredicate: patch.graduationPredicate,
                  });
                }}
              />
            )}
          </>
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            <strong>{schoolSettings.centerName}</strong> · {schoolSettings.tagline}
          </span>
          <span>Portal Owner, Guru, & Orang Tua Murid · Kurikulum Level 1–6</span>
        </div>
      </footer>
    </div>
  );
}
