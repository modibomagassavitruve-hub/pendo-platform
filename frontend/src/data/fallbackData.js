// Liste des bourses affichée quand le serveur ne répond pas : aucun cours, « — » partout
const unavailable = (id, name, country, currency, exchange) => ({
  id, name, country, currency, exchange, code: id.toUpperCase(),
  indexValue: '—', rawValue: null, change: '—', changePercent: null, positive: true, volume: null, history: [],
});

export const FALLBACK_MARKETS = [
  unavailable('jse', 'JSE All Share', 'Afrique du Sud', 'ZAR', 'Johannesburg Stock Exchange'),
  unavailable('masi', 'MASI', 'Maroc', 'MAD', 'Casablanca Stock Exchange'),
  unavailable('nse_ng', 'NGX All Share', 'Nigeria', 'NGN', 'Nigerian Exchange Group'),
  unavailable('egx', 'EGX 30', 'Égypte', 'EGP', 'Egyptian Exchange'),
  unavailable('nse_ke', 'NSE All Share', 'Kenya', 'KES', 'Nairobi Securities Exchange'),
  unavailable('brvm', 'BRVM Composite', 'UEMOA', 'XOF', 'BRVM'),
  unavailable('gse', 'GSE Composite', 'Ghana', 'GHS', 'Ghana Stock Exchange'),
  unavailable('bse', 'BSE DCI', 'Botswana', 'BWP', 'Botswana Stock Exchange'),
  unavailable('luse', 'LASI', 'Zambie', 'ZMW', 'Lusaka Securities Exchange'),
  unavailable('zse', 'ZSE All Share', 'Zimbabwe', 'ZWG', 'Zimbabwe Stock Exchange'),
  unavailable('sem', 'SEMDEX', 'Maurice', 'MUR', 'Stock Exchange of Mauritius'),
  unavailable('dse', 'DSEI', 'Tanzanie', 'TZS', 'Dar es Salaam Stock Exchange'),
  unavailable('use', 'USE All Share', 'Ouganda', 'UGX', 'Uganda Securities Exchange'),
  unavailable('rse', 'RSE All Share', 'Rwanda', 'RWF', 'Rwanda Stock Exchange'),
  unavailable('bvmt', 'TUNINDEX', 'Tunisie', 'TND', 'Bourse de Tunis'),
  unavailable('nsx', 'NSX Overall', 'Namibie', 'NAD', 'Namibia Securities Exchange'),
  unavailable('mse', 'MSE All Share', 'Malawi', 'MWK', 'Malawi Stock Exchange'),
];

// Secteurs d'opportunités d'investissement en Afrique
export const OPPORTUNITIES_SECTORS = [
  {
    sector: 'Immobilier',
    icon: 'Building2',
    color: 'bg-blue-500',
    gradient: 'from-blue-500 to-blue-700',
    description: 'Projets résidentiels et commerciaux',
    markets: ['Égypte', 'Maroc', 'Kenya', 'Nigeria'],
    growth: '+15%',
    trend: 'up'
  },
  {
    sector: 'Finance',
    icon: 'BarChart3',
    color: 'bg-green-500',
    gradient: 'from-green-500 to-green-700',
    description: 'Startups fintech et microfinance',
    markets: ['Nigeria', 'Kenya', 'Afrique du Sud', 'Égypte'],
    growth: '+28%',
    trend: 'up'
  },
  {
    sector: 'Santé',
    icon: 'Heart',
    color: 'bg-red-500',
    gradient: 'from-red-500 to-red-700',
    description: 'Cliniques et healthtech',
    markets: ['Kenya', 'Nigeria', 'Afrique du Sud'],
    growth: '+18%',
    trend: 'up'
  },
  {
    sector: 'Tech',
    icon: 'Cpu',
    color: 'bg-purple-500',
    gradient: 'from-purple-500 to-purple-700',
    description: 'Startups et infrastructure digitale',
    markets: ['Nigeria', 'Kenya', 'Égypte', 'Afrique du Sud'],
    growth: '+35%',
    trend: 'up'
  },
  {
    sector: 'Énergie',
    icon: 'Zap',
    color: 'bg-yellow-500',
    gradient: 'from-yellow-500 to-yellow-700',
    description: 'Solaire et renouvelables',
    markets: ['Maroc', 'Égypte', 'Kenya', 'Afrique du Sud'],
    growth: '+22%',
    trend: 'up'
  },
  {
    sector: 'Mines',
    icon: 'Mountain',
    color: 'bg-gray-600',
    gradient: 'from-gray-600 to-gray-800',
    description: 'Exploration et métaux précieux',
    markets: ['Afrique du Sud', 'Côte d\'Ivoire', 'Ghana'],
    growth: '+12%',
    trend: 'up'
  },
  {
    sector: 'Tourisme',
    icon: 'Palmtree',
    color: 'bg-teal-500',
    gradient: 'from-teal-500 to-teal-700',
    description: 'Hôtellerie et écolodges',
    markets: ['Maroc', 'Égypte', 'Kenya', 'Sénégal'],
    growth: '+20%',
    trend: 'up',
    events: ['CAN 2025', 'Coupe du Monde 2030']
  },
  {
    sector: 'Consommation',
    icon: 'ShoppingBag',
    color: 'bg-orange-500',
    gradient: 'from-orange-500 to-orange-700',
    description: 'Distribution et agrobusiness',
    markets: ['Nigeria', 'Égypte', 'Kenya', 'Côte d\'Ivoire'],
    growth: '+16%',
    trend: 'up'
  }
];

