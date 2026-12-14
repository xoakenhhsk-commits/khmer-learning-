export interface KhmerConsonant {
  id: string;
  char: string;
  subscript: string;
  phonetic: string;
  series: "A" | "O";
  meaning: string;
}

export interface KhmerVowel {
  id: string;
  char: string;
  name: string;
  phoneticA: string;
  phoneticO: string;
  /** Pure Series-A Khmer vowel carrier (អ + vowel) for authentic TTS pronunciation */
  speakA: string;
  /** Pure Series-O Khmer vowel carrier (អ៊ + vowel) for authentic TTS pronunciation */
  speakO: string;
}

export const khmerConsonants: KhmerConsonant[] = [
  // Nhóm 1 (K)
  { id: "c1",  char: "ក", subscript: "្ក", phonetic: "ko (kâ)",   series: "A", meaning: "Cái cổ" },
  { id: "c2",  char: "ខ", subscript: "្ខ", phonetic: "kho (khâ)", series: "A", meaning: "Cái khiên / cái quần" },
  { id: "c3",  char: "គ", subscript: "្គ", phonetic: "kô",        series: "O", meaning: "Con bò / người câm" },
  { id: "c4",  char: "ឃ", subscript: "្ឃ", phonetic: "khô",       series: "O", meaning: "Cái cồng" },
  { id: "c5",  char: "ង", subscript: "្ង", phonetic: "ngô",       series: "O", meaning: "Bóng tối" },
  // Nhóm 2 (C)
  { id: "c6",  char: "ច", subscript: "្ច", phonetic: "cho (châ)",   series: "A", meaning: "Con chó" },
  { id: "c7",  char: "ឆ", subscript: "្ឆ", phonetic: "chho (chhâ)", series: "A", meaning: "Cái chập cheng" },
  { id: "c8",  char: "ជ", subscript: "្ជ", phonetic: "chô",         series: "O", meaning: "Cái cuốc" },
  { id: "c9",  char: "ឈ", subscript: "្ឈ", phonetic: "chhô",        series: "O", meaning: "Cây xanh" },
  { id: "c10", char: "ញ", subscript: "្ញ", phonetic: "nhô",         series: "O", meaning: "Cái búa" },
  // Nhóm 3 (D)
  { id: "c11", char: "ដ", subscript: "្ដ", phonetic: "đo (dâ)",  series: "A", meaning: "Quả vú sữa" },
  { id: "c12", char: "ឋ", subscript: "្ឋ", phonetic: "tho (thâ)", series: "A", meaning: "Cái bệ" },
  { id: "c13", char: "ឌ", subscript: "្ឌ", phonetic: "đô (dô)",  series: "O", meaning: "Con rùa" },
  { id: "c14", char: "ឍ", subscript: "្ឍ", phonetic: "thô",      series: "O", meaning: "Ông lão" },
  { id: "c15", char: "ណ", subscript: "្ណ", phonetic: "no (nâ)",  series: "A", meaning: "Nơi chốn" },
  // Nhóm 4 (T)
  { id: "c16", char: "ត", subscript: "្ត", phonetic: "to (tâ)",  series: "A", meaning: "Ông nội / nối tiếp" },
  { id: "c17", char: "ថ", subscript: "្ថ", phonetic: "tho (thâ)", series: "A", meaning: "Cái bình" },
  { id: "c18", char: "ទ", subscript: "្ទ", phonetic: "tô",       series: "O", meaning: "Lá cờ / ống máng" },
  { id: "c19", char: "ធ", subscript: "្ធ", phonetic: "thô",      series: "O", meaning: "Răng / lớn" },
  { id: "c20", char: "ន", subscript: "្ន", phonetic: "nô",       series: "O", meaning: "Con giun" },
  // Nhóm 5 (P/B)
  { id: "c21", char: "ប", subscript: "្ប", phonetic: "bo (bâ)",  series: "A", meaning: "Bế / tờ giấy" },
  { id: "c22", char: "ផ", subscript: "្ផ", phonetic: "pho (phâ)", series: "A", meaning: "Mặt trời / cái quạt" },
  { id: "c23", char: "ព", subscript: "្ព", phonetic: "pô",       series: "O", meaning: "Cái phễu / bế" },
  { id: "c24", char: "ភ", subscript: "្ភ", phonetic: "phô",      series: "O", meaning: "Quả dưa hấu" },
  { id: "c25", char: "ម", subscript: "្ម", phonetic: "mô",       series: "O", meaning: "Cái miệng" },
  // Nhóm 6 (Phụ âm không theo hàng)
  { id: "c26", char: "យ", subscript: "្យ", phonetic: "yô",      series: "O", meaning: "Cái mỏ neo" },
  { id: "c27", char: "រ", subscript: "្រ", phonetic: "rô",      series: "O", meaning: "Lá cọ" },
  { id: "c28", char: "ល", subscript: "្ល", phonetic: "lô",      series: "O", meaning: "Khỉ" },
  { id: "c29", char: "វ", subscript: "្វ", phonetic: "vô",      series: "O", meaning: "Vòng tròn" },
  { id: "c30", char: "ស", subscript: "្ស", phonetic: "so (sâ)", series: "A", meaning: "Màu trắng" },
  { id: "c31", char: "ហ", subscript: "្ហ", phonetic: "ho (hâ)", series: "A", meaning: "Cái kèn" },
  { id: "c32", char: "ឡ", subscript: "្ឡ", phonetic: "lo (lâ)", series: "A", meaning: "Lò nung (không có chân)" },
  { id: "c33", char: "អ", subscript: "្អ", phonetic: "o (â)",   series: "A", meaning: "Âm mở (gốc giọng A)" }
];

