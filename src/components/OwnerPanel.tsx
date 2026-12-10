import React, { useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Plus,
  Save,
  Share2,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  CloudSchoolSettings,
  CloudStudent,
  CloudTeacherInvite,
  CloudTeacherProfile,
} from '../lib/firestoreService';
import { WORKSHEETS } from '../data/curriculum';

interface OwnerPanelProps {
  schoolSettings: CloudSchoolSettings;
  invites: CloudTeacherInvite[];
  teachers: CloudTeacherProfile[];
  students: CloudStudent[];
  onSaveSettings: (payload: Omit<CloudSchoolSettings, 'ownerUid'>) => Promise<void>;
  onCreateInvite: (code: string, teacherName: string) => Promise<void>;
  onToggleInvite: (code: string, active: boolean) => Promise<void>;
  onToggleTeacher: (uid: string, active: boolean) => Promise<void>;
  onSelectStudent: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => Promise<void>;
  onOpenCertificateForStudent: (studentId: string) => void;
}

export const OwnerPanel: React.FC<OwnerPanelProps> = ({
  schoolSettings,
  invites,
  teachers,
  students,
  onSaveSettings,
  onCreateInvite,
  onToggleInvite,
  onToggleTeacher,
  onSelectStudent,
  onDeleteStudent,
  onOpenCertificateForStudent,
}) => {
  const [centerName, setCenterName] = useState(schoolSettings.centerName);
  const [tagline, setTagline] = useState(schoolSettings.tagline);
  const [principalName, setPrincipalName] = useState(schoolSettings.principalName);
  const [defaultTeacherName, setDefaultTeacherName] = useState(
    schoolSettings.defaultTeacherName
  );
  const [cityName, setCityName] = useState(schoolSettings.cityName);
  const [savedFlag, setSavedFlag] = useState(false);

  const [newCode, setNewCode] = useState('GURU-NSTD-2026');
  const [newTeacherLabel, setNewTeacherLabel] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings({
      centerName,
      tagline,
      principalName,
      defaultTeacherName,
      cityName,
    });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2500);
  };

  const handleCreateInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');
    try {
      await onCreateInvite(newCode, newTeacherLabel);
      setNewCode(`GURU-${Math.floor(100 + Math.random() * 900)}`);
      setNewTeacherLabel('');
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : 'Gagal membuat kode guru.');
    }
  };

  return (
    <div className="no-print space-y-6">
      {/* Shareable Enrollment Banner */}
      <div className="bg-white rounded-2xl border-2 border-sky-300 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sky-700 font-display font-bold text-sm">
            <Share2 className="w-4 h-4" /> Link Pendaftaran Murid Baru & Portal Orang Tua
          </div>
          <p className="text-xs text-slate-600">
            Bagikan tautan ini kepada calon murid/orang tua agar mereka bisa mendaftar akun, mencetak soal titik-titik, dan mengunggah tugas anak.
          </p>
          <div className="mt-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono-num text-slate-800 break-all">
            {shareUrl}
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopyShareLink}
          className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          {copiedLink ? (
            <>
              <Check className="w-4 h-4" /> Link Tersalin!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" /> Salin Link Pendaftaran
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pengaturan Sekolah */}
        <form
          onSubmit={handleSaveSchool}
          className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <ShieldCheck className="w-5 h-5 text-sky-600" />
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Identitas Lembaga (Owner)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Bimbel
              </label>
              <input
                type="text"
                required
                value={centerName}
                onChange={(e) => setCenterName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kota / Kabupaten
              </label>
              <input
                type="text"
                required
                value={cityName}
                onChange={(e) => setCityName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Slogan / Tagline Sekolah
            </label>
            <input
              type="text"
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Kepala Bimbel (Owner)
              </label>
              <input
                type="text"
                required
                value={principalName}
                onChange={(e) => setPrincipalName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Guru Utama (Default Cetak)
              </label>
              <input
                type="text"
                required
                value={defaultTeacherName}
                onChange={(e) => setDefaultTeacherName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-2"
          >
            {savedFlag ? (
              <>
                <Check className="w-4 h-4" /> Pengaturan Tersimpan
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Simpan Identitas Sekolah
              </>
            )}
          </button>
        </form>

        {/* Kelola Kode Undangan & Akun Guru */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <KeyRound className="w-5 h-5 text-amber-600" />
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Akses Akun Guru Pembimbing
            </h3>
          </div>

          <form onSubmit={handleCreateInviteSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kode Undangan
              </label>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-num uppercase"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Guru
              </label>
              <input
                type="text"
                required
                value={newTeacherLabel}
                onChange={(e) => setNewTeacherLabel(e.target.value)}
                placeholder="Misal: Ibu Rina, S.Pd."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Buat Kode
              </button>
            </div>
          </form>

          {inviteError && (
            <p className="text-xs text-rose-600 font-semibold">{inviteError}</p>
          )}

          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {invites.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2">
                <p className="text-xs text-amber-900">
                  Belum ada kode undangan guru. Buat kode default agar guru Anda langsung bisa masuk Portal Guru:
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    setInviteError('');
                    try {
                      await onCreateInvite('GURU-NSTD-2026', schoolSettings.defaultTeacherName || 'Guru RUANG NSTD');
                    } catch (err) {
                      setInviteError(err instanceof Error ? err.message : 'Gagal membuat kode default.');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Buat Kode Default: GURU-NSTD-2026
                </button>
              </div>
            ) : (
              invites.map((inv) => (
                <div
                  key={inv.code}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-mono-num font-bold text-slate-900">{inv.code}</span>
                    <span className="text-slate-500"> · {inv.teacherName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleInvite(inv.code, !inv.active)}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      inv.active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {inv.active ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>
              ))
            )}
          </div>

          {teachers.length > 0 && (
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600" /> Guru Terdaftar ({teachers.length})
              </div>
              {teachers.map((t) => (
                <div
                  key={t.uid}
                  className="flex items-center justify-between gap-2 text-xs bg-white border border-slate-200 rounded-lg px-3 py-1.5"
                >
                  <span className="font-semibold text-slate-800">
                    {t.name} <span className="text-slate-400 font-mono-num">({t.inviteCode})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleTeacher(t.uid, !t.active)}
                    className={`px-2 py-0.5 rounded font-bold ${
                      t.active ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                    }`}
                  >
                    {t.active ? 'Aktif' : 'Dibekukan'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Daftar Seluruh Murid Terdaftar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Seluruh Murid Terdaftar ({students.length})
            </h3>
          </div>
        </div>

        {students.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">
            Belum ada murid yang mendaftar. Bagikan link pendaftaran di atas agar orang tua murid dapat mendaftar.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Nama Murid</th>
                  <th className="py-2 pr-3 font-semibold">Kelompok</th>
                  <th className="py-2 pr-3 font-semibold">Orang Tua</th>
                  <th className="py-2 pr-3 font-semibold">Progres Tugas</th>
                  <th className="py-2 pr-3 font-semibold">Rata-rata</th>
                  <th className="py-2 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => {
                  const avg =
                    stu.completedCount > 0
                      ? Math.round(stu.totalScoreSum / stu.completedCount)
                      : 0;
                  return (
                    <tr key={stu.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-bold text-slate-900">{stu.name}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{stu.ageGroup}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{stu.parentName}</td>
                      <td className="py-2.5 pr-3 font-mono-num">
                        {stu.completedCount}/{WORKSHEETS.length} selesai
                      </td>
                      <td className="py-2.5 pr-3 font-mono-num font-bold text-sky-700">
                        {avg}/100
                      </td>
                      <td className="py-2.5 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectStudent(stu.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-bold text-slate-800"
                        >
                          Pilih
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCertificateForStudent(stu.id)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold"
                        >
                          Sertifikat
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteStudent(stu.id)}
                          title="Hapus murid"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 inline-flex align-middle"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
