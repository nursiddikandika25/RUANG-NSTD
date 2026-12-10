import { LevelInfo, WorksheetData } from '../types/curriculum';
import { WORKSHEETS_LEVELS_1_TO_3 } from './curriculumLevels1to3';
import { WORKSHEETS_LEVELS_4_TO_6 } from './curriculumLevels4to6';

export const LEVELS: LevelInfo[] = [
  {
    id: 1,
    name: 'Level 1 · Pra-Dasar',
    stageLabel: 'Kenal Huruf Vokal & Angka 1–5',
    ageRange: '3–4 Tahun',
    description:
      'Mengenal huruf vokal AIUEO, menebalkan garis awal, berhitung 1–5 benda, serta mengenal bentuk dan warna dasar (12 Lembar Soal).',
    skills: ['Huruf Vokal A-I-U-E-O', 'Berhitung 1–5', 'Bentuk & Warna Dasar'],
    theme: {
      accentHex: '#0284C7',
      softBgClass: 'bg-sky-50',
      borderClass: 'border-sky-300',
      headerBgClass: 'bg-sky-500',
      badgeTextClass: 'text-sky-700',
      buttonBgClass: 'bg-sky-600 hover:bg-sky-700',
    },
  },
  {
    id: 2,
    name: 'Level 2 · Dasar',
    stageLabel: 'Suku Kata Terbuka & Angka 6–10',
    ageRange: '4–4,5 Tahun',
    description:
      'Membaca dan menulis suku kata BA-BI-BU-BE-BO & CA-CI-CU-CE-CO, berhitung 6–10, dan mencocokkan pola visual (12 Lembar Soal).',
    skills: ['Suku Kata BA & CA', 'Berhitung 6–10', 'Pola & Pasangan Gambar'],
    theme: {
      accentHex: '#EA580C',
      softBgClass: 'bg-orange-50',
      borderClass: 'border-orange-300',
      headerBgClass: 'bg-orange-500',
      badgeTextClass: 'text-orange-700',
      buttonBgClass: 'bg-orange-600 hover:bg-orange-700',
    },
  },
  {
    id: 3,
    name: 'Level 3 · Menengah I',
    stageLabel: 'Kata 2 Suku & Penjumlahan 1–10',
    ageRange: '4,5–5 Tahun',
    description:
      'Merangkai kata sederhana dua suku kata (BO-LA, BU-KU, RO-TI), penjumlahan bergambar, dan membedakan ukuran benda (12 Lembar Soal).',
    skills: ['Kata 2 Suku Kata', 'Penjumlahan Bergambar', 'Perbandingan Ukuran'],
    theme: {
      accentHex: '#059669',
      softBgClass: 'bg-emerald-50',
      borderClass: 'border-emerald-300',
      headerBgClass: 'bg-emerald-500',
      badgeTextClass: 'text-emerald-700',
      buttonBgClass: 'bg-emerald-600 hover:bg-emerald-700',
    },
  },
  {
    id: 4,
    name: 'Level 4 · Menengah II',
    stageLabel: 'Kata Akhiran Konsonan & Pengurangan',
    ageRange: '5–5,5 Tahun',
    description:
      'Melengkapi kata berakhiran konsonan (A-PEL, BA-LON, RU-MAH), latihan pengurangan dasar, dan urutan angka 1–20 (12 Lembar Soal).',
    skills: ['Kata Akhiran Konsonan', 'Pengurangan Dasar', 'Logika Urutan'],
    theme: {
      accentHex: '#D97706',
      softBgClass: 'bg-amber-50',
      borderClass: 'border-amber-300',
      headerBgClass: 'bg-amber-500',
      badgeTextClass: 'text-amber-700',
      buttonBgClass: 'bg-amber-600 hover:bg-amber-700',
    },
  },
  {
    id: 5,
    name: 'Level 5 · Lanjutan',
    stageLabel: 'Kalimat Pendek & Hitung 1–20',
    ageRange: '5,5–6 Tahun',
    description:
      'Membaca dan menyusun kalimat pendek, operasi hitung 1–20 serta membandingkan jumlah (<, =, >), dan tebak logika (12 Lembar Soal).',
    skills: ['Kalimat Pendek', 'Operasi Hitung 1–20', 'Bandingkan Bilangan'],
    theme: {
      accentHex: '#9333EA',
      softBgClass: 'bg-purple-50',
      borderClass: 'border-purple-300',
      headerBgClass: 'bg-purple-500',
      badgeTextClass: 'text-purple-700',
      buttonBgClass: 'bg-purple-600 hover:bg-purple-700',
    },
  },
  {
    id: 6,
    name: 'Level 6 · Mahir (Siap SD)',
    stageLabel: 'Evaluasi Bacaan & Soal Cerita',
    ageRange: '6–6,5 Tahun',
    description:
      'Pemahaman bacaan pendek, soal cerita berhitung campuran, mengenal jam dan nilai uang koin sebagai persiapan masuk SD (12 Lembar Soal).',
    skills: ['Pemahaman Bacaan', 'Soal Cerita Campuran', 'Siap Masuk SD'],
    theme: {
      accentHex: '#E11D48',
      softBgClass: 'bg-rose-50',
      borderClass: 'border-rose-300',
      headerBgClass: 'bg-rose-500',
      badgeTextClass: 'text-rose-700',
      buttonBgClass: 'bg-rose-600 hover:bg-rose-700',
    },
  },
];

export const SHEETS_PER_LEVEL = 12;

export const WORKSHEETS: WorksheetData[] = [
  ...WORKSHEETS_LEVELS_1_TO_3,
  ...WORKSHEETS_LEVELS_4_TO_6,
];

export const getLevelById = (levelId: number): LevelInfo => {
  return LEVELS.find((l) => l.id === levelId) || LEVELS[0];
};

export const getWorksheetsByLevel = (levelId: number): WorksheetData[] => {
  return WORKSHEETS.filter((w) => w.levelId === levelId);
};

export const getReportId = (studentId: string, levelId: number): string => {
  return `${studentId}_L${levelId}`;
};

