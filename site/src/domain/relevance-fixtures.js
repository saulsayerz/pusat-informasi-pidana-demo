const src = (id, title, url, locator = '') => ({ id, title, url, locator });
const node = (id, identifier, regulationId, regulationName, shortLabel, topic, relevance, explanation, sourceIds) =>
  ({ id, entityType: 'instrument', identifier, regulationId, regulationName, shortLabel, topic, relevance, explanation, sourceIds });
const edge = (id, sourceId, targetId, type, evidenceKind, tooltip, explanation, supportingSourceIds, directed = false, limitations = '') =>
  ({ id, sourceId, targetId, type, directed, evidenceKind, tooltip, explanation, implications: '', limitations, supportingSourceIds });

const expressionSources = [
  src('s-pers', 'UU No. 40 Tahun 1999 tentang Pers', 'https://peraturan.go.id/id/uu-no-40-tahun-1999', 'Hubungan antarperaturan: UU No. 11 Tahun 1966 dicabut oleh UU No. 40 Tahun 1999'),
  src('s-press-old', 'UU No. 11 Tahun 1966 tentang Ketentuan-ketentuan Pokok Pers', 'https://peraturan.go.id/id/uu-no-11-tahun-1966', 'Hubungan antarperaturan: dicabut oleh UU No. 40 Tahun 1999'),
  src('s-info', 'UU No. 14 Tahun 2008 tentang Keterbukaan Informasi Publik', 'https://peraturan.go.id/id/uu-no-14-tahun-2008', 'Metadata resmi: status berlaku; hubungan pelaksanaan tidak dimasukkan dalam koleksi demo ini')
];
const environmentalSources = [
  src('s-pp22', 'PP No. 22 Tahun 2021 tentang PPLH', 'https://peraturan.go.id/id/pp-no-22-tahun-2021', 'Dasar hukum: UU No. 32 Tahun 2009'),
  src('s-uu32', 'UU No. 32 Tahun 2009 tentang PPLH', 'https://peraturan.go.id/id/uu-no-32-tahun-2009', 'Hubungan antarperaturan: mencabut UU No. 23 Tahun 1997')
];
export const scenarios = [
  {
    id: 'expression', aliases: ['pers', 'jurnalistik', 'kebebasan berekspresi', 'pemberitaan', 'hak jawab', 'informasi publik', 'keterbukaan informasi', 'uu 40 1999', '40 tahun 1999 tentang pers'],
    sources: expressionSources,
    nodes: [
      node('uu40-1999:instrument', 'UU No. 40 Tahun 1999', 'uu-40-1999', 'Undang-Undang tentang Pers', 'UU Pers', 'Pers', .88, 'Rekaman resmi menyatakan berlaku. Artikel spesifik perlu dipilih setelah membaca dokumen resmi.', ['s-pers']),
      node('uu11-1966:instrument', 'UU No. 11 Tahun 1966', 'uu-11-1966', 'Ketentuan-ketentuan Pokok Pers', 'UU Pers 1966', 'Sejarah peraturan pers', .4, 'Metadata resmi mencatat UU No. 40 Tahun 1999 sebagai peraturan yang mencabut UU ini.', ['s-press-old']),
      node('uu14-2008:instrument', 'UU No. 14 Tahun 2008', 'uu-14-2008', 'Keterbukaan Informasi Publik', 'UU KIP', 'Keterbukaan informasi publik', .58, 'Metadata resmi mencatat status berlaku. Ketentuan dan hubungan penerapannya perlu dibaca pada dokumen resmi. Node ini berdiri sendiri dalam koleksi demo karena hubungan lain tidak disertakan.', ['s-info'])
    ],
    edges: [
      edge('e-pers-repeal', 'uu40-1999:instrument', 'uu11-1966:instrument', 'Amendment or replacement', 'documented', 'UU Pers 1999 mencabut UU Pers 1966.', 'Metadata resmi UU No. 40 Tahun 1999 dan halaman UU No. 11 Tahun 1966 mencatat hubungan pencabutan ini.', ['s-pers'], true)
    ]
  },
  {
    id: 'environment', aliases: ['lingkungan', 'limbah', 'pencemaran', 'air limbah', 'pp 22 2021', 'uu 32 2009', '32 tahun 2009 tentang perlindungan dan pengelolaan lingkungan hidup'],
    sources: environmentalSources,
    nodes: [
      node('uu32-2009:instrument', 'UU No. 32 Tahun 2009', 'uu-32-2009', 'Perlindungan dan Pengelolaan Lingkungan Hidup', 'UU PPLH', 'Lingkungan hidup', .86, 'Metadata resmi mencatat hubungan perubahan dan pelaksanaan. Bunyi pasal perlu diperiksa pada dokumen resmi.', ['s-uu32']),
      node('pp22-2021:instrument', 'PP No. 22 Tahun 2021', 'pp-22-2021', 'Penyelenggaraan PPLH', 'PP PPLH', 'Pelaksanaan PPLH', .7, 'Metadata PP No. 22 Tahun 2021 mencantumkan UU No. 32 Tahun 2009 sebagai dasar hukum.', ['s-pp22']),
      node('uu97-1997:instrument', 'UU No. 23 Tahun 1997', 'uu-23-tahun-1997', 'Pengelolaan Lingkungan Hidup', 'UU PLH 1997', 'Sejarah peraturan lingkungan', .34, 'UU ini tercantum sebagai peraturan yang dicabut oleh UU No. 32 Tahun 2009.', ['s-uu32'])
    ],
    edges: [
      edge('e-pp22-basis', 'uu32-2009:instrument', 'pp22-2021:instrument', 'Direct legal reference', 'documented', 'UU No. 32 Tahun 2009 tercantum sebagai dasar hukum PP No. 22 Tahun 2021.', 'Metadata resmi PP No. 22 Tahun 2021 menuliskan UU PPLH sebagai dasar hukum.', ['s-pp22']),
      edge('e-uu32-repeal', 'uu32-2009:instrument', 'uu97-1997:instrument', 'Amendment or replacement', 'documented', 'UU No. 32 Tahun 2009 mencabut UU No. 23 Tahun 1997.', 'Hubungan pencabutan tercantum dalam metadata resmi UU No. 32 Tahun 2009.', ['s-uu32'], true)
    ]
  }
];
