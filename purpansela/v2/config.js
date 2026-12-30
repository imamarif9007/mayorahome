window.CFG = {
  // === PENGATURAN TAMPILAN DEFAULT ===
  "ui": {
    "tampilAdmin": false,       // Default tombol "Admin Area" disembunyikan (bisa dibuka via parameter URL ?admin=1 atau ketuk logo 5x)
    "tombolWaSs": true,         // Default tombol "WA SS" tampil (true = Aktif, false = Nonaktif)
    "kolomDesktop": 3,          // Default kartu per baris di Desktop (2 atau 3)
    "modePeta": 2,              // 1: Per rute, 2: EC & NOC, 3: Cek rute
    "hanyaFokus": false         // false = Semua MH (sesuai screenshot), true = MH fokus saja
  },

  // === MASTER SS & URUTAN SKH ===
  "lain": "SS Cilacap|Vacant",
  "ss": [
    {
      "nama": "SS Purwokerto",
      "pic": "Pak Yossi",
      "skh": [
        "PURWOKERTO BARAT",
        "PURWOKERTO UTARA",
        "PURWOKERTO SELATAN",
        "PURBALINGGA UTARA",
        "PURBALINGGA SELATAN",
        "SOKARAJA",
        "KARANGLEWAS"
      ]
    },
    {
      "nama": "SS Kedu",
      "pic": "Pak Aji",
      "skh": [
        "PURWOREJO",
        "KUTOARJO",
        "TEMANGGUNG",
        "PARAKAN",
        "WONOSOBO",
        "KERTEK"
      ]
    },
    {
      "nama": "SS Kebumen",
      "pic": "Pak Imam",
      "skh": [
        "PREMBUN",
        "KUTOWINANGUN",
        "KEBUMEN KOTA",
        "PEJAGOAN",
        "GOMBONG",
        "PURWONEGORO"
      ]
    }
  ],

  // === DAFTAR MH FOKUS PER SKH ===
  "fokus": {
    "PURWOKERTO BARAT": "HENI AFRIYANI",
    "PURWOKERTO UTARA": "MEI SUSANI",
    "PURWOKERTO SELATAN": "NUR HANDRIYANTI",
    "PURBALINGGA UTARA": "HERMANTO",
    "PURBALINGGA SELATAN": "DINA ANATASARI",
    "SOKARAJA": "LINTANG MUSTIKAWATI",
    "KARANGLEWAS": "ROSDIANA KUMALA DEWI HARNINGRUM",
    "PURWOREJO": "DEWI SETYA RINI",
    "KUTOARJO": "MOCH MIFTAKHUL HUDA",
    "TEMANGGUNG": "GUSTI PRANOWO",
    "PARAKAN": "RETNO DWI ASTUTI",
    "WONOSOBO": "SUMARNI",
    "KERTEK": "ESTI ROHAYATI",
    "PREMBUN": "NOVIYANTO ARDANI",
    "KUTOWINANGUN": "UMI SANGADAH",
    "KEBUMEN KOTA": "ISNARNI",
    "PEJAGOAN": "EFI PURNAMASARI",
    "GOMBONG": "SITI MURTOFINGAH",
    "PURWONEGORO": "SRI HARYANTI",
    "CILACAP UTARA": "SAMBAS ANDRI HENDRATA",
    "CILACAP SELATAN": "TEGUH SUPRIYONO",
    "MAJENANG": "IYOS ROSMIATI"
  }
};
