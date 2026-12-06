export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD' | 'AUD' | 'CAD';

export interface CountryOption {
  iso: string;
  name: string;
  dialCode: string;
  currency: SupportedCurrency;
}

export const CURRENCY_META: Record<
  SupportedCurrency,
  { code: SupportedCurrency; symbol: string; name: string; inrPerUnit: number }
> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)', inrPerUnit: 1 },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar (USD)', inrPerUnit: 85 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro (EUR)', inrPerUnit: 92 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound (GBP)', inrPerUnit: 108 },
  AED: { code: 'AED', symbol: 'AED ', name: 'UAE Dirham (AED)', inrPerUnit: 23.15 },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar (SGD)', inrPerUnit: 63 },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar (AUD)', inrPerUnit: 55 },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar (CAD)', inrPerUnit: 61 }
};

export function formatCurrencyAmount(amount: number, currency: string = 'INR'): string {
  const code = (currency?.toUpperCase() in CURRENCY_META
    ? currency.toUpperCase()
    : 'INR') as SupportedCurrency;
  const meta = CURRENCY_META[code];
  if (code === 'INR') {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
  }
  const hasDecimals = Math.abs(amount - Math.round(amount)) > 0.001;
  return `${meta.symbol}${amount.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  })}`;
}

export function convertInrPreview(amountInr: number, currency: SupportedCurrency): number {
  if (currency === 'INR') return Math.round(amountInr);
  const rate = CURRENCY_META[currency].inrPerUnit;
  return Math.max(1, Math.round((amountInr / rate) * 100) / 100);
}

