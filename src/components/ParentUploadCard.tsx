import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Lock,
  Star,
  Upload,
} from 'lucide-react';
import {
  CloudStudent,
  CloudSubmission,
  compressImageFileToDataUrl,
} from '../lib/firestoreService';
import { WorksheetData } from '../types/curriculum';

interface ParentUploadCardProps {
  worksheet: WorksheetData;
  worksheetIndex: number;
  student: CloudStudent;
  submission?: CloudSubmission;
  onDownloadWorksheet: () => void;
  onOpenInteractive: () => void;
  onSubmitUpload: (params: {
    fileName: string;
    attachmentDataUrl: string;
    studentNote: string;
  }) => Promise<void>;
}

export const ParentUploadCard: React.FC<ParentUploadCardProps> = ({
  worksheet,
  worksheetIndex,
  student,
  submission,
  onDownloadWorksheet,
  onOpenInteractive,
  onSubmitUpload,
}) => {
  const isLevelUnlocked = worksheet.levelId <= (student.unlockedLevel || 1);
  const isUnlocked = isLevelUnlocked && worksheetIndex <= student.unlockedIndex;
  const isGraded = submission?.status === 'graded';
  const isSubmitted = submission?.status === 'submitted';

  const [fileName, setFileName] = useState(submission?.fileName || '');
  const [dataUrl, setDataUrl] = useState(submission?.attachmentDataUrl || '');
  const [note, setNote] = useState(submission?.studentNote || '');
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');
  const [doneMsg, setDoneMsg] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setFileName(file.name);
    if (file.type.startsWith('image/')) {
      const compressed = await compressImageFileToDataUrl(file);
      if (!compressed) {
        setErr('Ukuran foto terlalu besar, silakan pilih foto yang lebih kecil.');
        return;
      }
      setDataUrl(compressed);
    } else {
      setDataUrl('');
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName && !note.trim()) {
      setErr('Pilih foto lembar kerja atau tulis keterangan tugas anak.');
      return;
    }
    setErr('');
    setUploading(true);
    try {
      await onSubmitUpload({
        fileName: fileName || 'Tugas Lembar Cetak',
        attachmentDataUrl: dataUrl,
        studentNote: note.trim(),
      });
      setDoneMsg('Tugas berhasil diunggah! Menunggu penilaian dari Guru.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Gagal mengunggah tugas.');
    } finally {
      setUploading(false);
    }
  };

  if (!isUnlocked) {
    return (
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 text-center space-y-2">
        <div className="w-11 h-11 rounded-full bg-slate-200 text-slate-500 mx-auto flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <h4 className="font-display font-bold text-sm text-slate-800">
          {!isLevelUnlocked
            ? `Level ${worksheet.levelId} Menunggu Raport Level ${worksheet.levelId - 1}`
            : `Tugas ${worksheet.code} Masih Terkunci`}
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed">
          {!isLevelUnlocked
            ? `Silakan buka tab Raport Siswa, lalu tanda tangani atau unggah Raport Level ${worksheet.levelId - 1} dari Guru untuk membuka Level ${worksheet.levelId}.`
            : 'Tugas ini akan otomatis terbuka setelah tugas sebelumnya diunggah/dikerjakan dan diberi nilai oleh Guru Pembimbing.'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <h4 className="font-display font-bold text-sm text-slate-900">
            Download & Upload Tugas · {worksheet.code}
          </h4>
          <p className="text-xs text-slate-500">Siswa: {student.name}</p>
        </div>
        {isGraded ? (
          <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Dinilai
          </span>
        ) : isSubmitted ? (
          <span className="text-xs font-bold text-amber-700 inline-flex items-center gap-1">
            <Clock className="w-4 h-4" /> Menunggu Guru
          </span>
        ) : (
          <span className="text-xs font-bold text-sky-700">Terbuka</span>
        )}
      </div>

      {/* Download & Interactive Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onDownloadWorksheet}
          className="py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Unduh / Cetak
        </button>
        <button
          type="button"
          onClick={onOpenInteractive}
          className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          Kerjakan Online
        </button>
      </div>

      {/* Graded Display */}
      {isGraded && submission && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-900">Nilai dari Guru</span>
            <span className="font-mono-num font-extrabold text-base text-emerald-800">
              {submission.score} / 100
            </span>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${
                  s <= submission.stars
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <p className="text-slate-700 italic">&ldquo;{submission.teacherNote}&rdquo;</p>
          <p className="text-[11px] text-slate-600">
            Guru: <strong>{submission.teacherName}</strong> · Tugas berikutnya sudah terbuka!
          </p>
        </div>
      )}

      {/* Upload Form (only while not yet graded) */}
      {!isGraded && (
        <form onSubmit={handleUploadSubmit} className="space-y-3 pt-1">
          <div className="text-xs font-bold text-slate-800">
            Unggah Foto Hasil Kerja Anak:
          </div>

          <label className="block border-2 border-dashed border-slate-300 hover:border-sky-400 rounded-xl p-3 text-center cursor-pointer bg-slate-50 transition-colors">
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <Upload className="w-5 h-5 text-sky-600 mx-auto mb-1" />
            <span className="text-xs font-semibold text-slate-700 block">
              {fileName ? fileName : 'Pilih Foto Lembar Soal yang Sudah Dikerjakan'}
            </span>
            <span className="text-[10px] text-slate-500">
              Format JPG / PNG / PDF
            </span>
          </label>

          {dataUrl && (
            <div className="rounded-xl border border-slate-200 p-2 bg-slate-50">
              <img
                src={dataUrl}
                alt="Pratinjau tugas anak"
                className="max-h-36 mx-auto object-contain rounded"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan untuk Guru (opsional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Misal: Ananda sudah menebalkan semua titik-titik dengan rapi."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>

          {err && <p className="text-xs text-rose-600 font-semibold">{err}</p>}
          {doneMsg && <p className="text-xs text-emerald-700 font-semibold">{doneMsg}</p>}

          <button
            type="submit"
            disabled={uploading}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold"
          >
            {uploading
              ? 'Mengunggah...'
              : isSubmitted
              ? 'Perbarui Unggahan Tugas'
              : 'Kirim Tugas ke Guru'}
          </button>
        </form>
      )}
    </div>
  );
};