// 25 nguyên âm phụ thuộc chuẩn (23 Srak Nisai + âm mặc định + ◌ៈ)
// Giọng A ghép gốc អ (ពួកអ), Giọng O ghép gốc អ៊ (ពួកអ៊) để phát đúng âm nguyên âm thuần
export const khmerVowels: KhmerVowel[] = [
  { id: "v1",  char: "◌",   name: "Âm mặc định", phoneticA: "o (â)",   phoneticO: "ô",        speakA: "អ",   speakO: "អ៊" },
  { id: "v2",  char: "◌ា",  name: "Srak Aa",     phoneticA: "a",       phoneticO: "ia",       speakA: "អា",  speakO: "អ៊ា" },
  { id: "v3",  char: "◌ិ",  name: "Srak E",      phoneticA: "ê (ngắn)",phoneticO: "i (ngắn)", speakA: "អិ",  speakO: "អ៊ិ" },
  { id: "v4",  char: "◌ី",  name: "Srak Ei",     phoneticA: "ây",      phoneticO: "i (dài)",  speakA: "អី",  speakO: "អ៊ី" },
  { id: "v5",  char: "◌ឹ",  name: "Srak Oe",     phoneticA: "ư (ngắn)",phoneticO: "ư (trầm)", speakA: "អឹ",  speakO: "អ៊ឹ" },
  { id: "v6",  char: "◌ឺ",  name: "Srak Oeu",    phoneticA: "ư (dài)", phoneticO: "ư (dài)",  speakA: "អឺ",  speakO: "អ៊ឺ" },
  { id: "v7",  char: "◌ុ",  name: "Srak O",      phoneticA: "ô (ngắn)",phoneticO: "u (ngắn)", speakA: "អុ",  speakO: "អ៊ុ" },
  { id: "v8",  char: "◌ូ",  name: "Srak Oo",     phoneticA: "ôu",      phoneticO: "u (dài)",  speakA: "អូ",  speakO: "អ៊ូ" },
  { id: "v9",  char: "◌ួ",  name: "Srak Ua",     phoneticA: "ua",      phoneticO: "ua",       speakA: "អួ",  speakO: "អ៊ួ" },
  { id: "v10", char: "◌ើ",  name: "Srak Aeu",    phoneticA: "aơ",      phoneticO: "ơ",        speakA: "អើ",  speakO: "អ៊ើ" },
  { id: "v11", char: "◌ឿ",  name: "Srak Oea",    phoneticA: "ưa",      phoneticO: "ưa",       speakA: "អឿ",  speakO: "អ៊ឿ" },
  { id: "v12", char: "◌ៀ",  name: "Srak Ie",     phoneticA: "ia",      phoneticO: "ia",       speakA: "អៀ",  speakO: "អ៊ៀ" },
  { id: "v13", char: "◌េ",  name: "Srak E",      phoneticA: "êi",      phoneticO: "ê",        speakA: "អេ",  speakO: "អ៊េ" },
  { id: "v14", char: "◌ែ",  name: "Srak Ae",     phoneticA: "ae",      phoneticO: "e",        speakA: "អែ",  speakO: "អ៊ែ" },
  { id: "v15", char: "◌ៃ",  name: "Srak Ay",     phoneticA: "ay",      phoneticO: "ây",       speakA: "អៃ",  speakO: "អ៊ៃ" },
  { id: "v16", char: "◌ោ",  name: "Srak Ao",     phoneticA: "ao",      phoneticO: "ô",        speakA: "អោ",  speakO: "អ៊ោ" },
  { id: "v17", char: "◌ៅ",  name: "Srak Au",     phoneticA: "au",      phoneticO: "âu",       speakA: "អៅ",  speakO: "អ៊ៅ" },
  { id: "v18", char: "◌ុំ", name: "Srak Om",     phoneticA: "ôm",      phoneticO: "um",       speakA: "អុំ", speakO: "អ៊ុំ" },
  { id: "v19", char: "◌ំ",  name: "Srak Am",     phoneticA: "ăm",      phoneticO: "um",       speakA: "អំ",  speakO: "អ៊ំ" },
  { id: "v20", char: "◌ាំ", name: "Srak Am",     phoneticA: "ăm",      phoneticO: "oăm",      speakA: "អាំ", speakO: "អ៊ាំ" },
  { id: "v21", char: "◌ះ",  name: "Srak Ah",     phoneticA: "ăh",      phoneticO: "eăh",      speakA: "អះ",  speakO: "អ៊ះ" },
  { id: "v22", char: "◌ុះ", name: "Srak Oh",     phoneticA: "ôh",      phoneticO: "uh",       speakA: "អុះ", speakO: "អ៊ុះ" },
  { id: "v23", char: "◌េះ", name: "Srak Eh",     phoneticA: "êh",      phoneticO: "ih",       speakA: "អេះ", speakO: "អ៊េះ" },
  { id: "v24", char: "◌ោះ", name: "Srak Oh",     phoneticA: "oăh",     phoneticO: "uôh",      speakA: "អោះ", speakO: "អ៊ោះ" },
  { id: "v25", char: "◌ៈ",  name: "Srak Ak",     phoneticA: "ăʔ",      phoneticO: "eăʔ",      speakA: "អៈ",  speakO: "អ៊ៈ" }
];