// Full ISO-3166 international dialing codes list (every country worldwide)
const RAW_COUNTRIES: Array<[string, string, string, SupportedCurrency?]> = [
  ['IN', 'India', '+91', 'INR'],
  ['US', 'United States', '+1', 'USD'],
  ['GB', 'United Kingdom', '+44', 'GBP'],
  ['AE', 'United Arab Emirates', '+971', 'AED'],
  ['SG', 'Singapore', '+65', 'SGD'],
  ['AU', 'Australia', '+61', 'AUD'],
  ['CA', 'Canada', '+1', 'CAD'],
  ['DE', 'Germany', '+49', 'EUR'],
  ['FR', 'France', '+33', 'EUR'],
  ['SA', 'Saudi Arabia', '+966', 'USD'],
  ['AF', 'Afghanistan', '+93'],
  ['AL', 'Albania', '+355', 'EUR'],
  ['DZ', 'Algeria', '+213'],
  ['AS', 'American Samoa', '+1684'],
  ['AD', 'Andorra', '+376', 'EUR'],
  ['AO', 'Angola', '+244'],
  ['AI', 'Anguilla', '+1264'],
  ['AG', 'Antigua and Barbuda', '+1268'],
  ['AR', 'Argentina', '+54'],
  ['AM', 'Armenia', '+374'],
  ['AW', 'Aruba', '+297'],
  ['AT', 'Austria', '+43', 'EUR'],
  ['AZ', 'Azerbaijan', '+994'],
  ['BS', 'Bahamas', '+1242'],
  ['BH', 'Bahrain', '+973'],
  ['BD', 'Bangladesh', '+880'],
  ['BB', 'Barbados', '+1246'],
  ['BY', 'Belarus', '+375'],
  ['BE', 'Belgium', '+32', 'EUR'],
  ['BZ', 'Belize', '+501'],
  ['BJ', 'Benin', '+229'],
  ['BM', 'Bermuda', '+1441'],
  ['BT', 'Bhutan', '+975'],
  ['BO', 'Bolivia', '+591'],
  ['BA', 'Bosnia and Herzegovina', '+387'],
  ['BW', 'Botswana', '+267'],
  ['BR', 'Brazil', '+55'],
  ['BN', 'Brunei', '+673'],
  ['BG', 'Bulgaria', '+359', 'EUR'],
  ['BF', 'Burkina Faso', '+226'],
  ['BI', 'Burundi', '+257'],
  ['KH', 'Cambodia', '+855'],
  ['CM', 'Cameroon', '+237'],
  ['CV', 'Cape Verde', '+238'],
  ['KY', 'Cayman Islands', '+1345'],
  ['CF', 'Central African Republic', '+236'],
  ['TD', 'Chad', '+235'],
  ['CL', 'Chile', '+56'],
  ['CN', 'China', '+86'],
  ['CO', 'Colombia', '+57'],
  ['KM', 'Comoros', '+269'],
  ['CG', 'Congo', '+242'],
  ['CD', 'Congo (DRC)', '+243'],
  ['CK', 'Cook Islands', '+682'],
  ['CR', 'Costa Rica', '+506'],
  ['CI', "Cote d'Ivoire", '+225'],
  ['HR', 'Croatia', '+385', 'EUR'],
  ['CU', 'Cuba', '+53'],
  ['CY', 'Cyprus', '+357', 'EUR'],
  ['CZ', 'Czech Republic', '+420', 'EUR'],
  ['DK', 'Denmark', '+45', 'EUR'],
  ['DJ', 'Djibouti', '+253'],
  ['DM', 'Dominica', '+1767'],
  ['DO', 'Dominican Republic', '+1809'],
  ['EC', 'Ecuador', '+593'],
  ['EG', 'Egypt', '+20'],
  ['SV', 'El Salvador', '+503'],
  ['GQ', 'Equatorial Guinea', '+240'],
  ['ER', 'Eritrea', '+291'],
  ['EE', 'Estonia', '+372', 'EUR'],
  ['SZ', 'Eswatini', '+268'],
  ['ET', 'Ethiopia', '+251'],
  ['FJ', 'Fiji', '+679'],
  ['FI', 'Finland', '+358', 'EUR'],
  ['GF', 'French Guiana', '+594'],
  ['PF', 'French Polynesia', '+689'],
  ['GA', 'Gabon', '+241'],
  ['GM', 'Gambia', '+220'],
  ['GE', 'Georgia', '+995'],
  ['GH', 'Ghana', '+233'],
  ['GI', 'Gibraltar', '+350', 'GBP'],
  ['GR', 'Greece', '+30', 'EUR'],
  ['GL', 'Greenland', '+299'],
  ['GD', 'Grenada', '+1473'],
  ['GP', 'Guadeloupe', '+590'],
  ['GU', 'Guam', '+1671'],
  ['GT', 'Guatemala', '+502'],
  ['GN', 'Guinea', '+224'],
  ['GW', 'Guinea-Bissau', '+245'],
  ['GY', 'Guyana', '+592'],
  ['HT', 'Haiti', '+509'],
  ['HN', 'Honduras', '+504'],
  ['HK', 'Hong Kong', '+852'],
  ['HU', 'Hungary', '+36', 'EUR'],
  ['IS', 'Iceland', '+354'],
  ['ID', 'Indonesia', '+62'],
  ['IR', 'Iran', '+98'],
  ['IQ', 'Iraq', '+964'],
  ['IE', 'Ireland', '+353', 'EUR'],
  ['IL', 'Israel', '+972'],
  ['IT', 'Italy', '+39', 'EUR'],
  ['JM', 'Jamaica', '+1876'],
  ['JP', 'Japan', '+81'],
  ['JO', 'Jordan', '+962'],
  ['KZ', 'Kazakhstan', '+7'],
  ['KE', 'Kenya', '+254'],
  ['KI', 'Kiribati', '+686'],
  ['KW', 'Kuwait', '+965'],
  ['KG', 'Kyrgyzstan', '+996'],
  ['LA', 'Laos', '+856'],
  ['LV', 'Latvia', '+371', 'EUR'],
  ['LB', 'Lebanon', '+961'],
  ['LS', 'Lesotho', '+266'],
  ['LR', 'Liberia', '+231'],
  ['LY', 'Libya', '+218'],
  ['LI', 'Liechtenstein', '+423', 'EUR'],
  ['LT', 'Lithuania', '+370', 'EUR'],
  ['LU', 'Luxembourg', '+352', 'EUR'],
  ['MO', 'Macau', '+853'],
  ['MG', 'Madagascar', '+261'],
  ['MW', 'Malawi', '+265'],
  ['MY', 'Malaysia', '+60'],
  ['MV', 'Maldives', '+960'],
  ['ML', 'Mali', '+223'],
  ['MT', 'Malta', '+356', 'EUR'],
  ['MH', 'Marshall Islands', '+692'],
  ['MQ', 'Martinique', '+596'],
  ['MR', 'Mauritania', '+222'],
  ['MU', 'Mauritius', '+230'],
  ['MX', 'Mexico', '+52'],
  ['FM', 'Micronesia', '+691'],
  ['MD', 'Moldova', '+373'],
  ['MC', 'Monaco', '+377', 'EUR'],
  ['MN', 'Mongolia', '+976'],
  ['ME', 'Montenegro', '+382', 'EUR'],
  ['MS', 'Montserrat', '+1664'],
  ['MA', 'Morocco', '+212'],
  ['MZ', 'Mozambique', '+258'],
  ['MM', 'Myanmar', '+95'],
  ['NA', 'Namibia', '+264'],
  ['NR', 'Nauru', '+674'],
  ['NP', 'Nepal', '+977'],
  ['NL', 'Netherlands', '+31', 'EUR'],
  ['NC', 'New Caledonia', '+687'],
  ['NZ', 'New Zealand', '+64'],
  ['NI', 'Nicaragua', '+505'],
  ['NE', 'Niger', '+227'],
  ['NG', 'Nigeria', '+234'],
  ['MK', 'North Macedonia', '+389'],
  ['NO', 'Norway', '+47'],
  ['OM', 'Oman', '+968'],
  ['PK', 'Pakistan', '+92'],
  ['PW', 'Palau', '+680'],
  ['PS', 'Palestine', '+970'],
  ['PA', 'Panama', '+507'],
  ['PG', 'Papua New Guinea', '+675'],
  ['PY', 'Paraguay', '+595'],
  ['PE', 'Peru', '+51'],
  ['PH', 'Philippines', '+63'],
  ['PL', 'Poland', '+48', 'EUR'],
  ['PT', 'Portugal', '+351', 'EUR'],
  ['PR', 'Puerto Rico', '+1787'],
  ['QA', 'Qatar', '+974'],
  ['RE', 'Reunion', '+262'],
  ['RO', 'Romania', '+40', 'EUR'],
  ['RU', 'Russia', '+7'],
  ['RW', 'Rwanda', '+250'],
  ['KN', 'Saint Kitts and Nevis', '+1869'],
  ['LC', 'Saint Lucia', '+1758'],
  ['VC', 'Saint Vincent & Grenadines', '+1784'],
  ['WS', 'Samoa', '+685'],
  ['SM', 'San Marino', '+378', 'EUR'],
  ['ST', 'Sao Tome and Principe', '+239'],
  ['SN', 'Senegal', '+221'],
  ['RS', 'Serbia', '+381'],
  ['SC', 'Seychelles', '+248'],
  ['SL', 'Sierra Leone', '+232'],
  ['SK', 'Slovakia', '+421', 'EUR'],
  ['SI', 'Slovenia', '+386', 'EUR'],
  ['SB', 'Solomon Islands', '+677'],
  ['SO', 'Somalia', '+252'],
  ['ZA', 'South Africa', '+27'],
  ['KR', 'South Korea', '+82'],
  ['SS', 'South Sudan', '+211'],
  ['ES', 'Spain', '+34', 'EUR'],
  ['LK', 'Sri Lanka', '+94'],
  ['SD', 'Sudan', '+249'],
  ['SR', 'Suriname', '+597'],
  ['SE', 'Sweden', '+46', 'EUR'],
  ['CH', 'Switzerland', '+41', 'EUR'],
  ['SY', 'Syria', '+963'],
  ['TW', 'Taiwan', '+886'],
  ['TJ', 'Tajikistan', '+992'],
  ['TZ', 'Tanzania', '+255'],
  ['TH', 'Thailand', '+66'],
  ['TL', 'Timor-Leste', '+670'],
  ['TG', 'Togo', '+228'],
  ['TO', 'Tonga', '+676'],
  ['TT', 'Trinidad and Tobago', '+1868'],
  ['TN', 'Tunisia', '+216'],
  ['TR', 'Turkey', '+90'],
  ['TM', 'Turkmenistan', '+993'],
  ['TC', 'Turks and Caicos Islands', '+1649'],
  ['TV', 'Tuvalu', '+688'],
  ['UG', 'Uganda', '+256'],
  ['UA', 'Ukraine', '+380'],
  ['UY', 'Uruguay', '+598'],
  ['UZ', 'Uzbekistan', '+998'],
  ['VU', 'Vanuatu', '+678'],
  ['VE', 'Venezuela', '+58'],
  ['VN', 'Vietnam', '+84'],
  ['VG', 'Virgin Islands (British)', '+1284'],
  ['VI', 'Virgin Islands (US)', '+1340'],
  ['YE', 'Yemen', '+967'],
  ['ZM', 'Zambia', '+260'],
  ['ZW', 'Zimbabwe', '+263']
];

