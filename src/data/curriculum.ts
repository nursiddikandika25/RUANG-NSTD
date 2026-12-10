import { LevelInfo, WorksheetData } from '../types/curriculum';

export const LEVELS: LevelInfo[] = [
  {
    id: 1,
    name: 'Level 1 · Pra-Dasar',
    stageLabel: 'Kenal Huruf Vokal & Angka 1–5',
    ageRange: '3–4 Tahun',
    description:
      'Mengenal huruf vokal AIUEO, menebalkan garis awal, berhitung 1–5 benda, serta mengenal bentuk dan warna dasar.',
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
      'Membaca dan menulis suku kata BA-BI-BU-BE-BO & CA-CI-CU-CE-CO, berhitung 6–10, dan mencocokkan pola visual.',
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
      'Merangkai kata sederhana dua suku kata (BO-LA, BU-KU, RO-TI), penjumlahan bergambar, dan membedakan ukuran benda.',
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
      'Melengkapi kata berakhiran konsonan (A-PEL, BA-LON, RU-MAH), latihan pengurangan dasar, dan urutan angka 1–20.',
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
      'Membaca dan menyusun kalimat pendek, operasi hitung 1–20 serta membandingkan jumlah (<, =, >), dan tebak logika.',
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
      'Pemahaman bacaan pendek, soal cerita berhitung campuran, mengenal jam dan nilai uang koin sebagai persiapan masuk SD.',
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

export const WORKSHEETS: WorksheetData[] = [
  // ================= LEVEL 1 =================
  {
    id: 'L1-A',
    code: 'NSTD-L1-A',
    levelId: 1,
    sheetLetter: 'A',
    title: 'Mengenal & Menebalkan Huruf Vokal A-I-U-E-O',
    subtitle: 'Ayo berkenalan dengan lima huruf vokal sambil melihat gambar ceria!',
    topic: 'Membaca & Menulis',
    instruction:
      'Tebalkan huruf vokal di kotak bertitik, lalu pilih huruf awal yang tepat sesuai gambar.',
    estimatedMinutes: 15,
    sections: [
      {
        id: 'L1-A-S1',
        title: '1. Tebalkan Huruf Vokal A - I - U - E - O',
        type: 'tracing',
        items: [
          { id: 't1', symbol: 'A', keyword: 'Apel', illustration: 'apel', accentColor: '#EF4444', guideNote: 'Tarik miring kiri, kanan, garis tengah' },
          { id: 't2', symbol: 'I', keyword: 'Ikan', illustration: 'ikan', accentColor: '#0EA5E9', guideNote: 'Tarik garis lurus dari atas ke bawah' },
          { id: 't3', symbol: 'U', keyword: 'Ular', illustration: 'ular', accentColor: '#16A34A', guideNote: 'Turun melengkung lalu naik lagi' },
          { id: 't4', symbol: 'E', keyword: 'Ember', illustration: 'ember', accentColor: '#3B82F6', guideNote: 'Garis tegak lalu tiga garis datar' },
          { id: 't5', symbol: 'O', keyword: 'Obat', illustration: 'obat', accentColor: '#F59E0B', guideNote: 'Buat lingkaran bulat penuh' },
        ],
      },
      {
        id: 'L1-A-S2',
        title: '2. Lingkari Huruf Awal Gambar Berikut',
        type: 'choice_puzzle',
        items: [
          {
            id: 'q1',
            question: 'Huruf awal dari gambar Apel adalah...',
            visualSequence: [{ label: 'Apel', illustration: 'apel' }],
            options: [
              { value: 'A', label: 'A' },
              { value: 'I', label: 'I' },
              { value: 'O', label: 'O' },
            ],
            answer: 'A',
          },
          {
            id: 'q2',
            question: 'Huruf awal dari gambar Ikan adalah...',
            visualSequence: [{ label: 'Ikan', illustration: 'ikan' }],
            options: [
              { value: 'U', label: 'U' },
              { value: 'I', label: 'I' },
              { value: 'E', label: 'E' },
            ],
            answer: 'I',
          },
          {
            id: 'q3',
            question: 'Huruf awal dari gambar Obat adalah...',
            visualSequence: [{ label: 'Obat', illustration: 'obat' }],
            options: [
              { value: 'A', label: 'A' },
              { value: 'E', label: 'E' },
              { value: 'O', label: 'O' },
            ],
            answer: 'O',
          },
        ],
      },
    ],
  },
  {
    id: 'L1-B',
    code: 'NSTD-L1-B',
    levelId: 1,
    sheetLetter: 'B',
    title: 'Menghitung & Menebalkan Angka 1 Sampai 5',
    subtitle: 'Belajar berhitung benda lucu bersama maskot RUANG NSTD.',
    topic: 'Berhitung & Angka',
    instruction: 'Tebalkan angka 1–5 di bawah ini, lalu hitung jumlah benda pada setiap kotak.',
    estimatedMinutes: 15,
    sections: [
      {
        id: 'L1-B-S1',
        title: '1. Tebalkan Angka 1 - 2 - 3 - 4 - 5',
        type: 'tracing',
        items: [
          { id: 'n1', symbol: '1', keyword: 'Satu Bintang', illustration: 'bintang', accentColor: '#F59E0B', guideNote: 'Garis tegak lurus ke bawah' },
          { id: 'n2', symbol: '2', keyword: 'Dua Bola', illustration: 'bola', accentColor: '#0EA5E9', guideNote: 'Lengkung atas lalu garis datar' },
          { id: 'n3', symbol: '3', keyword: 'Tiga Balon', illustration: 'balon', accentColor: '#EC4899', guideNote: 'Dua lengkungan ke kanan' },
          { id: 'n4', symbol: '4', keyword: 'Empat Buku', illustration: 'buku', accentColor: '#3B82F6', guideNote: 'Turun, datar, garis potong tegak' },
          { id: 'n5', symbol: '5', keyword: 'Lima Permen', illustration: 'permen', accentColor: '#F43F5E', guideNote: 'Datar, turun, lalu perut buncit' },
        ],
      },
      {
        id: 'L1-B-S2',
        title: '2. Hitung Banyaknya Benda & Pilih Angkanya',
        type: 'counting',
        items: [
          { id: 'c1', label: 'Ada berapa buah Apel?', illustration: 'apel', count: 3, options: [2, 3, 4] },
          { id: 'c2', label: 'Ada berapa ekor Bebek?', illustration: 'bebek', count: 2, options: [1, 2, 5] },
          { id: 'c3', label: 'Ada berapa Bintang?', illustration: 'bintang', count: 5, options: [3, 4, 5] },
          { id: 'c4', label: 'Ada berapa Bunga?', illustration: 'bunga', count: 4, options: [2, 4, 5] },
        ],
      },
    ],
  },
  {
    id: 'L1-C',
    code: 'NSTD-L1-C',
    levelId: 1,
    sheetLetter: 'C',
    title: 'Mengenal Bentuk Geometri & Warna Ceria',
    subtitle: 'Mengasah kepekaan bentuk dan warna untuk anak usia dini.',
    topic: 'Logika & Kreativitas',
    instruction: 'Perhatikan bentuk gambar, lalu pilih bentuk atau pasangan yang sesuai.',
    estimatedMinutes: 15,
    sections: [
      {
        id: 'L1-C-S1',
        title: '1. Kenali & Sebutkan Bentuk Dasar',
        type: 'tracing',
        items: [
          { id: 'b1', symbol: 'O', keyword: 'Lingkaran', illustration: 'lingkaran', accentColor: '#0EA5E9', guideNote: 'Bulat seperti roda & bola' },
          { id: 'b2', symbol: 'Δ', keyword: 'Segitiga', illustration: 'segitiga', accentColor: '#EAB308', guideNote: 'Memiliki 3 sisi dan 3 sudut' },
          { id: 'b3', symbol: '□', keyword: 'Persegi', illustration: 'persegi', accentColor: '#22C55E', guideNote: 'Keempat sisinya sama panjang' },
          { id: 'b4', symbol: '★', keyword: 'Bintang', illustration: 'bintang', accentColor: '#F59E0B', guideNote: 'Bersinar cerah di langit malam' },
        ],
      },
      {
        id: 'L1-C-S2',
        title: '2. Pilih Bentuk & Warna yang Tepat',
        type: 'choice_puzzle',
        items: [
          {
            id: 'p1',
            question: 'Manakah bentuk yang sama dengan roda sepeda (Lingkaran)?',
            options: [
              { value: 'lingkaran', label: 'Lingkaran', illustration: 'lingkaran' },
              { value: 'segitiga', label: 'Segitiga', illustration: 'segitiga' },
              { value: 'persegi', label: 'Persegi', illustration: 'persegi' },
            ],
            answer: 'lingkaran',
          },
          {
            id: 'p2',
            question: 'Bentuk atap rumah di atas adalah...',
            visualSequence: [{ label: 'Rumah', illustration: 'rumah' }],
            options: [
              { value: 'segitiga', label: 'Segitiga', illustration: 'segitiga' },
              { value: 'lingkaran', label: 'Lingkaran', illustration: 'lingkaran' },
              { value: 'hati', label: 'Hati', illustration: 'hati' },
            ],
            answer: 'segitiga',
          },
          {
            id: 'p3',
            question: 'Pilih gambar yang berwarna Kuning cerah:',
            options: [
              { value: 'bebek', label: 'Bebek Kuning', illustration: 'bebek' },
              { value: 'apel', label: 'Apel Merah', illustration: 'apel' },
              { value: 'ember', label: 'Ember Biru', illustration: 'ember' },
            ],
            answer: 'bebek',
          },
        ],
      },
    ],
  },

  // ================= LEVEL 2 =================
  {
    id: 'L2-A',
    code: 'NSTD-L2-A',
    levelId: 2,
    sheetLetter: 'A',
    title: 'Membaca & Menulis Suku Kata BA-BI-BU-BE-BO',
    subtitle: 'Metode fonik ceria ala Bimba: gabungkan huruf B dan C dengan vokal.',
    topic: 'Membaca & Menulis',
    instruction: 'Baca keras-keras lalu tebalkan suku kata, kemudian lengkapi kata bergambar.',
    estimatedMinutes: 20,
    sections: [
      {
        id: 'L2-A-S1',
        title: '1. Tebalkan & Lafalkan Suku Kata BA - BI - BU - BE - BO',
        type: 'tracing',
        items: [
          { id: 's1', symbol: 'BA', keyword: 'Balon', illustration: 'balon', accentColor: '#EC4899', guideNote: 'B + A dibaca BA' },
          { id: 's2', symbol: 'BI', keyword: 'Bintang', illustration: 'bintang', accentColor: '#F59E0B', guideNote: 'B + I dibaca BI' },
          { id: 's3', symbol: 'BU', keyword: 'Buku', illustration: 'buku', accentColor: '#3B82F6', guideNote: 'B + U dibaca BU' },
          { id: 's4', symbol: 'BE', keyword: 'Bebek', illustration: 'bebek', accentColor: '#EAB308', guideNote: 'B + E dibaca BE' },
          { id: 's5', symbol: 'BO', keyword: 'Bola', illustration: 'bola', accentColor: '#10B981', guideNote: 'B + O dibaca BO' },
        ],
      },
      {
        id: 'L2-A-S2',
        title: '2. Pilih Suku Kata Awal yang Sesuai Gambar',
        type: 'syllable_word',
        items: [
          { id: 'w1', illustration: 'bola', prefix: '', missingPart: 'BO', fullWord: 'BO-LA', options: ['BA', 'BU', 'BO'] },
          { id: 'w2', illustration: 'buku', prefix: '', missingPart: 'BU', fullWord: 'BU-KU', options: ['BI', 'BU', 'BE'] },
          { id: 'w3', illustration: 'bebek', prefix: '', missingPart: 'BE', fullWord: 'BE-BEK', options: ['BE', 'BO', 'BA'] },
          { id: 'w4', illustration: 'balon', prefix: '', missingPart: 'BA', fullWord: 'BA-LON', options: ['BA', 'BI', 'BU'] },
        ],
      },
    ],
  },
  {
    id: 'L2-B',
    code: 'NSTD-L2-B',
    levelId: 2,
    sheetLetter: 'B',
    title: 'Berhitung Angka 6 Sampai 10',
    subtitle: 'Melanjutkan keahlian berhitung hingga angka sepuluh dengan ilustrasi seru.',
    topic: 'Berhitung & Angka',
    instruction: 'Tebalkan angka 6–10 dan hitung total benda pada setiap gambar.',
    estimatedMinutes: 20,
    sections: [
      {
        id: 'L2-B-S1',
        title: '1. Tebalkan Angka 6 - 7 - 8 - 9 - 10',
        type: 'tracing',
        items: [
          { id: 'n6', symbol: '6', keyword: 'Enam Ikan', illustration: 'ikan', accentColor: '#0EA5E9', guideNote: 'Lengkung turun lalu melingkar' },
          { id: 'n7', symbol: '7', keyword: 'Tujuh Roket', illustration: 'roket', accentColor: '#EF4444', guideNote: 'Garis datar lalu miring ke bawah' },
          { id: 'n8', symbol: '8', keyword: 'Delapan Kupu', illustration: 'kupu', accentColor: '#A855F7', guideNote: 'Dua lingkaran bertumpuk' },
          { id: 'n9', symbol: '9', keyword: 'Sembilan Bunga', illustration: 'bunga', accentColor: '#EC4899', guideNote: 'Bulat atas lalu tangkai turun' },
          { id: 'n10', symbol: '10', keyword: 'Sepuluh Permen', illustration: 'permen', accentColor: '#F97316', guideNote: 'Angka satu diikuti nol' },
        ],
      },
      {
        id: 'L2-B-S2',
        title: '2. Hitung Jumlah Benda (6–10)',
        type: 'counting',
        items: [
          { id: 'c5', label: 'Hitung jumlah Kupu-Kupu:', illustration: 'kupu', count: 6, options: [5, 6, 7] },
          { id: 'c6', label: 'Hitung jumlah Permen:', illustration: 'permen', count: 8, options: [7, 8, 9] },
          { id: 'c7', label: 'Hitung jumlah Roket:', illustration: 'roket', count: 7, options: [6, 7, 10] },
          { id: 'c8', label: 'Hitung jumlah Bintang:', illustration: 'bintang', count: 9, options: [8, 9, 10] },
        ],
      },
    ],
  },
  {
    id: 'L2-C',
    code: 'NSTD-L2-C',
    levelId: 2,
    sheetLetter: 'C',
    title: 'Pola Berulang & Mencocokkan Benda',
    subtitle: 'Melatih ketelitian mata dan daya pikir logis anak pra-sekolah.',
    topic: 'Logika & Kreativitas',
    instruction: 'Amati urutan gambar dengan teliti, lalu pilih gambar yang melengkapi pola.',
    estimatedMinutes: 15,
    sections: [
      {
        id: 'L2-C-S1',
        title: '1. Lanjutkan Pola Gambar Berikut',
        type: 'choice_puzzle',
        items: [
          {
            id: 'pat1',
            question: 'Apel → Bintang → Apel → Bintang → ... Apa selanjutnya?',
            visualSequence: [
              { label: 'Apel', illustration: 'apel' },
              { label: 'Bintang', illustration: 'bintang' },
              { label: 'Apel', illustration: 'apel' },
              { label: 'Bintang', illustration: 'bintang' },
            ],
            options: [
              { value: 'apel', label: 'Apel', illustration: 'apel' },
              { value: 'bintang', label: 'Bintang', illustration: 'bintang' },
              { value: 'ikan', label: 'Ikan', illustration: 'ikan' },
            ],
            answer: 'apel',
          },
          {
            id: 'pat2',
            question: 'Lingkaran → Persegi → Lingkaran → Persegi → ... Apa selanjutnya?',
            visualSequence: [
              { label: 'Lingkaran', illustration: 'lingkaran' },
              { label: 'Persegi', illustration: 'persegi' },
              { label: 'Lingkaran', illustration: 'lingkaran' },
              { label: 'Persegi', illustration: 'persegi' },
            ],
            options: [
              { value: 'segitiga', label: 'Segitiga', illustration: 'segitiga' },
              { value: 'lingkaran', label: 'Lingkaran', illustration: 'lingkaran' },
              { value: 'persegi', label: 'Persegi', illustration: 'persegi' },
            ],
            answer: 'lingkaran',
          },
          {
            id: 'pat3',
            question: 'Mana benda yang BUKAN kelompok buah/makanan?',
            options: [
              { value: 'apel', label: 'Apel', illustration: 'apel' },
              { value: 'roti', label: 'Roti', illustration: 'roti' },
              { value: 'mobil', label: 'Mobil', illustration: 'mobil' },
            ],
            answer: 'mobil',
          },
        ],
      },
    ],
  },

  // ================= LEVEL 3 =================
  {
    id: 'L3-A',
    code: 'NSTD-L3-A',
    levelId: 3,
    sheetLetter: 'A',
    title: 'Merangkai Kata Dua Suku Kata',
    subtitle: 'Membaca kata benda sehari-hari dari gabungan dua suku kata terbuka.',
    topic: 'Membaca & Menulis',
    instruction: 'Tebalkan kata dua suku kata, lalu lengkapi bagian kata yang hilang.',
    estimatedMinutes: 20,
    sections: [
      {
        id: 'L3-A-S1',
        title: '1. Baca & Tebalkan Kata 2 Suku',
        type: 'tracing',
        items: [
          { id: 'k1', symbol: 'BOLA', keyword: 'BO - LA', illustration: 'bola', accentColor: '#0EA5E9', guideNote: 'Gabungkan BO dan LA' },
          { id: 'k2', symbol: 'MATA', keyword: 'MA - TA', illustration: 'mata', accentColor: '#6366F1', guideNote: 'Gabungkan MA dan TA' },
          { id: 'k3', symbol: 'KUDA', keyword: 'KU - DA', illustration: 'kuda', accentColor: '#D97706', guideNote: 'Gabungkan KU dan DA' },
          { id: 'k4', symbol: 'ROTI', keyword: 'RO - TI', illustration: 'roti', accentColor: '#EA580C', guideNote: 'Gabungkan RO dan TI' },
        ],
      },
      {
        id: 'L3-A-S2',
        title: '2. Lengkapi Suku Kata Kedua yang Hilang',
        type: 'syllable_word',
        items: [
          { id: 'sw1', illustration: 'bola', prefix: 'BO -', missingPart: 'LA', fullWord: 'BOLA', options: ['LA', 'LI', 'LU'] },
          { id: 'sw2', illustration: 'mata', prefix: 'MA -', missingPart: 'TA', fullWord: 'MATA', options: ['TI', 'TA', 'TU'] },
          { id: 'sw3', illustration: 'kuda', prefix: 'KU -', missingPart: 'DA', fullWord: 'KUDA', options: ['DI', 'DU', 'DA'] },
          { id: 'sw4', illustration: 'roti', prefix: 'RO -', missingPart: 'TI', fullWord: 'ROTI', options: ['TA', 'TI', 'TO'] },
        ],
      },
    ],
  },
  {
    id: 'L3-B',
    code: 'NSTD-L3-B',
    levelId: 3,
    sheetLetter: 'B',
    title: 'Penjumlahan Bergambar (1–10)',
    subtitle: 'Menjumlahkan dua kelompok gambar ceria dengan hasil maksimal 10.',
    topic: 'Berhitung & Angka',
    instruction: 'Hitung gambar di sebelah kiri dan kanan, lalu gabungkan jumlah seluruhnya.',
    estimatedMinutes: 20,
    sections: [
      {
        id: 'L3-B-S1',
        title: '1. Penjumlahan Buah & Hewan Lucu',
        type: 'math',
        items: [
          { id: 'm1', operator: '+', leftVal: 2, rightVal: 3, leftCount: 2, rightCount: 3, illustration: 'apel', answer: '5', options: ['4', '5', '6'] },
          { id: 'm2', operator: '+', leftVal: 4, rightVal: 2, leftCount: 4, rightCount: 2, illustration: 'ikan', answer: '6', options: ['5', '6', '7'] },
          { id: 'm3', operator: '+', leftVal: 3, rightVal: 4, leftCount: 3, rightCount: 4, illustration: 'bintang', answer: '7', options: ['6', '7', '8'] },
          { id: 'm4', operator: '+', leftVal: 5, rightVal: 4, leftCount: 5, rightCount: 4, illustration: 'permen', answer: '9', options: ['8', '9', '10'] },
        ],
      },
    ],
  },
  {
    id: 'L3-C',
    code: 'NSTD-L3-C',
    levelId: 3,
    sheetLetter: 'C',
    title: 'Membedakan Ukuran & Pengelompokan',
    subtitle: 'Memahami konsep besar-kecil dan mengelompokkan benda sesuai fungsinya.',
    topic: 'Logika & Kreativitas',
    instruction: 'Bandingkan ukuran gambar dan pilih jawaban yang benar.',
    estimatedMinutes: 15,
    sections: [
      {
        id: 'L3-C-S1',
        title: '1. Bandingkan Besar vs Kecil & Kelompok Benda',
        type: 'choice_puzzle',
        items: [
          {
            id: 'sz1',
            question: 'Manakah gambar Bola yang paling BESAR?',
            options: [
              { value: 'kecil', label: 'Bola Kecil', illustration: 'bola' },
              { value: 'besar', label: 'Bola Paling Besar', illustration: 'bola' },
              { value: 'sedang', label: 'Bola Sedang', illustration: 'bola' },
            ],
            answer: 'besar',
          },
          {
            id: 'sz2',
            question: 'Manakah benda yang digunakan untuk MENULIS?',
            options: [
              { value: 'pensil', label: 'Pensil', illustration: 'pensil' },
              { value: 'roti', label: 'Roti', illustration: 'roti' },
              { value: 'kasur', label: 'Kasur', illustration: 'kasur' },
            ],
            answer: 'pensil',
          },
          {
            id: 'sz3',
            question: 'Hewan manakah yang hidup di AIR?',
            options: [
              { value: 'kucing', label: 'Kucing', illustration: 'kucing' },
              { value: 'ikan', label: 'Ikan', illustration: 'ikan' },
              { value: 'kuda', label: 'Kuda', illustration: 'kuda' },
            ],
            answer: 'ikan',
          },
        ],
      },
    ],
  },

  // ================= LEVEL 4 =================
  {
    id: 'L4-A',
    code: 'NSTD-L4-A',
    levelId: 4,
    sheetLetter: 'A',
    title: 'Membaca Kata Berakhiran Konsonan',
    subtitle: 'Mengenal bunyi akhiran -L, -N, -R, -H pada kata sehari-hari.',
    topic: 'Membaca & Menulis',
    instruction: 'Tebalkan kata berakhiran konsonan, lalu lengkapi suku kata yang tepat.',
    estimatedMinutes: 20,
    sections: [
      {
        id: 'L4-A-S1',
        title: '1. Tebalkan Kata Berakhiran Konsonan',
        type: 'tracing',
        items: [
          { id: 'c_w1', symbol: 'APEL', keyword: 'A - PEL', illustration: 'apel', accentColor: '#EF4444', guideNote: 'Akhiran bunyi L' },
          { id: 'c_w2', symbol: 'BALON', keyword: 'BA - LON', illustration: 'balon', accentColor: '#EC4899', guideNote: 'Akhiran bunyi N' },
          { id: 'c_w3', symbol: 'MOBIL', keyword: 'MO - BIL', illustration: 'mobil', accentColor: '#F97316', guideNote: 'Akhiran bunyi L' },
          { id: 'c_w4', symbol: 'RUMAH', keyword: 'RU - MAH', illustration: 'rumah', accentColor: '#D97706', guideNote: 'Akhiran bunyi H' },
        ],
      },
      {
        id: 'L4-A-S2',
        title: '2. Lengkapi Kata Berikut dengan Benar',
        type: 'syllable_word',
        items: [
          { id: 'cw1', illustration: 'apel', prefix: 'A -', missingPart: 'PEL', fullWord: 'APEL', options: ['PAL', 'PEL', 'PIL'] },
          { id: 'cw2', illustration: 'balon', prefix: 'BA -', missingPart: 'LON', fullWord: 'BALON', options: ['LAN', 'LIN', 'LON'] },
          { id: 'cw3', illustration: 'mobil', prefix: 'MO -', missingPart: 'BIL', fullWord: 'MOBIL', options: ['BAL', 'BIL', 'BUL'] },
          { id: 'cw4', illustration: 'kasur', prefix: 'KA -', missingPart: 'SUR', fullWord: 'KASUR', options: ['SAR', 'SIR', 'SUR'] },
        ],
      },
    ],
  },
  {
    id: 'L4-B',
    code: 'NSTD-L4-B',
    levelId: 4,
    sheetLetter: 'B',
    title: 'Pengurangan Bergambar & Urutan Angka 1–20',
    subtitle: 'Memahami konsep mengurangi jumlah benda dan melengkapi urutan angka.',
    topic: 'Berhitung & Angka',
    instruction: 'Hitung sisa benda setelah dikurangi, lalu lengkapi urutan angka 11–20.',
    estimatedMinutes: 20,
    sections: [
      {
        id: 'L4-B-S1',
        title: '1. Pengurangan Bergambar (1–10)',
        type: 'math',
        items: [
          { id: 'sub1', operator: '-', leftVal: 5, rightVal: 2, leftCount: 5, rightCount: 2, illustration: 'apel', answer: '3', options: ['2', '3', '4'] },
          { id: 'sub2', operator: '-', leftVal: 6, rightVal: 3, leftCount: 6, rightCount: 3, illustration: 'balon', answer: '3', options: ['2', '3', '4'] },
          { id: 'sub3', operator: '-', leftVal: 8, rightVal: 2, leftCount: 8, rightCount: 2, illustration: 'permen', answer: '6', options: ['5', '6', '7'] },
          { id: 'sub4', operator: '-', leftVal: 9, rightVal: 4, leftCount: 9, rightCount: 4, illustration: 'bintang', answer: '5', options: ['4', '5', '6'] },
        ],
      },
      {
        id: 'L4-B-S2',
        title: '2. Tebalkan Angka Belasan (11 - 15 - 20)',
        type: 'tracing',
        items: [
          { id: 'b11', symbol: '11', keyword: 'Sebelas', illustration: 'bintang', accentColor: '#D97706', guideNote: 'Satu dan satu' },
          { id: 'b14', symbol: '14', keyword: 'Empat Belas', illustration: 'bunga', accentColor: '#EC4899', guideNote: 'Satu dan empat' },
          { id: 'b17', symbol: '17', keyword: 'Tujuh Belas', illustration: 'roket', accentColor: '#0EA5E9', guideNote: 'Satu dan tujuh' },
          { id: 'b20', symbol: '20', keyword: 'Dua Puluh', illustration: 'koin', accentColor: '#16A34A', guideNote: 'Dua dan nol' },
        ],
      },
    ],
  },
  {
    id: 'L4-C',
    code: 'NSTD-L4-C',
    levelId: 4,
    sheetLetter: 'C',
    title: 'Logika Urutan & Pasangan Profesi / Tempat',
    subtitle: 'Melatih penalaran sebab-akibat dan urutan peristiwa sehari-hari.',
    topic: 'Logika & Kreativitas',
    instruction: 'Baca petunjuk bersama guru, lalu pilih jawaban yang paling tepat.',
    estimatedMinutes: 15,
    sections: [
      {
        id: 'L4-C-S1',
        title: '1. Soal Logika Anak Cerdas',
        type: 'choice_puzzle',
        items: [
          {
            id: 'lg1',
            question: 'Urutan bilangan setelah 12, 13, 14 adalah angka...',
            options: [
              { value: '15', label: '15' },
              { value: '16', label: '16' },
              { value: '11', label: '11' },
            ],
            answer: '15',
          },
          {
            id: 'lg2',
            question: 'Bintang dan bulan paling sering terlihat pada waktu...',
            visualSequence: [{ label: 'Bintang', illustration: 'bintang' }],
            options: [
              { value: 'malam', label: 'Malam Hari' },
              { value: 'siang', label: 'Siang Terik' },
              { value: 'pagi', label: 'Pagi Hari' },
            ],
            answer: 'malam',
          },
          {
            id: 'lg3',
            question: 'Kendaraan yang meluncur ke luar angkasa adalah...',
            options: [
              { value: 'mobil', label: 'Mobil', illustration: 'mobil' },
              { value: 'roket', label: 'Roket', illustration: 'roket' },
              { value: 'kuda', label: 'Kuda', illustration: 'kuda' },
            ],
            answer: 'roket',
          },
        ],
      },
    ],
  },

  // ================= LEVEL 5 =================
  {
    id: 'L5-A',
    code: 'NSTD-L5-A',
    levelId: 5,
    sheetLetter: 'A',
    title: 'Membaca & Menyusun Kalimat Pendek',
    subtitle: 'Berlatih membaca 3 kata menjadi kalimat bermakna dan menyalinnya rapi.',
    topic: 'Membaca & Menulis',
    instruction: 'Tebalkan kalimat pendek di bawah ini, lalu lengkapi kalimat sesuai gambar.',
    estimatedMinutes: 20,
    sections: [
      {
        id: 'L5-A-S1',
        title: '1. Tebalkan & Baca Kalimat Pendek',
        type: 'tracing',
        items: [
          { id: 'kal1', symbol: 'INI BOLA', keyword: 'Ini bola baru', illustration: 'bola', accentColor: '#9333EA', guideNote: 'Pisahkan spasi antar kata' },
          { id: 'kal2', symbol: 'SAYA BACA', keyword: 'Saya baca buku', illustration: 'buku', accentColor: '#3B82F6', guideNote: 'Baca dengan lancar' },
          { id: 'kal3', symbol: 'RUMAH SAYA', keyword: 'Rumah saya rapi', illustration: 'rumah', accentColor: '#EC4899', guideNote: 'Tulis huruf tegak rapi' },
        ],
      },
      {
        id: 'L5-A-S2',
        title: '2. Lengkapi Kalimat Berdasarkan Gambar',
        type: 'choice_puzzle',
        items: [
          {
            id: 'k_q1',
            question: 'Ibu membeli lima buah ... merah yang manis.',
            visualSequence: [{ label: 'Apel', illustration: 'apel' }],
            options: [
              { value: 'apel', label: 'Apel' },
              { value: 'ember', label: 'Ember' },
              { value: 'kasur', label: 'Kasur' },
            ],
            answer: 'apel',
          },
          {
            id: 'k_q2',
            question: 'Adik bermain ... di halaman rumah.',
            visualSequence: [{ label: 'Bola', illustration: 'bola' }],
            options: [
              { value: 'ikan', label: 'Ikan' },
              { value: 'bola', label: 'Bola' },
              { value: 'obat', label: 'Obat' },
            ],
            answer: 'bola',
          },
          {
            id: 'k_q3',
            question: 'Setiap malam aku tidur nyenyak di atas ...',
            visualSequence: [{ label: 'Kasur', illustration: 'kasur' }],
            options: [
              { value: 'kasur', label: 'Kasur' },
              { value: 'mobil', label: 'Mobil' },
              { value: 'roti', label: 'Roti' },
            ],
            answer: 'kasur',
          },
        ],
      },
    ],
  },
  {
    id: 'L5-B',
    code: 'NSTD-L5-B',
    levelId: 5,
    sheetLetter: 'B',
    title: 'Hitung Bilangan 1–20 & Perbandingan (<, =, >)',
    subtitle: 'Penjumlahan & pengurangan belasan serta membandingkan dua bilangan.',
    topic: 'Berhitung & Angka',
    instruction: 'Hitung hasil penjumlahan/pengurangan, lalu tentukan tanda lebih besar atau lebih kecil.',
    estimatedMinutes: 25,
    sections: [
      {
        id: 'L5-B-S1',
        title: '1. Operasi Hitung Bilangan 1–20',
        type: 'math',
        items: [
          { id: 'h1', operator: '+', leftVal: 10, rightVal: 4, answer: '14', options: ['13', '14', '15'] },
          { id: 'h2', operator: '+', leftVal: 12, rightVal: 5, answer: '17', options: ['16', '17', '18'] },
          { id: 'h3', operator: '-', leftVal: 15, rightVal: 5, answer: '10', options: ['9', '10', '11'] },
          { id: 'h4', operator: '-', leftVal: 18, rightVal: 6, answer: '12', options: ['11', '12', '13'] },
        ],
      },
      {
        id: 'L5-B-S2',
        title: '2. Bandingkan Dua Angka (< lebih kecil, = sama, > lebih besar)',
        type: 'math',
        items: [
          { id: 'cmp1', operator: 'cmp', leftVal: 14, rightVal: 9, answer: '>', options: ['<', '=', '>'] },
          { id: 'cmp2', operator: 'cmp', leftVal: 7, rightVal: 12, answer: '<', options: ['<', '=', '>'] },
          { id: 'cmp3', operator: 'cmp', leftVal: 11, rightVal: 11, answer: '=', options: ['<', '=', '>'] },
        ],
      },
    ],
  },
  {
    id: 'L5-C',
    code: 'NSTD-L5-C',
    levelId: 5,
    sheetLetter: 'C',
    title: 'Tebak Benda & Penalaran Cerita Bergambar',
    subtitle: 'Mengasah pemahaman bacaan petunjuk singkat dan kosa kata.',
    topic: 'Logika & Kreativitas',
    instruction: 'Baca ciri-ciri benda berikut, lalu pilih gambar yang paling cocok.',
    estimatedMinutes: 15,
    sections: [
      {
        id: 'L5-C-S1',
        title: '1. Aku Siapa? (Tebak Ciri Benda)',
        type: 'choice_puzzle',
        items: [
          {
            id: 'tb1',
            question: 'Aku berbentuk bundar, ada jarum pendek & panjang, gunaku menunjukkan waktu. Aku adalah...',
            options: [
              { value: 'jam', label: 'Jam Dinding', illustration: 'jam' },
              { value: 'koin', label: 'Uang Koin', illustration: 'koin' },
              { value: 'bola', label: 'Bola', illustration: 'bola' },
            ],
            answer: 'jam',
          },
          {
            id: 'tb2',
            question: 'Aku punya sayap indah warna-warni dan suka hinggap di atas bunga. Aku adalah...',
            options: [
              { value: 'bebek', label: 'Bebek', illustration: 'bebek' },
              { value: 'kupu', label: 'Kupu-Kupu', illustration: 'kupu' },
              { value: 'ikan', label: 'Ikan', illustration: 'ikan' },
            ],
            answer: 'kupu',
          },
          {
            id: 'tb3',
            question: 'Aku berbunyi "Meong", punya kumis, dan suka bermain bola benang. Aku adalah...',
            options: [
              { value: 'kucing', label: 'Kucing', illustration: 'kucing' },
              { value: 'kuda', label: 'Kuda', illustration: 'kuda' },
              { value: 'ular', label: 'Ular', illustration: 'ular' },
            ],
            answer: 'kucing',
          },
        ],
      },
    ],
  },

  // ================= LEVEL 6 =================
  {
    id: 'L6-A',
    code: 'NSTD-L6-A',
    levelId: 6,
    sheetLetter: 'A',
    title: 'Pemahaman Bacaan Mini (Siap Masuk SD)',
    subtitle: 'Membaca paragraf pendek dengan lancar dan menjawab pertanyaan isi cerita.',
    topic: 'Membaca & Menulis',
    instruction: 'Baca cerita singkat di dalam kotak dengan saksama, lalu jawab pertanyaannya.',
    estimatedMinutes: 25,
    sections: [
      {
        id: 'L6-A-S1',
        title: '1. Baca Cerita & Jawab Pertanyaan',
        type: 'reading',
        passage: {
          title: 'Pagi Ceria Rara di Kebun',
          illustration: 'bunga',
          lines: [
            'Hari Minggu pagi, Rara pergi ke kebun bersama Ibu.',
            'Di kebun ada tiga kupu-kupu biru dan lima bunga mawar merah muda.',
            'Rara membawa keranjang kecil berisi roti dan empat buah apel manis.',
            'Rara senang sekali bisa belajar sambil menikmati udara pagi yang segar.',
          ],
          questions: [
            {
              id: 'rq1',
              question: 'Dengan siapa Rara pergi ke kebun pada hari Minggu?',
              options: ['Bersama Ibu', 'Bersama Kakak', 'Sendirian'],
              answer: 'Bersama Ibu',
            },
            {
              id: 'rq2',
              question: 'Berapa jumlah kupu-kupu biru yang dilihat Rara?',
              options: ['Dua', 'Tiga', 'Lima'],
              answer: 'Tiga',
            },
            {
              id: 'rq3',
              question: 'Buah apa yang dibawa Rara di dalam keranjang?',
              options: ['Pisang', 'Jeruk', 'Apel manis'],
              answer: 'Apel manis',
            },
          ],
        },
      },
    ],
  },
  {
    id: 'L6-B',
    code: 'NSTD-L6-B',
    levelId: 6,
    sheetLetter: 'B',
    title: 'Soal Cerita Hitung Campuran & Mengenal Jam',
    subtitle: 'Memecahkan soal cerita penjumlahan, pengurangan, dan membaca waktu jam tepat.',
    topic: 'Berhitung & Angka',
    instruction: 'Selesaikan setiap soal cerita dan perhatikan arah jarum jam pada gambar.',
    estimatedMinutes: 25,
    sections: [
      {
        id: 'L6-B-S1',
        title: '1. Soal Cerita Berhitung Campuran',
        type: 'math',
        items: [
          {
            id: 'sc1',
            promptText: 'Budi punya 8 pensil. Ibu memberi lagi 4 pensil. Berapa pensil Budi sekarang?',
            operator: '+',
            leftVal: 8,
            rightVal: 4,
            answer: '12',
            options: ['11', '12', '13'],
          },
          {
            id: 'sc2',
            promptText: 'Ada 14 balon di kelas. Sebanyak 5 balon meletus. Berapa balon yang masih ada?',
            operator: '-',
            leftVal: 14,
            rightVal: 5,
            answer: '9',
            options: ['8', '9', '10'],
          },
          {
            id: 'sc3',
            promptText: 'Siti membawa 7 permen dan Edo membawa 9 permen. Berapa jumlah semua permen?',
            operator: '+',
            leftVal: 7,
            rightVal: 9,
            answer: '16',
            options: ['15', '16', '17'],
          },
        ],
      },
      {
        id: 'L6-B-S2',
        title: '2. Mengenal Jam & Nilai Koin',
        type: 'choice_puzzle',
        items: [
          {
            id: 'jk1',
            question: 'Jarum panjang di angka 12 dan jarum pendek di angka 3 menunjukkan pukul...',
            visualSequence: [{ label: 'Jam 3', illustration: 'jam' }],
            options: [
              { value: '03.00', label: 'Pukul 03.00' },
              { value: '06.00', label: 'Pukul 06.00' },
              { value: '12.00', label: 'Pukul 12.00' },
            ],
            answer: '03.00',
          },
          {
            id: 'jk2',
            question: 'Benda bulat logam yang dipakai untuk membeli jajan atau menabung di celengan adalah...',
            visualSequence: [{ label: 'Koin', illustration: 'koin' }],
            options: [
              { value: 'koin', label: 'Uang Koin' },
              { value: 'buku', label: 'Buku Tulis' },
              { value: 'ember', label: 'Ember' },
            ],
            answer: 'koin',
          },
        ],
      },
    ],
  },
  {
    id: 'L6-C',
    code: 'NSTD-L6-C',
    levelId: 6,
    sheetLetter: 'C',
    title: 'Evaluasi Akhir Kelulusan RUANG NSTD',
    subtitle: 'Ujian terpadu membaca, menulis, berhitung, dan logika menuju Sertifikat Kelulusan.',
    topic: 'Evaluasi Terpadu',
    instruction: 'Kerjakan evaluasi akhir dengan teliti dan mandiri untuk meraih Sertifikat Kelulusan RUANG NSTD!',
    estimatedMinutes: 30,
    sections: [
      {
        id: 'L6-C-S1',
        title: '1. Tebalkan Janji Anak Hebat RUANG NSTD',
        type: 'tracing',
        items: [
          { id: 'ev1', symbol: 'CERDAS', keyword: 'Rajin Belajar', illustration: 'buku', accentColor: '#0EA5E9', guideNote: 'Tulis dengan rapi' },
          { id: 'ev2', symbol: 'MANDIRI', keyword: 'Percaya Diri', illustration: 'bintang', accentColor: '#F59E0B', guideNote: 'Kerjakan sendiri' },
          { id: 'ev3', symbol: 'SIAP SD', keyword: 'Lulus Level 6', illustration: 'roket', accentColor: '#E11D48', guideNote: 'Menuju jenjang SD' },
        ],
      },
      {
        id: 'L6-C-S2',
        title: '2. Hitung Cepat Akhir',
        type: 'math',
        items: [
          { id: 'ev_m1', operator: '+', leftVal: 11, rightVal: 8, answer: '19', options: ['18', '19', '20'] },
          { id: 'ev_m2', operator: '-', leftVal: 20, rightVal: 7, answer: '13', options: ['12', '13', '14'] },
        ],
      },
      {
        id: 'L6-C-S3',
        title: '3. Evaluasi Bahasa & Logika',
        type: 'choice_puzzle',
        items: [
          {
            id: 'ev_q1',
            question: 'Kata yang tepat untuk benda tempat kita tinggal bersama keluarga adalah...',
            visualSequence: [{ label: 'Rumah', illustration: 'rumah' }],
            options: [
              { value: 'rumah', label: 'RU-MAH' },
              { value: 'roti', label: 'RO-TI' },
              { value: 'roket', label: 'RO-KET' },
            ],
            answer: 'rumah',
          },
          {
            id: 'ev_q2',
            question: 'Angka di antara 17 dan 19 adalah...',
            options: [
              { value: '16', label: '16' },
              { value: '18', label: '18' },
              { value: '20', label: '20' },
            ],
            answer: '18',
          },
        ],
      },
    ],
  },
];

export const getLevelById = (levelId: number): LevelInfo => {
  return LEVELS.find((l) => l.id === levelId) || LEVELS[0];
};

export const getWorksheetsByLevel = (levelId: number): WorksheetData[] => {
  return WORKSHEETS.filter((w) => w.levelId === levelId);
};
