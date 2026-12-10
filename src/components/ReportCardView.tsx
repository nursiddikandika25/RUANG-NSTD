import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Eraser,
  FileCheck2,
  Lock,
  PenTool,
  Printer,
  Sparkles,
  Star,
  Unlock,
  Upload,
} from 'lucide-react';
import {
  CloudLevelReport,
  CloudStudent,
  CloudSubmission,
  LevelAttitudeCode,
  compressImageFileToDataUrl,
} from '../lib/firestoreService';
import { LEVELS, getLevelById, getWorksheetsByLevel } from '../data/curriculum';
import { ASSETS } from '../data/defaultState';
import { CenterSettings } from '../types/curriculum';

interface ReportCardViewProps {
  student: CloudStudent | null;
  submissions: CloudSubmission[];
  reports: CloudLevelReport[];
  settings: CenterSettings;
  isStaff: boolean;
  teacherDisplayName: string;
  selectedLevelId: number;
  onSelectLevelId: (levelId: number) => void;
  onSaveReport: (params: {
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
  }) => Promise<void>;
  onUploadSignedReport: (params: {
    student: CloudStudent;
    report: CloudLevelReport;
    signedFileName: string;
    signedAttachmentDataUrl: string;
    parentSignedName: string;
    parentNote: string;
  }) => Promise<void>;
}

const ATTITUDE_LABELS: Record<LevelAttitudeCode, string> = {
  BSB: 'Berkembang Sangat Baik (BSB)',
  BSH: 'Berkembang Sesuai Harapan (BSH)',
  MB: 'Mulai Berkembang (MB)',
};

function getPredicateLetter(score: number): { letter: string; label: string; color: string } {
  if (score >= 90) return { letter: 'A', label: 'Sangat Baik', color: '#059669' };
  if (score >= 80) return { letter: 'B', label: 'Baik', color: '#0284C7' };
  if (score >= 70) return { letter: 'C', label: 'Cukup Baik', color: '#D97706' };
  return { letter: 'D', label: 'Perlu Bimbingan', color: '#E11D48' };
}

function getDomainDescriptor(
  domain: 'reading' | 'math' | 'logic' | 'motorik',
  score: number,
  levelName: string
): string {
  const tier = score >= 90 ? 'high' : score >= 80 ? 'mid' : 'low';
  const map: Record<typeof domain, Record<'high' | 'mid' | 'low', string>> = {
    reading: {
      high: `Ananda menunjukkan kemampuan luar biasa dalam mengenal, melafalkan, dan menebalkan materi membaca/menulis pada ${levelName} dengan sangat rapi dan percaya diri.`,
      mid: `Ananda mampu membaca serta menebalkan huruf dan kata pada ${levelName} dengan baik sesuai tahapan usianya.`,
      low: `Ananda mulai mengenal materi membaca dan menulis pada ${levelName}; terus dampingi latihan menebalkan titik-titik secara rutin.`,
    },
    math: {
      high: `Ananda sangat teliti dalam berhitung, mengenal bilangan, serta menyelesaikan soal angka pada ${levelName} dengan tepat.`,
      mid: `Ananda mampu menghitung benda dan memahami konsep angka pada ${levelName} dengan baik.`,
      low: `Ananda terus berlatih ketelitian berhitung benda dan angka pada ${levelName} dengan pendampingan menyenangkan.`,
    },
    logic: {
      high: `Ananda sangat tangkas menganalisis pola gambar, bentuk, dan pengelompokan logika anak pada ${levelName}.`,
      mid: `Ananda dapat mengenali pola visual, bentuk, dan menyelesaikan teka-teki logika pada ${levelName} dengan baik.`,
      low: `Ananda mulai memahami pola dan hubungan gambar pada ${levelName}; ajak bermain tebak benda di rumah untuk menguatkan logika.`,
    },
    motorik: {
      high: `Koordinasi jari, kerapian tarikan garis titik-titik, serta kemandirian belajar Ananda berkembang sangat pesat dan konsisten.`,
      mid: `Motorik halus Ananda dalam memegang pensil dan kemandirian menyelesaikan lembar soal sudah berkembang sesuai harapan.`,
      low: `Motorik halus dan fokus Ananda sedang bertumbuh; terus semangati saat menebalkan garis agar semakin mantap.`,
    },
  };
  return map[domain][tier];
}

