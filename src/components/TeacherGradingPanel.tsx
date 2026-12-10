import React, { useEffect, useState } from 'react';
import { Check, Star } from 'lucide-react';
import {
  AspectRating,
  StudentProfile,
  WorksheetData,
  WorksheetEvaluation,
} from '../types/curriculum';

interface TeacherGradingPanelProps {
  worksheet: WorksheetData;
  student: StudentProfile;
  evaluation?: WorksheetEvaluation;
  onSave: (worksheetId: string, evaluation: WorksheetEvaluation) => void;
}

const RATING_OPTIONS: AspectRating['kerapian'][] = [
  'Sangat Baik',
  'Baik',
  'Perlu Bimbingan',
];

export const TeacherGradingPanel: React.FC<TeacherGradingPanelProps> = ({
  worksheet,
  student,
  evaluation,
  onSave,
}) => {
  const [score, setScore] = useState<number>(evaluation?.score ?? 90);
  const [stars, setStars] = useState<number>(evaluation?.stars ?? 5);
  const [note, setNote] = useState<string>(
    evaluation?.teacherNote ?? 'Ananda mengerjakan dengan antusias dan rapi.'
  );
  const [kerapian, setKerapian] = useState<AspectRating['kerapian']>(
    evaluation?.aspects.kerapian ?? 'Sangat Baik'
  );
  const [ketepatan, setKetepatan] = useState<AspectRating['ketepatan']>(
    evaluation?.aspects.ketepatan ?? 'Sangat Baik'
  );
  const [kemandirian, setKemandirian] = useState<AspectRating['kemandirian']>(
    evaluation?.aspects.kemandirian ?? 'Baik'
  );
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setScore(evaluation?.score ?? 90);
    setStars(evaluation?.stars ?? 5);
    setNote(evaluation?.teacherNote ?? 'Ananda mengerjakan dengan antusias dan rapi.');
    setKerapian(evaluation?.aspects.kerapian ?? 'Sangat Baik');
    setKetepatan(evaluation?.aspects.ketepatan ?? 'Sangat Baik');
    setKemandirian(evaluation?.aspects.kemandirian ?? 'Baik');
    setSavedToast(false);
  }, [worksheet.id, student.id, evaluation]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(worksheet.id, {
      score: Math.max(0, Math.min(100, Number(score) || 0)),
      stars,
      completed: true,
      evaluatedAt: new Date().toISOString().slice(0, 10),
      teacherNote: note.trim(),
      aspects: {
        kerapian,
        ketepatan,
        kemandirian,
      },
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
        <div>
          <h4 className="font-display font-bold text-sm text-slate-900">
            Input Nilai Guru · {worksheet.code}
          </h4>
          <p className="text-xs text-slate-500">Siswa: {student.name}</p>
        </div>
        {evaluation?.completed && (
          <span className="text-xs font-semibold text-emerald-700">Sudah Dinilai</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nilai Angka (0–100)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Bintang Prestasi
          </label>
          <div className="flex items-center gap-1 h-[38px]">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStars(s)}
                className="p-0.5 focus:outline-none"
                aria-label={`${s} Bintang`}
              >
                <Star
                  className={`w-6 h-6 transition-colors ${
                    s <= stars
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-300 hover:text-amber-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {(
          [
            ['Kerapian', kerapian, setKerapian],
            ['Ketepatan', ketepatan, setKetepatan],
            ['Kemandirian', kemandirian, setKemandirian],
          ] as const
        ).map(([label, value, setter]) => (
          <div key={label} className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700">{label}</span>
            <select
              value={value}
              onChange={(e) => setter(e.target.value as AspectRating['kerapian'])}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-medium text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {RATING_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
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
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
          placeholder="Tulis apresiasi atau arahan singkat..."
        />
      </div>

      <button
        type="submit"
        className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
      >
        {savedToast ? (
          <>
            <Check className="w-4 h-4" /> Nilai Tersimpan di Lembar Soal
          </>
        ) : (
          'Simpan ke Kolom Penilaian'
        )}
      </button>
    </form>
  );
};
