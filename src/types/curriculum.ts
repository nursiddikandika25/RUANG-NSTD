export type IllustrationId =
  | 'apel'
  | 'ikan'
  | 'ular'
  | 'ember'
  | 'obat'
  | 'bola'
  | 'buku'
  | 'mata'
  | 'kuda'
  | 'roti'
  | 'balon'
  | 'rumah'
  | 'mobil'
  | 'kasur'
  | 'bintang'
  | 'bunga'
  | 'kupu'
  | 'bebek'
  | 'roket'
  | 'permen'
  | 'lingkaran'
  | 'segitiga'
  | 'persegi'
  | 'hati'
  | 'jam'
  | 'koin'
  | 'kucing'
  | 'pensil';

export interface TracingItem {
  id: string;
  symbol: string;
  keyword: string;
  illustration: IllustrationId;
  accentColor: string;
  guideNote: string;
}

export interface CountingItem {
  id: string;
  label: string;
  illustration: IllustrationId;
  count: number;
  options: number[];
}

export interface WordItem {
  id: string;
  illustration: IllustrationId;
  prefix: string;
  missingPart: string;
  fullWord: string;
  options: string[];
}

export interface MathItem {
  id: string;
  promptText?: string;
  leftCount?: number;
  rightCount?: number;
  operator: '+' | '-' | 'cmp';
  leftVal: number;
  rightVal: number;
  illustration?: IllustrationId;
  answer: string;
  options: string[];
}

export interface ChoicePuzzleItem {
  id: string;
  question: string;
  visualSequence?: {
    label: string;
    illustration?: IllustrationId;
    color?: string;
    size?: 'sm' | 'md' | 'lg';
  }[];
  options: {
    value: string;
    label: string;
    illustration?: IllustrationId;
    color?: string;
  }[];
  answer: string;
}

export interface ReadingPassage {
  title: string;
  lines: string[];
  illustration: IllustrationId;
  questions: {
    id: string;
    question: string;
    options: string[];
    answer: string;
  }[];
}

export type WorksheetSection =
  | {
      id: string;
      title: string;
      type: 'tracing';
      items: TracingItem[];
    }
  | {
      id: string;
      title: string;
      type: 'counting';
      items: CountingItem[];
    }
  | {
      id: string;
      title: string;
      type: 'syllable_word';
      items: WordItem[];
    }
  | {
      id: string;
      title: string;
      type: 'math';
      items: MathItem[];
    }
  | {
      id: string;
      title: string;
      type: 'choice_puzzle';
      items: ChoicePuzzleItem[];
    }
  | {
      id: string;
      title: string;
      type: 'reading';
      passage: ReadingPassage;
    };

export interface WorksheetData {
  id: string;
  code: string;
  levelId: number;
  sheetNumber: number; // 1 to 12
  sheetLetter: string;
  title: string;
  subtitle: string;
  topic: 'Membaca & Menulis' | 'Berhitung & Angka' | 'Logika & Kreativitas' | 'Evaluasi Terpadu';
  instruction: string;
  estimatedMinutes: number;
  sections: WorksheetSection[];
}

export interface LevelTheme {
  accentHex: string;
  softBgClass: string;
  borderClass: string;
  headerBgClass: string;
  badgeTextClass: string;
  buttonBgClass: string;
}

export interface LevelInfo {
  id: number;
  name: string;
  stageLabel: string;
  ageRange: string;
  description: string;
  skills: string[];
  theme: LevelTheme;
}

export interface AspectRating {
  kerapian: 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan';
  ketepatan: 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan';
  kemandirian: 'Sangat Baik' | 'Baik' | 'Perlu Bimbingan';
}

export type AttitudeRating =
  | 'Berkembang Sangat Baik (BSB)'
  | 'Berkembang Sesuai Harapan (BSH)'
  | 'Mulai Berkembang (MB)';

export interface WorksheetEvaluation {
  score: number;
  stars: number; // 1 to 5
  completed: boolean;
  evaluatedAt: string;
  teacherNote: string;
  aspects: AspectRating;
}

export interface StudentProfile {
  id: string;
  name: string;
  ageGroup: string;
  joinedDate: string;
  evaluations: Record<string, WorksheetEvaluation>;
  certificateNumber: string;
  graduationDate: string;
  graduationPredicate: string;
}

export interface CenterSettings {
  centerName: string;
  tagline: string;
  teacherName: string;
  principalName: string;
  cityName: string;
  activeDate: string;
}
