import React, { useEffect, useState } from 'react';
import { Award, Check, CheckCircle2, Printer, Star } from 'lucide-react';
import { CenterSettings, StudentProfile } from '../types/curriculum';
import { LEVELS, WORKSHEETS } from '../data/curriculum';
import { ASSETS } from '../data/defaultState';

interface CertificateSheetProps {
  student: StudentProfile;
  settings: CenterSettings;
  readOnly?: boolean;
  onUpdateStudentCert: (
    studentId: string,
    patch: Partial<Pick<StudentProfile, 'certificateNumber' | 'graduationDate' | 'graduationPredicate' | 'name'>>
  ) => void;
}

export const CertificateSheet: React.FC<CertificateSheetProps> = ({
  student,
  settings,
  readOnly = false,
  onUpdateStudentCert,
}) => {
  const [certNumber, setCertNumber] = useState(student.certificateNumber);
  const [predicate, setPredicate] = useState(student.graduationPredicate);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setCertNumber(student.certificateNumber);
    setPredicate(student.graduationPredicate);
  }, [student.id, student.certificateNumber, student.graduationPredicate]);

  const completedIds = Object.keys(student.evaluations).filter(
    (id) => student.evaluations[id]?.completed
  );
  const totalSheets = WORKSHEETS.length;
  const completedLevels = LEVELS.filter((lvl) => {
    const sheetsInLevel = WORKSHEETS.filter((w) => w.levelId === lvl.id);
    return sheetsInLevel.every((w) => student.evaluations[w.id]?.completed);
  });

  const avgScore =
    completedIds.length > 0
      ? Math.round(
          completedIds.reduce((sum, id) => sum + (student.evaluations[id]?.score || 0), 0) /
            completedIds.length
        )
      : 95;

  const handlePrintCertificate = () => {
    window.print();
  };

  const handleSaveCertMeta = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStudentCert(student.id, {
      certificateNumber: certNumber.trim(),
      graduationPredicate: predicate.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Control Bar (Hidden during print) */}
      <form
        onSubmit={handleSaveCertMeta}
        className="no-print bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
      >
        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nama Lengkap pada Sertifikat
          </label>
          <input
            type="text"
            readOnly
            value={student.name}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900"
          />
        </div>

        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nomor Sertifikat
          </label>
          <input
            type="text"
            readOnly={readOnly}
            value={certNumber}
            onChange={(e) => setCertNumber(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Predikat Kelulusan
          </label>
          <input
            type="text"
            readOnly={readOnly}
            value={predicate}
            onChange={(e) => setPredicate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="lg:col-span-3 flex items-center gap-2">
          {!readOnly && (
            <button
              type="submit"
              className="py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
            >
              {savedNotice ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : 'Simpan'}
            </button>
          )}
          <button
            type="button"
            onClick={handlePrintCertificate}
            className="flex-1 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Printer className="w-4 h-4" /> Cetak Sertifikat (A4)
          </button>
        </div>

        <div className="lg:col-span-12 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Status Progres Siswa: <strong>{completedIds.length} dari {totalSheets} lembar soal selesai</strong> ({completedLevels.length} dari 6 level tuntas) · Rata-rata Nilai: <strong className="font-mono-num">{avgScore}/100</strong>
          </span>
          <span className="text-slate-500">
            Tip: Atur orientasi printer ke <strong>Landscape (A4)</strong> agar bingkai penuh tercetak sempurna.
          </span>
        </div>
      </form>

      {/* A4 LANDSCAPE CERTIFICATE SHEET */}
      <div className="a4-landscape certificate-print-sheet mx-auto bg-white rounded-2xl shadow-sm p-4 sm:p-6 border-4 border-sky-500 relative overflow-hidden">
        {/* Inner Colorful Decorative Border */}
        <div className="h-full w-full rounded-xl border-4 border-amber-400 p-5 sm:p-8 flex flex-col justify-between relative bg-gradient-to-br from-sky-50/40 via-white to-amber-50/40">
          {/* Rainbow Top & Bottom Ribbons */}
          <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-sky-500 via-emerald-400 via-amber-400 to-rose-500 mb-4" />

          {/* Header Brand + Title */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-white border-2 border-sky-200 p-1.5 shrink-0 flex items-center justify-center">
                <img
                  src={ASSETS.logo}
                  alt="Logo Resmi RUANG NSTD"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
                  {settings.centerName}
                </h2>
                <p className="text-xs font-semibold text-sky-700">
                  {settings.tagline}
                </p>
                <p className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                  No. Sertifikat: {certNumber}
                </p>
              </div>
            </div>

            <div className="text-right hidden sm:block">
              <div className="inline-flex items-center gap-1.5 text-amber-600 font-display font-bold text-sm">
                <Award className="w-5 h-5" />
                <span>Program Pendidikan Pra-Sekolah</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Kurikulum Membaca, Menulis, Berhitung & Logika
              </p>
            </div>
          </div>

          {/* Certificate Main Body */}
          <div className="text-center my-5 space-y-3">
            <p className="font-display text-xs sm:text-sm font-bold tracking-widest uppercase text-amber-600">
              Sertifikat Kelulusan Resmi
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Diberikan Kepada Ananda:
            </h1>

            <div className="inline-block px-8 py-2.5 border-b-4 border-sky-500">
              <span className="font-display text-3xl sm:text-4xl font-extrabold text-sky-700">
                {student.name}
              </span>
            </div>

            <p className="max-w-2xl mx-auto text-xs sm:text-sm text-slate-700 leading-relaxed pt-1">
              Telah menyelesaikan seluruh rangkaian pembelajaran dan evaluasi lembar soal bertahap pada{' '}
              <strong>Bimbingan Belajar Anak Pra-Sekolah RUANG NSTD</strong> (Level 1 sampai Level 6) dengan predikat:
            </p>

            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-display font-extrabold text-base sm:text-lg">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              <span>{predicate}</span>
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            </div>

            {/* 6 Level Completion Strip */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-3 max-w-3xl mx-auto">
              {LEVELS.map((lvl) => (
                <div
                  key={lvl.id}
                  className="rounded-lg border px-2 py-1.5 bg-white text-center"
                  style={{ borderColor: lvl.theme.accentHex }}
                >
                  <div
                    className="font-display text-xs font-extrabold flex items-center justify-center gap-1"
                    style={{ color: lvl.theme.accentHex }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Level {lvl.id}</span>
                  </div>
                  <div className="text-[10px] text-slate-600 truncate">{lvl.stageLabel}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Signatures & Official Seal */}
          <div className="grid grid-cols-3 items-end gap-4 pt-3">
            <div className="text-center">
              <p className="text-xs text-slate-500 mb-10">Guru Pembimbing</p>
              <div className="border-t-2 border-slate-300 pt-1.5 mx-4">
                <p className="font-display font-bold text-sm text-slate-900">
                  {settings.teacherName}
                </p>
                <p className="text-[11px] text-slate-500">Pengajar {settings.centerName}</p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-white border-2 border-amber-300 p-1 flex items-center justify-center shadow-xs">
                <img
                  src={ASSETS.seal}
                  alt="Segel Kelulusan Resmi RUANG NSTD"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <span className="text-[11px] font-mono-num text-slate-600 mt-1">
                Nilai Akhir: {avgScore} / 100
              </span>
            </div>

            <div className="text-center">
              <p className="text-xs text-slate-500 mb-10">
                {settings.cityName}, {student.graduationDate}
                <br />
                Kepala Bimbel {settings.centerName}
              </p>
              <div className="border-t-2 border-slate-300 pt-1.5 mx-4">
                <p className="font-display font-bold text-sm text-slate-900">
                  {settings.principalName}
                </p>
                <p className="text-[11px] text-slate-500">Pimpinan Lembaga</p>
              </div>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 via-emerald-400 to-sky-500 mt-4" />
        </div>
      </div>
    </div>
  );
};
