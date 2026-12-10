import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  LogIn,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ASSETS } from '../data/defaultState';
import { CloudSchoolSettings } from '../lib/firestoreService';

export type PortalChoice = 'parent' | 'teacher' | 'owner';

interface AuthGateProps {
  user: User | null;
  chosenPortal: PortalChoice;
  onSelectPortal: (portal: PortalChoice) => void;
  schoolSettings: CloudSchoolSettings;
  authError: string;
  onGoogleLogin: () => Promise<void>;
  onEmailSignUp: (email: string, password: string, fullName: string) => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onRefreshVerification: () => Promise<boolean>;
  onLogout: () => Promise<void>;
  onActivateTeacher: (code: string, name: string) => Promise<void>;
  onEnrollStudent: (params: {
    childName: string;
    ageGroup: string;
    parentName: string;
    whatsapp: string;
  }) => Promise<void>;
  ownerEmail: string;
  hasEnrolledStudents?: boolean;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  user,
  chosenPortal,
  onSelectPortal,
  schoolSettings,
  authError,
  onGoogleLogin,
  onEmailSignUp,
  onEmailSignIn,
  onPasswordReset,
  onResendVerification,
  onRefreshVerification,
  onLogout,
  onActivateTeacher,
  onEnrollStudent,
  ownerEmail,
  hasEnrolledStudents = false,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');

  const [teacherCode, setTeacherCode] = useState('');
  const [teacherName, setTeacherName] = useState(user?.displayName || '');
  const [childName, setChildName] = useState('');
  const [ageGroup, setAgeGroup] = useState('Kelompok A (4–5 Tahun)');
  const [parentName, setParentName] = useState(user?.displayName || '');
  const [whatsapp, setWhatsapp] = useState('');

  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');

