import { useEffect, useMemo, useState } from 'react'

type Tab = 'home' | 'learn' | 'map' | 'games' | 'wardrobe' | 'profile'
type PetStats = { hunger: number; happiness: number; energy: number; cleanliness: number }
type SaveState = {
  xp: number; coins: number; completedLevels: number[]; completedTopics: string[];
  pet: PetStats; equipped: string; owned: string[]; streak: number; lastDate: string;
  lessonsDone: number; correctAnswers: number; attempts: number;
}
type QType = 'multiple' | 'picture' | 'drag' | 'listening' | 'speaking' | 'fill' | 'arrange' | 'translate' | 'boolean' | 'memory' | 'dialogue' | 'pronunciation' | 'wordsearch' | 'sentence' | 'describe'
type Question = {
  id: number; type: QType; label: string; prompt: string; answer: string;
  options?: string[]; arabic?: string; translit?: string; emoji?: string;
  hint?: string; explain?: string; words?: string[];
}
type Vocab = { ar: string; latin: string; id: string; emoji: string; example: string }
type Topic = { id: string; title: string; ar: string; subtitle: string; emoji: string; level: string; color: string; objective: string; vocab: Vocab[]; dialogue: [string, string][] }

const STORAGE_KEY = 'arabic-pet-adventure-save-v1'
const initialSave: SaveState = {
  xp: 120, coins: 120, completedLevels: [], completedTopics: [],
  pet: { hunger: 72, happiness: 86, energy: 78, cleanliness: 82 },
  equipped: 'scarf', owned: ['scarf'], streak: 1, lastDate: '',
  lessonsDone: 0, correctAnswers: 0, attempts: 0,
}

