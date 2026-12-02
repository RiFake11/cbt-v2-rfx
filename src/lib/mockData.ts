import type {
  ExamPackageSummary,
  ExamScoreHistory,
  ProctorParticipantRow,
  Question,
  Stimulus,
} from "@/types/cbt";

export const SAMPLE_SCHEDULES: ExamPackageSummary[] = [
  {
    id: "sesi-1",
    title: "TKA Literasi & Numerasi Paket A",
    subject: "Literasi & Numerasi",
    dateLabel: "02 Des 2026",
    dayNumber: "02",
    monthShort: "Des",
    timeRange: "08:00 - 09:00",
    durationMinutes: 60,
    questionCount: 4,
    status: "Tersedia",
  },
  {
    id: "sesi-2",
    title: "TKA Ilmu Pengetahuan Alam",
    subject: "IPA Dasar",
    dateLabel: "03 Des 2026",
    dayNumber: "03",
    monthShort: "Des",
    timeRange: "08:00 - 09:00",
    durationMinutes: 60,
    questionCount: 20,
    status: "Belum Dibuka",
  },
];

export const SAMPLE_SCORE_HISTORY: ExamScoreHistory[] = [
  {
    id: "hist-1",
    examTitle: "Latihan TKA Literasi 1",
    dateLabel: "25 Nov 2026",
    score: 88,
    canViewDetail: true,
  },
  {
    id: "hist-2",
    examTitle: "Latihan TKA Numerasi 1",
    dateLabel: "18 Nov 2026",
    score: null,
    canViewDetail: false,
  },
];

export const SAMPLE_STIMULI: Record<string, Stimulus> = {
  "stim-1": {
    id: "stim-1",
    label: "Bacaan",
    title: "Kebun Sayur Kelas 5A",
    content:
      "Siswa kelas 5A menanam bayam dan kangkung di halaman sekolah setiap hari Selasa dan Jumat. Pada minggu pertama, tinggi tanaman bayam rata-rata 4 cm. Setelah disiram teratur selama tiga minggu, tanaman bayam siap dipanen saat tingginya mencapai 18 cm. Hasil panen tersebut dibagikan kepada warga sekolah dan sebagian dijual di koperasi siswa seharga Rp2.500 per ikat.",
  },
  "stim-2": {
    id: "stim-2",
    label: "Tabel Data",
    title: "Alat Ukur Sederhana di Kelas",
    content:
      "Dalam kegiatan praktikum IPA, siswa menggunakan beberapa alat ukur yang berbeda untuk mengukur panjang buku, massa buah apel, dan waktu lari teman sekelas.",
  },
};

export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: "q-1",
    number: 1,
    type: "PG",
    stimulusId: "stim-1",
    prompt:
      "Berdasarkan bacaan Kebun Sayur Kelas 5A, berapa harga satu ikat sayur hasil panen yang dijual di koperasi siswa?",
    options: [
      { id: "A", text: "Rp1.500" },
      { id: "B", text: "Rp2.000" },
      { id: "C", text: "Rp2.500" },
      { id: "D", text: "Rp3.000" },
      { id: "E", text: "Rp3.500" },
    ],
    answerKey: "C",
  },
  {
    id: "q-2",
    number: 2,
    type: "PGK",
    stimulusId: "stim-1",
    prompt:
      "Manakah pernyataan berikut yang sesuai dengan kegiatan siswa kelas 5A pada bacaan tersebut? (Pilih lebih dari satu)",
    options: [
      { id: "A", text: "Siswa merawat tanaman setiap hari Selasa dan Jumat." },
      { id: "B", text: "Tanaman bayam dipanen saat tingginya mencapai 18 cm." },
      { id: "C", text: "Seluruh hasil panen dibuang karena layu." },
      { id: "D", text: "Sebagian hasil panen dijual di koperasi siswa." },
    ],
    answerKey: ["A", "B", "D"],
  },
  {
    id: "q-3",
    number: 3,
    type: "BS",
    stimulusId: "stim-1",
    prompt:
      "Tentukan apakah setiap pernyataan berikut Benar atau Salah berdasarkan isi bacaan.",
    trueLabel: "Benar",
    falseLabel: "Salah",
    statements: [
      {
        id: "s1",
        text: "Pada minggu pertama, tinggi tanaman bayam rata-rata 4 cm.",
      },
      {
        id: "s2",
        text: "Tanaman bayam disiram hanya satu kali dalam sebulan.",
      },
      {
        id: "s3",
        text: "Koperasi siswa ikut menjual sebagian hasil panen.",
      },
    ],
    answerKey: ["B", "S", "B"],
  },
  {
    id: "q-4",
    number: 4,
    type: "MATCHING",
    stimulusId: "stim-2",
    prompt:
      "Pasangkan kegiatan pengukuran di sebelah kiri dengan alat ukur yang tepat di sebelah kanan.",
    premises: [
      { id: "1", text: "Mengukur panjang buku tulis" },
      { id: "2", text: "Mengukur massa buah apel" },
      { id: "3", text: "Mengukur waktu lari teman" },
    ],
    responses: [
      { id: "A", text: "Timbangan" },
      { id: "B", text: "Stopwatch" },
      { id: "C", text: "Penggaris" },
    ],
    answerKey: { "1": "C", "2": "A", "3": "B" },
  },
];

export const SAMPLE_PROCTOR_ROWS: ProctorParticipantRow[] = [
  {
    id: "p-1",
    name: "Aisyah Putri",
    classRoom: "5A",
    status: "Sedang Mengerjakan",
    answeredCount: 3,
    totalQuestions: 4,
    activeQuestionNumber: 4,
    remainingMinutes: 42,
    isOnline: true,
    violationCount: 0,
  },
  {
    id: "p-2",
    name: "Budi Santoso",
    classRoom: "5A",
    status: "Terkunci",
    answeredCount: 2,
    totalQuestions: 4,
    activeQuestionNumber: 2,
    remainingMinutes: 42,
    isOnline: true,
    violationCount: 3,
  },
  {
    id: "p-3",
    name: "Citra Lestari",
    classRoom: "5A",
    status: "Selesai",
    answeredCount: 4,
    totalQuestions: 4,
    activeQuestionNumber: null,
    remainingMinutes: 0,
    isOnline: false,
    violationCount: 0,
  },
  {
    id: "p-4",
    name: "Dimas Pratama",
    classRoom: "5A",
    status: "Belum Login",
    answeredCount: 0,
    totalQuestions: 4,
    activeQuestionNumber: null,
    remainingMinutes: 60,
    isOnline: false,
    violationCount: 0,
  },
];
