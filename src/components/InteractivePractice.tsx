import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, RotateCcw, Star, Trophy, XCircle } from 'lucide-react';
import {
  StudentProfile,
  WorksheetData,
  WorksheetEvaluation,
} from '../types/curriculum';
import { getLevelById } from '../data/curriculum';
import { ItemRepeatGrid, KidIllustration } from './KidIllustrations';
import { DottedTraceText } from './DottedTraceText';

interface InteractivePracticeProps {
  worksheet: WorksheetData;
  student: StudentProfile;
  onSaveEvaluation: (worksheetId: string, evaluation: WorksheetEvaluation) => void;
  onOpenCertificate: () => void;
  submitLabel?: string;
}

const CRAYON_COLORS = [
  { name: 'Biru Langit', hex: '#0284C7' },
  { name: 'Merah Apel', hex: '#EF4444' },
  { name: 'Hijau Daun', hex: '#16A34A' },
  { name: 'Oranye Ceria', hex: '#F97316' },
  { name: 'Ungu Anggur', hex: '#9333EA' },
];

const TracingPad: React.FC<{
  symbol: string;
  crayonColor: string;
}> = ({ symbol, crayonColor }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = crayonColor;
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  return (
    <div className="relative rounded-xl border-2 border-dashed border-slate-300 bg-white overflow-hidden h-24 select-none">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-2">
        <DottedTraceText text={symbol} color="#94a3b8" size="lg" />
      </div>
      <canvas
        ref={canvasRef}
        width={280}
        height={96}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative z-10 w-full h-full touch-none cursor-crosshair"
      />
      {hasDrawn && (
        <button
          type="button"
          onClick={clearPad}
          title="Hapus coretan"
          className="absolute top-1.5 right-1.5 z-20 p-1 rounded-md bg-white/90 border border-slate-200 text-slate-600 hover:text-slate-900 text-xs"
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export const InteractivePractice: React.FC<InteractivePracticeProps> = ({
  worksheet,
  student,
  onSaveEvaluation,
  onOpenCertificate,
  submitLabel,
}) => {
  const level = getLevelById(worksheet.levelId);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [crayonColor, setCrayonColor] = useState(CRAYON_COLORS[0].hex);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
  }, [worksheet.id]);

  // Collect all scorable questions on the worksheet
  const scorableItems: { id: string; correct: string }[] = [];
  worksheet.sections.forEach((sec) => {
    if (sec.type === 'counting') {
      sec.items.forEach((i) => scorableItems.push({ id: i.id, correct: String(i.count) }));
    } else if (sec.type === 'syllable_word') {
      sec.items.forEach((i) => scorableItems.push({ id: i.id, correct: i.missingPart }));
    } else if (sec.type === 'math') {
      sec.items.forEach((i) => scorableItems.push({ id: i.id, correct: i.answer }));
    } else if (sec.type === 'choice_puzzle') {
      sec.items.forEach((i) => scorableItems.push({ id: i.id, correct: i.answer }));
    } else if (sec.type === 'reading') {
      sec.passage.questions.forEach((q) => scorableItems.push({ id: q.id, correct: q.answer }));
    }
  });

  const correctCount = scorableItems.filter((q) => answers[q.id] === q.correct).length;
  const computedScore =
    scorableItems.length > 0
      ? Math.round((correctCount / scorableItems.length) * 100)
      : 100;
  const computedStars =
    computedScore >= 90 ? 5 : computedScore >= 75 ? 4 : computedScore >= 60 ? 3 : computedScore >= 40 ? 2 : 1;

  const handleSelectAnswer = (qId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleSubmitPractice = () => {
    setSubmitted(true);
    const evaluation: WorksheetEvaluation = {
      score: computedScore,
      stars: computedStars,
      completed: true,
      evaluatedAt: new Date().toISOString().slice(0, 10),
      teacherNote:
        computedScore >= 85
          ? `Hebat ${student.name}! Jawaban sangat teliti dan ceria.`
          : `Bagus ${student.name}, terus berlatih bersama guru ya!`,
      aspects: {
        kerapian: computedScore >= 80 ? 'Sangat Baik' : 'Baik',
        ketepatan:
          computedScore >= 85
            ? 'Sangat Baik'
            : computedScore >= 65
            ? 'Baik'
            : 'Perlu Bimbingan',
        kemandirian: 'Sangat Baik',
      },
    };
    onSaveEvaluation(worksheet.id, evaluation);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const hasTracing = worksheet.sections.some((s) => s.type === 'tracing');

  return (
    <div className="space-y-6">
      {/* Top Interactive Banner */}
      <div
        className="rounded-2xl border-2 p-5 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ borderColor: level.theme.accentHex }}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>{level.name}</span>
            <span>·</span>
            <span>Siswa: {student.name}</span>
            <span>·</span>
            <span className="font-mono-num">{worksheet.code}</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            {worksheet.title}
          </h3>
          <p className="text-sm text-slate-600 mt-1">{worksheet.instruction}</p>
        </div>

        {hasTracing && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 shrink-0">
            <span className="text-xs font-semibold text-slate-700 block mb-2">
              Pilih Warna Krayon Tebalkan:
            </span>
            <div className="flex items-center gap-2">
              {CRAYON_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setCrayonColor(c.hex)}
                  aria-label={c.name}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    crayonColor === c.hex ? 'scale-115 border-slate-900' : 'border-white'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sections */}
      <div className="space-y-5">
        {worksheet.sections.map((section) => (
          <div key={section.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h4
              className="font-display text-lg font-bold mb-4 pb-2 border-b border-slate-100"
              style={{ color: level.theme.accentHex }}
            >
              {section.title}
            </h4>

            {/* Interactive Tracing */}
            {section.type === 'tracing' && (
              <div className="space-y-3">
                {section.items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="md:col-span-4 flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                        <KidIllustration id={item.illustration} className="w-11 h-11" />
                      </div>
                      <div>
                        <div className="font-display font-extrabold text-lg text-slate-900">
                          {item.symbol} · {item.keyword}
                        </div>
                        <p className="text-xs text-slate-500">{item.guideNote}</p>
                      </div>
                    </div>
                    <div className="md:col-span-8">
                      <TracingPad symbol={item.symbol} crayonColor={crayonColor} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Interactive Counting */}
            {section.type === 'counting' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.items.map((item) => {
                  const chosen = answers[item.id];
                  const isCorrect = chosen === String(item.count);
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="text-sm font-bold text-slate-800">{item.label}</div>
                      <div className="bg-white rounded-xl border border-slate-200 p-3 min-h-[70px] flex items-center justify-center">
                        <ItemRepeatGrid
                          illustration={item.illustration}
                          count={item.count}
                          sizeClass="w-9 h-9"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        {item.options.map((opt) => {
                          const optStr = String(opt);
                          const selected = chosen === optStr;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleSelectAnswer(item.id, optStr)}
                              className={`flex-1 h-11 rounded-xl font-display font-extrabold text-lg border-2 transition-all ${
                                selected
                                  ? 'bg-sky-600 text-white border-sky-700'
                                  : 'bg-white text-slate-800 border-slate-300 hover:border-sky-400'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {submitted && (
                        <div
                          className={`text-xs font-semibold flex items-center gap-1.5 ${
                            isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Benar! Jumlahnya {item.count}.
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" /> Jawaban tepat adalah {item.count}.
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Interactive Syllable & Word */}
            {section.type === 'syllable_word' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.items.map((item) => {
                  const chosen = answers[item.id];
                  const isCorrect = chosen === item.missingPart;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-center gap-4"
                    >
                      <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                        <KidIllustration id={item.illustration} className="w-12 h-12" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-display text-xl font-extrabold text-slate-900 mb-2">
                          {item.prefix}{' '}
                          <span className="px-2.5 py-0.5 rounded-lg bg-white border-2 border-dashed border-sky-400 text-sky-700">
                            {chosen || '___'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleSelectAnswer(item.id, opt)}
                              className={`px-3.5 py-2 rounded-lg font-display font-bold text-sm border-2 transition-colors ${
                                chosen === opt
                                  ? 'bg-sky-600 text-white border-sky-700'
                                  : 'bg-white text-slate-800 border-slate-300 hover:border-sky-400'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {submitted && (
                          <p
                            className={`text-xs font-semibold mt-2 ${
                              isCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isCorrect ? `Hebat! Kata lengkap: ${item.fullWord}` : `Kata tepat: ${item.fullWord}`}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Interactive Math */}
            {section.type === 'math' && (
              <div className="space-y-3">
                {section.items.map((item, idx) => {
                  const chosen = answers[item.id];
                  const isCorrect = chosen === item.answer;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-2">
                        {item.promptText && (
                          <p className="text-sm font-semibold text-slate-800">
                            {idx + 1}. {item.promptText}
                          </p>
                        )}
                        <div className="flex items-center gap-3 flex-wrap">
                          {item.illustration && item.leftCount !== undefined && item.rightCount !== undefined && (
                            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
                              <ItemRepeatGrid
                                illustration={item.illustration}
                                count={item.leftCount}
                                sizeClass="w-6 h-6"
                              />
                              <span className="font-display font-extrabold text-xl text-slate-700">
                                {item.operator}
                              </span>
                              <ItemRepeatGrid
                                illustration={item.illustration}
                                count={item.rightCount}
                                sizeClass="w-6 h-6"
                              />
                            </div>
                          )}
                          <div className="flex items-center gap-2 font-display text-xl font-extrabold text-slate-900">
                            <span className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-mono-num">
                              {item.leftVal}
                            </span>
                            <span>{item.operator === 'cmp' ? (chosen || '?') : item.operator}</span>
                            <span className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-mono-num">
                              {item.rightVal}
                            </span>
                            {item.operator !== 'cmp' && (
                              <>
                                <span>=</span>
                                <span className="min-w-[44px] px-3 py-1 rounded-lg bg-white border-2 border-dashed border-sky-400 text-sky-700 text-center font-mono-num">
                                  {chosen || '?'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        {submitted && (
                          <p
                            className={`text-xs font-semibold ${
                              isCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isCorrect ? 'Benar sekali!' : `Jawaban yang tepat: ${item.answer}`}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectAnswer(item.id, opt)}
                            className={`min-w-[48px] h-11 px-3 rounded-xl font-display font-extrabold text-lg border-2 transition-colors ${
                              chosen === opt
                                ? 'bg-sky-600 text-white border-sky-700'
                                : 'bg-white text-slate-800 border-slate-300 hover:border-sky-400'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Interactive Choice Puzzle */}
            {section.type === 'choice_puzzle' && (
              <div className="space-y-4">
                {section.items.map((item, idx) => {
                  const chosen = answers[item.id];
                  const isCorrect = chosen === item.answer;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <p className="text-sm font-bold text-slate-800">
                          {idx + 1}. {item.question}
                        </p>
                        {item.visualSequence && item.visualSequence.length > 0 && (
                          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
                            {item.visualSequence.map((v, vIdx) => (
                              <React.Fragment key={vIdx}>
                                {v.illustration && (
                                  <KidIllustration id={v.illustration} className="w-8 h-8" />
                                )}
                                {vIdx < item.visualSequence!.length - 1 && (
                                  <span className="text-slate-400">→</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {item.options.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSelectAnswer(item.id, opt.value)}
                            className={`p-3 rounded-xl border-2 flex items-center gap-2.5 text-left transition-colors ${
                              chosen === opt.value
                                ? 'bg-sky-600 text-white border-sky-700'
                                : 'bg-white text-slate-800 border-slate-300 hover:border-sky-400'
                            }`}
                          >
                            {opt.illustration && (
                              <div className="w-8 h-8 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0">
                                <KidIllustration id={opt.illustration} className="w-7 h-7" />
                              </div>
                            )}
                            <span className="font-bold text-sm">{opt.label}</span>
                          </button>
                        ))}
                      </div>
                      {submitted && (
                        <p
                          className={`text-xs font-semibold ${
                            isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isCorrect
                            ? 'Tepat sekali! Hebat!'
                            : `Jawaban yang benar adalah pilihan "${item.answer}".`}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Interactive Reading Passage */}
            {section.type === 'reading' && (
              <div className="space-y-4">
                <div className="rounded-xl border-2 border-amber-200 bg-amber-50 p-4 flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-white border border-amber-200 flex items-center justify-center shrink-0">
                    <KidIllustration id={section.passage.illustration} className="w-10 h-10" />
                  </div>
                  <div>
                    <h5 className="font-display font-bold text-base text-slate-900 mb-1.5">
                      {section.passage.title}
                    </h5>
                    <div className="space-y-1 text-sm text-slate-800 leading-relaxed">
                      {section.passage.lines.map((line, lIdx) => (
                        <p key={lIdx}>{line}</p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {section.passage.questions.map((q, qIdx) => {
                    const chosen = answers[q.id];
                    const isCorrect = chosen === q.answer;
                    return (
                      <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                        <p className="text-sm font-bold text-slate-800 mb-2.5">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {q.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleSelectAnswer(q.id, opt)}
                              className={`px-3 py-2.5 rounded-xl border-2 text-sm font-bold text-left transition-colors ${
                                chosen === opt
                                  ? 'bg-sky-600 text-white border-sky-700'
                                  : 'bg-white text-slate-800 border-slate-300 hover:border-sky-400'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {submitted && (
                          <p
                            className={`text-xs font-semibold mt-2 ${
                              isCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isCorrect ? 'Betul! Pemahaman bacaanmu bagus.' : `Jawaban benar: ${q.answer}`}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Action & Result Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {submitted ? (
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold text-slate-900">
                  Nilai {student.name}: {computedScore}/100
                </span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= computedStars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-600">
                Hasil otomatis tersimpan ke kolom penilaian lembar cetak {worksheet.code}.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600">
            Klik tombol di samping setelah anak selesai mengerjakan soal untuk menghitung nilai dan bintang prestasi.
          </p>
        )}

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" /> Ulangi
          </button>
          <button
            type="button"
            onClick={handleSubmitPractice}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" /> {submitLabel || 'Periksa & Simpan Nilai'}
          </button>
          {submitted && worksheet.levelId === 6 && (
            <button
              type="button"
              onClick={onOpenCertificate}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold whitespace-nowrap"
            >
              Lihat Sertifikat
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