  useEffect(() => {
    if (user?.displayName) {
      setTeacherName((prev) => prev || user.displayName || '');
      setParentName((prev) => prev || user.displayName || '');
    }
  }, [user?.displayName]);

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setInfoNotice('');
    setBusy(true);
    try {
      if (authMode === 'register') {
        await onEmailSignUp(emailInput, passwordInput, fullNameInput);
        if (fullNameInput.trim()) {
          setTeacherName((prev) => prev || fullNameInput.trim());
          setParentName((prev) => prev || fullNameInput.trim());
        }
        setInfoNotice('Akun berhasil dibuat! Silakan lengkapi data di bawah untuk masuk ke portal.');
      } else {
        await onEmailSignIn(emailInput, passwordInput);
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal masuk dengan email.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setLocalError('');
    setInfoNotice('');
    if (!emailInput.trim()) {
      setLocalError('Masukkan alamat email Anda terlebih dahulu lalu klik Lupa Kata Sandi.');
      return;
    }
    setBusy(true);
    try {
      await onPasswordReset(emailInput);
      setInfoNotice(`Link atur ulang kata sandi telah dikirim ke ${emailInput.trim()}.`);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal mengirim email reset kata sandi.');
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    setLocalError('');
    setInfoNotice('');
    setBusy(true);
    try {
      const ok = await onRefreshVerification();
      if (!ok) {
        setLocalError('Email belum terverifikasi. Silakan klik link verifikasi di kotak masuk atau folder spam email Anda.');
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal memeriksa verifikasi.');
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setLocalError('');
    setInfoNotice('');
    setBusy(true);
    try {
      await onResendVerification();
      setInfoNotice(`Link verifikasi baru telah dikirim ke ${user?.email}.`);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal mengirim ulang email verifikasi.');
    } finally {
      setBusy(false);
    }
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setBusy(true);
    try {
      await onActivateTeacher(teacherCode, teacherName || user?.displayName || 'Guru');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal verifikasi kode guru.');
    } finally {
      setBusy(false);
    }
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (!childName.trim()) {
      setLocalError('Nama lengkap anak wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      await onEnrollStudent({
        childName,
        ageGroup,
        parentName: parentName || user?.displayName || 'Orang Tua Siswa',
        whatsapp,
      });
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Gagal mendaftarkan murid.');
    } finally {
      setBusy(false);
    }
  };

  const portalLabel =
    chosenPortal === 'owner'
      ? 'Portal Owner Sekolah'
      : chosenPortal === 'teacher'
      ? 'Portal Guru Pembimbing'
      : 'Portal Orang Tua & Murid';

  const isOwnerEmailUser =
    Boolean(user?.email) && user?.email?.toLowerCase() === ownerEmail.toLowerCase();

  const needsOwnerEmailVerification =
    Boolean(user && !user.emailVerified && isOwnerEmailUser);

  const isWrongOwnerEmail =
    Boolean(user && chosenPortal === 'owner') &&
    !isOwnerEmailUser;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {schoolSettings.centerName}
          </span>
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <span className="whitespace-nowrap">Level 1–6 Pra-Sekolah</span>
            <span className="whitespace-nowrap">Lembar Titik-Titik Cetak</span>
            <span className="whitespace-nowrap">Penilaian Guru</span>
            <span className="whitespace-nowrap">Sertifikat Kelulusan</span>
          </div>
          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 whitespace-nowrap shrink-0"
            >
              Ganti Akun
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoogleLogin}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" /> Masuk dengan Google
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Hero + Portal Selector */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 p-1.5 shrink-0 flex items-center justify-center">
                  <img
                    src={ASSETS.logo}
                    alt="Logo Resmi RUANG NSTD"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-sky-700">
                    Bimbingan Belajar Anak Pra-Sekolah
                  </p>
                  <p className="text-xs text-slate-500">{schoolSettings.tagline}</p>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight text-balance">
                Pilih Portal & Daftar Akun {schoolSettings.centerName}
              </h1>

              <p className="text-sm text-slate-600 leading-relaxed">
                Silakan pilih portal tujuan Anda terlebih dahulu sebelum masuk atau mendaftar dengan akun Google maupun Email Anda.
              </p>

              {/* 3 Interactive Portal Selector Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => onSelectPortal('parent')}
                  className={`text-left rounded-xl border-2 p-3.5 transition-all ${
                    chosenPortal === 'parent'
                      ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <div className="font-display font-bold text-xs text-emerald-800 flex items-center gap-1.5">
                    <Users className="w-4 h-4 shrink-0" /> Orang Tua & Murid
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Daftar murid baru, unduh lembar titik-titik & unggah tugas anak.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectPortal('teacher')}
                  className={`text-left rounded-xl border-2 p-3.5 transition-all ${
                    chosenPortal === 'teacher'
                      ? 'bg-amber-50 border-amber-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-amber-300'
                  }`}
                >
                  <div className="font-display font-bold text-xs text-amber-800 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 shrink-0" /> Guru Pembimbing
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Masuk dengan kode undangan guru untuk menilai & membuka level tugas.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectPortal('owner')}
                  className={`text-left rounded-xl border-2 p-3.5 transition-all ${
                    chosenPortal === 'owner'
                      ? 'bg-sky-50 border-sky-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div className="font-display font-bold text-xs text-sky-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" /> Owner Sekolah
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Kelola lembaga, buat kode guru, pantau semua murid & sertifikat.
                  </p>
                </button>
              </div>
            </div>

            <div className="h-52 sm:h-60 border-t border-slate-200 bg-sky-50">
              <img
                src={ASSETS.hero}
                alt="Anak-anak pra-sekolah belajar di RUANG NSTD"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Auth / Verification / Enrollment / Teacher Activation Card */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
            {!user ? (
              <div className="space-y-5">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <img
                    src={ASSETS.mascot}
                    alt="Maskot RUANG NSTD"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl border border-slate-200 p-1 object-contain"
                  />
                  <div>
                    <div className="text-xs font-bold text-sky-700">{portalLabel}</div>
                    <h2 className="font-display text-xl font-extrabold text-slate-900">
                      Masuk atau Daftar Akun
                    </h2>
                  </div>
                </div>

                {(authError || localError) && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 font-medium leading-relaxed">
                    {authError || localError}
                  </div>
                )}

                {infoNotice && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 font-medium">
                    {infoNotice}
                  </div>
                )}

                {/* Primary 1-Click Google Login */}
                <button
                  type="button"
                  onClick={onGoogleLogin}
                  className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <LogIn className="w-4 h-4" /> Lanjutkan dengan Akun Google (1 Klik)
                </button>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-400">
                    atau gunakan Email & Sandi
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                {/* Email & Password Login / Register Toggle */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setLocalError('');
                      setInfoNotice('');
                    }}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold ${
                      authMode === 'login'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Masuk (Sudah Punya Akun)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setLocalError('');
                      setInfoNotice('');
                    }}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold ${
                      authMode === 'register'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Daftar Email Baru
                  </button>
                </div>

                <form onSubmit={handleEmailAuthSubmit} className="space-y-3">
                  {authMode === 'register' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nama Lengkap Anda
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={fullNameInput}
                        onChange={(e) => setFullNameInput(e.target.value)}
                        placeholder={
                          chosenPortal === 'teacher'
                            ? 'Contoh: Ibu Rina, S.Pd.'
                            : 'Nama Ayah / Bunda / Siswa'
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Alamat Email
                    </label>
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Kata Sandi (min. 6 karakter)
                      </label>
                      {authMode === 'login' && (
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          className="text-[11px] font-semibold text-sky-700 hover:underline"
                        >
                          Lupa Kata Sandi?
                        </button>
                      )}
                    </div>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="******"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    {busy
                      ? 'Memproses...'
                      : authMode === 'register'
                      ? `Daftar ke ${portalLabel}`
                      : `Masuk ke ${portalLabel}`}
                  </button>
                </form>
              </div>
            ) : needsOwnerEmailVerification ? (
              /* Email verification gate strictly for Owner account protection */
              <div className="space-y-4 my-auto">
                <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Mail className="w-6 h-6" />
                </div>
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  Verifikasi Alamat Email Anda
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Kami telah mengirimkan link verifikasi ke <strong>{user.email}</strong>. Silakan buka kotak masuk (atau folder spam) email Anda, klik link tersebut, lalu tekan tombol di bawah ini.
                </p>

                {(authError || localError) && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 font-medium">
                    {authError || localError}
                  </div>
                )}

                {infoNotice && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 font-medium">
                    {infoNotice}
                  </div>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleCheckVerified}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" /> Saya Sudah Verifikasi Email
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleResend}
                    className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold"
                  >
                    Kirim Ulang Link Verifikasi
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Atau gunakan Akun Google (langsung aktif tanpa tunggu email)
                  </button>
                </div>
              </div>
            ) : (
              /* Signed-in -> Step 2 for chosen portal */
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <p className="text-xs text-slate-500">Akun aktif:</p>
                    <p className="font-display font-bold text-sm text-slate-900">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                </div>

                {infoNotice && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 font-medium">
                    {infoNotice}
                  </div>
                )}

                {isWrongOwnerEmail && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-2">
                    <p className="font-bold">
                      Akun {user.email} bukan email Owner sekolah.
                    </p>
                    <p>
                      Silakan pilih <strong>Portal Orang Tua & Murid</strong> atau <strong>Portal Guru Pembimbing</strong> di sebelah kiri untuk melanjutkan.
                    </p>
                  </div>
                )}

