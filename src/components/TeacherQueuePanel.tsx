import React, { useState } from 'react';
import { CheckCircle2, Clock, FileCheck, Star } from 'lucide-react';
import { CloudStudent, CloudSubmission } from '../lib/firestoreService';
import { WORKSHEETS, getLevelById } from '../data/curriculum';
import { AspectRating } from '../types/curriculum';

interface TeacherQueuePanelProps {
  students: CloudStudent[];
  submissions: CloudSubmission[];
  teacherDisplayName: string;
  onGradeSubmission: (params: {
    student: CloudStudent;
    worksheetId: string;
    worksheetIndex: number;
    existingSubmission?: CloudSubmission;
    score: number;
    stars: number;
    aspects: AspectRating;
    teacherNote: string;
    teacherName: string;
  }) => Promise<void>;
}

export const TeacherQueuePanel: React.FC<TeacherQueuePanelProps> = ({
  students,
  submissions,
  teacherDisplayName,
  onGradeSubmission,
}) => {
  const [filterStatus, setFilterStatus] = useState<'submitted' | 'graded'>('submitted');
  const [selectedSubId, setSelectedSubId] = useState<string>('');
  const [score, setScore] = useState<number>(92);
  const [stars, setStars] = useState<number>(5);
  const [kerapian, setKerapian] = useState<AspectRating['kerapian']>('Sangat Baik');
  const [ketepatan, setKetepatan] = useState<AspectRating['ketepatan']>('Sangat Baik');
  const [kemandirian, setKemandirian] = useState<AspectRating['kemandirian']>('Baik');
  const [teacherNote, setTeacherNote] = useState<string>(
    'Hebat! Tulisan rapi dan jawaban tepat. Tugas berikutnya sekarang sudah terbuka.'
  );
  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const filteredSubs = submissions.filter((s) => s.status === filterStatus);
  const activeSub =
    filteredSubs.find((s) => s.id === selectedSubId) || filteredSubs[0] || null;
  const activeStudent = activeSub
    ? students.find((st) => st.id === activeSub.studentId) || null
    : null;
  const activeWorksheet = activeSub
    ? WORKSHEETS.find((w) => w.id === activeSub.worksheetId) || null
    : null;

  const handleSelectSub = (sub: CloudSubmission) => {
    setSelectedSubId(sub.id);
    setScore(sub.status === 'graded' ? sub.score : sub.autoScore || 90);
    setStars(sub.status === 'graded' ? sub.stars : 5);
    setKerapian(sub.kerapian || 'Sangat Baik');
    setKetepatan(sub.ketepatan || 'Sangat Baik');
    setKemandirian(sub.kemandirian || 'Baik');
    setTeacherNote(
      sub.teacherNote ||
        'Hebat! Tulisan rapi dan jawaban tepat. Tugas berikutnya sekarang sudah terbuka.'
    );
    setFeedbackMsg('');
  };

  const handleSubmitGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSub || !activeStudent) return;
    setSaving(true);
    setFeedbackMsg('');
    try {
      await onGradeSubmission({
        student: activeStudent,
        worksheetId: activeSub.worksheetId,
        worksheetIndex: activeSub.worksheetIndex,
        existingSubmission: activeSub,
        score,
        stars,
        aspects: { kerapian, ketepatan, kemandirian },
        teacherNote,
        teacherName: teacherDisplayName,
      });
      setFeedbackMsg(
        `Nilai ${score}/100 tersimpan untuk ${activeStudent.name} dan tugas berikutnya otomatis terbuka!`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="no-print space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-extrabold text-slate-900">
            Meja Penilaian Guru · {teacherDisplayName}
          </h3>
          <p className="text-xs text-slate-600">
            Periksa unggahan atau hasil latihan siswa, lalu simpan nilai agar tugas selanjutnya terbuka untuk siswa.
          </p>
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setFilterStatus('submitted')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
              filterStatus === 'submitted'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Menunggu Nilai ({submissions.filter((s) => s.status === 'submitted').length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('graded')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
              filterStatus === 'graded'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
            Sudah Dinilai ({submissions.filter((s) => s.status === 'graded').length})
          </button>
        </div>
      </div>

      {filteredSubs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          {filterStatus === 'submitted'
            ? 'Belum ada tugas kiriman baru yang menunggu penilaian. Anda juga dapat menilai langsung siswa dari tab Lembar Soal.'
            : 'Belum ada riwayat tugas yang dinilai.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Submission List */}
          <div className="lg:col-span-5 space-y-2.5">
            {filteredSubs.map((sub) => {
              const stu = students.find((s) => s.id === sub.studentId);
              const ws = WORKSHEETS.find((w) => w.id === sub.worksheetId);
              const lvl = ws ? getLevelById(ws.levelId) : null;
              const isSelected = activeSub?.id === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSelectSub(sub)}
                  className={`w-full text-left rounded-2xl border-2 p-4 transition-colors ${
                    isSelected
                      ? 'bg-sky-50 border-sky-500'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono-num font-bold text-slate-700">
                      {ws?.code || sub.worksheetId}
                    </span>
                    <span>{lvl?.name}</span>
                  </div>
                  <div className="font-display font-bold text-base text-slate-900 mt-1">
                    {stu?.name || 'Siswa'}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5 truncate">
                    {ws?.title}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-500">
                      Metode: {sub.mode === 'upload' ? 'Unggah Hasil' : 'Latihan Online'}
                    </span>
                    {sub.status === 'graded' ? (
                      <span className="font-bold text-emerald-700 font-mono-num">
                        Nilai: {sub.score}/100
                      </span>
                    ) : (
                      <span className="font-bold text-amber-700">Perlu Dinilai</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Grading Form & Attachment Preview */}
          {activeSub && activeStudent && (
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h4 className="font-display text-lg font-extrabold text-slate-900">
                    {activeStudent.name} · {activeWorksheet?.code}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {activeWorksheet?.title}
                  </p>
                </div>
                {activeSub.autoScore > 0 && (
                  <div className="text-right">
                    <span className="text-[11px] text-slate-500 block">Skor Latihan Online</span>
                    <span className="font-mono-num font-bold text-sm text-sky-700">
                      {activeSub.autoScore}/100
                    </span>
                  </div>
                )}
              </div>

              {/* Uploaded Photo / Note */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                <div className="text-xs font-bold text-slate-700">
                  Lampiran Tugas Siswa: {activeSub.fileName || 'Latihan Interaktif'}
                </div>
                {activeSub.studentNote && (
                  <p className="text-xs text-slate-600 italic">
                    Catatan Orang Tua/Siswa: &ldquo;{activeSub.studentNote}&rdquo;
                  </p>
                )}
                {activeSub.attachmentDataUrl && (
                  <div className="rounded-lg overflow-hidden border border-slate-200 bg-white p-2">
                    <img
                      src={activeSub.attachmentDataUrl}
                      alt={`Hasil tugas ${activeStudent.name}`}
                      className="max-h-72 mx-auto object-contain rounded"
                    />
                  </div>
                )}
              </div>

              {feedbackMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{feedbackMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmitGrade} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nilai Angka (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={score}
                      onChange={(e) => setScore(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-num font-bold text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Bintang Prestasi (1–5)
                    </label>
                    <div className="flex items-center gap-1.5 h-[38px]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setStars(s)}
                          aria-label={`${s} bintang`}
                        >
                          <Star
                            className={`w-6 h-6 ${
                              s <= stars
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      ['Kerapian', kerapian, setKerapian],
                      ['Ketepatan', ketepatan, setKetepatan],
                      ['Kemandirian', kemandirian, setKemandirian],
                    ] as const
                  ).map(([label, val, setter]) => (
                    <div key={label}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {label}
                      </label>
                      <select
                        value={val}
                        onChange={(e) =>
                          setter(e.target.value as AspectRating['kerapian'])
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                      >
                        <option value="Sangat Baik">Sangat Baik</option>
                        <option value="Baik">Baik</option>
                        <option value="Perlu Bimbingan">Perlu Bimbingan</option>
                      </select>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan Guru Pembimbing
                  </label>
                  <textarea
                    rows={2}
                    value={teacherNote}
                    onChange={(e) => setTeacherNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold"
                >
                  {saving
                    ? 'Menyimpan...'
                    : 'Simpan Nilai & Buka Tugas Berikutnya'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
