import { WORKSHEETS } from './curriculum';
import { CenterSettings, StudentProfile, WorksheetEvaluation } from '../types/curriculum';

export const ASSETS = {
  logo: '/src/assets/images/ruang_nstd_logo_1796900629403.jpg',
  hero: '/src/assets/images/hero_preschool_learning_1796900630693.jpg',
  seal: '/src/assets/images/certificate_seal_1796900630988.jpg',
  mascot: '/src/assets/images/mascot_nstd_owl_1796900630833.jpg',
};

export const DEFAULT_CENTER_SETTINGS: CenterSettings = {
  centerName: 'RUANG NSTD',
  tagline: 'Bimbingan Belajar Anak Pra-Sekolah · Ceria, Cerdas, Mandiri',
  teacherName: 'Ibu Siti Aminah, S.Pd.',
  principalName: 'Nursiddik Andika, S.Pd.',
  cityName: 'Jakarta',
  activeDate: '2026-12-10',
};

const buildCompletedEvaluations = (): Record<string, WorksheetEvaluation> => {
  const map: Record<string, WorksheetEvaluation> = {};
  WORKSHEETS.forEach((ws, idx) => {
    const score = 92 + (idx % 3) * 3;
    map[ws.id] = {
      score,
      stars: 5,
      completed: true,
      evaluatedAt: '2026-12-08',
      teacherNote: 'Ananda sangat antusias, tulisan rapi, dan membaca dengan percaya diri.',
      aspects: {
        kerapian: 'Sangat Baik',
        ketepatan: 'Sangat Baik',
        kemandirian: 'Sangat Baik',
      },
    };
  });
  return map;
};

export const INITIAL_STUDENTS: StudentProfile[] = [
  {
    id: 'stu-alya',
    name: 'Alya Putri Rahma',
    ageGroup: 'Kelompok B (5–6 Tahun)',
    joinedDate: '2026-06-15',
    evaluations: buildCompletedEvaluations(),
    certificateNumber: 'NSTD/CERT/2026/001',
    graduationDate: '2026-12-10',
    graduationPredicate: 'Sangat Memuaskan · Bintang Emas (Siap Masuk SD)',
  },
  {
    id: 'stu-bima',
    name: 'Bima Pratama',
    ageGroup: 'Kelompok A (4–5 Tahun)',
    joinedDate: '2026-10-01',
    evaluations: {
      'L1-A': {
        score: 95,
        stars: 5,
        completed: true,
        evaluatedAt: '2026-11-12',
        teacherNote: 'Sudah lancar mengenal dan menebalkan huruf vokal AIUEO.',
        aspects: {
          kerapian: 'Sangat Baik',
          ketepatan: 'Sangat Baik',
          kemandirian: 'Baik',
        },
      },
      'L1-B': {
        score: 90,
        stars: 5,
        completed: true,
        evaluatedAt: '2026-11-18',
        teacherNote: 'Berhitung 1 sampai 5 sangat tepat dan teliti.',
        aspects: {
          kerapian: 'Baik',
          ketepatan: 'Sangat Baik',
          kemandirian: 'Sangat Baik',
        },
      },
      'L1-C': {
        score: 88,
        stars: 4,
        completed: true,
        evaluatedAt: '2026-11-25',
        teacherNote: 'Hebat dalam mencocokkan bentuk lingkaran, segitiga, dan persegi.',
        aspects: {
          kerapian: 'Baik',
          ketepatan: 'Sangat Baik',
          kemandirian: 'Baik',
        },
      },
      'L2-A': {
        score: 85,
        stars: 4,
        completed: true,
        evaluatedAt: '2026-12-03',
        teacherNote: 'Semangat membaca suku kata BA-BI-BU-BE-BO!',
        aspects: {
          kerapian: 'Baik',
          ketepatan: 'Baik',
          kemandirian: 'Baik',
        },
      },
    },
    certificateNumber: 'NSTD/CERT/2026/002',
    graduationDate: '2026-12-10',
    graduationPredicate: 'Baik & Berprestasi',
  },
];