const topics: Topic[] = [
  { id: 'huruf', title: 'Huruf Hijaiyah', ar: 'الْحُرُوفُ الْهِجَائِيَّةُ', subtitle: 'Kenali huruf dan bunyinya', emoji: '🔤', level: 'Pemula', color: 'lavender', objective: 'Mengenali bentuk, nama, dan bunyi huruf hijaiyah serta membedakan beberapa huruf yang mirip.', vocab: [
    { ar: 'أَلِفٌ', latin: 'Alif', id: 'Huruf alif', emoji: '🅰️', example: 'أَسَدٌ — singa' }, { ar: 'بَاءٌ', latin: 'Ba', id: 'Huruf ba', emoji: '🅱️', example: 'بَيْتٌ — rumah' }, { ar: 'تَاءٌ', latin: 'Ta', id: 'Huruf ta', emoji: '🔠', example: 'تُفَّاحٌ — apel' }, { ar: 'ثَاءٌ', latin: 'Tsa', id: 'Huruf tsa', emoji: '✨', example: 'ثَوْبٌ — pakaian' }] , dialogue: [['مِيمُو: مَا هَذَا؟', 'MIMO: Apa ini?'], ['أَنَا: هَذَا حَرْفُ الْبَاءِ.', 'Saya: Ini huruf ba.']] },
  { id: 'taaruf', title: 'Perkenalan', ar: 'التَّعَارُفُ', subtitle: 'Menyapa dan memperkenalkan diri', emoji: '👋', level: 'Pemula', color: 'peach', objective: 'Menggunakan salam, menanyakan nama, dan memperkenalkan diri dengan kalimat sederhana.', vocab: [
    { ar: 'السَّلَامُ عَلَيْكُمْ', latin: 'As-salāmu ‘alaikum', id: 'Semoga keselamatan atasmu', emoji: '🤝', example: 'السَّلَامُ عَلَيْكُمْ يَا صَدِيقِيْ.' }, { ar: 'اِسْمٌ', latin: 'Ismun', id: 'Nama', emoji: '🏷️', example: 'اِسْمِيْ عَلِيٌّ.' }, { ar: 'طَالِبٌ', latin: 'Thālibun', id: 'Siswa laki-laki', emoji: '🎒', example: 'أَنَا طَالِبٌ.' }, { ar: 'صَدِيْقٌ', latin: 'Shadīqun', id: 'Teman', emoji: '🧑‍🤝‍🧑', example: 'هُوَ صَدِيْقِيْ.' }], dialogue: [['مِيمُو: مَا اسْمُكَ؟', 'MIMO: Siapa namamu?'], ['أَنَا: اِسْمِيْ أَحْمَدُ.', 'Saya: Nama saya Ahmad.']] },
  { id: 'keluarga', title: 'Keluarga', ar: 'الْأُسْرَةُ', subtitle: 'Mengenal anggota keluarga', emoji: '👨‍👩‍👧‍👦', level: 'Pemula', color: 'mint', objective: 'Menyebutkan anggota keluarga dan membuat kalimat sederhana tentang keluarga.', vocab: [
    { ar: 'أَبٌ', latin: 'Abun', id: 'Ayah', emoji: '👨', example: 'هَذَا أَبِيْ.' }, { ar: 'أُمٌّ', latin: 'Ummun', id: 'Ibu', emoji: '👩', example: 'هَذِهِ أُمِّيْ.' }, { ar: 'أَخٌ', latin: 'Akhun', id: 'Saudara laki-laki', emoji: '👦', example: 'لِيْ أَخٌ وَاحِدٌ.' }, { ar: 'أُخْتٌ', latin: 'Ukhtun', id: 'Saudara perempuan', emoji: '👧', example: 'هِيَ أُخْتِيْ.' }], dialogue: [['مِيمُو: مَنْ هَذِهِ؟', 'MIMO: Siapa ini?'], ['أَنَا: هَذِهِ أُمِّيْ.', 'Saya: Ini ibu saya.']] },
  { id: 'sekolah', title: 'Sekolah', ar: 'الْمَدْرَسَةُ', subtitle: 'Benda dan tempat di sekolah', emoji: '🏫', level: 'Pemula', color: 'blue', objective: 'Mengidentifikasi benda di kelas dan menyebutkan tempat serta aktivitas di sekolah.', vocab: [
    { ar: 'كِتَابٌ', latin: 'Kitābun', id: 'Buku', emoji: '📘', example: 'هَذَا كِتَابٌ جَدِيْدٌ.' }, { ar: 'قَلَمٌ', latin: 'Qalamun', id: 'Pena', emoji: '🖊️', example: 'عِنْدِيْ قَلَمٌ.' }, { ar: 'مَدْرَسَةٌ', latin: 'Madrasatun', id: 'Sekolah', emoji: '🏫', example: 'مَدْرَسَتِيْ كَبِيْرَةٌ.' }, { ar: 'مُعَلِّمٌ', latin: 'Mu‘allimun', id: 'Guru laki-laki', emoji: '👨‍🏫', example: 'الْمُعَلِّمُ فِي الْفَصْلِ.' }], dialogue: [['مِيمُو: أَيْنَ الْكِتَابُ؟', 'MIMO: Di mana buku itu?'], ['أَنَا: الْكِتَابُ عَلَى الْمَكْتَبِ.', 'Saya: Buku ada di atas meja.']] },
  { id: 'rumah', title: 'Rumah', ar: 'الْمَنْزِلُ', subtitle: 'Ruangan dan benda di rumah', emoji: '🏡', level: 'Pemula', color: 'peach', objective: 'Menyebutkan ruangan dan perabot rumah serta menggunakan kata tunjuk.', vocab: [
    { ar: 'بَيْتٌ', latin: 'Baitun', id: 'Rumah', emoji: '🏠', example: 'بَيْتِيْ جَمِيْلٌ.' }, { ar: 'غُرْفَةٌ', latin: 'Ghurfatun', id: 'Kamar', emoji: '🛏️', example: 'غُرْفَتِيْ نَظِيْفَةٌ.' }, { ar: 'مَطْبَخٌ', latin: 'Mathbakhun', id: 'Dapur', emoji: '🍳', example: 'أُمِّيْ فِي الْمَطْبَخِ.' }, { ar: 'بَابٌ', latin: 'Bābun', id: 'Pintu', emoji: '🚪', example: 'الْبَابُ مَفْتُوْحٌ.' }], dialogue: [['مِيمُو: أَيْنَ أُمُّكَ؟', 'MIMO: Di mana ibumu?'], ['أَنَا: هِيَ فِي الْمَطْبَخِ.', 'Saya: Dia ada di dapur.']] },
  { id: 'fasilitas', title: 'Fasilitas Umum', ar: 'الْمَرَافِقُ الْعَامَّةُ', subtitle: 'Tempat yang ada di sekitar kita', emoji: '🏥', level: 'Dasar', color: 'mint', objective: 'Mengenali fasilitas umum dan bertanya arah atau lokasi.', vocab: [
    { ar: 'مَسْجِدٌ', latin: 'Masjidun', id: 'Masjid', emoji: '🕌', example: 'أَذْهَبُ إِلَى الْمَسْجِدِ.' }, { ar: 'مُسْتَشْفًى', latin: 'Mustasyfan', id: 'Rumah sakit', emoji: '🏥', example: 'الْمُسْتَشْفَى قَرِيْبٌ.' }, { ar: 'مَكْتَبَةٌ', latin: 'Maktabatun', id: 'Perpustakaan', emoji: '📚', example: 'أَقْرَأُ فِي الْمَكْتَبَةِ.' }, { ar: 'سُوْقٌ', latin: 'Sūqun', id: 'Pasar', emoji: '🛍️', example: 'أَبِيْ فِي السُّوْقِ.' }], dialogue: [['مِيمُو: أَيْنَ الْمَسْجِدُ؟', 'MIMO: Di mana masjid?'], ['أَنَا: الْمَسْجِدُ أَمَامَ الْمَدْرَسَةِ.', 'Saya: Masjid di depan sekolah.']] },
  { id: 'hobi', title: 'Hobi', ar: 'الْهِوَايَةُ', subtitle: 'Menceritakan kegiatan favorit', emoji: '⚽', level: 'Dasar', color: 'blue', objective: 'Mengungkapkan hobi dan kegiatan yang disukai menggunakan kata kerja sederhana.', vocab: [
    { ar: 'قِرَاءَةٌ', latin: 'Qirā’atun', id: 'Membaca', emoji: '📖', example: 'هِوَايَتِيْ الْقِرَاءَةُ.' }, { ar: 'كِتَابَةٌ', latin: 'Kitābatun', id: 'Menulis', emoji: '✍️', example: 'أُحِبُّ الْكِتَابَةَ.' }, { ar: 'رِيَاضَةٌ', latin: 'Riyādhah', id: 'Olahraga', emoji: '🏃', example: 'أُمَارِسُ الرِّيَاضَةَ.' }, { ar: 'رَسْمٌ', latin: 'Rasmun', id: 'Menggambar', emoji: '🎨', example: 'أُحِبُّ الرَّسْمَ.' }], dialogue: [['مِيمُو: مَا هِوَايَتُكَ؟', 'MIMO: Apa hobimu?'], ['أَنَا: هِوَايَتِيْ كُرَةُ الْقَدَمِ.', 'Saya: Hobiku sepak bola.']] },
  { id: 'makanan', title: 'Makanan & Minuman', ar: 'الطَّعَامُ وَالشَّرَابُ', subtitle: 'Kosakata makanan sehari-hari', emoji: '🍎', level: 'Dasar', color: 'peach', objective: 'Menyebutkan makanan dan minuman serta menyampaikan kesukaan.', vocab: [
    { ar: 'تُفَّاحٌ', latin: 'Tuffāhun', id: 'Apel', emoji: '🍎', example: 'أُحِبُّ التُّفَّاحَ.' }, { ar: 'مَاءٌ', latin: 'Mā’un', id: 'Air', emoji: '💧', example: 'أَشْرَبُ الْمَاءَ.' }, { ar: 'خُبْزٌ', latin: 'Khubzun', id: 'Roti', emoji: '🍞', example: 'آكُلُ الْخُبْزَ.' }, { ar: 'حَلِيْبٌ', latin: 'Halībun', id: 'Susu', emoji: '🥛', example: 'أَشْرَبُ الْحَلِيْبَ.' }], dialogue: [['مِيمُو: مَاذَا تُحِبُّ؟', 'MIMO: Apa yang kamu suka?'], ['أَنَا: أُحِبُّ التُّفَّاحَ.', 'Saya: Saya suka apel.']] },
  { id: 'waktu', title: 'Jam & Waktu', ar: 'السَّاعَةُ وَالْوَقْتُ', subtitle: 'Menyebutkan waktu dan hari', emoji: '⏰', level: 'Dasar', color: 'lavender', objective: 'Menyebutkan waktu, hari, dan kegiatan berdasarkan waktu.', vocab: [
    { ar: 'سَاعَةٌ', latin: 'Sā‘atun', id: 'Jam', emoji: '🕒', example: 'هَذِهِ سَاعَةٌ.' }, { ar: 'صَبَاحٌ', latin: 'Shabāhun', id: 'Pagi', emoji: '🌅', example: 'أَسْتَيْقِظُ صَبَاحًا.' }, { ar: 'مَسَاءٌ', latin: 'Masā’un', id: 'Sore/malam', emoji: '🌙', example: 'أَدْرُسُ مَسَاءً.' }, { ar: 'يَوْمٌ', latin: 'Yaumun', id: 'Hari', emoji: '📅', example: 'الْيَوْمُ يَوْمُ الْأَحَدِ.' }], dialogue: [['مِيمُو: كَمِ السَّاعَةُ؟', 'MIMO: Jam berapa sekarang?'], ['أَنَا: السَّاعَةُ السَّابِعَةُ.', 'Saya: Sekarang pukul tujuh.']] },
  { id: 'profesi', title: 'Profesi', ar: 'الْمِهْنَةُ', subtitle: 'Mengenal berbagai pekerjaan', emoji: '👩‍⚕️', level: 'Menengah', color: 'mint', objective: 'Menyebutkan profesi dan menjelaskan pekerjaan seseorang.', vocab: [
    { ar: 'طَبِيْبٌ', latin: 'Thabībun', id: 'Dokter', emoji: '🧑‍⚕️', example: 'أَبِيْ طَبِيْبٌ.' }, { ar: 'مُهَنْدِسٌ', latin: 'Muhandisun', id: 'Insinyur', emoji: '👷', example: 'هُوَ مُهَنْدِسٌ.' }, { ar: 'مُعَلِّمَةٌ', latin: 'Mu‘allimatun', id: 'Guru perempuan', emoji: '👩‍🏫', example: 'أُمِّيْ مُعَلِّمَةٌ.' }, { ar: 'مُزَارِعٌ', latin: 'Muzāri‘un', id: 'Petani', emoji: '👨‍🌾', example: 'الْمُزَارِعُ فِي الْحَقْلِ.' }], dialogue: [['مِيمُو: مَاذَا يَعْمَلُ أَبُوْكَ؟', 'MIMO: Apa pekerjaan ayahmu?'], ['أَنَا: أَبِيْ طَبِيْبٌ.', 'Saya: Ayah saya dokter.']] },
  { id: 'kesehatan', title: 'Kesehatan', ar: 'الصِّحَّةُ', subtitle: 'Tubuh dan kebiasaan sehat', emoji: '🩺', level: 'Menengah', color: 'blue', objective: 'Mengenali anggota tubuh dan mengungkapkan kondisi kesehatan sederhana.', vocab: [
    { ar: 'رَأْسٌ', latin: 'Ra’sun', id: 'Kepala', emoji: '🙂', example: 'رَأْسِيْ يُؤْلِمُنِيْ.' }, { ar: 'يَدٌ', latin: 'Yadun', id: 'Tangan', emoji: '✋', example: 'أَغْسِلُ يَدِيْ.' }, { ar: 'عَيْنٌ', latin: '‘Ainun', id: 'Mata', emoji: '👁️', example: 'لِيْ عَيْنَانِ.' }, { ar: 'دَوَاءٌ', latin: 'Dawā’un', id: 'Obat', emoji: '💊', example: 'أَتَنَاوَلُ الدَّوَاءَ.' }], dialogue: [['مِيمُو: مَا بِكَ؟', 'MIMO: Apa yang terjadi denganmu?'], ['أَنَا: رَأْسِيْ يُؤْلِمُنِيْ.', 'Saya: Kepala saya sakit.']] },
  { id: 'perjalanan', title: 'Perjalanan', ar: 'السَّفَرُ', subtitle: 'Bepergian dan bertanya arah', emoji: '🧳', level: 'Menengah', color: 'peach', objective: 'Menggunakan kosakata perjalanan dan ungkapan sederhana saat bepergian.', vocab: [
    { ar: 'مَطَارٌ', latin: 'Mathārun', id: 'Bandara', emoji: '🛫', example: 'أَذْهَبُ إِلَى الْمَطَارِ.' }, { ar: 'حَقِيْبَةٌ', latin: 'Haqībatun', id: 'Tas', emoji: '🧳', example: 'هَذِهِ حَقِيْبَتِيْ.' }, { ar: 'فُنْدُقٌ', latin: 'Funduqun', id: 'Hotel', emoji: '🏨', example: 'الْفُنْدُقُ كَبِيْرٌ.' }, { ar: 'تَذْكِرَةٌ', latin: 'Tadzkiratun', id: 'Tiket', emoji: '🎫', example: 'عِنْدِيْ تَذْكِرَةٌ.' }], dialogue: [['مِيمُو: إِلَى أَيْنَ تَذْهَبُ؟', 'MIMO: Ke mana kamu pergi?'], ['أَنَا: أَذْهَبُ إِلَى جَاكَرْتَا.', 'Saya: Saya pergi ke Jakarta.']] },
  { id: 'harian', title: 'Aktivitas Harian', ar: 'الْأَنْشِطَةُ الْيَوْمِيَّةُ', subtitle: 'Menceritakan rutinitas', emoji: '🌞', level: 'Menengah', color: 'lavender', objective: 'Menceritakan rutinitas harian menggunakan kata kerja dan keterangan waktu.', vocab: [
    { ar: 'أَسْتَيْقِظُ', latin: 'Astaiqizhu', id: 'Saya bangun', emoji: '⏰', example: 'أَسْتَيْقِظُ فِي الصَّبَاحِ.' }, { ar: 'أَذْهَبُ', latin: 'Adzhabu', id: 'Saya pergi', emoji: '🚶', example: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ.' }, { ar: 'أَدْرُسُ', latin: 'Adrusu', id: 'Saya belajar', emoji: '📚', example: 'أَدْرُسُ اللُّغَةَ الْعَرَبِيَّةَ.' }, { ar: 'أَنَامُ', latin: 'Anāmu', id: 'Saya tidur', emoji: '😴', example: 'أَنَامُ فِي اللَّيْلِ.' }], dialogue: [['مِيمُو: مَتَى تَدْرُسُ؟', 'MIMO: Kapan kamu belajar?'], ['أَنَا: أَدْرُسُ فِي الْمَسَاءِ.', 'Saya: Saya belajar pada sore hari.']] },
  { id: 'tempat', title: 'Tempat-tempat', ar: 'الْأَمَاكِنُ', subtitle: 'Posisi dan lokasi', emoji: '🗺️', level: 'Menengah', color: 'mint', objective: 'Menjelaskan lokasi dengan kosakata tempat dan kata depan sederhana.', vocab: [
    { ar: 'أَمَامَ', latin: 'Amāma', id: 'Di depan', emoji: '➡️', example: 'الْمَدْرَسَةُ أَمَامَ الْبَيْتِ.' }, { ar: 'خَلْفَ', latin: 'Khalfa', id: 'Di belakang', emoji: '⬅️', example: 'الْحَدِيْقَةُ خَلْفَ الْبَيْتِ.' }, { ar: 'بَيْنَ', latin: 'Baina', id: 'Di antara', emoji: '↔️', example: 'الْمَكْتَبَةُ بَيْنَ الْمَدْرَسَةِ وَالْمَسْجِدِ.' }, { ar: 'قَرِيْبٌ', latin: 'Qarībun', id: 'Dekat', emoji: '📍', example: 'الْمَسْجِدُ قَرِيْبٌ.' }], dialogue: [['مِيمُو: أَيْنَ الْمَكْتَبَةُ؟', 'MIMO: Di mana perpustakaan?'], ['أَنَا: هِيَ قَرِيْبَةٌ مِنَ الْمَدْرَسَةِ.', 'Saya: Letaknya dekat sekolah.']] },
  { id: 'transportasi', title: 'Transportasi', ar: 'الْمُوَاصَلَاتُ', subtitle: 'Kendaraan dan cara bepergian', emoji: '🚌', level: 'Menengah', color: 'blue', objective: 'Menyebutkan alat transportasi dan menjelaskan cara pergi ke suatu tempat.', vocab: [
    { ar: 'سَيَّارَةٌ', latin: 'Sayyāratun', id: 'Mobil', emoji: '🚗', example: 'أَذْهَبُ بِالسَّيَّارَةِ.' }, { ar: 'حَافِلَةٌ', latin: 'Hāfilatun', id: 'Bus', emoji: '🚌', example: 'أَرْكَبُ الْحَافِلَةَ.' }, { ar: 'دَرَّاجَةٌ', latin: 'Darrājatun', id: 'Sepeda', emoji: '🚲', example: 'هَذِهِ دَرَّاجَةٌ.' }, { ar: 'قِطَارٌ', latin: 'Qithārun', id: 'Kereta', emoji: '🚆', example: 'الْقِطَارُ سَرِيْعٌ.' }], dialogue: [['مِيمُو: كَيْفَ تَذْهَبُ إِلَى الْمَدْرَسَةِ؟', 'MIMO: Bagaimana kamu pergi ke sekolah?'], ['أَنَا: أَذْهَبُ بِالْحَافِلَةِ.', 'Saya: Saya pergi naik bus.']] },
]

const questionBank: Question[] = [
  { id: 1, type: 'multiple', label: 'Pilihan Ganda', prompt: 'Apa arti kata كِتَابٌ?', arabic: 'كِتَابٌ', answer: 'Buku', options: ['Meja', 'Buku', 'Pintu', 'Kursi'], hint: 'Benda ini digunakan untuk membaca.', explain: 'كِتَابٌ (kitābun) berarti buku.' },
  { id: 2, type: 'picture', label: 'Cocokkan Gambar', prompt: 'Pilih kosakata Bahasa Arab untuk gambar ini.', emoji: '🍎', answer: 'تُفَّاحٌ', options: ['مَاءٌ', 'تُفَّاحٌ', 'خُبْزٌ', 'حَلِيْبٌ'], hint: 'Buah berwarna merah atau hijau.', explain: 'تُفَّاحٌ (tuffāhun) berarti apel.' },
  { id: 3, type: 'drag', label: 'Seret Kata', prompt: 'Seret kata yang tepat ke kotak arti “Ayah”.', answer: 'أَبٌ', options: ['أُمٌّ', 'أَبٌ', 'أَخٌ', 'أُخْتٌ'], hint: 'Dia adalah orang tua laki-laki.', explain: 'أَبٌ (abun) berarti ayah.' },
  { id: 4, type: 'listening', label: 'Menyimak', prompt: 'Dengarkan kata yang diucapkan MIMO, lalu pilih artinya.', arabic: 'مَاءٌ', answer: 'Air', options: ['Susu', 'Air', 'Roti', 'Apel'], hint: 'Kita meminumnya setiap hari.', explain: 'مَاءٌ (mā’un) berarti air.' },
  { id: 5, type: 'speaking', label: 'Berbicara', prompt: 'Ucapkan kata Bahasa Arab berikut menggunakan mikrofon atau ketik jawabanmu.', arabic: 'مَدْرَسَةٌ', translit: 'Madrasatun', answer: 'madrasatun', hint: 'Artinya tempat untuk belajar.', explain: 'مَدْرَسَةٌ dibaca madrasatun, artinya sekolah. Jika mikrofon tidak tersedia, kamu dapat mengetik transliterasinya.' },
  { id: 6, type: 'fill', label: 'Lengkapi Kalimat', prompt: 'Lengkapi kalimat: أَنَا أَشْرَبُ ____ (Saya minum air).', answer: 'الْمَاءَ', options: ['الْمَاءَ', 'الْكِتَابَ', 'الْقَلَمَ'], hint: 'Sesuatu yang diminum.', explain: 'أَشْرَبُ الْمَاءَ berarti saya minum air.' },
  { id: 7, type: 'arrange', label: 'Susun Kalimat', prompt: 'Susun kata berikut menjadi kalimat yang benar: “Saya siswa”.', answer: 'أَنَا طَالِبٌ', words: ['طَالِبٌ', 'أَنَا'], hint: 'Awali dengan kata أَنَا (saya).', explain: 'أَنَا طَالِبٌ berarti saya seorang siswa laki-laki.' },
  { id: 8, type: 'translate', label: 'Terjemahan', prompt: 'Terjemahkan ke Bahasa Arab: “Ini rumah”.', answer: 'هَذَا بَيْتٌ', hint: 'Gunakan هَذَا untuk “ini” (benda mudzakkar).', explain: 'هَذَا بَيْتٌ berarti ini rumah.' },
  { id: 9, type: 'boolean', label: 'Benar atau Salah', prompt: 'Pernyataan: أُمٌّ berarti “Ibu”. Apakah benar?', answer: 'Benar', options: ['Benar', 'Salah'], hint: 'Kata ini adalah panggilan untuk orang tua perempuan.', explain: 'Benar. أُمٌّ (ummun) berarti ibu.' },
  { id: 10, type: 'memory', label: 'Kartu Memori', prompt: 'Cocokkan semua pasangan kosakata Arab dan artinya.', answer: 'matched', hint: 'Balik dua kartu untuk menemukan pasangan.', explain: 'Latihan memori membantu menguatkan ingatan kosakata.' },
  { id: 11, type: 'dialogue', label: 'Lengkapi Hiwar', prompt: 'MIMO bertanya: مَا اسْمُكَ؟ (Siapa namamu?) Pilih jawaban yang tepat.', answer: 'اِسْمِيْ عَلِيٌّ', options: ['أَنَا بِخَيْرٍ', 'اِسْمِيْ عَلِيٌّ', 'إِلَى اللِّقَاءِ'], hint: 'Jawaban dimulai dengan اِسْمِيْ (nama saya).', explain: 'اِسْمِيْ عَلِيٌّ berarti nama saya Ali.' },
  { id: 12, type: 'pronunciation', label: 'Kenali Bunyi', prompt: 'Dengarkan pengucapan lalu pilih kata yang sesuai.', arabic: 'قَلَمٌ', answer: 'قَلَمٌ', options: ['قَلَمٌ', 'كِتَابٌ', 'بَابٌ', 'بَيْتٌ'], hint: 'Benda ini digunakan untuk menulis.', explain: 'قَلَمٌ (qalamun) berarti pena.' },
  { id: 13, type: 'wordsearch', label: 'Cari Kata', prompt: 'Rangkai huruf yang tersedia menjadi kata Arab untuk “rumah”.', answer: 'بَيْتٌ', words: ['بَ', 'يْ', 'تٌ', 'مَ', 'سْ'], hint: 'Terdiri dari huruf ba, ya, dan ta.', explain: 'بَيْتٌ (baitun) berarti rumah.' },
  { id: 14, type: 'sentence', label: 'Pasangkan Kalimat', prompt: 'Pasangkan kalimat Arab dengan terjemahan yang sesuai.', answer: 'هَذَا أَبِيْ|Ini ayah saya', options: ['هَذَا أَبِيْ', 'هَذِهِ أُمِّيْ', 'أَنَا طَالِبٌ'], hint: 'Perhatikan kata هَذَا yang berarti “ini” untuk mudzakkar.', explain: 'هَذَا أَبِيْ berarti ini ayah saya.' },
  { id: 15, type: 'describe', label: 'Deskripsikan Gambar', prompt: 'Lihat gambar dan pilih kalimat yang paling tepat.', emoji: '🏫', answer: 'هَذِهِ مَدْرَسَةٌ', options: ['هَذَا بَيْتٌ', 'هَذِهِ مَدْرَسَةٌ', 'هَذَا مَسْجِدٌ'], hint: 'Tempat pada gambar digunakan untuk belajar.', explain: 'هَذِهِ مَدْرَسَةٌ berarti ini sekolah.' },
]

const worlds = [
  ['عَالَمُ الْحُرُوفِ', 'Dunia Huruf', '🔤'], ['عَالَمُ التَّعَارُفِ', 'Dunia Perkenalan', '👋'], ['عَالَمُ الْأُسْرَةِ', 'Dunia Keluarga', '🏡'], ['عَالَمُ الْمَدْرَسَةِ', 'Dunia Sekolah', '🏫'], ['عَالَمُ الْمَنْزِلِ', 'Dunia Rumah', '🛋️'], ['عَالَمُ الطَّعَامِ', 'Dunia Makanan', '🍉'], ['عَالَمُ الْهِوَايَةِ', 'Dunia Hobi', '⚽'], ['عَالَمُ السَّفَرِ', 'Dunia Perjalanan', '🧳'], ['عَالَمُ الْحَيَاةِ الْيَوْمِيَّةِ', 'Dunia Aktivitas Harian', '🌞'], ['عَالَمُ الْمُغَامَرَةِ', 'Dunia Petualangan', '🏆'],
]

const shopItems = [
  { id: 'scarf', name: 'Syal Bintang', emoji: '🧣', price: 0, desc: 'Aksesori awal MIMO' },
  { id: 'crown', name: 'Mahkota Juara', emoji: '👑', price: 60, desc: 'Untuk petualang hebat' },
  { id: 'glasses', name: 'Kacamata Keren', emoji: '🕶️', price: 45, desc: 'Tampil makin percaya diri' },
  { id: 'cap', name: 'Topi Petualang', emoji: '🧢', price: 35, desc: 'Siap menjelajah dunia' },
  { id: 'flower', name: 'Bunga Ceria', emoji: '🌼', price: 30, desc: 'Aksen manis untuk MIMO' },
  { id: 'star', name: 'Jubah Bintang', emoji: '✨', price: 90, desc: 'Kostum spesial level tinggi' },
]

const navItems: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Kamar MIMO', icon: '🏠' }, { id: 'learn', label: 'Belajar', icon: '📚' }, { id: 'map', label: 'Petualangan', icon: '🗺️' }, { id: 'games', label: 'Mini Games', icon: '🎮' }, { id: 'wardrobe', label: 'Lemari', icon: '👕' }, { id: 'profile', label: 'Profil', icon: '🏅' },
]

function loadSave(): SaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...initialSave, ...JSON.parse(raw), pet: { ...initialSave.pet, ...JSON.parse(raw).pet } }
  } catch { /* use fresh progress */ }
  return initialSave
}
function shuffle<T>(items: T[]): T[] { return [...items].sort(() => Math.random() - 0.5) }
function normalize(value: string) { return value.toLowerCase().replace(/[ًٌٍَُِّْٰـ]/g, '').replace(/[.,!?؟]/g, '').replace(/\s+/g, ' ').trim() }
function speak(text: string) {
  if (!('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ar-SA'; utterance.rate = 0.82
  window.speechSynthesis.speak(utterance)
  return true
}

function PetMascot({ mood = 'happy', accessory = '🧣', onClick }: { mood?: string; accessory?: string; onClick?: () => void }) {
  const eye = mood === 'sleepy' ? 'closed' : 'open'
  return <button className={`mascot-button mood-${mood}`} onClick={onClick} aria-label="Sapa MIMO">
    <svg className="mascot-svg" viewBox="0 0 260 280" role="img" aria-label="Karakter MIMO, kelinci virtual lucu">
      <ellipse cx="130" cy="258" rx="78" ry="13" fill="#9c91d9" opacity=".2" />
      <path d="M82 91 C55 12 69 1 91 42 C103 63 105 80 106 95" fill="#ffd8c7" stroke="#e7a991" strokeWidth="4" />
      <path d="M155 94 C159 16 190 1 187 47 C184 72 174 88 163 101" fill="#ffd8c7" stroke="#e7a991" strokeWidth="4" />
      <path d="M82 82 C76 39 81 31 91 57 L101 88" fill="#f5a7b3" opacity=".8" />
      <path d="M164 86 C169 43 180 30 181 58 L168 94" fill="#f5a7b3" opacity=".8" />
      <ellipse cx="130" cy="165" rx="82" ry="88" fill="#ffddca" stroke="#e7a991" strokeWidth="4" />
      <ellipse cx="130" cy="194" rx="48" ry="39" fill="#fff2e9" />
      <ellipse cx="99" cy="165" rx="11" ry="7" fill="#f6a3a7" opacity=".75" />
      <ellipse cx="161" cy="165" rx="11" ry="7" fill="#f6a3a7" opacity=".75" />
      {eye === 'open' ? <><ellipse cx="108" cy="137" rx="8" ry="12" fill="#463b55" /><ellipse cx="152" cy="137" rx="8" ry="12" fill="#463b55" /><circle cx="111" cy="133" r="2.5" fill="white"/><circle cx="155" cy="133" r="2.5" fill="white"/></> : <><path d="M98 139q10 9 20 0M142 139q10 9 20 0" fill="none" stroke="#463b55" strokeWidth="4" strokeLinecap="round"/></>}
      <ellipse cx="130" cy="157" rx="7" ry="5" fill="#d9828f" />
      <path d={mood === 'sad' ? 'M119 177q11-12 22 0' : 'M118 174q12 15 24 0'} fill="none" stroke="#815465" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M74 218q-17 9-12 27q15 10 28-4M186 218q17 9 12 27q-15 10-28-4" fill="#ffddca" stroke="#e7a991" strokeWidth="3" />
      <path d="M91 229q39 22 78 0l-4 35q-35 19-70 0z" fill="#7a70df" />
      <path d="M119 231l11 12 11-12" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="130" cy="250" r="5" fill="#ffd66f" />
      {mood === 'excited' && <><path d="M40 94l9 14 14-9M206 90l-9 14-14-9" stroke="#ffc84e" strokeWidth="5" fill="none" strokeLinecap="round"/><path d="M129 48l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#ffc84e"/></>}
    </svg>
    <span className="pet-accessory">{accessory}</span>
    {mood === 'sleepy' && <span className="sleep-z">Zzz</span>}
  </button>
}

function App() {
  const [save, setSave] = useState<SaveState>(loadSave)
  const [tab, setTab] = useState<Tab>('home')
  const [toast, setToast] = useState('')
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [quizOpen, setQuizOpen] = useState(false)
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([])
  const [quizTitle, setQuizTitle] = useState('Tantangan Bahasa Arab')
  const [quizLevel, setQuizLevel] = useState(1)
  const [quizIndex, setQuizIndex] = useState(0)
  const [quizCorrect, setQuizCorrect] = useState(0)
  const [draft, setDraft] = useState('')
  const [feedback, setFeedback] = useState<boolean | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [arranged, setArranged] = useState<string[]>([])
  const [dragged, setDragged] = useState('')
  const [memoryOpen, setMemoryOpen] = useState<number[]>([])
  const [memoryMatched, setMemoryMatched] = useState<number[]>([])
  const [sentenceLeft, setSentenceLeft] = useState('')
  const [claimedDaily, setClaimedDaily] = useState(false)
  const [userName, setUserName] = useState('Petualang')
  const [muted, setMuted] = useState(false)

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)) }, [save])
  useEffect(() => {
    const today = new Date().toDateString()
    if (save.lastDate && save.lastDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString()
      setSave(prev => ({ ...prev, streak: prev.lastDate === yesterday ? prev.streak + 1 : 1, lastDate: today }))
    } else if (!save.lastDate) setSave(prev => ({ ...prev, lastDate: today }))
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const level = Math.floor(save.xp / 250) + 1
  const currentQ = quizQuestions[quizIndex]
  const progressPercent = Math.min(100, Math.round((save.completedLevels.length / 50) * 100))
  const accessory = shopItems.find(item => item.id === save.equipped)?.emoji || '🧣'

  function talkToMimo() {
    const w = window as any
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!Recognition) { setToast('مَرْحَبًا! أَنَا مِيمُو. Browser belum mendukung mikrofon, tetapi kamu tetap bisa belajar bersamaku!'); speak('مَرْحَبًا! أَنَا مِيمُو'); return }
    const recognition = new Recognition(); recognition.lang = 'id-ID'; recognition.interimResults = false
    recognition.onresult = (event: any) => {
      const phrase = event.results[0][0].transcript
      setToast(`MIMO mengulang: “${phrase}” 🐰`)
      if ('speechSynthesis' in window) { const echo = new SpeechSynthesisUtterance(phrase); echo.lang = 'id-ID'; echo.pitch = 1.35; echo.rate = 1.12; window.speechSynthesis.cancel(); window.speechSynthesis.speak(echo) }
    }
    recognition.onerror = () => { setToast('MIMO belum mendengar dengan jelas. Coba lagi ya!'); speak('حَاوِلْ مَرَّةً أُخْرَى') }
    recognition.start(); setToast('MIMO sedang mendengarkan. Katakan sesuatu! 🎤')
  }
  function updatePet(key: keyof PetStats, amount: number) {
    setSave(prev => ({ ...prev, pet: { ...prev.pet, [key]: Math.max(0, Math.min(100, prev.pet[key] + amount)) } }))
  }
  function petAction(action: 'feed' | 'bath' | 'sleep' | 'play' | 'talk') {
    if (action === 'feed') {
      if (save.coins < 5) { setToast('Koin belum cukup. Selesaikan latihan untuk mendapat koin!'); return }
      setSave(prev => ({ ...prev, coins: prev.coins - 5, pet: { ...prev.pet, hunger: Math.min(100, prev.pet.hunger + 24), happiness: Math.min(100, prev.pet.happiness + 4) } }))
      setToast('Nyam! MIMO suka apel (تُفَّاحٌ) 🍎')
    } else if (action === 'bath') { updatePet('cleanliness', 25); setToast('Byurrr! MIMO jadi bersih. نَظِيْفٌ artinya bersih! 🫧') }
    else if (action === 'sleep') { updatePet('energy', 28); setToast('MIMO tidur sebentar. نَوْمٌ artinya tidur. 😴') }
    else if (action === 'play') { updatePet('happiness', 20); updatePet('energy', -8); setToast('Yeay! MIMO senang bermain denganmu! 🎈') }
    else { talkToMimo() }
  }
  function claimReward() {
    if (claimedDaily) { setToast('Hadiah harian sudah diambil. Sampai jumpa besok!'); return }
    setClaimedDaily(true)
    setSave(prev => ({ ...prev, coins: prev.coins + 25, xp: prev.xp + 10 }))
    setToast('Hadiah harian berhasil diklaim: +25 koin dan +10 XP! 🎁')
  }
  function startQuiz(title = 'Tantangan Bahasa Arab', levelNo = 1) {
    const questions = shuffle(questionBank).slice(0, 10)
    setQuizQuestions(questions); setQuizTitle(title); setQuizLevel(levelNo); setQuizIndex(0); setQuizCorrect(0)
    resetQuestion(); setQuizOpen(true)
  }
  function resetQuestion() {
    setDraft(''); setFeedback(null); setShowHint(false); setArranged([]); setDragged(''); setMemoryOpen([]); setMemoryMatched([]); setSentenceLeft('')
  }
  function isAnswerCorrect(q: Question, value: string) {
    if (q.type === 'speaking') return normalize(value).includes(normalize(q.answer)) || normalize(value).includes(normalize(q.translit || '')) || normalize(value).includes(normalize(q.arabic || ''))
    if (q.type === 'arrange' || q.type === 'translate') return normalize(value) === normalize(q.answer)
    if (q.type === 'wordsearch') return normalize(value) === normalize(q.answer)
    if (q.type === 'sentence') return value === q.answer
    if (q.type === 'memory') return value === 'matched'
    return normalize(value) === normalize(q.answer)
  }
  function submitAnswer(value = draft) {
    if (!currentQ || feedback !== null || !value.trim()) return
    const correct = isAnswerCorrect(currentQ, value)
    setDraft(value); setFeedback(correct)
    if (correct) { setQuizCorrect(prev => prev + 1); if (!muted) { try { const a = new AudioContext(); const o = a.createOscillator(); const g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 660; g.gain.value = .035; o.start(); o.stop(a.currentTime + .09); o.onended = () => a.close() } catch { /* sound is optional */ } } }
  }
  function nextQuestion() {
    if (feedback === null) return
    if (quizIndex < quizQuestions.length - 1) { setQuizIndex(prev => prev + 1); resetQuestion(); return }
    const earnedXp = 25 + quizCorrect * 10
    const earnedCoins = 10 + quizCorrect * 3
    setSave(prev => ({ ...prev, xp: prev.xp + earnedXp, coins: prev.coins + earnedCoins, attempts: prev.attempts + 1, correctAnswers: prev.correctAnswers + quizCorrect, lessonsDone: prev.lessonsDone + 1, completedLevels: quizTitle.startsWith('Level') && !prev.completedLevels.includes(quizLevel) ? [...prev.completedLevels, quizLevel] : prev.completedLevels, completedTopics: selectedTopic ? [...new Set([...prev.completedTopics, selectedTopic.id])] : prev.completedTopics, pet: { ...prev.pet, happiness: Math.min(100, prev.pet.happiness + 12) } }))
    setQuizOpen(false); setToast(`Hebat! Kamu mendapat +${earnedXp} XP dan +${earnedCoins} koin. MIMO bangga padamu! 🏆`)
  }
  function startLevel(n: number) {
    if (n > 1 && !save.completedLevels.includes(n - 1) && !save.completedLevels.includes(n)) { setToast('Selesaikan level sebelumnya untuk membuka tantangan ini!'); return }
    startQuiz(`Level ${n} · Tantangan Dunia ${Math.ceil(n / 5)}`, n)
  }
  function startTopic(topic: Topic) {
    setSelectedTopic(topic)
  }
  function purchase(itemId: string) {
    const item = shopItems.find(i => i.id === itemId)
    if (!item) return
    if (save.owned.includes(itemId)) { setSave(prev => ({ ...prev, equipped: itemId })); setToast(`${item.name} dipakai MIMO!`); return }
    if (save.coins < item.price) { setToast('Koin belum cukup. Ayo selesaikan misi belajar!'); return }
    setSave(prev => ({ ...prev, coins: prev.coins - item.price, owned: [...prev.owned, itemId], equipped: itemId }))
    setToast(`${item.name} berhasil dibeli dan dipakai! ✨`)
  }
  function speakCurrent() {
    if (!currentQ?.arabic) return
    if (!speak(currentQ.arabic)) setToast('Browser ini belum mendukung suara otomatis. Coba gunakan Chrome atau Edge.')
  }
  function startMic() {
    const w = window as any
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!Recognition) { setToast('Mikrofon belum didukung browser. Kamu tetap bisa mengetik jawaban.'); return }
    const recognition = new Recognition(); recognition.lang = 'ar-SA'; recognition.interimResults = false
    recognition.onresult = (event: any) => setDraft(event.results[0][0].transcript)
    recognition.onerror = () => setToast('Suara belum tertangkap. Coba lagi atau ketik jawaban.')
    recognition.start(); setToast('Silakan ucapkan kosakata Bahasa Arab…')
  }

  function renderQuestion(q: Question) {
    const optionButtons = (options: string[], onChoose = (option: string) => submitAnswer(option)) => <div className="option-grid">{options.map((option, i) => <button key={`${option}-${i}`} className={`option-btn ${draft === option ? 'selected' : ''}`} disabled={feedback !== null} onClick={() => onChoose(option)}><span className="option-letter">{String.fromCharCode(65 + i)}</span><span dir={/[\u0600-\u06FF]/.test(option) ? 'rtl' : 'auto'}>{option}</span></button>)}</div>
    switch (q.type) {
      case 'multiple': return <>{q.arabic && <div className="arabic-prompt" dir="rtl">{q.arabic}</div>}{optionButtons(q.options || [])}</>
      case 'picture': return <><div className="picture-question"><span>{q.emoji}</span></div>{optionButtons(q.options || [])}</>
      case 'drag': return <><div className="drop-zone" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); setDragged(e.dataTransfer.getData('text/plain')) }} onClick={() => dragged && submitAnswer(dragged)}><span>{dragged || 'Taruh jawaban di sini'}</span><small>Ketuk kotak setelah memilih kata</small></div><div className="word-chips">{(q.options || []).map(word => <button key={word} draggable onDragStart={e => e.dataTransfer.setData('text/plain', word)} className="word-chip" onClick={() => setDragged(word)} disabled={feedback !== null}>{word}</button>)}</div><button className="btn-primary full" disabled={!dragged || feedback !== null} onClick={() => submitAnswer(dragged)}>Periksa jawaban</button></>
      case 'listening': return <><button className="listen-card" onClick={speakCurrent}><span className="listen-icon">🔊</span><span><b>Putar audio MIMO</b><small>Ketuk untuk mendengarkan pengucapan</small></span><span className="play-circle">▶</span></button>{optionButtons(q.options || [])}</>
      case 'speaking': return <><div className="speak-target" dir="rtl">{q.arabic}<small>{q.translit}</small></div><div className="speak-controls"><button className="btn-primary" onClick={startMic}>🎙️ Mulai bicara</button><button className="btn-soft" onClick={() => setDraft(q.translit || '')}>Isi contoh</button></div><input className="answer-input" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Atau ketik transliterasi di sini…" disabled={feedback !== null}/><button className="btn-primary full" onClick={() => submitAnswer()} disabled={!draft.trim() || feedback !== null}>Periksa pengucapan</button></>
      case 'fill': return <><div className="sentence-card" dir="rtl">{q.prompt}</div>{optionButtons(q.options || [])}</>
      case 'arrange': return <><div className="arrange-answer" dir="rtl">{arranged.length ? arranged.join(' ') : 'Susun kata di sini'}</div><div className="word-chips">{(q.words || []).map((word, i) => <button className="word-chip" key={`${word}-${i}`} disabled={feedback !== null || arranged.includes(word)} onClick={() => { const next = [...arranged, word]; setArranged(next); setDraft(next.join(' ')) }}>{word}</button>)}</div><div className="inline-actions"><button className="btn-soft" onClick={() => { setArranged([]); setDraft('') }}>Ulangi</button><button className="btn-primary" disabled={feedback !== null || arranged.length !== (q.words || []).length} onClick={() => submitAnswer(arranged.join(' '))}>Periksa susunan</button></div></>
      case 'translate': return <><div className="sentence-card">{q.prompt}</div><input className="answer-input arabic-input" dir="rtl" value={draft} onChange={e => setDraft(e.target.value)} placeholder="اكتب الإجابة هنا" disabled={feedback !== null}/><button className="btn-primary full" disabled={!draft.trim() || feedback !== null} onClick={() => submitAnswer()}>Periksa terjemahan</button></>
      case 'boolean': return optionButtons(q.options || [])
      case 'memory': {
        return <MemoryBoard onComplete={() => { setMemoryMatched([0, 1, 2]); setDraft('matched'); setFeedback(true); setQuizCorrect(prev => prev + 1) }} disabled={feedback !== null} />
      }
      case 'dialogue': return <><div className="dialogue-bubble"><span>🐰 MIMO</span><p dir="rtl">مَا اسْمُكَ؟</p><small>Siapa namamu?</small></div>{optionButtons(q.options || [])}</>
      case 'pronunciation': return <><button className="listen-card" onClick={speakCurrent}><span className="listen-icon">🎧</span><span><b>Dengarkan pengucapan</b><small>Perhatikan bunyi kata</small></span><span className="play-circle">▶</span></button>{optionButtons(q.options || [])}</>
      case 'wordsearch': return <><div className="wordsearch-grid">{(q.words || []).map((letter, i) => <button key={`${letter}-${i}`} className={`word-chip ${arranged.includes(letter) ? 'used' : ''}`} disabled={feedback !== null || arranged.filter(x => x === letter).length >= (q.words || []).filter(x => x === letter).length} onClick={() => { const next = [...arranged, letter]; setArranged(next); setDraft(next.join('')) }}>{letter}</button>)}</div><div className="arrange-answer" dir="rtl">{draft || 'Pilih huruf untuk merangkai kata'}</div><div className="inline-actions"><button className="btn-soft" onClick={() => { setArranged([]); setDraft('') }}>Hapus</button><button className="btn-primary" disabled={!draft || feedback !== null} onClick={() => submitAnswer()}>Periksa kata</button></div></>
      case 'sentence': return <><div className="match-sentence"><button className={`match-ar ${sentenceLeft ? 'active' : ''}`} onClick={() => setSentenceLeft(q.options?.[0] || '')} dir="rtl">{q.options?.[0]}</button><button className="match-id" onClick={() => { setDraft(`${q.options?.[0]}|Ini ayah saya`); submitAnswer(`${q.options?.[0]}|Ini ayah saya`) }}>Ini ayah saya</button></div><div className="match-sentence"><button className="match-ar" onClick={() => setSentenceLeft(q.options?.[1] || '')} dir="rtl">{q.options?.[1]}</button><button className="match-id" onClick={() => { setDraft(`${q.options?.[1]}|Ini ibu saya`); submitAnswer(`${q.options?.[1]}|Ini ibu saya`) }}>Ini ibu saya</button></div><small className="helper-text">Pilih pasangan yang sesuai. Jawaban yang benar adalah kalimat pertama dengan arti “Ini ayah saya”.</small></>
      case 'describe': return <><div className="picture-question"><span>{q.emoji}</span><small>Tempat untuk belajar</small></div>{optionButtons(q.options || [])}</>
      default: return optionButtons(q.options || [])
    }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">م</div><div><b>Arabic Pet</b><small>ADVENTURE</small></div></div>
      <div className="side-label">MENU UTAMA</div>
      <nav>{navItems.map(item => <button key={item.id} className={`nav-link ${tab === item.id ? 'active' : ''}`} onClick={() => { setTab(item.id); setSelectedTopic(null) }}><span>{item.icon}</span>{item.label}{item.id === 'map' && <i>50</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="side-pet-mini"><PetMascot mood="happy" accessory="🧣" /><div><b>MIMO</b><small>Teman belajarmu</small></div></div><div className="sidebar-tip">💡 <span>Belajar 10 menit setiap hari membuatmu makin jago!</span></div><small className="version">Versi 1.0 · Bisa offline</small></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="mobile-brand"><span>م</span><b>Arabic Pet</b></div><div className="welcome"><span className="eyebrow">{new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).toUpperCase()}</span><b>Assalamu'alaikum, {userName}! 👋</b></div><div className="top-stats"><div className="stat-pill xp-pill"><span>⚡</span><b>{save.xp.toLocaleString('id-ID')}</b><small>XP</small></div><div className="stat-pill coin-pill"><span>🪙</span><b>{save.coins}</b></div><div className="streak-pill"><span>🔥</span><b>{save.streak}</b></div><button className={`sound-toggle ${muted ? 'muted' : ''}`} onClick={() => setMuted(!muted)} title="Suara">{muted ? '🔇' : '🔊'}</button></div></header>

      {tab === 'home' && <section className="page-content home-page">
        <div className="hero-row"><div><div className="eyebrow purple">VIRTUAL PET LEARNING</div><h1>Belajar Bahasa Arab<br/><span>bareng MIMO!</span></h1><p>Rawat teman kecilmu, jelajahi dunia baru, dan kumpulkan kosakata setiap hari.</p><div className="hero-actions"><button className="btn-primary" onClick={() => setTab('learn')}>Mulai belajar <span>→</span></button><button className="btn-soft" onClick={() => startQuiz('Latihan Cepat', 1)}>⚡ Latihan cepat</button></div></div><div className="hero-badge"><span>⭐</span><b>Level {level}</b><small>Petualang aktif</small></div></div>
        <div className="home-grid">
          <div className="pet-room card-surface"><div className="room-top"><div><span className="room-label">KAMAR MIMO</span><h2>Hai, aku MIMO! <span>💜</span></h2><p>Apa yang ingin kita lakukan hari ini?</p></div><button className="dots-button" onClick={() => setToast('Kamar MIMO adalah tempat untuk berinteraksi dan merawat teman belajarmu.')}>•••</button></div><div className="room-scene"><div className="window-scene"><span>☀️</span><div className="cloud cloud-one"></div><div className="cloud cloud-two"></div><div className="window-hill"></div></div><div className="plant plant-left">🪴</div><div className="pet-platform"></div><PetMascot mood={save.pet.energy < 25 ? 'sleepy' : save.pet.happiness > 70 ? 'happy' : 'sad'} accessory={accessory} onClick={() => petAction('talk')} /><div className="speech-pop">{save.pet.hunger < 35 ? 'Aku lapar… 🍎' : save.pet.energy < 25 ? 'Aku mengantuk…' : 'Ayo belajar bersama! ✨'}</div><div className="plant plant-right">🌼</div><div className="room-rug"></div></div><div className="pet-controls"><button onClick={() => petAction('feed')}><span>🍎</span><b>Beri makan</b><small>5 koin</small></button><button onClick={() => petAction('bath')}><span>🫧</span><b>Mandi</b><small>Segarkan</small></button><button onClick={() => petAction('sleep')}><span>😴</span><b>Tidur</b><small>Isi energi</small></button><button onClick={() => petAction('play')}><span>🎾</span><b>Bermain</b><small>Tambah senang</small></button><button onClick={() => petAction('talk')}><span>🎤</span><b>Bicara</b><small>Sapa MIMO</small></button></div><div className="pet-bars">{([{ key: 'hunger', label: 'Kenyang', emoji: '🍎', value: save.pet.hunger }, { key: 'happiness', label: 'Bahagia', emoji: '💗', value: save.pet.happiness }, { key: 'energy', label: 'Energi', emoji: '⚡', value: save.pet.energy }, { key: 'cleanliness', label: 'Kebersihan', emoji: '🫧', value: save.pet.cleanliness }] as const).map(bar => <div className="pet-bar" key={bar.key}><div><span>{bar.emoji} {bar.label}</span><b>{bar.value}%</b></div><div className="bar-track"><i style={{ width: `${bar.value}%` }}></i></div></div>)}</div></div>
          <div className="right-column"><div className="daily-card card-surface"><div className="daily-heading"><div><span className="eyebrow">HADIAH HARIAN</span><h3>Hadiah untukmu! 🎁</h3></div><span className="gift-illustration">🎁</span></div><p>Ambil hadiah harian dan lanjutkan petualanganmu bersama MIMO.</p><button className="btn-gold full" onClick={claimReward}>{claimedDaily ? '✓ Sudah diklaim hari ini' : 'Klaim 25 koin + 10 XP'}</button></div><div className="mission-card card-surface"><div className="section-heading"><div><span className="eyebrow">TARGET HARI INI</span><h3>Misi harian</h3></div><span className="mission-count">1/3</span></div><div className="mission-item"><span className="mission-icon purple-bg">📖</span><div><b>Pelajari 5 kosakata</b><small>Terus tambah perbendaharaan kata</small><div className="mini-track"><i style={{ width: `${Math.min(100, save.completedTopics.length * 25)}%` }}></i></div></div><span className="mission-reward">+15 XP</span></div><div className="mission-item"><span className="mission-icon yellow-bg">🎮</span><div><b>Main 1 mini game</b><small>Belajar sambil bersenang-senang</small><div className="mini-track"><i style={{ width: '0%' }}></i></div></div><span className="mission-reward">+10 XP</span></div><div className="mission-item"><span className="mission-icon mint-bg">🎧</span><div><b>Latihan listening</b><small>Dengarkan pengucapan Arab</small><div className="mini-track"><i style={{ width: '0%' }}></i></div></div><span className="mission-reward">+10 XP</span></div></div><div className="progress-card card-surface"><div className="section-heading"><div><span className="eyebrow">PERJALANANMU</span><h3>Progres belajar</h3></div><span className="progress-emoji">🚀</span></div><div className="progress-numbers"><b>{save.completedLevels.length}<small>/50 level</small></b><strong>{progressPercent}%</strong></div><div className="bar-track big"><i style={{ width: `${progressPercent}%` }}></i></div><button className="text-link" onClick={() => setTab('map')}>Lihat peta petualangan <span>→</span></button></div></div>
        </div>
        <div className="quick-row"><div className="quick-heading"><div><span className="eyebrow">MULAI PETUALANGAN</span><h2>Apa yang mau kamu pelajari?</h2></div><button className="text-link" onClick={() => setTab('learn')}>Lihat semua →</button></div><div className="quick-topics">{topics.slice(1, 5).map(topic => <button key={topic.id} className={`quick-topic ${topic.color}`} onClick={() => startTopic(topic)}><span>{topic.emoji}</span><div><b>{topic.title}</b><small>{topic.ar}</small></div><i>→</i></button>)}</div></div>
      </section>}

      {tab === 'learn' && <section className="page-content"><div className="page-heading"><div><span className="eyebrow purple">KELAS BAHASA ARAB</span><h1>Yuk, mulai belajar! 📚</h1><p>Pilih materi, pelajari kosakata, dengarkan pengucapannya, lalu coba latihan.</p></div><div className="heading-mascot"><PetMascot accessory={accessory} /></div></div>{selectedTopic ? <div className="lesson-detail card-surface"><button className="back-link" onClick={() => setSelectedTopic(null)}>← Kembali ke semua materi</button><div className="lesson-banner"><span>{selectedTopic.emoji}</span><div><span className="eyebrow">MATERI {selectedTopic.level.toUpperCase()}</span><h2>{selectedTopic.title}</h2><p dir="rtl">{selectedTopic.ar}</p></div><span className="lesson-level">{selectedTopic.level}</span></div><div className="lesson-objective"><b>🎯 Tujuan pembelajaran</b><p>{selectedTopic.objective}</p></div><div className="section-heading"><div><span className="eyebrow">KOSAKATA PENTING</span><h3>Kenali kata-kata baru</h3></div><span className="pill-count">{selectedTopic.vocab.length} kosakata</span></div><div className="vocab-grid">{selectedTopic.vocab.map((v, i) => <div className="vocab-card" key={v.ar}><span className="vocab-emoji">{v.emoji}</span><div className="vocab-ar" dir="rtl">{v.ar}</div><b>{v.latin}</b><span>{v.id}</span><button className="audio-mini" onClick={() => speak(v.ar)}>🔊 Dengarkan</button><small className="example" dir="rtl">{v.example}</small></div>)}</div><div className="lesson-dialogue"><div className="section-heading"><div><span className="eyebrow">HIWAR / مُحَادَثَة</span><h3>Latihan percakapan</h3></div><span>💬</span></div>{selectedTopic.dialogue.map((line, i) => <div className={`dialogue-line ${i % 2 ? 'user-line' : ''}`} key={line[0]}><span>{i % 2 ? '🙂' : '🐰'}</span><div><b dir="rtl">{line[0]}</b><small>{line[1]}</small></div><button onClick={() => speak(line[0].split(': ').pop() || line[0])}>🔊</button></div>)}</div><div className="lesson-bottom"><div><b>Sudah siap mencoba?</b><small>Kerjakan 10 aktivitas untuk menguji pemahamanmu.</small></div><button className="btn-primary" onClick={() => startQuiz(`Latihan · ${selectedTopic.title}`, 1)}>Mulai latihan <span>→</span></button></div></div> : <><div className="learning-stats"><div><span>📖</span><b>{topics.length}</b><small>Materi tersedia</small></div><div><span>🧠</span><b>{save.completedTopics.length}</b><small>Materi dipelajari</small></div><div><span>✨</span><b>{save.correctAnswers}</b><small>Jawaban benar</small></div></div><div className="topic-grid">{topics.map((topic, i) => <button key={topic.id} className={`topic-card ${topic.color}`} onClick={() => startTopic(topic)}><div className="topic-top"><span className="topic-emoji">{topic.emoji}</span><span className="topic-index">{String(i + 1).padStart(2, '0')}</span></div><div className="topic-ar" dir="rtl">{topic.ar}</div><h3>{topic.title}</h3><p>{topic.subtitle}</p><div className="topic-bottom"><span>{topic.level}</span><b>{save.completedTopics.includes(topic.id) ? '✓ Dipelajari' : 'Pelajari →'}</b></div></button>)}</div><div className="practice-banner"><div><span>🎯 TANTANGAN HARI INI</span><h2>Uji kemampuan Bahasa Arabmu!</h2><p>10 soal dengan tipe latihan yang bervariasi dan seru.</p><button className="btn-primary" onClick={() => startQuiz('Tantangan Harian', 1)}>Mulai tantangan →</button></div><div className="practice-art">🧩</div></div></>}</section>}

      {tab === 'map' && <section className="page-content"><div className="page-heading"><div><span className="eyebrow purple">50 LEVEL PETUALANGAN</span><h1>Jelajahi dunia Arab! 🗺️</h1><p>Selesaikan tantangan untuk membuka wilayah baru dan kumpulkan bintang.</p></div><div className="map-stat"><b>{save.completedLevels.length}/50</b><small>Level selesai</small></div></div><div className="map-progress card-surface"><div><b>Perjalanan petualangan</b><span>{progressPercent}% selesai</span></div><div className="bar-track big"><i style={{ width: `${progressPercent}%` }}></i></div></div><div className="world-list">{worlds.map((world, wi) => <div className="world-card card-surface" key={world[1]}><div className="world-head"><div className={`world-icon world-${wi}`}>{world[2]}</div><div><span className="eyebrow">DUNIA {wi + 1}</span><h3>{world[1]}</h3><p dir="rtl">{world[0]}</p></div><span className="world-count">{save.completedLevels.filter(n => n > wi * 5 && n <= wi * 5 + 5).length}/5</span></div><div className="level-path">{Array.from({ length: 5 }, (_, j) => { const n = wi * 5 + j + 1; const done = save.completedLevels.includes(n); const unlocked = n === 1 || save.completedLevels.includes(n - 1) || done; return <button key={n} className={`level-node ${done ? 'done' : ''} ${!unlocked ? 'locked' : ''}`} onClick={() => startLevel(n)} disabled={!unlocked}><span>{done ? '★' : unlocked ? n : '🔒'}</span><small>{done ? 'Selesai' : `Level ${n}`}</small></button> })}</div>{wi === 9 && <div className="boss-note">🏆 Selesaikan lima level terakhir untuk menghadapi Tantangan Juara!</div>}</div>)}</div></section>}

      {tab === 'games' && <section className="page-content"><div className="page-heading"><div><span className="eyebrow purple">BELAJAR SAMBIL BERMAIN</span><h1>Mini Games 🎮</h1><p>Pilih permainan favoritmu. Kumpulkan XP dan koin sambil berlatih Bahasa Arab.</p></div><div className="heading-mascot"><PetMascot mood="excited" accessory={accessory}/></div></div><div className="games-grid"><div className="game-card fruit-game"><div className="game-art">🍉🍎🍌</div><span className="game-tag">KOSAKATA</span><h3>Arabic Fruit Catcher</h3><p>Tangkap buah yang sesuai dengan kosakata Arab yang muncul.</p><button className="btn-primary" onClick={() => startQuiz('Fruit Catcher', 1)}>Main sekarang →</button></div><div className="game-card bubble-game"><div className="game-art">🫧💬🫧</div><span className="game-tag">KECEPATAN</span><h3>Arabic Bubble Pop</h3><p>Pilih gelembung jawaban yang tepat sebelum waktunya habis.</p><button className="btn-primary" onClick={() => startQuiz('Bubble Pop Challenge', 1)}>Main sekarang →</button></div><div className="game-card puzzle-game"><div className="game-art">🧩🔠</div><span className="game-tag">MENYUSUN KATA</span><h3>Word Puzzle</h3><p>Susun huruf dan kata Arab menjadi jawaban yang benar.</p><button className="btn-primary" onClick={() => startQuiz('Word Puzzle', 1)}>Main sekarang →</button></div><div className="game-card memory-game"><div className="game-art">🃏💡🃏</div><span className="game-tag">DAYA INGAT</span><h3>Arabic Memory</h3><p>Temukan pasangan kartu kosakata Arab dan artinya.</p><button className="btn-primary" onClick={() => startQuiz('Arabic Memory', 1)}>Main sekarang →</button></div><div className="game-card talk-game"><div className="game-art">🐰🎤</div><span className="game-tag">BERBICARA</span><h3>Talking Challenge</h3><p>Latih pengucapan dan percakapan sederhana bersama MIMO.</p><button className="btn-primary" onClick={() => startQuiz('Talking Challenge', 1)}>Main sekarang →</button></div><div className="game-card treasure-game"><div className="game-art">🗺️💎</div><span className="game-tag">PETUALANGAN</span><h3>Arabic Treasure Hunt</h3><p>Temukan harta karun dengan menjawab tantangan Bahasa Arab.</p><button className="btn-primary" onClick={() => startQuiz('Treasure Hunt', 1)}>Main sekarang →</button></div></div></section>}

      {tab === 'wardrobe' && <section className="page-content"><div className="page-heading"><div><span className="eyebrow purple">KOLEKSI MIMO</span><h1>Lemari ajaib 👕</h1><p>Pilih aksesori untuk membuat MIMO tampil makin menggemaskan.</p></div></div><div className="wardrobe-layout"><div className="wardrobe-preview card-surface"><span className="eyebrow">PREVIEW KARAKTER</span><div className="wardrobe-stage"><PetMascot mood="excited" accessory={accessory}/><span className="sparkle s1">✦</span><span className="sparkle s2">✧</span><span className="sparkle s3">✦</span></div><h3>MIMO si Petualang</h3><p>{shopItems.find(i => i.id === save.equipped)?.name || 'Tampilan awal'}</p><div className="equipped-pill">✓ Sedang dipakai</div></div><div className="wardrobe-shop"><div className="section-heading"><div><span className="eyebrow">TOKO AKSESORI</span><h3>Koleksi spesial</h3></div><span className="coin-balance">🪙 {save.coins}</span></div><div className="shop-grid">{shopItems.map(item => <div className={`shop-item ${save.equipped === item.id ? 'equipped' : ''}`} key={item.id}><span className="shop-emoji">{item.emoji}</span><b>{item.name}</b><small>{item.desc}</small>{save.owned.includes(item.id) ? <button className={save.equipped === item.id ? 'btn-soft full' : 'btn-primary full'} onClick={() => purchase(item.id)}>{save.equipped === item.id ? '✓ Dipakai' : 'Pakai'}</button> : <button className="btn-gold full" onClick={() => purchase(item.id)}>🪙 {item.price} · Beli</button>}</div>)}</div></div></div></section>}

      {tab === 'profile' && <section className="page-content"><div className="page-heading"><div><span className="eyebrow purple">KARTU PETUALANG</span><h1>Profil belajarmu 🏅</h1><p>Setiap latihan kecil membawamu selangkah lebih dekat menjadi jago Bahasa Arab.</p></div></div><div className="profile-top card-surface"><div className="profile-avatar"><PetMascot accessory={accessory}/></div><div className="profile-info"><span className="eyebrow">PETUALANG BAHASA ARAB</span><input value={userName} onChange={e => setUserName(e.target.value)} aria-label="Nama pengguna"/><p>Terus semangat belajar bersama MIMO!</p><span className="profile-level">⭐ Level {level} · {save.streak} hari streak 🔥</span></div><div className="profile-xp"><b>{save.xp.toLocaleString('id-ID')}</b><small>Total XP</small></div></div><div className="profile-metrics"><div className="metric-card"><span>🪙</span><b>{save.coins}</b><small>Total koin</small></div><div className="metric-card"><span>📚</span><b>{save.lessonsDone}</b><small>Latihan selesai</small></div><div className="metric-card"><span>🎯</span><b>{save.correctAnswers}</b><small>Jawaban benar</small></div><div className="metric-card"><span>🗺️</span><b>{save.completedLevels.length}/50</b><small>Level selesai</small></div></div><div className="profile-bottom"><div className="card-surface skill-card"><div className="section-heading"><div><span className="eyebrow">KETERAMPILAN</span><h3>Perkembangan belajarmu</h3></div><span>📈</span></div>{[{ name: 'Menyimak · الاستماع', val: Math.min(100, 25 + save.correctAnswers * 2), icon: '🎧' }, { name: 'Berbicara · الكلام', val: Math.min(100, 18 + save.correctAnswers), icon: '🎤' }, { name: 'Membaca · القراءة', val: Math.min(100, 30 + save.completedTopics.length * 5), icon: '📖' }, { name: 'Menulis · الكتابة', val: Math.min(100, 20 + save.completedTopics.length * 4), icon: '✍️' }].map(s => <div className="skill-row" key={s.name}><div><span>{s.icon} {s.name}</span><b>{s.val}%</b></div><div className="bar-track"><i style={{ width: `${s.val}%` }}></i></div></div>)}</div><div className="card-surface achievement-card"><div className="section-heading"><div><span className="eyebrow">PENCAPAIAN</span><h3>Badge koleksimu</h3></div><span>🏆</span></div><div className="badges-grid"><div className="badge-item"><span>🌱</span><b>Pemula</b><small>Mulai belajar</small></div><div className={`badge-item ${save.completedTopics.length ? 'earned' : 'locked'}`}><span>📚</span><b>Penjelajah</b><small>Belajar 1 materi</small></div><div className={`badge-item ${save.completedLevels.length >= 5 ? 'earned' : 'locked'}`}><span>⭐</span><b>Bintang 5</b><small>Selesaikan 5 level</small></div><div className={`badge-item ${save.correctAnswers >= 25 ? 'earned' : 'locked'}`}><span>🎯</span><b>Teliti</b><small>25 jawaban benar</small></div></div></div></div><button className="reset-link" onClick={() => { if (confirm('Hapus seluruh progres belajar di perangkat ini?')) { localStorage.removeItem(STORAGE_KEY); setSave(initialSave); setToast('Progres berhasil diatur ulang.') } }}>Atur ulang progres perangkat</button></section>}

      <footer className="app-footer"><span>م</span><b>Arabic Pet Adventure</b><small>Belajar Bahasa Arab jadi petualangan yang menyenangkan.</small><i>Made for curious learners 💜</i></footer>
    </main>

    {quizOpen && currentQ && <div className="quiz-overlay"><div className="quiz-window"><div className="quiz-top"><button className="close-quiz" onClick={() => { if (confirm('Keluar dari latihan? Progres latihan ini tidak akan disimpan.')) setQuizOpen(false) }}>✕</button><div className="quiz-title"><span className="eyebrow">{quizTitle.toUpperCase()}</span><b>{quizIndex + 1} <small>/ {quizQuestions.length}</small></b></div><div className="quiz-progress"><i style={{ width: `${((quizIndex + (feedback !== null ? 1 : 0)) / quizQuestions.length) * 100}%` }}></i></div></div><div className="quiz-content"><div className="quiz-mimo"><PetMascot mood={feedback === true ? 'excited' : 'happy'} accessory={accessory}/><div className="quiz-speech"><b>{feedback === null ? 'Ayo, kamu pasti bisa!' : feedback ? 'Hebat sekali! 🎉' : 'Tidak apa-apa, coba lagi nanti!'}</b><small>{feedback === null ? 'Baca soal dengan teliti ya.' : feedback ? 'Jawabanmu benar.' : 'Tetap semangat belajar bersama MIMO.'}</small></div></div><div className="question-meta"><span className="question-type">{currentQ.label}</span><button className="hint-button" onClick={() => setShowHint(!showHint)}>💡 Petunjuk</button></div><h2>{currentQ.prompt}</h2>{showHint && <div className="hint-box">💡 {currentQ.hint}</div>}<div className="question-interaction">{renderQuestion(currentQ)}</div>{feedback !== null && <div className={`feedback-box ${feedback ? 'correct' : 'incorrect'}`}><span>{feedback ? '🎉' : '💡'}</span><div><b>{feedback ? 'Jawaban benar!' : 'Belum tepat, yuk pelajari lagi.'}</b><p>{currentQ.explain}</p></div></div>}</div><div className="quiz-bottom"><span>⭐ {quizCorrect} jawaban benar</span>{feedback === null ? <span className="quiz-note">Pilih atau isi jawaban untuk melanjutkan</span> : <button className="btn-primary" onClick={nextQuestion}>{quizIndex === quizQuestions.length - 1 ? 'Lihat hasil' : 'Lanjutkan →'}</button>}</div></div></div>}

    {toast && <div className="toast-message">{toast}</div>}
    <nav className="mobile-nav">{navItems.map(item => <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => { setTab(item.id); setSelectedTopic(null) }}><span>{item.icon}</span><small>{item.label}</small></button>)}</nav>
  </div>
}

