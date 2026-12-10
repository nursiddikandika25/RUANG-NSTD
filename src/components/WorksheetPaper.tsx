import React from 'react';
import { Star, CheckSquare, Square, Sparkles } from 'lucide-react';
import {
  CenterSettings,
  StudentProfile,
  WorksheetData,
  WorksheetEvaluation,
} from '../types/curriculum';
import { getLevelById } from '../data/curriculum';
import { ASSETS } from '../data/defaultState';
import { ItemRepeatGrid, KidIllustration } from './KidIllustrations';
import { DottedTraceText } from './DottedTraceText';

interface WorksheetPaperProps {
  worksheet: WorksheetData;
  student: StudentProfile;
  settings: CenterSettings;
  evaluation?: WorksheetEvaluation;
  blankMode?: boolean;
}

export const WorksheetPaper: React.FC<WorksheetPaperProps> = ({
  worksheet,
  student,
  settings,
  evaluation,
  blankMode = false,
}) => {
  const level = getLevelById(worksheet.levelId);
  const evalData = blankMode ? undefined : evaluation;

  return (
    <article
      className="a4-portrait mx-auto bg-white border-2 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between p-5 sm:p-7 text-slate-900"
      style={{ borderColor: level.theme.accentHex }}
    >
      <div>
        {/* Colorful Rainbow Top Strip */}
        <div className="h-2.5 w-full rounded-full mb-4 bg-gradient-to-r from-sky-400 via-amber-400 via-emerald-400 to-rose-400" />

        {/* Worksheet Kop / Header */}
        <header
          className="rounded-xl border-2 p-3.5 mb-4 flex items-center justify-between gap-4"
          style={{
            borderColor: level.theme.accentHex,
            backgroundColor: '#F8FAFC',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 p-1 shrink-0 flex items-center justify-center overflow-hidden">
              <img
                src={ASSETS.logo}
                alt="Logo RUANG NSTD"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-900">
                  {settings.centerName}
                </h2>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-md text-white"
                  style={{ backgroundColor: level.theme.accentHex }}
                >
                  {level.name}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium truncate">
                {settings.tagline}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 font-mono-num">
                Kode: {worksheet.code} · Bidang: {worksheet.topic} · Waktu: ±{worksheet.estimatedMinutes} menit
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
            <img
              src={ASSETS.mascot}
              alt="Maskot Burung Hantu RUANG NSTD"
              referrerPolicy="no-referrer"
              className="w-10 h-10 object-contain rounded-lg"
            />
            <div className="text-right">
              <div className="text-[11px] font-bold text-slate-700">Lembar</div>
              <div
                className="font-display text-lg font-extrabold leading-none"
                style={{ color: level.theme.accentHex }}
              >
                {worksheet.levelId}
                {worksheet.sheetLetter}
              </div>
            </div>
          </div>
        </header>

        {/* Identitas Siswa */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4 text-xs">
          <div className="border border-slate-300 rounded-lg px-3 py-2 bg-white">
            <span className="text-slate-500 block text-[11px]">Nama Siswa</span>
            <span className="font-semibold text-slate-900 text-sm">
              {blankMode ? '............................................' : student.name}
            </span>
          </div>
          <div className="border border-slate-300 rounded-lg px-3 py-2 bg-white">
            <span className="text-slate-500 block text-[11px]">Kelompok / Usia</span>
            <span className="font-semibold text-slate-900 text-sm">
              {blankMode ? '............................................' : student.ageGroup}
            </span>
          </div>
          <div className="border border-slate-300 rounded-lg px-3 py-2 bg-white">
            <span className="text-slate-500 block text-[11px]">Tanggal Pengerjaan</span>
            <span className="font-semibold text-slate-900 text-sm font-mono-num">
              {blankMode ? '...... / ...... / 2026' : evalData?.evaluatedAt || settings.activeDate}
            </span>
          </div>
        </section>

        {/* Judul & Petunjuk Lembar Soal */}
        <section
          className="rounded-xl p-3.5 mb-5 border"
          style={{
            borderColor: level.theme.accentHex + '66',
            backgroundColor: level.theme.accentHex + '10',
          }}
        >
          <h3 className="font-display text-lg font-bold text-slate-900">
            {worksheet.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 mt-1 flex items-start gap-1.5">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: level.theme.accentHex }} />
            <span>
              <strong>Petunjuk Anak:</strong> {worksheet.instruction}
            </span>
          </p>
        </section>

        {/* Isi Soal per Bagian */}
        <div className="space-y-5">
          {worksheet.sections.map((section) => (
            <section key={section.id} className="border border-slate-200 rounded-xl p-3.5 bg-white">
              <h4
                className="font-display text-sm sm:text-base font-bold mb-3 pb-1.5 border-b border-slate-100"
                style={{ color: level.theme.accentHex }}
              >
                {section.title}
              </h4>

              {/* TRACING SECTION: Titik-titik kecil saja */}
              {section.type === 'tracing' && (
                <div className="space-y-2.5">
                  {section.items.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 items-center gap-2 border border-dashed border-slate-300 rounded-xl p-2.5 bg-slate-50/50"
                    >
                      <div className="col-span-4 sm:col-span-3 flex items-center gap-2">
                        <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                          <KidIllustration id={item.illustration} className="w-9 h-9" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {item.keyword}
                          </div>
                          <div className="text-[10px] text-slate-500 leading-tight">
                            {item.guideNote}
                          </div>
                        </div>
                      </div>

                      <div className="col-span-8 sm:col-span-9 grid grid-cols-4 gap-2">
                        <div
                          className="h-14 rounded-lg border-2 flex items-center justify-center p-1 bg-white"
                          style={{ borderColor: item.accentColor }}
                        >
                          <DottedTraceText text={item.symbol} color={item.accentColor} size="md" />
                        </div>
                        {[0, 1, 2].map((boxIdx) => (
                          <div
                            key={boxIdx}
                            className="h-14 rounded-lg border border-slate-300 bg-white flex items-center justify-center p-1 select-none"
                          >
                            <DottedTraceText text={item.symbol} color="#94a3b8" size="md" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* COUNTING SECTION */}
              {section.type === 'counting' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {section.items.map((item) => (
                    <div
                      key={item.id}
                      className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 flex flex-col justify-between gap-2.5"
                    >
                      <div className="text-xs font-semibold text-slate-800">{item.label}</div>
                      <div className="bg-white rounded-lg border border-slate-200 p-2 min-h-[56px] flex items-center justify-center">
                        <ItemRepeatGrid
                          illustration={item.illustration}
                          count={item.count}
                          sizeClass="w-7 h-7"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 font-medium">Lingkari angka:</span>
                        <div className="flex items-center gap-2">
                          {item.options.map((opt) => (
                            <span
                              key={opt}
                              className="w-8 h-8 rounded-full border-2 border-slate-300 bg-white flex items-center justify-center font-display font-bold text-sm text-slate-800"
                            >
                              {opt}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SYLLABLE & WORD SECTION */}
              {section.type === 'syllable_word' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {section.items.map((item) => (
                    <div
                      key={item.id}
                      className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 flex items-center gap-3"
                    >
                      <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                        <KidIllustration id={item.illustration} className="w-11 h-11" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-2 font-display text-base font-extrabold text-slate-900">
                          {item.prefix && <span>{item.prefix}</span>}
                          <span className="inline-block min-w-[46px] h-7 px-2 border-2 border-dashed border-slate-400 rounded-md bg-white text-center leading-6 text-slate-400 text-xs">
                            ......
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {item.options.map((opt) => (
                            <span
                              key={opt}
                              className="px-2.5 py-0.5 rounded-md border border-slate-300 bg-white text-xs font-bold text-slate-800"
                            >
                              {opt}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* MATH SECTION */}
              {section.type === 'math' && (
                <div className="space-y-2.5">
                  {section.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex-1 min-w-[200px]">
                        {item.promptText ? (
                          <p className="text-xs sm:text-sm font-medium text-slate-800 mb-1.5">
                            <span className="font-bold mr-1">{idx + 1}.</span>
                            {item.promptText}
                          </p>
                        ) : null}

                        <div className="flex items-center gap-2.5 flex-wrap">
                          {item.illustration && item.leftCount !== undefined && item.rightCount !== undefined ? (
                            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                              <ItemRepeatGrid
                                illustration={item.illustration}
                                count={item.leftCount}
                                sizeClass="w-5 h-5"
                              />
                              <span className="font-display font-extrabold text-lg text-slate-700 px-1">
                                {item.operator}
                              </span>
                              <ItemRepeatGrid
                                illustration={item.illustration}
                                count={item.rightCount}
                                sizeClass="w-5 h-5"
                              />
                            </div>
                          ) : null}

                          <div className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900">
                            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-mono-num">
                              {item.leftVal}
                            </span>
                            <span>
                              {item.operator === 'cmp' ? '◯' : item.operator}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-mono-num">
                              {item.rightVal}
                            </span>
                            {item.operator !== 'cmp' && (
                              <>
                                <span>=</span>
                                <span className="w-11 h-9 rounded-lg border-2 border-dashed border-slate-400 bg-white inline-flex items-center justify-center text-slate-300 text-xs">
                                  ...
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] text-slate-500 mr-1">Pilihan:</span>
                        {item.options.map((opt) => (
                          <span
                            key={opt}
                            className="min-w-[32px] h-8 px-2 rounded-lg border border-slate-300 bg-white flex items-center justify-center font-display font-bold text-sm text-slate-800"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* CHOICE PUZZLE SECTION */}
              {section.type === 'choice_puzzle' && (
                <div className="space-y-3">
                  {section.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="border border-slate-200 rounded-xl p-3 bg-slate-50/50"
                    >
                      <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
                        <p className="text-xs sm:text-sm font-semibold text-slate-800">
                          {idx + 1}. {item.question}
                        </p>
                        {item.visualSequence && item.visualSequence.length > 0 && (
                          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1">
                            {item.visualSequence.map((v, vIdx) => (
                              <React.Fragment key={vIdx}>
                                {v.illustration && (
                                  <KidIllustration id={v.illustration} className="w-7 h-7" />
                                )}
                                {vIdx < item.visualSequence!.length - 1 && (
                                  <span className="text-slate-400 text-xs">→</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {item.options.map((opt) => (
                          <div
                            key={opt.value}
                            className="border border-slate-300 rounded-lg bg-white px-2.5 py-2 flex items-center gap-2"
                          >
                            <span className="w-4 h-4 rounded-full border-2 border-slate-400 shrink-0" />
                            {opt.illustration && (
                              <KidIllustration id={opt.illustration} className="w-6 h-6 shrink-0" />
                            )}
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {opt.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* READING PASSAGE SECTION */}
              {section.type === 'reading' && (
                <div className="space-y-3">
                  <div className="rounded-xl border-2 border-amber-200 bg-amber-50/60 p-3.5 flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white border border-amber-200 flex items-center justify-center shrink-0">
                      <KidIllustration id={section.passage.illustration} className="w-9 h-9" />
                    </div>
                    <div>
                      <h5 className="font-display font-bold text-sm text-slate-900 mb-1">
                        {section.passage.title}
                      </h5>
                      <div className="space-y-1 text-xs sm:text-sm text-slate-800 leading-relaxed">
                        {section.passage.lines.map((line, lIdx) => (
                          <p key={lIdx}>{line}</p>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {section.passage.questions.map((q, qIdx) => (
                      <div key={q.id} className="border border-slate-200 rounded-xl p-2.5 bg-slate-50/50">
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 mb-2">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {q.options.map((opt) => (
                            <div
                              key={opt}
                              className="border border-slate-300 rounded-lg bg-white px-2.5 py-1.5 flex items-center gap-2 text-xs font-semibold text-slate-800"
                            >
                              <span className="w-4 h-4 rounded-full border-2 border-slate-400 shrink-0" />
                              <span>{opt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      {/* KOLOM PENILAIAN & NAMA GURU (Wajib di Setiap Lembar Soal) */}
      <footer
        className="mt-5 rounded-xl border-2 p-3.5 bg-slate-50"
        style={{ borderColor: level.theme.accentHex }}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5 pb-1.5 border-b border-slate-200">
          <h4 className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-800">
            Kolom Penilaian Guru · {settings.centerName}
          </h4>
          <span className="text-[11px] font-mono-num text-slate-500">
            Lembar {worksheet.code}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
          {/* Nilai & Bintang */}
          <div className="sm:col-span-4 bg-white border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-semibold">Nilai Angka</span>
              <span className="font-mono-num font-bold text-base text-slate-900 border-b-2 border-slate-300 px-2">
                {evalData ? `${evalData.score} / 100` : '...... / 100'}
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-100">
              <span className="text-slate-600 font-semibold block mb-1">Bintang Prestasi</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((starNum) => {
                  const active = evalData ? starNum <= evalData.stars : false;
                  return (
                    <Star
                      key={starNum}
                      className={`w-5 h-5 ${
                        active
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300 fill-white'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Ceklis Aspek Perkembangan */}
          <div className="sm:col-span-4 bg-white border border-slate-200 rounded-lg p-2.5">
            <span className="text-slate-600 font-semibold block mb-1.5">
              Aspek Penilaian Anak
            </span>
            <div className="space-y-1 text-[11px]">
              {(
                [
                  ['Kerapian', evalData?.aspects.kerapian],
                  ['Ketepatan', evalData?.aspects.ketepatan],
                  ['Kemandirian', evalData?.aspects.kemandirian],
                ] as const
              ).map(([label, val]) => (
                <div key={label} className="flex items-center justify-between gap-1">
                  <span className="text-slate-700 font-medium">{label}</span>
                  <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                    {val ? (
                      <>
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{val}</span>
                      </>
                    ) : (
                      <>
                        <Square className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-slate-400">SB / B / PB</span>
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Nama Guru & Paraf */}
          <div className="sm:col-span-4 bg-white border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between">
            <div>
              <span className="text-slate-500 text-[11px] block">Catatan Guru:</span>
              <p className="text-[11px] text-slate-700 italic mt-0.5 line-clamp-2">
                {evalData?.teacherNote || '...........................................................'}
              </p>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-100 flex items-end justify-between gap-2">
              <div>
                <span className="text-[10px] text-slate-500 block">Guru Pembimbing</span>
                <span className="font-bold text-xs text-slate-900">
                  {settings.teacherName}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">Paraf Ortu</span>
                <span className="text-[11px] text-slate-400">..............</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </article>
  );
};