                {(authError || localError) && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 font-medium">
                    {authError || localError}
                  </div>
                )}

                {chosenPortal === 'owner' ? (
                  <div className="space-y-3 pt-1">
                    {!isWrongOwnerEmail && (
                      <p className="text-xs text-slate-600">
                        Akun Anda terverifikasi sebagai Owner Sekolah. Memasuki dashboard Owner...
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectPortal('parent')}
                        className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        Masuk Portal Orang Tua
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPortal('teacher')}
                        className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                      >
                        Masuk Portal Guru
                      </button>
                    </div>
                  </div>
                ) : chosenPortal === 'teacher' ? (
                  <form onSubmit={handleTeacherSubmit} className="space-y-3.5">
                    <div className="flex items-center gap-2 text-slate-900 font-display font-bold text-base">
                      <KeyRound className="w-5 h-5 text-amber-600" />
                      <span>Aktivasi Portal Guru Pembimbing</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Masukkan Kode Undangan Guru yang diberikan oleh Owner {schoolSettings.centerName} untuk masuk ke meja penilaian guru.
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Kode Undangan Guru
                      </label>
                      <input
                        type="text"
                        required
                        minLength={4}
                        value={teacherCode}
                        onChange={(e) => setTeacherCode(e.target.value.toUpperCase())}
                        placeholder="Contoh: GURU-NSTD-2026"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num uppercase focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nama Lengkap & Gelar Guru
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        placeholder="Contoh: Ibu Siti Aminah, S.Pd."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-sm font-bold"
                    >
                      {busy ? 'Memverifikasi...' : 'Masuk ke Portal Guru'}
                    </button>
                    {hasEnrolledStudents && (
                      <button
                        type="button"
                        onClick={() => onSelectPortal('parent')}
                        className="w-full py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Kembali ke Portal Orang Tua / Murid
                      </button>
                    )}
                  </form>
                ) : (
                  <form onSubmit={handleEnrollSubmit} className="space-y-3.5">
                    <div className="flex items-center gap-2 text-slate-900 font-display font-bold text-base">
                      <UserPlus className="w-5 h-5 text-emerald-600" />
                      <span>Formulir Pendaftaran Murid Baru</span>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nama Lengkap Anak
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={childName}
                        onChange={(e) => setChildName(e.target.value)}
                        placeholder="Contoh: Alya Putri Rahma"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Kelompok Usia
                      </label>
                      <select
                        value={ageGroup}
                        onChange={(e) => setAgeGroup(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                      >
                        <option value="Kelompok Bermain (3–4 Tahun)">Kelompok Bermain (3–4 Tahun)</option>
                        <option value="Kelompok A (4–5 Tahun)">Kelompok A (4–5 Tahun)</option>
                        <option value="Kelompok B (5–6 Tahun)">Kelompok B (5–6 Tahun)</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Nama Orang Tua
                        </label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={parentName}
                          onChange={(e) => setParentName(e.target.value)}
                          placeholder="Nama Ayah/Bunda"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          No. WhatsApp (Privat)
                        </label>
                        <input
                          type="tel"
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold"
                    >
                      {busy ? 'Mendaftarkan...' : 'Daftar & Masuk Portal Murid (Level 1)'}
                    </button>
                  </form>
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Semua nilai & progres anak tersimpan real-time di akun Anda.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 px-4 sm:px-6 text-center text-xs text-slate-500">
        {schoolSettings.centerName} · {schoolSettings.tagline}
      </footer>
    </div>
  );
};