function MemoryBoard({ onComplete, disabled }: { onComplete: () => void; disabled: boolean }) {
  const cards = useMemo(() => shuffle([{ text: 'أَبٌ', pair: 1 }, { text: 'Ayah', pair: 1 }, { text: 'مَاءٌ', pair: 2 }, { text: 'Air', pair: 2 }, { text: 'بَيْتٌ', pair: 3 }, { text: 'Rumah', pair: 3 }]), [])
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  useEffect(() => { if (matched.length === 6) onComplete() }, [matched])
  function flip(index: number) {
    if (disabled || matched.includes(index) || open.includes(index) || open.length === 2) return
    const next = [...open, index]; setOpen(next)
    if (next.length === 2) {
      if (cards[next[0]].pair === cards[next[1]].pair) { window.setTimeout(() => { setMatched(prev => [...prev, ...next]); setOpen([]) }, 450) }
      else window.setTimeout(() => setOpen([]), 850)
    }
  }
  return <div className="memory-grid">{cards.map((card, i) => <button key={`${card.text}-${i}`} className={`memory-card ${open.includes(i) || matched.includes(i) ? 'flipped' : ''} ${matched.includes(i) ? 'matched' : ''}`} onClick={() => flip(i)}><span>{open.includes(i) || matched.includes(i) ? card.text : '؟'}</span></button>)}</div>
}

export default App