// Comparatif des bourses africaines
export const EXCHANGES_COMPARISON = [
  {
    id: 'jse',
    name: 'JSE',
    country: 'Afrique du Sud',
    flag: '🇿🇦',
    marketCapUsd: '$1.2T',
    rank: 1,
    companies: 435,
    currency: 'ZAR',
    hours: '09:00-17:00',
    mechanism: 'Continu',
    yahooAvailable: true
  },
  {
    id: 'masi',
    name: 'CSE/MASI',
    country: 'Maroc',
    flag: '🇲🇦',
    marketCapUsd: '$116B',
    rank: 2,
    companies: 78,
    currency: 'MAD',
    hours: '09:30-15:40',
    mechanism: 'Hybride',
    yahooAvailable: true
  },
  {
    id: 'nse_ng',
    name: 'NGX',
    country: 'Nigeria',
    flag: '🇳🇬',
    marketCapUsd: '$60B',
    rank: 3,
    companies: 151,
    currency: 'NGN',
    hours: '09:30-14:30',
    mechanism: 'Continu',
    yahooAvailable: true
  },
  {
    id: 'egx',
    name: 'EGX',
    country: 'Égypte',
    flag: '🇪🇬',
    marketCapUsd: '$46B',
    rank: 4,
    companies: 250,
    currency: 'EGP',
    hours: '10:00-14:15',
    mechanism: 'Continu',
    yahooAvailable: true,
    note: 'Dim-Jeu'
  },
  {
    id: 'nse_ke',
    name: 'NSE',
    country: 'Kenya',
    flag: '🇰🇪',
    marketCapUsd: '$18B',
    rank: 5,
    companies: 61,
    currency: 'KES',
    hours: '09:00-15:00',
    mechanism: 'Continu',
    yahooAvailable: false
  },
  {
    id: 'brvm',
    name: 'BRVM',
    country: 'UEMOA (8 pays)',
    flag: '🌍',
    marketCapUsd: '$17B',
    rank: 6,
    companies: 47,
    currency: 'XOF',
    hours: '09:45-14:00',
    mechanism: 'Fixing',
    yahooAvailable: false
  }
];

// Sources de données pour les développeurs
export const DATA_SOURCES = {
  free: [
    {
      name: 'AFX Kwayisi',
      url: 'https://afx.kwayisi.org/',
      coverage: ['JSE', 'NGX', 'NSE Kenya', 'BRVM'],
      type: 'Web scraping',
      delay: 'EOD'
    },
    {
      name: 'Yahoo Finance',
      url: 'https://finance.yahoo.com/',
      coverage: ['JSE (.JO)', 'EGX (.CA)', 'MASI (^MASI)'],
      type: 'API non-officielle',
      delay: '15min'
    },
    {
      name: 'Investing.com',
      url: 'https://www.investing.com/',
      coverage: ['Toutes les bourses'],
      type: 'Web',
      delay: 'Retardé'
    }
  ],
  official: [
    {
      name: 'NGX API',
      url: 'https://marketdataapiv3.ngxgroup.com/',
      coverage: ['NGX'],
      type: 'REST API',
      pricing: 'Commercial'
    },
    {
      name: 'JSE Market Data',
      url: 'https://www.jse.co.za/market-data',
      coverage: ['JSE'],
      type: 'Commercial',
      pricing: 'Commercial'
    }
  ],
  packages: [
    {
      name: 'BRVM (R Package)',
      url: 'https://github.com/Koffi-Fredysessie/BRVM',
      coverage: ['BRVM'],
      type: 'R Package',
      pricing: 'Gratuit'
    },
    {
      name: 'afrimarket (Python)',
      url: 'https://github.com/ambroseikpele/afrimarket',
      coverage: ['NGX', 'NSE Kenya'],
      type: 'Python Package',
      pricing: 'Gratuit'
    }
  ]
};