export const ReportCardView: React.FC<ReportCardViewProps> = ({
  student,
  submissions,
  reports,
  settings,
  isStaff,
  teacherDisplayName,
  selectedLevelId,
  onSelectLevelId,
  onSaveReport,
  onUploadSignedReport,
}) => {
  const level = getLevelById(selectedLevelId);
  const levelWorksheets = useMemo(() => getWorksheetsByLevel(selectedLevelId), [selectedLevelId]);

  const studentSubmissions = useMemo(() => {
    if (!student) return [];
    return submissions.filter((s) => s.studentId === student.id);
  }, [submissions, student]);

  const activeReport = useMemo(() => {
    if (!student) return undefined;
    return reports.find((r) => r.studentId === student.id && r.levelId === selectedLevelId);
  }, [reports, student, selectedLevelId]);

  // Helper to compute auto-averages from the 12 worksheets in selectedLevelId
  const computeLevelStats = useMemo(() => {
    const byTopic = {
      reading: [] as number[],
      math: [] as number[],
      logic: [] as number[],
      all: [] as number[],
      motorik: [] as number[],
    };

    const sheetScores = levelWorksheets.map((ws) => {
      const sub = studentSubmissions.find((s) => s.worksheetId === ws.id && s.status === 'graded');
      const score = sub ? sub.score : 0;
      if (sub) {
        byTopic.all.push(sub.score);
        if (ws.topic === 'Membaca & Menulis') byTopic.reading.push(sub.score);
        else if (ws.topic === 'Berhitung & Angka') byTopic.math.push(sub.score);
        else if (ws.topic === 'Logika & Kreativitas') byTopic.logic.push(sub.score);
        else {
          byTopic.reading.push(sub.score);
          byTopic.math.push(sub.score);
          byTopic.logic.push(sub.score);
        }

        const kBonus =
          sub.kerapian === 'Sangat Baik' ? 95 : sub.kerapian === 'Baik' ? 85 : 74;
        const mBonus =
          sub.kemandirian === 'Sangat Baik' ? 95 : sub.kemandirian === 'Baik' ? 85 : 74;
        byTopic.motorik.push(Math.round((kBonus + mBonus) / 2));
      }
      return {
        sheetNumber: ws.sheetNumber,
        code: ws.code,
        title: ws.title,
        graded: Boolean(sub),
        score,
        stars: sub?.stars || 0,
      };
    });

    const avgOrDefault = (arr: number[], fallback: number) =>
      arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : fallback;

    const overall = avgOrDefault(byTopic.all, 88);
    return {
      sheetScores,
      gradedCount: byTopic.all.length,
      readingAuto: avgOrDefault(byTopic.reading, overall),
      mathAuto: avgOrDefault(byTopic.math, overall),
      logicAuto: avgOrDefault(byTopic.logic, overall),
      motorikAuto: avgOrDefault(byTopic.motorik, overall),
    };
  }, [levelWorksheets, studentSubmissions]);

  // Form states for Teacher/Owner
  const [readingScore, setReadingScore] = useState(90);
  const [mathScore, setMathScore] = useState(90);
  const [logicScore, setLogicScore] = useState(90);
  const [motorikScore, setMotorikScore] = useState(90);
  const [attDiscipline, setAttDiscipline] = useState<LevelAttitudeCode>('BSB');
  const [attSocial, setAttSocial] = useState<LevelAttitudeCode>('BSB');
  const [attConfidence, setAttConfidence] = useState<LevelAttitudeCode>('BSH');
  const [attendancePresent, setAttendancePresent] = useState(12);
  const [attendanceExcused, setAttendanceExcused] = useState(0);
  const [promotionDecision, setPromotionDecision] = useState('');
  const [teacherNote, setTeacherNote] = useState('');
  const [teacherName, setTeacherName] = useState(teacherDisplayName);
  const [issuedDate, setIssuedDate] = useState(new Date().toISOString().slice(0, 10));
  const [savingTeacher, setSavingTeacher] = useState(false);
  const [teacherMsg, setTeacherMsg] = useState('');
  const [teacherErr, setTeacherErr] = useState('');

  // Form & Signature Canvas states for Parent
  const [signMode, setSignMode] = useState<'canvas' | 'upload'>('canvas');
  const [parentSignedName, setParentSignedName] = useState('');
  const [parentNote, setParentNote] = useState('');
  const [signedFileName, setSignedFileName] = useState('');
  const [signedAttachmentDataUrl, setSignedAttachmentDataUrl] = useState('');
  const [hasDrawnSignature, setHasDrawnSignature] = useState(false);
  const [savingParent, setSavingParent] = useState(false);
  const [parentMsg, setParentMsg] = useState('');
  const [parentErr, setParentErr] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  // Sync teacher/parent state when activeReport, student, or selectedLevelId changes
  useEffect(() => {
    setTeacherErr('');
    setTeacherMsg('');
    setParentErr('');
    setParentMsg('');

    if (activeReport) {
      setReadingScore(activeReport.readingScore);
      setMathScore(activeReport.mathScore);
      setLogicScore(activeReport.logicScore);
      setMotorikScore(activeReport.motorikScore);
      setAttDiscipline(activeReport.attitudeDiscipline);
      setAttSocial(activeReport.attitudeSocial);
      setAttConfidence(activeReport.attitudeConfidence);
      setAttendancePresent(activeReport.attendancePresent);
      setAttendanceExcused(activeReport.attendanceExcused);
      setPromotionDecision(activeReport.promotionDecision);
      setTeacherNote(activeReport.teacherNote);
      setTeacherName(activeReport.teacherName || teacherDisplayName);
      setIssuedDate(activeReport.issuedDate || new Date().toISOString().slice(0, 10));
      setParentSignedName(activeReport.parentSignedName || student?.parentName || '');
      setParentNote(activeReport.parentNote || '');
      setSignedFileName(activeReport.signedFileName || '');
      setSignedAttachmentDataUrl(activeReport.signedAttachmentDataUrl || '');
    } else {
      setReadingScore(computeLevelStats.readingAuto);
      setMathScore(computeLevelStats.mathAuto);
      setLogicScore(computeLevelStats.logicAuto);
      setMotorikScore(computeLevelStats.motorikAuto);
      setAttDiscipline('BSB');
      setAttSocial('BSB');
      setAttConfidence('BSH');
      setAttendancePresent(Math.max(computeLevelStats.gradedCount, 12));
      setAttendanceExcused(0);
      setPromotionDecision(
        selectedLevelId < 6
          ? `Lulus Level ${selectedLevelId} · Naik ke Level ${selectedLevelId + 1}`
          : 'Lulus Sempurna Program RUANG NSTD (Siap Masuk SD)'
      );
      setTeacherNote(
        `Ananda ${student?.name || ''} menunjukkan antusiasme yang sangat baik sepanjang pembelajaran ${level.name}. Terus berlatih di rumah bersama Ayah dan Bunda agar siap melangkah ke tahap berikutnya!`
      );
      setTeacherName(teacherDisplayName);
      setIssuedDate(new Date().toISOString().slice(0, 10));
      setParentSignedName(student?.parentName || '');
      setParentNote('');
      setSignedFileName('');
      setSignedAttachmentDataUrl('');
    }
    setHasDrawnSignature(false);
  }, [
    activeReport,
    student?.id,
    student?.name,
    student?.parentName,
    selectedLevelId,
    level.name,
    teacherDisplayName,
    computeLevelStats.readingAuto,
    computeLevelStats.mathAuto,
    computeLevelStats.logicAuto,
    computeLevelStats.motorikAuto,
    computeLevelStats.gradedCount,
  ]);

  // Canvas drawing helpers
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnSignature(false);
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    isDrawingRef.current = true;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    setHasDrawnSignature(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  const handleAutoCalculateScores = () => {
    setReadingScore(computeLevelStats.readingAuto);
    setMathScore(computeLevelStats.mathAuto);
    setLogicScore(computeLevelStats.logicAuto);
    setMotorikScore(computeLevelStats.motorikAuto);
    setTeacherMsg(
      `Nilai diambil otomatis dari ${computeLevelStats.gradedCount} lembar tugas yang sudah dinilai pada Level ${selectedLevelId}.`
    );
    setTimeout(() => setTeacherMsg(''), 3000);
  };

  const handleTeacherSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setTeacherErr('');
    setTeacherMsg('');
    setSavingTeacher(true);
    try {
      await onSaveReport({
        student,
        levelId: selectedLevelId,
        existingReport: activeReport,
        readingScore,
        mathScore,
        logicScore,
        motorikScore,
        attitudeDiscipline: attDiscipline,
        attitudeSocial: attSocial,
        attitudeConfidence: attConfidence,
        attendancePresent,
        attendanceExcused,
        promotionDecision,
        teacherNote,
        teacherName,
        issuedDate,
      });
      setTeacherMsg(
        `Raport Level ${selectedLevelId} berhasil disimpan & diterbitkan! Wali murid kini dapat mengunduh & menandatangani raport ini.`
      );
    } catch (error) {
      setTeacherErr(error instanceof Error ? error.message : 'Gagal menyimpan raport.');
    } finally {
      setSavingTeacher(false);
    }
  };

  const handleParentFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParentErr('');
    setSignedFileName(file.name);
    if (file.type.startsWith('image/')) {
      const compressed = await compressImageFileToDataUrl(file);
      if (!compressed) {
        setParentErr('Ukuran gambar terlalu besar. Pilih foto raport dengan ukuran lebih kecil.');
        return;
      }
      setSignedAttachmentDataUrl(compressed);
    } else {
      setParentErr('Mohon unggah file gambar (JPG / PNG) foto raport yang sudah ditandatangani.');
    }
  };

  const handleParentSignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student || !activeReport) return;
    setParentErr('');
    setParentMsg('');

    let finalAttachment = signedAttachmentDataUrl;
    let finalFileName = signedFileName;

    if (signMode === 'canvas') {
      if (!hasDrawnSignature && !activeReport.signedAttachmentDataUrl) {
        setParentErr('Silakan coretkan tanda tangan Anda pada kotak kanvas di atas terlebih dahulu.');
        return;
      }
      if (hasDrawnSignature && canvasRef.current) {
        finalAttachment = canvasRef.current.toDataURL('image/png');
        finalFileName = 'Tanda Tangan Digital Wali Murid';
      }
    } else if (!finalAttachment) {
      setParentErr('Silakan pilih foto/scan raport yang telah Anda tandatangani.');
      return;
    }

    setSavingParent(true);
    try {
      await onUploadSignedReport({
        student,
        report: activeReport,
        signedFileName: finalFileName || 'Raport Bertandatangan',
        signedAttachmentDataUrl: finalAttachment,
        parentSignedName: parentSignedName.trim() || student.parentName,
        parentNote,
      });
      setParentMsg(
        selectedLevelId < 6
          ? `Terima kasih! Raport bertandatangan berhasil dikirim dan Level ${selectedLevelId + 1} kini SUDAH TERBUKA!`
          : 'Terima kasih! Raport bertandatangan Level 6 telah tersimpan resmi.'
      );
    } catch (error) {
      setParentErr(error instanceof Error ? error.message : 'Gagal mengirim raport bertandatangan.');
    } finally {
      setSavingParent(false);
    }
  };

  if (!student) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2 max-w-xl mx-auto">
        <FileCheck2 className="w-10 h-10 text-sky-500 mx-auto" />
        <h3 className="font-display text-lg font-extrabold text-slate-900">
          Pilih atau Daftarkan Murid Terlebih Dahulu
        </h3>
        <p className="text-xs text-slate-600">
          Raport siswa per level akan tampil setelah ada data murid yang dipilih di panel atas.
        </p>
      </div>
    );
  }

  // Live preview numbers: if staff is editing/creating, show live form values on the printable A4 sheet!
  const previewReading = isStaff ? readingScore : activeReport?.readingScore ?? 0;
  const previewMath = isStaff ? mathScore : activeReport?.mathScore ?? 0;
  const previewLogic = isStaff ? logicScore : activeReport?.logicScore ?? 0;
  const previewMotorik = isStaff ? motorikScore : activeReport?.motorikScore ?? 0;
  const previewAverage = Math.round(
    (previewReading + previewMath + previewLogic + previewMotorik) / 4
  );
  const previewPred = getPredicateLetter(previewAverage);

  const previewAttitude = {
    discipline: isStaff ? attDiscipline : activeReport?.attitudeDiscipline ?? 'BSH',
    social: isStaff ? attSocial : activeReport?.attitudeSocial ?? 'BSH',
    confidence: isStaff ? attConfidence : activeReport?.attitudeConfidence ?? 'BSH',
  };
  const previewPresent = isStaff ? attendancePresent : activeReport?.attendancePresent ?? 12;
  const previewExcused = isStaff ? attendanceExcused : activeReport?.attendanceExcused ?? 0;
  const previewDecision = isStaff
    ? promotionDecision
    : activeReport?.promotionDecision || '';
  const previewTeacherNote = isStaff ? teacherNote : activeReport?.teacherNote || '';
  const previewTeacherName = isStaff
    ? teacherName
    : activeReport?.teacherName || settings.teacherName;
  const previewIssuedDate = isStaff
    ? issuedDate
    : activeReport?.issuedDate || settings.activeDate;

  const domainRows = [
    {
      key: 'reading' as const,
      label: 'Membaca & Menulis',
      score: previewReading,
      color: '#0284C7',
    },
    {
      key: 'math' as const,
      label: 'Berhitung & Angka',
      score: previewMath,
      color: '#EA580C',
    },
    {
      key: 'logic' as const,
      label: 'Logika & Kreativitas',
      score: previewLogic,
      color: '#059669',
    },
    {
      key: 'motorik' as const,
      label: 'Motorik & Kemandirian',
      score: previewMotorik,
      color: '#9333EA',
    },
  ];

  const showReportSheet = isStaff || Boolean(activeReport);

  return (
    <div className="space-y-6">
      {/* TOP CONTROL & LEVEL TABS (NO PRINT) */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Raport Hasil Belajar Siswa per Level · {student.name}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isStaff
                ? 'Isi form penilaian raport untuk setiap level, terbitkan, dan pantau tanda tangan dari wali murid.'
                : 'Unduh/cetak raport dari guru, lalu tanda tangani atau unggah raport bertandatangan untuk membuka level berikutnya.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold">
              Akses Terbuka: Level 1 – {student.unlockedLevel || 1}
            </span>
            {showReportSheet && (
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Cetak / Simpan PDF Raport (A4)
              </button>
            )}
          </div>
        </div>

        {/* 6 Level Selector Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-slate-100">
          {LEVELS.map((lvl) => {
            const rep = reports.find(
              (r) => r.studentId === student.id && r.levelId === lvl.id
            );
            const isSelected = selectedLevelId === lvl.id;
            const isLevelUnlocked = lvl.id <= (student.unlockedLevel || 1);
            const isSigned = rep?.status === 'signed_uploaded';
            const isIssued = rep?.status === 'issued';

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onSelectLevelId(lvl.id)}
                className={`rounded-xl border-2 p-2.5 text-left transition-all ${
                  isSelected
                    ? 'shadow-sm bg-slate-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                style={isSelected ? { borderColor: lvl.theme.accentHex } : undefined}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="font-display font-extrabold text-xs"
                    style={{ color: lvl.theme.accentHex }}
                  >
                    Level {lvl.id}
                  </span>
                  {isSigned ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : isIssued ? (
                    <PenTool className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  ) : isLevelUnlocked ? (
                    <Clock className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </div>
                <div className="text-[11px] font-semibold text-slate-700 truncate mt-0.5">
                  {isSigned
                    ? 'Sudah TTD Ortu'
                    : isIssued
                    ? 'Siap TTD Ortu'
                    : isLevelUnlocked
                    ? 'Menunggu Raport'
                    : 'Terkunci'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* STAFF EDITOR FORM + PARENT SIGN GATE (NO PRINT) */}
      {isStaff ? (
        <form
          onSubmit={handleTeacherSaveSubmit}
          className="no-print bg-white rounded-2xl border border-slate-200 p-5 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                Form Pengisian Raport {level.name} · {student.name}
              </h3>
              <p className="text-xs text-slate-500">
                Progres lembar soal Level {selectedLevelId}:{' '}
                <strong className="font-mono-num">
                  {computeLevelStats.gradedCount} / 12
                </strong>{' '}
                lembar sudah dinilai.
                {activeReport?.status === 'signed_uploaded' && (
                  <span className="ml-2 text-emerald-700 font-bold">
                    · Sudah ditandatangani oleh Wali Murid ({activeReport.parentSignedName})
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAutoCalculateScores}
              className="px-3.5 py-2 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4" /> Hitung Otomatis dari Tugas Level {selectedLevelId}
            </button>
          </div>

          {/* 4 Domain Score Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Membaca & Menulis',
                val: readingScore,
                setter: setReadingScore,
                color: 'accent-sky-600',
              },
              {
                label: 'Berhitung & Angka',
                val: mathScore,
                setter: setMathScore,
                color: 'accent-orange-600',
              },
              {
                label: 'Logika & Kreativitas',
                val: logicScore,
                setter: setLogicScore,
                color: 'accent-emerald-600',
              },
              {
                label: 'Motorik & Kemandirian',
                val: motorikScore,
                setter: setMotorikScore,
                color: 'accent-purple-600',
              },
            ].map((field) => (
              <div
                key={field.label}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-800">{field.label}</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={field.val}
                    onChange={(e) => field.setter(Number(e.target.value))}
                    className="w-16 px-2 py-1 rounded-lg border border-slate-300 bg-white text-center font-mono-num text-xs font-bold"
                  />
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  value={field.val}
                  onChange={(e) => field.setter(Number(e.target.value))}
                  className={`w-full ${field.color}`}
                />
              </div>
            ))}
          </div>

          {/* Attitude + Attendance + Decision */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sikap Disiplin & Kerapian
              </label>
              <select
                value={attDiscipline}
                onChange={(e) => setAttDiscipline(e.target.value as LevelAttitudeCode)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="BSB">BSB (Sangat Baik)</option>
                <option value="BSH">BSH (Sesuai Harapan)</option>
                <option value="MB">MB (Mulai Berkembang)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sopan Santun & Sosial
              </label>
              <select
                value={attSocial}
                onChange={(e) => setAttSocial(e.target.value as LevelAttitudeCode)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="BSB">BSB (Sangat Baik)</option>
                <option value="BSH">BSH (Sesuai Harapan)</option>
                <option value="MB">MB (Mulai Berkembang)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Percaya Diri & Mandiri
              </label>
              <select
                value={attConfidence}
                onChange={(e) => setAttConfidence(e.target.value as LevelAttitudeCode)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="BSB">BSB (Sangat Baik)</option>
                <option value="BSH">BSH (Sesuai Harapan)</option>
                <option value="MB">MB (Mulai Berkembang)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pertemuan Hadir
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={attendancePresent}
                onChange={(e) => setAttendancePresent(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Izin / Sakit
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={attendanceExcused}
                onChange={(e) => setAttendanceExcused(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keputusan Kenaikan Level
                </label>
                <input
                  type="text"
                  required
                  value={promotionDecision}
                  onChange={(e) => setPromotionDecision(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Guru Pembimbing
                  </label>
                  <input
                    type="text"
                    required
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Terbit Raport
                  </label>
                  <input
                    type="date"
                    required
                    value={issuedDate}
                    onChange={(e) => setIssuedDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-num"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <label className="text-xs font-semibold text-slate-700">
                  Catatan & Rekomendasi Guru untuk Wali Murid
                </label>
                <div className="flex gap-1.5">
                  {[
                    {
                      label: 'Pujian Hebat',
                      text: `Hebat! Ananda ${student.name} sangat antusias, membaca dan berhitung dengan lancar, serta rapi saat menebalkan titik-titik pada ${level.name}.`,
                    },
                    {
                      label: 'Semangat Latihan',
                      text: `Ananda ${student.name} menunjukkan kemajuan positif pada ${level.name}. Terus dampingi 10 menit setiap hari di rumah agar semakin percaya diri.`,
                    },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setTeacherNote(preset.text)}
                      className="px-2 py-0.5 rounded-md border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                value={teacherNote}
                onChange={(e) => setTeacherNote(e.target.value)}
                placeholder="Tuliskan catatan perkembangan belajar dan saran bimbingan di rumah..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          </div>

          {teacherErr && <p className="text-xs font-semibold text-rose-600">{teacherErr}</p>}
          {teacherMsg && <p className="text-xs font-semibold text-emerald-700">{teacherMsg}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-500">
              Rata-rata Nilai Raport: <strong className="font-mono-num text-slate-900">{previewAverage} / 100</strong> ({previewPred.letter} · {previewPred.label})
            </span>
            <button
              type="submit"
              disabled={savingTeacher}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {savingTeacher
                ? 'Menyimpan Raport...'
                : activeReport
                ? `Perbarui Raport Level ${selectedLevelId}`
                : `Simpan & Terbitkan Raport Level ${selectedLevelId}`}
            </button>
          </div>
        </form>
      ) : !activeReport ? (
        /* PARENT WAITING STATE WHEN REPORT NOT YET ISSUED */
        <div className="no-print bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-2xl mx-auto space-y-3">
          <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-amber-500 mx-auto flex items-center justify-center">
            <Clock className="w-7 h-7" />
          </div>
          <h3 className="font-display text-xl font-extrabold text-slate-900">
            Raport {level.name} Belum Diterbitkan oleh Guru
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Saat ini Ananda <strong>{student.name}</strong> telah menyelesaikan{' '}
            <strong className="font-mono-num text-sky-700">
              {computeLevelStats.gradedCount} dari 12 lembar soal
            </strong>{' '}
            pada Level {selectedLevelId}. Setelah semua tugas dinilai dan Guru menerbitkan Raport Level {selectedLevelId}, Anda dapat menandatangani raport di halaman ini untuk membuka Level berikutnya.
          </p>
        </div>
      ) : (
        /* PARENT SIGN & UPLOAD PANEL TO UNLOCK NEXT LEVEL */
        <form
          onSubmit={handleParentSignSubmit}
          className="no-print bg-white rounded-2xl border-2 border-amber-300 p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 mb-0.5">
                {activeReport.status === 'signed_uploaded' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-700">
                      Raport Level {selectedLevelId} Sudah Ditandatangani &amp; Diunggah
                    </span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4" />
                    <span>Syarat Naik ke Level {Math.min(6, selectedLevelId + 1)}</span>
                  </>
                )}
              </div>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                Tanda Tangan &amp; Unggah Raport Digital Wali Murid
              </h3>
              <p className="text-xs text-slate-600">
                {selectedLevelId < 6
                  ? `Tanda tangani langsung di kanvas atau unggah foto raport Level ${selectedLevelId} yang sudah ditandatangani untuk membuka Level ${selectedLevelId + 1}.`
                  : `Tanda tangani atau unggah arsip raport Level 6 sebagai bukti pengesahan orang tua.`}
              </p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setSignMode('canvas')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                  signMode === 'canvas' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" /> Tanda Tangan Langsung
              </button>
              <button
                type="button"
                onClick={() => setSignMode('upload')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                  signMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Upload className="w-3.5 h-3.5" /> Unggah Foto Raport
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-6 space-y-2">
              {signMode === 'canvas' ? (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Kanvas Tanda Tangan Wali Murid (Gunakan jari / mouse)
                    </span>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="text-xs font-semibold text-slate-600 hover:text-rose-600 inline-flex items-center gap-1"
                    >
                      <Eraser className="w-3.5 h-3.5" /> Hapus Ulang
                    </button>
                  </div>
                  <canvas
                    ref={canvasRef}
                    width={420}
                    height={140}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="w-full h-36 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 touch-none cursor-crosshair"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Unggah Foto/Scan Raport yang Sudah Ditandatangani
                  </label>
                  <label className="block border-2 border-dashed border-slate-300 hover:border-sky-400 rounded-xl p-4 text-center cursor-pointer bg-slate-50">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleParentFileUpload}
                      className="hidden"
                    />
                    <Upload className="w-6 h-6 text-sky-600 mx-auto mb-1" />
                    <span className="text-xs font-bold text-slate-800 block">
                      {signedFileName || 'Pilih Foto Raport Bertandatangan (JPG / PNG)'}
                    </span>
                  </label>
                  {signedAttachmentDataUrl && (
                    <div className="mt-2 rounded-xl border border-slate-200 p-2 bg-white">
                      <img
                        src={signedAttachmentDataUrl}
                        alt="Pratinjau raport bertandatangan"
                        className="max-h-28 mx-auto object-contain"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Orang Tua / Wali Penanda Tangan
                </label>
                <input
                  type="text"
                  required
                  value={parentSignedName}
                  onChange={(e) => setParentSignedName(e.target.value)}
                  placeholder="Nama lengkap Ayah / Bunda / Wali"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tanggapan Orang Tua (opsional)
                </label>
                <textarea
                  rows={2}
                  value={parentNote}
                  onChange={(e) => setParentNote(e.target.value)}
                  placeholder="Misal: Terima kasih Ibu Guru atas bimbingannya, Ananda siap lanjut Level berikutnya."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              {parentErr && <p className="text-xs font-semibold text-rose-600">{parentErr}</p>}
              {parentMsg && <p className="text-xs font-semibold text-emerald-700">{parentMsg}</p>}

              <button
                type="submit"
                disabled={savingParent}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                {savingParent
                  ? 'Memproses...'
                  : activeReport.status === 'signed_uploaded'
                  ? 'Perbarui Raport Bertandatangan'
                  : selectedLevelId < 6
                  ? `Kirim Raport Bertandatangan & Buka Level ${selectedLevelId + 1}`
                  : 'Kirim Pengesahan Raport Level 6'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* OFFICIAL PRINTABLE A4 REPORT CARD */}
      {showReportSheet && (
        <article
          className="a4-portrait mx-auto bg-white border-2 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between p-5 sm:p-7 text-slate-900"
          style={{ borderColor: level.theme.accentHex }}
        >
          <div>
            {/* Colorful Rainbow Top Banner */}
            <div className="h-2.5 w-full rounded-full mb-4 bg-gradient-to-r from-sky-500 via-emerald-400 via-amber-400 to-rose-500" />

            {/* Official Kop Header */}
            <header
              className="rounded-xl border-2 p-4 mb-4 flex items-center justify-between gap-4"
              style={{
                borderColor: level.theme.accentHex,
                backgroundColor: '#F8FAFC',
              }}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 p-1.5 shrink-0 flex items-center justify-center">
                  <img
                    src={ASSETS.logo}
                    alt="Logo RUANG NSTD"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                      {settings.centerName}
                    </h1>
                    <span
                      className="text-xs font-bold px-2.5 py-0.5 rounded-md text-white"
                      style={{ backgroundColor: level.theme.accentHex }}
                    >
                      RAPORT LEVEL {selectedLevelId}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">{settings.tagline}</p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mt-1">
                    Laporan Hasil Evaluasi &amp; Perkembangan Belajar Anak Pra-Sekolah
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2.5 shrink-0 bg-white border border-slate-200 rounded-xl px-3 py-2">
                <img
                  src={ASSETS.mascot}
                  alt="Maskot RUANG NSTD"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 object-contain rounded-lg"
                />
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Rata-rata</div>
                  <div
                    className="font-display text-2xl font-extrabold leading-none font-mono-num"
                    style={{ color: previewPred.color }}
                  >
                    {previewAverage}
                  </div>
                  <div className="text-[10px] font-bold text-slate-600">
                    Predikat {previewPred.letter}
                  </div>
                </div>
              </div>
            </header>

            {/* Identitas Siswa */}
            <section className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4 text-xs border border-slate-200 rounded-xl p-3 bg-slate-50/70">
              <div>
                <span className="text-[11px] text-slate-500 block">Nama Lengkap Siswa</span>
                <span className="font-bold text-sm text-slate-900">{student.name}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Kelompok Usia</span>
                <span className="font-semibold text-slate-800">{student.ageGroup}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Nomor Induk / ID</span>
                <span className="font-mono-num font-semibold text-slate-800">
                  {student.id.slice(0, 16).toUpperCase()}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Nama Orang Tua / Wali</span>
                <span className="font-semibold text-slate-800">{student.parentName}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Jenjang Kurikulum</span>
                <span className="font-bold" style={{ color: level.theme.accentHex }}>
                  {level.name}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Tanggal Evaluasi</span>
                <span className="font-mono-num font-semibold text-slate-800">
                  {previewIssuedDate}
                </span>
              </div>
            </section>

            {/* RANGKUMAN GRAFIK PERKEMBANGAN (2 SVG Charts Side-by-Side) */}
            <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-4">
              {/* Chart 1: 4 Bidang Pengembangan */}
              <div className="sm:col-span-6 rounded-xl border border-slate-200 p-3 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-slate-800">
                    Grafik 4 Bidang Perkembangan
                  </h3>
                  <span className="text-[10px] font-semibold text-slate-500">Skala 0–100 (KKM 75)</span>
                </div>
                <svg viewBox="0 0 340 128" className="w-full h-auto" role="img" aria-label="Grafik Capaian 4 Bidang">
                  {/* Benchmark line at 75 */}
                  <line x1={120 + 0.75 * 175} y1="6" x2={120 + 0.75 * 175} y2="112" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                  <text x={120 + 0.75 * 175} y="124" textAnchor="middle" fontSize="8" fill="#64748b">
                    KKM 75
                  </text>
                  {domainRows.map((row, idx) => {
                    const y = 12 + idx * 26;
                    const barW = Math.max(8, (row.score / 100) * 175);
                    return (
                      <g key={row.key}>
                        <text x="2" y={y + 13} fontSize="10" fontWeight="600" fill="#334155">
                          {row.label}
                        </text>
                        <rect x="120" y={y + 2} width="175" height="14" rx="7" fill="#f1f5f9" />
                        <rect x="120" y={y + 2} width={barW} height="14" rx="7" fill={row.color} />
                        <text x="303" y={y + 13} fontSize="10.5" fontWeight="700" fill="#0f172a">
                          {row.score}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Chart 2: Progres 12 Lembar Soal */}
              <div className="sm:col-span-6 rounded-xl border border-slate-200 p-3 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-slate-800">
                    Grafik Nilai 12 Lembar Soal
                  </h3>
                  <span className="text-[10px] font-mono-num font-bold text-sky-700">
                    {computeLevelStats.gradedCount}/12 Dinilai
                  </span>
                </div>
                <svg viewBox="0 0 340 128" className="w-full h-auto" role="img" aria-label="Grafik 12 Lembar Soal">
                  {/* Horizontal guides */}
                  {[50, 75, 100].map((tick) => {
                    const gy = 104 - (tick / 100) * 86;
                    return (
                      <g key={tick}>
                        <line x1="22" y1={gy} x2="334" y2={gy} stroke="#e2e8f0" strokeWidth="1" />
                        <text x="18" y={gy + 3} textAnchor="end" fontSize="8" fill="#94a3b8">
                          {tick}
                        </text>
                      </g>
                    );
                  })}
                  {computeLevelStats.sheetScores.map((s, idx) => {
                    const barX = 28 + idx * 25.5;
                    const displayVal = s.graded ? s.score : 0;
                    const barH = s.graded ? Math.max(8, (displayVal / 100) * 86) : 6;
                    const barY = 104 - barH;
                    return (
                      <g key={s.code}>
                        <rect
                          x={barX}
                          y={barY}
                          width="17"
                          height={barH}
                          rx="4"
                          fill={s.graded ? level.theme.accentHex : '#e2e8f0'}
                        />
                        {s.graded && (
                          <text
                            x={barX + 8.5}
                            y={barY - 3}
                            textAnchor="middle"
                            fontSize="8"
                            fontWeight="700"
                            fill="#334155"
                          >
                            {s.score}
                          </text>
                        )}
                        <text
                          x={barX + 8.5}
                          y="118"
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="600"
                          fill="#475569"
                        >
                          S{s.sheetNumber}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>

            {/* TABEL NILAI AKADEMIK & DESKRIPSI CAPAIAN */}
            <section className="mb-4">
              <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-slate-800 mb-1.5">
                A. Penilaian Kompetensi &amp; Deskripsi Perkembangan
              </h3>
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-300">
                      <th className="py-2 px-2.5 font-bold w-8 text-center">No</th>
                      <th className="py-2 px-2.5 font-bold w-36">Bidang Pengembangan</th>
                      <th className="py-2 px-2 font-bold w-14 text-center">Nilai</th>
                      <th className="py-2 px-2 font-bold w-16 text-center">Predikat</th>
                      <th className="py-2 px-2.5 font-bold">Deskripsi Capaian Belajar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {domainRows.map((row, idx) => {
                      const pred = getPredicateLetter(row.score);
                      return (
                        <tr key={row.key} className="bg-white">
                          <td className="py-2 px-2.5 text-center font-mono-num font-semibold text-slate-600">
                            {idx + 1}
                          </td>
                          <td className="py-2 px-2.5 font-bold text-slate-900">{row.label}</td>
                          <td className="py-2 px-2 text-center font-mono-num font-extrabold text-slate-900">
                            {row.score}
                          </td>
                          <td className="py-2 px-2 text-center font-bold" style={{ color: pred.color }}>
                            {pred.letter}
                          </td>
                          <td className="py-2 px-2.5 text-[11px] text-slate-700 leading-snug">
                            {getDomainDescriptor(row.key, row.score, level.name)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* SIKAP, KARAKTER & KEHADIRAN */}
            <section className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-4">
              <div className="sm:col-span-8">
                <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-slate-800 mb-1.5">
                  B. Sikap, Karakter &amp; Kebiasaan Baik
                </h3>
                <div className="border border-slate-300 rounded-xl overflow-hidden">
                  <table className="w-full text-xs border-collapse">
                    <tbody className="divide-y divide-slate-200">
                      <tr className="bg-white">
                        <td className="py-1.5 px-3 font-semibold text-slate-800">Kedisiplinan &amp; Kerapian Tugas</td>
                        <td className="py-1.5 px-3 font-bold text-right text-sky-700">
                          {ATTITUDE_LABELS[previewAttitude.discipline]}
                        </td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="py-1.5 px-3 font-semibold text-slate-800">Sopan Santun &amp; Interaksi Sosial</td>
                        <td className="py-1.5 px-3 font-bold text-right text-sky-700">
                          {ATTITUDE_LABELS[previewAttitude.social]}
                        </td>
                      </tr>
                      <tr className="bg-white">
                        <td className="py-1.5 px-3 font-semibold text-slate-800">Keberanian &amp; Kemandirian Belajar</td>
                        <td className="py-1.5 px-3 font-bold text-right text-sky-700">
                          {ATTITUDE_LABELS[previewAttitude.confidence]}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="sm:col-span-4">
                <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-slate-800 mb-1.5">
                  C. Kehadiran &amp; Apresiasi
                </h3>
                <div className="border border-slate-300 rounded-xl p-2.5 bg-white space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Hadir Mengikuti Bimbingan</span>
                    <strong className="font-mono-num text-slate-900">{previewPresent} Hari</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Izin / Sakit</span>
                    <strong className="font-mono-num text-slate-900">{previewExcused} Hari</strong>
                  </div>
                  <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-slate-600">Bintang Level</span>
                    <span className="inline-flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= (previewAverage >= 90 ? 5 : previewAverage >= 80 ? 4 : 3)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* CATATAN GURU & KEPUTUSAN KENAIKAN LEVEL */}
            <section className="space-y-2.5 mb-4">
              <div
                className="rounded-xl border p-3"
                style={{
                  borderColor: level.theme.accentHex + '66',
                  backgroundColor: level.theme.accentHex + '0D',
                }}
              >
                <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-700 mb-1">
                  D. Catatan &amp; Pesan Guru Pembimbing
                </div>
                <p className="text-xs text-slate-800 italic leading-relaxed">
                  &ldquo;{previewTeacherNote || 'Ananda menunjukkan kemajuan belajar yang membanggakan.'}&rdquo;
                </p>
              </div>

              <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Keputusan Evaluasi Level {selectedLevelId}:</span>
                </div>
                <span className="font-display font-extrabold text-emerald-800">
                  {previewDecision}
                </span>
              </div>
            </section>
          </div>

          {/* BLOK PENGESAHAN & TANDA TANGAN 3 PIHAK */}
          <footer className="pt-3 border-t border-slate-200">
            <div className="grid grid-cols-3 items-end gap-3 text-center text-xs">
              {/* Wali Murid */}
              <div className="flex flex-col items-center justify-end">
                <p className="text-[11px] text-slate-500 mb-1">
                  Mengetahui,
                  <br />
                  Orang Tua / Wali Murid
                </p>
                <div className="h-14 w-full flex items-center justify-center my-1">
                  {activeReport?.signedAttachmentDataUrl ? (
                    <img
                      src={activeReport.signedAttachmentDataUrl}
                      alt="Tanda tangan wali murid"
                      className="max-h-14 max-w-[140px] object-contain"
                    />
                  ) : (
                    <span className="text-[10px] italic text-slate-400">
                      (Tanda tangan di sini)
                    </span>
                  )}
                </div>
                <div className="border-t border-slate-400 pt-1 w-full max-w-[170px]">
                  <p className="font-bold text-slate-900 truncate">
                    {activeReport?.parentSignedName || student.parentName}
                  </p>
                  {activeReport?.signedAt && (
                    <p className="text-[10px] text-emerald-700 font-semibold">
                      Sah TTD · {activeReport.signedAt}
                    </p>
                  )}
                </div>
              </div>

              {/* Kepala Bimbel + Seal */}
              <div className="flex flex-col items-center justify-end">
                <p className="text-[11px] text-slate-500 mb-1">Kepala Bimbel {settings.centerName}</p>
                <div className="h-14 flex items-center justify-center my-1">
                  <img
                    src={ASSETS.seal}
                    alt="Stempel Resmi RUANG NSTD"
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 object-contain rounded-full border border-amber-300"
                  />
                </div>
                <div className="border-t border-slate-400 pt-1 w-full max-w-[170px]">
                  <p className="font-bold text-slate-900 truncate">{settings.principalName}</p>
                  <p className="text-[10px] text-slate-500">Pimpinan Lembaga</p>
                </div>
              </div>

              {/* Guru Pembimbing */}
              <div className="flex flex-col items-center justify-end">
                <p className="text-[11px] text-slate-500 mb-1">
                  {settings.cityName}, {previewIssuedDate}
                  <br />
                  Guru Pembimbing
                </p>
                <div className="h-14 flex items-center justify-center my-1">
                  <span className="font-display text-sm italic font-bold text-sky-700">
                    Telah Disahkan
                  </span>
                </div>
                <div className="border-t border-slate-400 pt-1 w-full max-w-[170px]">
                  <p className="font-bold text-slate-900 truncate">{previewTeacherName}</p>
                  <p className="text-[10px] text-slate-500">Pengajar Level {selectedLevelId}</p>
                </div>
              </div>
            </div>
          </footer>
        </article>
      )}
    </div>
  );
};