export const ALL_COUNTRIES: CountryOption[] = RAW_COUNTRIES.map(([iso, name, dialCode, currency]) => ({
  iso,
  name,
  dialCode,
  currency: currency || 'USD'
}));

export function detectDefaultCountry(): CountryOption {
  if (typeof window === 'undefined') return ALL_COUNTRIES[0];
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Calcutta') || tz.includes('Kolkata')) {
      return ALL_COUNTRIES.find((c) => c.iso === 'IN') || ALL_COUNTRIES[0];
    }
    if (tz.includes('Dubai')) return ALL_COUNTRIES.find((c) => c.iso === 'AE') || ALL_COUNTRIES[0];
    if (tz.includes('London')) return ALL_COUNTRIES.find((c) => c.iso === 'GB') || ALL_COUNTRIES[0];
    if (tz.includes('Singapore')) return ALL_COUNTRIES.find((c) => c.iso === 'SG') || ALL_COUNTRIES[0];
    if (tz.includes('Sydney') || tz.includes('Melbourne')) {
      return ALL_COUNTRIES.find((c) => c.iso === 'AU') || ALL_COUNTRIES[0];
    }
    if (tz.includes('Toronto') || tz.includes('Vancouver')) {
      return ALL_COUNTRIES.find((c) => c.iso === 'CA') || ALL_COUNTRIES[0];
    }
    if (tz.startsWith('Europe/')) {
      return ALL_COUNTRIES.find((c) => c.iso === 'DE') || ALL_COUNTRIES[0];
    }
    if (tz.startsWith('America/')) {
      return ALL_COUNTRIES.find((c) => c.iso === 'US') || ALL_COUNTRIES[0];
    }
    const lang = navigator.language || '';
    const region = lang.split('-')[1]?.toUpperCase();
    if (region) {
      const match = ALL_COUNTRIES.find((c) => c.iso === region);
      if (match) return match;
    }
  } catch {
    // Fallback cleanly to India / first country
  }
  return ALL_COUNTRIES[0];
}

export function splitInternationalPhone(fullPhone?: string): {
  country: CountryOption;
  localNumber: string;
} {
  const defaultCountry = detectDefaultCountry();
  if (!fullPhone || !fullPhone.trim()) {
    return { country: defaultCountry, localNumber: '' };
  }
  const trimmed = fullPhone.trim();
  if (!trimmed.startsWith('+')) {
    return { country: defaultCountry, localNumber: trimmed };
  }
  // Longest matching dial code first so +1684 matches before +1, +971 before +97, etc.
  const sortedByLen = [...ALL_COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length);
  for (const c of sortedByLen) {
    if (trimmed.startsWith(c.dialCode)) {
      const rest = trimmed.slice(c.dialCode.length).trim();
      return { country: c, localNumber: rest };
    }
  }
  return { country: defaultCountry, localNumber: trimmed };
}
