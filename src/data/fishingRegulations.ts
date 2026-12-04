import { translateSpecies } from '../i18n/translations';
import { FishingRegulation, LanguageCode } from '../types/fishing';

export const REGULATION_COUNTRY_OPTIONS: { code: string; label: string }[] = [
  { code: 'RS', label: 'RS · Srbija' },
  { code: 'HR', label: 'HR · Hrvatska' },
  { code: 'BA', label: 'BA · Bosna i Hercegovina' },
  { code: 'ME', label: 'ME · Crna Gora' },
  { code: 'SI', label: 'SI · Slovenija' },
  { code: 'MK', label: 'MK · Severna Makedonija' },
  { code: 'BG', label: 'BG · България' },
  { code: 'RO', label: 'RO · România' },
  { code: 'GR', label: 'GR · Ελλάδα' },
  { code: 'HU', label: 'HU · Magyarország' },
  { code: 'SK', label: 'SK · Slovensko' },
  { code: 'CZ', label: 'CZ · Česko' },
  { code: 'DE', label: 'DE · Deutschland' },
  { code: 'AT', label: 'AT · Österreich' },
  { code: 'PL', label: 'PL · Polska' },
  { code: 'NL', label: 'NL · Nederland' },
  { code: 'FR', label: 'FR · France' },
  { code: 'ES', label: 'ES · España' },
  { code: 'IT', label: 'IT · Italia' },
  { code: 'EU', label: 'EU · General' },
];

export const FISHING_REGULATIONS: FishingRegulation[] = [
  // --- SEZONSKI LOVOSTAJ ---
  {
    species: 'Šaran',
    closedSeasonText: '01.04 – 31.05',
    closedStartMonthDay: [4, 1],
    closedEndMonthDay: [5, 31],
    minLengthCm: 30,
    maxLengthCm: 70,
    slotLimitNote: 'Trofejni primerci iznad 70 cm (C&R)',
    dailyLimitText: 'Max 3 kom ili 5 kg',
    note: 'Zabranjen lov u vreme mresta; primerci ispod 30 cm i trofejni iznad 70 cm vraćaju se u vodu.',
  },
  {
    species: 'Smuđ',
    closedSeasonText: '01.03 – 30.04',
    closedStartMonthDay: [3, 1],
    closedEndMonthDay: [4, 30],
    minLengthCm: 40,
    maxLengthCm: 75,
    slotLimitNote: 'Matica iznad 75 cm (preporučen C&R)',
    dailyLimitText: 'Max 3 kom/dan',
    note: 'U periodu lovostaja zabranjeno je zadržavanje i ciljani lov smuđa.',
  },
  {
    species: 'Smuđ kamenjar',
    closedSeasonText: '01.03 – 30.04',
    closedStartMonthDay: [3, 1],
    closedEndMonthDay: [4, 30],
    minLengthCm: 25,
    maxLengthCm: null,
    dailyLimitText: 'Max 3 kom ili 5 kg',
    note: 'Manji srodnik smuđa; zabranjen lov tokom prolećnog mresta.',
  },
  {
    species: 'Štuka',
    closedSeasonText: '01.02 – 31.03',
    closedStartMonthDay: [2, 1],
    closedEndMonthDay: [3, 31],
    minLengthCm: 40,
    maxLengthCm: 85,
    slotLimitNote: 'Prozor mera: 40–85 cm (matica > 85 cm C&R)',
    dailyLimitText: 'Max 3 kom/dan',
    note: 'Rani prolećni mrest; poštujte minimalnu (40 cm) i gornju zaštitnu meru (85 cm).',
  },
  {
    species: 'Som',
    closedSeasonText: '01.05 – 15.06',
    closedStartMonthDay: [5, 1],
    closedEndMonthDay: [6, 15],
    minLengthCm: 60,
    maxLengthCm: 150,
    slotLimitNote: 'Maksimalna mera 150 cm (1 trofejni po reviru)',
    dailyLimitText: 'Max 3 kom ili 5 kg',
    note: 'Minimalna mera 60 cm; u periodu mresta čuva gnezdo i lako je ranjiv.',
  },
  {
    species: 'Bucov',
    closedSeasonText: '15.04 – 15.06',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [6, 15],
    minLengthCm: 30,
    maxLengthCm: 65,
    dailyLimitText: 'Max 3 kom/dan',
    note: 'Grabljivica otvorenih voda; minimalna mera 30 cm.',
  },
  {
    species: 'Mrena',
    closedSeasonText: '15.04 – 31.05',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [5, 31],
    minLengthCm: 25,
    maxLengthCm: 55,
    dailyLimitText: 'Do 5 kg ukupno',
    note: 'Ikra mrene je otrovna i nije za ishranu.',
  },
  {
    species: 'Skobalj',
    closedSeasonText: '15.04 – 31.05',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [5, 31],
    minLengthCm: 20,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Mresti se na šljunkovitim plićacima u proleće.',
  },
  {
    species: 'Klen',
    closedSeasonText: '15.04 – 31.05',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [5, 31],
    minLengthCm: 20,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Minimalna mera 20 cm na većini rečnih tokova.',
  },
  {
    species: 'Deverika',
    closedSeasonText: '15.04 – 31.05',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [5, 31],
    minLengthCm: 20,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Minimalna mera 20 cm; mrest u priobalnom rastinju.',
  },
  {
    species: 'Jez',
    closedSeasonText: '15.04 – 31.05',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [5, 31],
    minLengthCm: 20,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Rečna ciprinidna vrsta; minimalna mera 20 cm.',
  },
  {
    species: 'Plotica',
    closedSeasonText: '15.04 – 31.05',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [5, 31],
    minLengthCm: 20,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Zaštićena u prolećnom mrestu; minimalna mera 20 cm.',
  },
  {
    species: 'Nosara (Šljiva)',
    closedSeasonText: '15.04 – 31.05',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [5, 31],
    minLengthCm: 20,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Migratorna ciprinidna vrsta; zabrana u vreme prolećnog mresta.',
  },
  {
    species: 'Kesega',
    closedSeasonText: '15.04 – 31.05',
    closedStartMonthDay: [4, 15],
    closedEndMonthDay: [5, 31],
    minLengthCm: 15,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Srodnik deverike; poštuje se prolećni lovostaj.',
  },
  {
    species: 'Pastrmka',
    closedSeasonText: '01.10 – 01.03',
    closedStartMonthDay: [10, 1],
    closedEndMonthDay: [3, 1],
    minLengthCm: 25,
    maxLengthCm: 45,
    slotLimitNote: 'Trofejni primerci iznad 45 cm (C&R)',
    dailyLimitText: 'Max 3 kom/dan',
    note: 'Na salmonidnim vodama često važi režim Uhvati i Pusti (C&R).',
  },
  {
    species: 'Lipljen',
    closedSeasonText: '01.03 – 31.05',
    closedStartMonthDay: [3, 1],
    closedEndMonthDay: [5, 31],
    minLengthCm: 30,
    maxLengthCm: 45,
    dailyLimitText: 'Max 1–2 kom ili C&R',
    note: 'Osetljiva salmonidna vrsta — u većini evropskih revira obavezan C&R.',
  },
  {
    species: 'Mladica',
    closedSeasonText: '01.03 – 31.08',
    closedStartMonthDay: [3, 1],
    closedEndMonthDay: [8, 31],
    minLengthCm: 100,
    maxLengthCm: 120,
    dailyLimitText: 'Strogo zaštićena / C&R',
    note: 'Minimalna mera 100 cm; na većini voda obavezan povratak u vodu.',
  },

  // --- TRAJNA ZABRANA ---
  {
    species: 'Kečiga',
    closedSeasonText: 'Trajni lovostaj',
    permanentBan: true,
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: '0 kom — zabranjeno',
    note: 'Trajno zaštićena vrsta u Dunavu i pritokama — svaki slučajni ulov odmah vratiti u vodu.',
  },
  {
    species: 'Jesetra / Moruna',
    closedSeasonText: 'Trajni lovostaj',
    permanentBan: true,
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: '0 kom — zabranjeno',
    note: 'Strogo zaštićena vrsta u celom slivu Dunava — trajna zabrana lova i zadržavanja.',
  },
  {
    species: 'Zlatni karaš',
    closedSeasonText: 'Trajni lovostaj',
    permanentBan: true,
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: '0 kom — zabranjeno',
    note: 'Autohtoni zlatni karaš (Carassius carassius) je trajno zaštićen — ne mešati sa babuškom.',
  },
  {
    species: 'Linjak',
    closedSeasonText: 'Trajni lovostaj (RS) / 01.05–30.06 (EU)',
    permanentBan: true,
    minLengthCm: 25,
    maxLengthCm: 45,
    dailyLimitText: '0 kom (RS) / Max 2 (EU)',
    note: 'Zaštićena vrsta u opadanju — u RS obavezno vraćanje u vodu.',
  },
  {
    species: 'Čikov',
    closedSeasonText: 'Trajni lovostaj',
    permanentBan: true,
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: '0 kom — zabranjeno',
    note: 'Strogo zaštićena autohtona vrsta; zabranjen lov i upotreba kao živog mamca.',
  },
  {
    species: 'Manić',
    closedSeasonText: 'Trajni lovostaj',
    permanentBan: true,
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: '0 kom — zabranjeno',
    note: 'Jedini slatkovodni bakalar; trajno zaštićen — odmah vratiti u vodu.',
  },
  {
    species: 'Glavatica',
    closedSeasonText: 'Trajni lovostaj',
    permanentBan: true,
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: '0 kom — zabranjeno',
    note: 'Endemska zaštićena salmonidna vrsta — stroga zabrana zadržavanja.',
  },

  // --- DOZVOLJENO CELE GODINE ---
  {
    species: 'Babuška',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: 'Bez ograničenja',
    note: 'Alohtona vrsta — dozvoljen lov tokom cele godine bez ograničenja dužine i količine.',
  },
  {
    species: 'Amur',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: 40,
    maxLengthCm: null,
    dailyLimitText: 'Max 3 kom ili 5 kg',
    note: 'Nema lovostaja, minimalna mera 40 cm na većini otvorenih voda.',
  },
  {
    species: 'Tolstolobik',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: 'Bez ograničenja / 5 kg',
    note: 'Alohtona vrsta bez lovostaja — dozvoljen lov tokom cele godine.',
  },
  {
    species: 'Grgeč / Bandar',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: 10,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg ukupno',
    note: 'Nema opšteg lovostaja; cenjena sportska grabljivica za ultra-light varaličarenje.',
  },
  {
    species: 'Bodorka',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Dozvoljen lov cele godine u okviru opšteg dnevnog limita od 5 kg.',
  },
  {
    species: 'Crvenperka',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Dozvoljen lov cele godine u okviru opšteg dnevnog limita od 5 kg.',
  },
  {
    species: 'Uklija',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: 'Do 5 kg bele ribe',
    note: 'Dozvoljen lov tokom cele godine.',
  },
  {
    species: 'Cverglan / Terpan',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: 'Bez ograničenja',
    note: 'Invazivna alohtona vrsta — bez lovostaja i bez ograničenja.',
  },
  {
    species: 'Sunčanica',
    closedSeasonText: 'Nema lovostaja',
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: 'Bez ograničenja',
    note: 'Invazivna alohtona vrsta — bez lovostaja i bez ograničenja.',
  },
  {
    species: 'Bas (Velikousti grgeč)',
    closedSeasonText: 'Nema lovostaja (RS) / Proleće C&R',
    minLengthCm: null,
    maxLengthCm: null,
    dailyLimitText: 'Bez ograničenja / C&R',
    note: 'Popularna sportska riba — preporučuje se Catch & Release u prolećnom periodu gnezda.',
  },
];

type CountryOverride = Partial<
  Pick<
    FishingRegulation,
    'closedSeasonText' | 'closedStartMonthDay' | 'closedEndMonthDay' | 'minLengthCm' | 'maxLengthCm' | 'permanentBan' | 'dailyLimitText' | 'note'
  >
>;

const COUNTRY_OVERRIDES: Record<string, Record<string, CountryOverride>> = {
  HR: {
    Šaran: { minLengthCm: 35, maxLengthCm: 70, closedSeasonText: '01.04 – 31.05', closedStartMonthDay: [4, 1], closedEndMonthDay: [5, 31], dailyLimitText: 'Max 2 kom / dan' },
    Smuđ: { minLengthCm: 40, maxLengthCm: 75, closedSeasonText: '01.03 – 31.05', closedStartMonthDay: [3, 1], closedEndMonthDay: [5, 31] },
    Štuka: { minLengthCm: 40, maxLengthCm: 85, closedSeasonText: '01.02 – 31.03', closedStartMonthDay: [2, 1], closedEndMonthDay: [3, 31] },
    Som: { minLengthCm: 60, maxLengthCm: 150, closedSeasonText: '16.04 – 15.06', closedStartMonthDay: [4, 16], closedEndMonthDay: [6, 15] },
    Pastrmka: { minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.10 – 28.02', closedStartMonthDay: [10, 1], closedEndMonthDay: [2, 28] },
    Lipljen: { minLengthCm: 30, maxLengthCm: 45, closedSeasonText: '01.01 – 15.05', closedStartMonthDay: [1, 1], closedEndMonthDay: [5, 15] },
    Mladica: { minLengthCm: 80, maxLengthCm: 115, closedSeasonText: '16.02 – 30.09', closedStartMonthDay: [2, 16], closedEndMonthDay: [9, 30] },
    Linjak: { permanentBan: false, closedSeasonText: '01.05 – 30.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 30], minLengthCm: 20, maxLengthCm: 40 },
  },
  BA: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: '01.04 – 31.05', closedStartMonthDay: [4, 1], closedEndMonthDay: [5, 31] },
    Smuđ: { minLengthCm: 40, maxLengthCm: 75, closedSeasonText: '01.03 – 31.05', closedStartMonthDay: [3, 1], closedEndMonthDay: [5, 31] },
    Štuka: { minLengthCm: 40, maxLengthCm: 85, closedSeasonText: '01.02 – 31.03', closedStartMonthDay: [2, 1], closedEndMonthDay: [3, 31] },
    Som: { minLengthCm: 60, maxLengthCm: 150, closedSeasonText: '16.04 – 15.06', closedStartMonthDay: [4, 16], closedEndMonthDay: [6, 15] },
    Pastrmka: { minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.10 – 28.02', closedStartMonthDay: [10, 1], closedEndMonthDay: [2, 28] },
    Lipljen: { minLengthCm: 30, maxLengthCm: 45, closedSeasonText: '01.01 – 15.05', closedStartMonthDay: [1, 1], closedEndMonthDay: [5, 15] },
    Mladica: { minLengthCm: 70, maxLengthCm: 110, closedSeasonText: '01.03 – 31.05', closedStartMonthDay: [3, 1], closedEndMonthDay: [5, 31], dailyLimitText: 'Strogi C&R (Una / Drina / Sana)' },
    Glavatica: { permanentBan: false, minLengthCm: 60, maxLengthCm: 100, closedSeasonText: '01.10 – 31.03', closedStartMonthDay: [10, 1], closedEndMonthDay: [3, 31], dailyLimitText: 'C&R (Neretva)' },
    Mrena: { minLengthCm: 25, maxLengthCm: 55, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.05 – 30.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 30] },
  },
  ME: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: '15.03 – 15.05 (Skadarsko jezero)', closedStartMonthDay: [3, 15], closedEndMonthDay: [5, 15] },
    Pastrmka: { minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.10 – 31.03', closedStartMonthDay: [10, 1], closedEndMonthDay: [3, 31] },
    Lipljen: { minLengthCm: 30, maxLengthCm: 45, closedSeasonText: '01.03 – 15.05', closedStartMonthDay: [3, 1], closedEndMonthDay: [5, 15] },
    Mladica: { minLengthCm: 70, maxLengthCm: 110, closedSeasonText: '01.03 – 31.05', closedStartMonthDay: [3, 1], closedEndMonthDay: [5, 31], dailyLimitText: 'C&R (Lim / Tara)' },
    Glavatica: { permanentBan: false, minLengthCm: 60, maxLengthCm: 100, closedSeasonText: '01.10 – 31.03', closedStartMonthDay: [10, 1], closedEndMonthDay: [3, 31], dailyLimitText: 'C&R (Morača / Zeta)' },
    Som: { minLengthCm: 60, maxLengthCm: 150, closedSeasonText: '15.04 – 15.06', closedStartMonthDay: [4, 15], closedEndMonthDay: [6, 15] },
    Klen: { minLengthCm: 20, maxLengthCm: null, closedSeasonText: '15.03 – 15.05', closedStartMonthDay: [3, 15], closedEndMonthDay: [5, 15] },
    Skobalj: { minLengthCm: 20, maxLengthCm: null, closedSeasonText: '15.03 – 15.05', closedStartMonthDay: [3, 15], closedEndMonthDay: [5, 15] },
    Uklija: { minLengthCm: null, maxLengthCm: null, closedSeasonText: '15.03 – 15.05 (Skadarsko jezero)', closedStartMonthDay: [3, 15], closedEndMonthDay: [5, 15] },
  },
  MK: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: '01.05 – 31.05', closedStartMonthDay: [5, 1], closedEndMonthDay: [5, 31] },
    Pastrmka: { minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.10 – 28.02', closedStartMonthDay: [10, 1], closedEndMonthDay: [2, 28], dailyLimitText: 'Ohridska pastrmka — zaštićena / C&R' },
    Smuđ: { minLengthCm: 40, maxLengthCm: 75, closedSeasonText: '01.03 – 30.04', closedStartMonthDay: [3, 1], closedEndMonthDay: [4, 30] },
    Štuka: { minLengthCm: 40, maxLengthCm: 85, closedSeasonText: '01.02 – 31.03', closedStartMonthDay: [2, 1], closedEndMonthDay: [3, 31] },
    Som: { minLengthCm: 60, maxLengthCm: 150, closedSeasonText: '01.05 – 15.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 15] },
    Mrena: { minLengthCm: 20, maxLengthCm: 50, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Klen: { minLengthCm: 20, maxLengthCm: null, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Skobalj: { minLengthCm: 20, maxLengthCm: null, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.05 – 31.05', closedStartMonthDay: [5, 1], closedEndMonthDay: [5, 31] },
  },
  BG: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Smuđ: { minLengthCm: 45, maxLengthCm: 75, closedSeasonText: '15.03 – 15.05', closedStartMonthDay: [3, 15], closedEndMonthDay: [5, 15] },
    Štuka: { minLengthCm: 35, maxLengthCm: 80, closedSeasonText: '15.02 – 30.04', closedStartMonthDay: [2, 15], closedEndMonthDay: [4, 30] },
    Som: { minLengthCm: 65, maxLengthCm: 150, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Bucov: { minLengthCm: 25, maxLengthCm: 65, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Pastrmka: { minLengthCm: 23, maxLengthCm: 45, closedSeasonText: '01.10 – 31.01', closedStartMonthDay: [10, 1], closedEndMonthDay: [1, 31] },
    Mrena: { minLengthCm: 25, maxLengthCm: 55, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Linjak: { permanentBan: false, minLengthCm: 20, maxLengthCm: 40, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Kečiga: { permanentBan: true, minLengthCm: null, maxLengthCm: null, closedSeasonText: 'Trajna zabrana (Dunav / IARA)' },
  },
  GR: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: '15.04 – 31.05 (regional)', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Som: { minLengthCm: 60, maxLengthCm: 150, closedSeasonText: '15.04 – 31.05 (regional)', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Štuka: { minLengthCm: 40, maxLengthCm: 80, closedSeasonText: '01.02 – 31.03', closedStartMonthDay: [2, 1], closedEndMonthDay: [3, 31] },
    Smuđ: { minLengthCm: 40, maxLengthCm: 75, closedSeasonText: '01.03 – 30.04', closedStartMonthDay: [3, 1], closedEndMonthDay: [4, 30] },
    Pastrmka: { minLengthCm: 22, maxLengthCm: 40, closedSeasonText: '01.11 – 15.02', closedStartMonthDay: [11, 1], closedEndMonthDay: [2, 15] },
    Mrena: { minLengthCm: 25, maxLengthCm: 50, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Klen: { minLengthCm: 20, maxLengthCm: null, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
  },
  HU: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: '02.05 – 31.05', closedStartMonthDay: [5, 2], closedEndMonthDay: [5, 31], dailyLimitText: 'Max 3 db/nap (Balaton: max 70 cm C&R)' },
    Smuđ: { minLengthCm: 35, maxLengthCm: 70, closedSeasonText: '01.03 – 30.04', closedStartMonthDay: [3, 1], closedEndMonthDay: [4, 30] },
    Štuka: { minLengthCm: 40, maxLengthCm: 75, closedSeasonText: '01.02 – 31.03', closedStartMonthDay: [2, 1], closedEndMonthDay: [3, 31] },
    Som: { minLengthCm: 60, maxLengthCm: 150, closedSeasonText: '02.05 – 15.06', closedStartMonthDay: [5, 2], closedEndMonthDay: [6, 15] },
    Bucov: { minLengthCm: 40, maxLengthCm: 70, closedSeasonText: '01.03 – 30.04', closedStartMonthDay: [3, 1], closedEndMonthDay: [4, 30] },
    Mrena: { minLengthCm: 40, maxLengthCm: 65, closedSeasonText: '15.04 – 31.05', closedStartMonthDay: [4, 15], closedEndMonthDay: [5, 31] },
    Linjak: { permanentBan: false, closedSeasonText: '02.05 – 15.06', closedStartMonthDay: [5, 2], closedEndMonthDay: [6, 15], minLengthCm: 25, maxLengthCm: 45 },
  },
  SK: {
    Šaran: { minLengthCm: 40, maxLengthCm: 70, closedSeasonText: '15.03 – 31.05', closedStartMonthDay: [3, 15], closedEndMonthDay: [5, 31], dailyLimitText: 'Max 2 ks/deň' },
    Smuđ: { minLengthCm: 50, maxLengthCm: 80, closedSeasonText: '01.01 – 15.06', closedStartMonthDay: [1, 1], closedEndMonthDay: [6, 15] },
    Štuka: { minLengthCm: 60, maxLengthCm: 90, closedSeasonText: '01.01 – 31.05', closedStartMonthDay: [1, 1], closedEndMonthDay: [5, 31] },
    Som: { minLengthCm: 70, maxLengthCm: 160, closedSeasonText: '01.01 – 15.06', closedStartMonthDay: [1, 1], closedEndMonthDay: [6, 15] },
    Pastrmka: { minLengthCm: 27, maxLengthCm: 45, closedSeasonText: '01.09 – 15.04', closedStartMonthDay: [9, 1], closedEndMonthDay: [4, 15] },
    Lipljen: { minLengthCm: 33, maxLengthCm: 45, closedSeasonText: '01.01 – 31.05', closedStartMonthDay: [1, 1], closedEndMonthDay: [5, 31] },
    Mladica: { minLengthCm: 90, maxLengthCm: 120, closedSeasonText: '01.01 – 31.10', closedStartMonthDay: [1, 1], closedEndMonthDay: [10, 31] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '15.03 – 31.05', closedStartMonthDay: [3, 15], closedEndMonthDay: [5, 31] },
  },
  CZ: {
    Šaran: { minLengthCm: 40, maxLengthCm: 70, closedSeasonText: 'K70 C&R (bez opšteg lovostaja)', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Smuđ: { minLengthCm: 45, maxLengthCm: 75, closedSeasonText: '01.01 – 15.06', closedStartMonthDay: [1, 1], closedEndMonthDay: [6, 15] },
    Štuka: { minLengthCm: 50, maxLengthCm: 85, closedSeasonText: '01.01 – 15.06', closedStartMonthDay: [1, 1], closedEndMonthDay: [6, 15] },
    Som: { minLengthCm: 70, maxLengthCm: 160, closedSeasonText: '01.01 – 15.06', closedStartMonthDay: [1, 1], closedEndMonthDay: [6, 15] },
    Pastrmka: { minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.09 – 15.04', closedStartMonthDay: [9, 1], closedEndMonthDay: [4, 15] },
    Linjak: { permanentBan: false, minLengthCm: 20, maxLengthCm: 40, closedSeasonText: 'Bez opšteg lovostaja', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
  },
  DE: {
    Šaran: { minLengthCm: 35, maxLengthCm: 75, closedSeasonText: 'Po pokrajini (Bundesland)', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Smuđ: { minLengthCm: 45, maxLengthCm: 80, closedSeasonText: '01.03 – 31.05', closedStartMonthDay: [3, 1], closedEndMonthDay: [5, 31] },
    Štuka: { minLengthCm: 50, maxLengthCm: 90, closedSeasonText: '15.02 – 30.04', closedStartMonthDay: [2, 15], closedEndMonthDay: [4, 30] },
    Som: { minLengthCm: 70, maxLengthCm: 160, closedSeasonText: '01.05 – 30.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 30] },
    Pastrmka: { minLengthCm: 26, maxLengthCm: 50, closedSeasonText: '01.10 – 15.03', closedStartMonthDay: [10, 1], closedEndMonthDay: [3, 15] },
    Lipljen: { minLengthCm: 35, maxLengthCm: 50, closedSeasonText: '01.03 – 30.04', closedStartMonthDay: [3, 1], closedEndMonthDay: [4, 30] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.05 – 30.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 30] },
  },
  AT: {
    Šaran: { minLengthCm: 35, maxLengthCm: 70, closedSeasonText: '01.05 – 31.05', closedStartMonthDay: [5, 1], closedEndMonthDay: [5, 31] },
    Smuđ: { minLengthCm: 50, maxLengthCm: 80, closedSeasonText: '16.03 – 31.05', closedStartMonthDay: [3, 16], closedEndMonthDay: [5, 31] },
    Štuka: { minLengthCm: 50, maxLengthCm: 90, closedSeasonText: '01.02 – 30.04', closedStartMonthDay: [2, 1], closedEndMonthDay: [4, 30] },
    Som: { minLengthCm: 70, maxLengthCm: 160, closedSeasonText: '01.05 – 30.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 30] },
    Pastrmka: { minLengthCm: 26, maxLengthCm: 45, closedSeasonText: '01.10 – 15.03', closedStartMonthDay: [10, 1], closedEndMonthDay: [3, 15] },
    Mladica: { minLengthCm: 100, maxLengthCm: 120, closedSeasonText: '01.02 – 31.05', closedStartMonthDay: [2, 1], closedEndMonthDay: [5, 31] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.05 – 30.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 30] },
  },
  SI: {
    Šaran: { minLengthCm: 35, maxLengthCm: 70, closedSeasonText: '01.04 – 31.05', closedStartMonthDay: [4, 1], closedEndMonthDay: [5, 31] },
    Smuđ: { minLengthCm: 50, maxLengthCm: 80, closedSeasonText: '01.03 – 31.05', closedStartMonthDay: [3, 1], closedEndMonthDay: [5, 31] },
    Štuka: { minLengthCm: 50, maxLengthCm: 85, closedSeasonText: '01.02 – 30.04', closedStartMonthDay: [2, 1], closedEndMonthDay: [4, 30] },
    Som: { minLengthCm: 70, maxLengthCm: 150, closedSeasonText: '01.05 – 30.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 30] },
    Pastrmka: { minLengthCm: 26, maxLengthCm: 45, closedSeasonText: '01.10 – 31.03', closedStartMonthDay: [10, 1], closedEndMonthDay: [3, 31] },
    Mladica: { minLengthCm: 80, maxLengthCm: 115, closedSeasonText: '15.02 – 30.09', closedStartMonthDay: [2, 15], closedEndMonthDay: [9, 30], dailyLimitText: 'C&R ili 1 kom godišnje' },
    Lipljen: { minLengthCm: 35, maxLengthCm: 50, closedSeasonText: '01.12 – 15.05', closedStartMonthDay: [12, 1], closedEndMonthDay: [5, 15] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.05 – 30.06', closedStartMonthDay: [5, 1], closedEndMonthDay: [6, 30] },
  },
  FR: {
    Šaran: { minLengthCm: 30, maxLengthCm: 60, closedSeasonText: 'No-kill > 60 cm (2e cat.)', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Smuđ: { minLengthCm: 50, maxLengthCm: 75, closedSeasonText: '31.01 – 25.04', closedStartMonthDay: [1, 31], closedEndMonthDay: [4, 25] },
    Štuka: { minLengthCm: 60, maxLengthCm: 80, closedSeasonText: '31.01 – 25.04', closedStartMonthDay: [1, 31], closedEndMonthDay: [4, 25] },
    Som: { minLengthCm: null, maxLengthCm: null, closedSeasonText: 'Bez nacionalnog lovostaja (2e cat.)', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Pastrmka: { minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '15.09 – 10.03', closedStartMonthDay: [9, 15], closedEndMonthDay: [3, 10] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: 'Otvoreno (2e cat.)', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
  },
  ES: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: 'Regionalno / C&R', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Smuđ: { minLengthCm: 40, maxLengthCm: 80, closedSeasonText: 'Regionalno / C&R (Ebro)', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Štuka: { minLengthCm: 50, maxLengthCm: 85, closedSeasonText: 'Regionalno / C&R', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Som: { minLengthCm: null, maxLengthCm: null, closedSeasonText: 'Regionalno (Ebro)', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Pastrmka: { minLengthCm: 22, maxLengthCm: 40, closedSeasonText: '01.09 – 15.03', closedStartMonthDay: [9, 1], closedEndMonthDay: [3, 15] },
    Linjak: { permanentBan: false, minLengthCm: 20, maxLengthCm: 40, closedSeasonText: 'Regionalno', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
  },
  IT: {
    Šaran: { minLengthCm: 35, maxLengthCm: 70, closedSeasonText: '15.05 – 30.06', closedStartMonthDay: [5, 15], closedEndMonthDay: [6, 30] },
    Smuđ: { minLengthCm: 40, maxLengthCm: 75, closedSeasonText: '01.04 – 31.05', closedStartMonthDay: [4, 1], closedEndMonthDay: [5, 31] },
    Štuka: { minLengthCm: 50, maxLengthCm: 85, closedSeasonText: '01.01 – 31.03', closedStartMonthDay: [1, 1], closedEndMonthDay: [3, 31] },
    Som: { minLengthCm: null, maxLengthCm: null, closedSeasonText: 'Regionalno (Po / C&R)', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Pastrmka: { minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.10 – 28.02', closedStartMonthDay: [10, 1], closedEndMonthDay: [2, 28] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '15.05 – 30.06', closedStartMonthDay: [5, 15], closedEndMonthDay: [6, 30] },
  },
  PL: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: 'Po PZW okrugu', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
    Smuđ: { minLengthCm: 50, maxLengthCm: 80, closedSeasonText: '01.01 – 31.05', closedStartMonthDay: [1, 1], closedEndMonthDay: [5, 31] },
    Štuka: { minLengthCm: 50, maxLengthCm: 85, closedSeasonText: '01.01 – 30.04', closedStartMonthDay: [1, 1], closedEndMonthDay: [4, 30] },
    Som: { minLengthCm: 70, maxLengthCm: 150, closedSeasonText: '01.11 – 30.06', closedStartMonthDay: [11, 1], closedEndMonthDay: [6, 30] },
    Bucov: { minLengthCm: 40, maxLengthCm: 70, closedSeasonText: '01.01 – 30.04', closedStartMonthDay: [1, 1], closedEndMonthDay: [4, 30] },
    Pastrmka: { minLengthCm: 30, maxLengthCm: 45, closedSeasonText: '01.09 – 31.12', closedStartMonthDay: [9, 1], closedEndMonthDay: [12, 31] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: 'Po PZW okrugu', closedStartMonthDay: undefined, closedEndMonthDay: undefined },
  },
  NL: {
    Šaran: { minLengthCm: 30, maxLengthCm: 70, closedSeasonText: 'Bez lovostaja (C&R / VISpas)', closedStartMonthDay: undefined, closedEndMonthDay: undefined, dailyLimitText: 'C&R (VISpas)' },
    Smuđ: { minLengthCm: 42, maxLengthCm: 75, closedSeasonText: '01.04 – 30.05 (VISpas)', closedStartMonthDay: [4, 1], closedEndMonthDay: [5, 30], dailyLimitText: 'Max 2 stuks (VISpas)' },
    Štuka: { minLengthCm: 45, maxLengthCm: 85, closedSeasonText: '01.03 – 30.05 (VISpas)', closedStartMonthDay: [3, 1], closedEndMonthDay: [5, 30], dailyLimitText: 'C&R aanbevolen (VISpas)' },
    Som: { minLengthCm: 70, maxLengthCm: 150, closedSeasonText: '01.04 – 30.05 (VISpas)', closedStartMonthDay: [4, 1], closedEndMonthDay: [5, 30], dailyLimitText: 'C&R (VISpas)' },
    Mrena: { minLengthCm: 30, maxLengthCm: 55, closedSeasonText: '01.04 – 31.05', closedStartMonthDay: [4, 1], closedEndMonthDay: [5, 31] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '01.04 – 31.05', closedStartMonthDay: [4, 1], closedEndMonthDay: [5, 31] },
  },
  RO: {
    Šaran: { minLengthCm: 35, maxLengthCm: 70, closedSeasonText: '09.04 – 07.06', closedStartMonthDay: [4, 9], closedEndMonthDay: [6, 7] },
    Smuđ: { minLengthCm: 40, maxLengthCm: 75, closedSeasonText: '20.03 – 07.06', closedStartMonthDay: [3, 20], closedEndMonthDay: [6, 7] },
    Štuka: { minLengthCm: 40, maxLengthCm: 80, closedSeasonText: '01.02 – 20.03', closedStartMonthDay: [2, 1], closedEndMonthDay: [3, 20] },
    Som: { minLengthCm: 50, maxLengthCm: 150, closedSeasonText: '09.04 – 07.06', closedStartMonthDay: [4, 9], closedEndMonthDay: [6, 7] },
    Bucov: { minLengthCm: 30, maxLengthCm: 65, closedSeasonText: '09.04 – 07.06', closedStartMonthDay: [4, 9], closedEndMonthDay: [6, 7] },
    Pastrmka: { minLengthCm: 20, maxLengthCm: 45, closedSeasonText: '01.10 – 31.03', closedStartMonthDay: [10, 1], closedEndMonthDay: [3, 31] },
    Linjak: { permanentBan: false, minLengthCm: 25, maxLengthCm: 45, closedSeasonText: '09.04 – 07.06', closedStartMonthDay: [4, 9], closedEndMonthDay: [6, 7] },
    Kečiga: { permanentBan: true, minLengthCm: null, maxLengthCm: null, closedSeasonText: 'Prohibiție permanentă (Dunăre)' },
  },
};

export function getRegulationsForCountry(countryCode = 'RS'): FishingRegulation[] {
  const code = (countryCode || 'RS').toUpperCase();
  const overrides = COUNTRY_OVERRIDES[code] || {};
  return FISHING_REGULATIONS.map((base) => {
    const ov = overrides[base.species];
    if (!ov) return { ...base, countryCode: code };
    return {
      ...base,
      ...ov,
      countryCode: code,
    };
  });
}

const LOCALIZED_REG_TEXT: Record<
  string,
  Partial<Record<Exclude<LanguageCode, 'sr'>, { closedSeasonText?: string; dailyLimitText: string; note: string }>> & {
    en: { closedSeasonText?: string; dailyLimitText: string; note: string };
  }
> = {
  Šaran: {
    en: { dailyLimitText: 'Max 3 fish or 5 kg/day', note: 'Spawning closed season; fish < 30 cm or trophy > 70 cm must be released.' },
    de: { dailyLimitText: 'Max. 3 Fische oder 5 kg/Tag', note: 'Schonzeit zur Laichzeit; Fische < 30 cm und Großkarpfen > 70 cm zurücksetzen.' },
    sk: { dailyLimitText: 'Max 3 ks alebo 5 kg/deň', note: 'Zákaz lovu v čase neresu; ryby pod min. alebo nad hornú mieru (K70) vrátiť.' },
    hu: { dailyLimitText: 'Max 3 db vagy 5 kg/nap', note: 'Ívási tilalom; a méreten aluli és 70 cm feletti kapitális egyedeket vissza kell engedni.' },
    fr: { dailyLimitText: 'Max 3 poissons ou 5 kg/jour', note: 'Fermeture en fraie ; remettre à l’eau sous la maille ou > 70 cm.' },
    es: { dailyLimitText: 'Máx. 3 peces o 5 kg/día', note: 'Veda de freza; devolver ejemplares bajo talla mínima o trofeo > 70 cm.' },
    it: { dailyLimitText: 'Max 3 pesci o 5 kg/giorno', note: 'Divieto in frega; rilasciare sottomisura o trofei > 70 cm.' },
    pl: { dailyLimitText: 'Maks. 3 szt. lub 5 kg/dzień', note: 'Ochrona tarła; osobniki poniżej wymiaru oraz okazy > 70 cm należy wypuścić.' },
    nl: { dailyLimitText: 'Meestal C&R (VISpas)', note: 'Respecteer minimum- en maximummaten; grote karpers > 70 cm terugzetten.' },
    ro: { dailyLimitText: 'Max. 3 buc. sau 5 kg/zi', note: 'Prohibiție la reproducere; exemplarele sub dimensiune sau trofeu > 70 cm se eliberează.' },
    other: { dailyLimitText: 'Max 3 fish or 5 kg/day', note: 'Spawning closed season; fish under min or over max trophy slot must be released.' },
  },
  Smuđ: {
    en: { dailyLimitText: 'Max 3 fish/day', note: 'Targeting and keeping zander is prohibited during closed season.' },
    de: { dailyLimitText: 'Max. 3 Fische/Tag', note: 'Während der Schonzeit ist gezieltes Beangeln verboten.' },
    sk: { dailyLimitText: 'Max 3 ks/deň', note: 'Počas doby hájenia je cielený lov zubáča zakázaný.' },
    hu: { dailyLimitText: 'Max 3 db/nap', note: 'Tilalmi időszakban a süllő célzott horgászata tilos.' },
    fr: { dailyLimitText: 'Max 3 poissons/jour', note: 'La pêche ciblée du sandre est interdite en période de fermeture.' },
    es: { dailyLimitText: 'Máx. 3 peces/día', note: 'Prohibida la retención de lucioperca durante la veda.' },
    it: { dailyLimitText: 'Max 3 pesci/giorno', note: 'Vietata la pesca mirata del lucioperca durante il fermo.' },
    pl: { dailyLimitText: 'Maks. 2–3 szt./dzień', note: 'W okresie ochronnym zakaz połowu i zabierania sandacza.' },
    nl: { dailyLimitText: 'Max. 2 stuks (VISpas)', note: 'Tijdens de gesloten tijd is het meenemen van snoekbaars verboden.' },
    ro: { dailyLimitText: 'Max. 3 buc./zi', note: 'În perioada de prohibiție pescuitul și reținerea șalăului sunt interzise.' },
    other: { dailyLimitText: 'Max 3 fish/day', note: 'Targeting and keeping zander is prohibited during closed season.' },
  },
  Štuka: {
    en: { dailyLimitText: 'Max 3 fish/day', note: 'Early spring spawner; respect slot size limits (min & max).' },
    de: { dailyLimitText: 'Max. 3 Fische/Tag', note: 'Frühjahrslaicher; Entnahmefenster (Mindest- & Höchstmaß) beachten.' },
    sk: { dailyLimitText: 'Max 3 ks/deň', note: 'Skorý jarný neres; rešpektujte dolnú aj hornú lovnú mieru.' },
    hu: { dailyLimitText: 'Max 3 db/nap', note: 'Kora tavaszi ívó; tartsa be az alsó és felső mérethatárt.' },
    fr: { dailyLimitText: 'Max 3 poissons/jour', note: 'Fraie précoce ; respecter la fenêtre de capture.' },
    es: { dailyLimitText: 'Máx. 3 peces/día', note: 'Freza temprana; respetar talla mínima y máxima.' },
    it: { dailyLimitText: 'Max 3 pesci/giorno', note: 'Frega precoce; rispettare misura minima e massima.' },
    pl: { dailyLimitText: 'Maks. 2 szt./dzień', note: 'Wczesnowiosenne tarło; przestrzegaj wymiaru dolnego i górnego.' },
    nl: { dailyLimitText: 'C&R aanbevolen (VISpas)', note: 'Vroege voorjaarspaai; respecteer de gesloten tijd en minimummaat.' },
    ro: { dailyLimitText: 'Max. 3 buc./zi', note: 'Reproducere timpurie; respectați dimensiunea minimă și maximă.' },
    other: { dailyLimitText: 'Max 3 fish/day', note: 'Early spring spawner; respect min & max slot limits.' },
  },
  Som: {
    en: { dailyLimitText: 'Max 3 fish or 5 kg (1 trophy)', note: 'Guards nests during spawning; verify regional max trophy rules.' },
    de: { dailyLimitText: 'Max. 3 Fische oder 5 kg (1 Trophäe)', note: 'Bewacht das Nest in der Laichzeit; Höchstmaß beachten.' },
    sk: { dailyLimitText: 'Max 3 ks alebo 5 kg (1 trofejný)', note: 'V čase neresu stráži hniezdo.' },
    hu: { dailyLimitText: 'Max 3 db vagy 5 kg (1 kapitális)', note: 'Íváskor őrzi a fészkét.' },
    fr: { dailyLimitText: 'Max 3 poissons ou 5 kg (1 trophée)', note: 'Protège son nid pendant la fraie.' },
    es: { dailyLimitText: 'Máx. 3 peces o 5 kg (1 trofeo)', note: 'Cuida el nido durante la freza.' },
    it: { dailyLimitText: 'Max 3 pesci o 5 kg (1 trofeo)', note: 'Sorveglia il nido durante la frega.' },
    pl: { dailyLimitText: 'Maks. 1 szt./dzień', note: 'Strzeże gniazda podczas tarła; przestrzegaj okresu ochronnego.' },
    nl: { dailyLimitText: 'C&R verplicht (VISpas)', note: 'Beschermde soort in de gesloten tijd; grote exemplaren direct terugzetten.' },
    ro: { dailyLimitText: 'Max. 3 buc. sau 5 kg', note: 'Păzește cuibul în perioada de reproducere; respectați dimensiunea legală.' },
    other: { dailyLimitText: 'Max 3 fish or 5 kg (1 trophy)', note: 'Guards nests during spawning; verify regional max trophy rules.' },
  },
  Mrena: {
    en: { dailyLimitText: 'Included in 5 kg coarse limit', note: 'Barbel roe is toxic and must not be consumed.' },
    de: { dailyLimitText: 'Im 5-kg-Limit enthalten', note: 'Barbenrogen ist giftig und ungenießbar.' },
    sk: { dailyLimitText: 'V rámci 5 kg limitu', note: 'Ikry mreny sú jedovaté.' },
    hu: { dailyLimitText: 'Az 5 kg-os limit része', note: 'A márna ikrája mérgező.' },
    fr: { dailyLimitText: 'Dans le quota de 5 kg', note: 'Les œufs de barbeau sont toxiques.' },
    es: { dailyLimitText: 'Dentro del límite de 5 kg', note: 'Las huevas de barbo son tóxicas.' },
    it: { dailyLimitText: 'Nel limite di 5 kg', note: 'Le uova di barbo sono tossiche.' },
    pl: { dailyLimitText: 'W limicie do 5 kg', note: 'Ikra brzany jest trująca i nie nadaje się do spożycia.' },
    nl: { dailyLimitText: 'Meestal C&R (VISpas)', note: 'Barbeelkuit is giftig; behandel de vis voorzichtig bij het terugzetten.' },
    ro: { dailyLimitText: 'În limita de 5 kg/zi', note: 'Icrele de mreană sunt toxice și nu se consumă.' },
    other: { dailyLimitText: 'Included in 5 kg coarse limit', note: 'Barbel roe is toxic and must not be consumed.' },
  },
  Skobalj: {
    en: { dailyLimitText: 'Up to 5 kg coarse fish total', note: 'Spawns on shallow gravel riffles in spring.' },
    de: { dailyLimitText: 'Bis 5 kg Weißfisch gesamt', note: 'Laicht im Frühjahr auf flachen Kiesbänken.' },
    sk: { dailyLimitText: 'Do 5 kg bielych rýb celkovo', note: 'Neresí sa na plytkých štrkoviskách na jar.' },
    hu: { dailyLimitText: 'Összesen max 5 kg egyéb hal', note: 'Tavasszal sóderes sekélyeken ívik.' },
    fr: { dailyLimitText: 'Jusqu’à 5 kg de poissons blancs', note: 'Fraie au printemps sur graviers.' },
    es: { dailyLimitText: 'Hasta 5 kg de ciprínidos', note: 'Desova en primavera sobre gravas.' },
    it: { dailyLimitText: 'Fino a 5 kg di ciprinidi', note: 'Frega in primavera su ghiaia.' },
    pl: { dailyLimitText: 'Do 5 kg białej ryby łącznie', note: 'Trze się wiosną na płytkich żwirowych bystrzach.' },
    nl: { dailyLimitText: 'C&R aanbevolen (VISpas)', note: 'Paait in het voorjaar op ondiepe grindbanken.' },
    ro: { dailyLimitText: 'Până la 5 kg/zi total', note: 'Se reproduce primăvara pe praguri cu pietriș.' },
    other: { dailyLimitText: 'Up to 5 kg coarse fish total', note: 'Spawns on shallow gravel riffles in spring.' },
  },
  Klen: {
    en: { dailyLimitText: 'Up to 5 kg coarse fish total', note: '20 cm minimum size on most river stretches.' },
    de: { dailyLimitText: 'Bis 5 kg Weißfisch gesamt', note: 'Mindestmaß 20 cm in den meisten Flüssen.' },
    sk: { dailyLimitText: 'Do 5 kg bielych rýb celkovo', note: 'Najmenšia miera 20 cm na väčšine riek.' },
    hu: { dailyLimitText: 'Összesen max 5 kg egyéb hal', note: 'A legtöbb folyón 20 cm-es mérethatár.' },
    fr: { dailyLimitText: 'Jusqu’à 5 kg de poissons blancs', note: 'Maille de 20 cm sur la plupart des rivières.' },
    es: { dailyLimitText: 'Hasta 5 kg de ciprínidos', note: 'Talla mínima de 20 cm.' },
    it: { dailyLimitText: 'Fino a 5 kg di ciprinidi', note: 'Misura minima 20 cm.' },
    pl: { dailyLimitText: 'Do 5 kg białej ryby łącznie', note: 'Wymiar ochronny na większości rzek (sprawdź okręg PZW).' },
    nl: { dailyLimitText: 'C&R aanbevolen (VISpas)', note: 'Respecteer minimummaat en lokale rivierregels.' },
    ro: { dailyLimitText: 'Până la 5 kg/zi total', note: 'Dimensiune minimă 20 cm pe majoritatea râurilor.' },
    other: { dailyLimitText: 'Up to 5 kg coarse fish total', note: '20 cm minimum size on most river stretches.' },
  },
  Bucov: {
    en: { dailyLimitText: 'Max 3 fish/day', note: 'Open-water predator; verify min and max lengths.' },
    de: { dailyLimitText: 'Max. 3 Fische/Tag', note: 'Freiwasser-Räuber; Schonmaße beachten.' },
    sk: { dailyLimitText: 'Max 3 ks/deň', note: 'Dravec otvorených vôd.' },
    hu: { dailyLimitText: 'Max 3 db/nap', note: 'Nyílt vízi ragadozó.' },
    fr: { dailyLimitText: 'Max 3 poissons/jour', note: 'Carnassier d’eau libre.' },
    es: { dailyLimitText: 'Máx. 3 peces/día', note: 'Depredador de aguas abiertas.' },
    it: { dailyLimitText: 'Max 3 pesci/giorno', note: 'Predatore di acque aperte.' },
    pl: { dailyLimitText: 'Maks. 3 szt./dzień', note: 'Drapieżnik wód otwartych; przestrzegaj wymiaru ochronnego.' },
    nl: { dailyLimitText: 'C&R aanbevolen (VISpas)', note: 'Roofvis van open water; respecteer de gesloten tijd.' },
    ro: { dailyLimitText: 'Max. 3 buc./zi', note: 'Răpitor de apă deschisă; respectați dimensiunea minimă.' },
    other: { dailyLimitText: 'Max 3 fish/day', note: 'Open-water predator; verify min and max lengths.' },
  },
  Pastrmka: {
    en: { dailyLimitText: 'Max 3 fish/day (check beat)', note: 'Catch & Release (C&R) often applies on salmonid waters.' },
    de: { dailyLimitText: 'Max. 3 Fische/Tag (Revier prüfen)', note: 'An Salmonidengewässern gilt oft Catch & Release.' },
    sk: { dailyLimitText: 'Max 3 ks/deň (overte revír)', note: 'Na pstruhových vodách často platí C&R.' },
    hu: { dailyLimitText: 'Max 3 db/nap', note: 'Pisztrángos vizeken gyakori a C&R.' },
    fr: { dailyLimitText: 'Max 3 poissons/jour', note: 'Le No-Kill (C&R) s’applique souvent.' },
    es: { dailyLimitText: 'Máx. 3 peces/día', note: 'En tramos trucheros suele aplicarse C&R.' },
    it: { dailyLimitText: 'Max 3 pesci/giorno', note: 'Spesso vige il Catch & Release (C&R).' },
    pl: { dailyLimitText: 'Maks. 2–3 szt./dzień (wody górskie)', note: 'Na wielu odcinkach górskich obowiązuje zasada No-Kill (C&R).' },
    nl: { dailyLimitText: 'C&R / controleer vergunning', note: 'Respecteer de gesloten tijd op beekforel en lokale regels.' },
    ro: { dailyLimitText: 'Max. 3–5 buc./zi (ape de munte)', note: 'Pe multe ape de munte se aplică regimul Catch & Release.' },
    other: { dailyLimitText: 'Max 3 fish/day (check beat)', note: 'Catch & Release (C&R) often applies on salmonid waters.' },
  },
  Lipljen: {
    en: { dailyLimitText: 'Max 1–2 fish or strict C&R', note: 'Sensitive salmonid — mandatory release in many EU waters.' },
    de: { dailyLimitText: 'Max. 1–2 Stk. oder striktes C&R', note: 'Empfindliche Äsche — meist ganzjährig C&R.' },
    sk: { dailyLimitText: 'Max 1–2 ks alebo prísne C&R', note: 'Citlivý druh — povinné šetrné púšťanie.' },
    hu: { dailyLimitText: 'Max 1–2 db vagy szigorú C&R', note: 'Érzékeny faj — legtöbb helyen védett.' },
    fr: { dailyLimitText: 'Max 1–2 poissons ou No-Kill strict', note: 'Ombre commun — No-Kill fréquent.' },
    es: { dailyLimitText: 'Máx. 1–2 peces o C&R estricto', note: 'Tímalo sensible — suelta recomendada.' },
    it: { dailyLimitText: 'Max 1–2 pesci o C&R rigoroso', note: 'Temolo protetto — rilascio obbligatorio in molte zone.' },
    pl: { dailyLimitText: 'Maks. 2 szt. lub ścisłe C&R', note: 'Wrażliwa ryba łososiowata — na większości rzek obowiązuje C&R.' },
    nl: { dailyLimitText: 'Strikt C&R', note: 'Kwetsbare soort — direct en voorzichtig terugzetten.' },
    ro: { dailyLimitText: 'Strict C&R / protejat', note: 'Specie sensibilă — eliberarea este obligatorie pe majoritatea apelor.' },
    other: { dailyLimitText: 'Max 1–2 fish or strict C&R', note: 'Sensitive salmonid — mandatory release in many EU waters.' },
  },
  Mladica: {
    en: { dailyLimitText: 'Strictly protected / C&R', note: 'Minimum 100 cm; mandatory release on most European rivers.' },
    de: { dailyLimitText: 'Streng geschützt / C&R', note: 'Mindestmaß 100 cm; meist ganzjährig geschont.' },
    sk: { dailyLimitText: 'Prísne chránená / C&R', note: 'Minimálna miera 100 cm.' },
    hu: { dailyLimitText: 'Szigorúan védett / C&R', note: '100 cm-es mérethatár.' },
    fr: { dailyLimitText: 'Strictement protégée / No-Kill', note: 'Maille 100 cm.' },
    es: { dailyLimitText: 'Estrictamente protegida / C&R', note: 'Talla mínima 100 cm.' },
    it: { dailyLimitText: 'Strettamente protetta / C&R', note: 'Misura 100 cm.' },
    pl: { dailyLimitText: 'Ścisła ochrona / C&R', note: 'Głowacica — wymiar ochronny i obowiązek wypuszczania na większości łowisk.' },
    nl: { dailyLimitText: 'Strikt beschermd / C&R', note: 'Streng beschermde Donaulachs — direct terugzetten.' },
    ro: { dailyLimitText: 'Strict protejat / C&R', note: 'Lostriță — specie strict protejată, eliberare imediată.' },
    other: { dailyLimitText: 'Strictly protected / C&R', note: 'Minimum 100 cm; mandatory release on most European rivers.' },
  },
  Kečiga: {
    en: { closedSeasonText: 'Year-round ban', dailyLimitText: '0 fish — keeping prohibited', note: 'Protected Danube sturgeon — release immediately.' },
    de: { closedSeasonText: 'Ganzjährig geschützt', dailyLimitText: '0 Stk. — Entnahme verboten', note: 'Geschützter Sterlet — sofort zurücksetzen.' },
    sk: { closedSeasonText: 'Celoročná ochrana', dailyLimitText: '0 ks — zákaz privlastnenia', note: 'Chránený druh — ihneď vrátiť do vody.' },
    hu: { closedSeasonText: 'Egész éves tilalom', dailyLimitText: '0 db — elvitele tilos', note: 'Védett faj — azonnal visszaengedni.' },
    fr: { closedSeasonText: 'Interdiction annuelle', dailyLimitText: '0 poisson — remise à l’eau', note: 'Espèce protégée — relâcher immédiatement.' },
    es: { closedSeasonText: 'Veda todo el año', dailyLimitText: '0 peces — prohibido retener', note: 'Especie protegida — devolver al agua.' },
    it: { closedSeasonText: 'Divieto annuale', dailyLimitText: '0 pesci — divieto di trattenuta', note: 'Specie protetta — rilasciare subito.' },
    pl: { closedSeasonText: 'Całoroczna ochrona', dailyLimitText: '0 szt. — zakaz zabierania', note: 'Gatunek chroniony — natychmiast wypuścić do wody.' },
    nl: { closedSeasonText: 'Gehele jaar beschermd', dailyLimitText: '0 stuks — meenemen verboden', note: 'Beschermde steursoort — direct terugzetten.' },
    ro: { closedSeasonText: 'Prohibiție permanentă', dailyLimitText: '0 buc. — reținere interzisă', note: 'Sturion protejat în Dunăre — eliberați imediat în apă.' },
    other: { closedSeasonText: 'Year-round ban', dailyLimitText: '0 fish — keeping prohibited', note: 'Protected Danube sturgeon — release immediately.' },
  },
  Linjak: {
    en: { dailyLimitText: 'Check country rule (0 RS / Max 2 EU)', note: 'Declining native species — handle gently and respect local ban.' },
    de: { dailyLimitText: 'Regional (Max. 2 Stk.)', note: 'Schonend behandeln und regionale Schonzeit prüfen.' },
    sk: { dailyLimitText: 'Max 2 ks (overte revír)', note: 'Chránený druh v úbytku.' },
    hu: { dailyLimitText: 'Max 2 db / nap', note: 'Regionálisan védett faj.' },
    fr: { dailyLimitText: 'Max 2 poissons (2e cat.)', note: 'Espèce sensible — décrocher avec soin.' },
    es: { dailyLimitText: 'Máx. 2 peces / C&R', note: 'Especie sensible — soltar con cuidado.' },
    it: { dailyLimitText: 'Max 2 pesci / giorno', note: 'Specie sensibile — rilasciare con cura.' },
    pl: { dailyLimitText: 'Maks. 2 szt./dzień (PZW)', note: 'Wrażliwy gatunek — sprawdź lokalny regulamin PZW.' },
    nl: { dailyLimitText: 'C&R aanbevolen (VISpas)', note: 'Zeelt — voorzichtig onthaken en bij voorkeur terugzetten.' },
    ro: { dailyLimitText: 'Max. 2 buc./zi', note: 'Lin — specie sensibilă, respectați prohibiția și dimensiunea minimă.' },
    other: { dailyLimitText: 'Check regional limit', note: 'Declining native species — check regional rules.' },
  },
  Babuška: {
    en: { closedSeasonText: 'No closed season', dailyLimitText: 'No limit (non-native)', note: 'Fishing allowed year-round without size limits.' },
    de: { closedSeasonText: 'Keine Schonzeit', dailyLimitText: 'Ohne Limit (gebietsfremd)', note: 'Ganzjährig ohne Mindestmaß befischbar.' },
    sk: { closedSeasonText: 'Bez doby hájenia', dailyLimitText: 'Bez obmedzenia', note: 'Lov povolený celoročne.' },
    hu: { closedSeasonText: 'Nincs tilalmi idő', dailyLimitText: 'Korlátozás nélkül', note: 'Egész évben fogható.' },
    fr: { closedSeasonText: 'Aucune fermeture', dailyLimitText: 'Sans limite', note: 'Pêche autorisée toute l’année.' },
    es: { closedSeasonText: 'Sin veda', dailyLimitText: 'Sin límite', note: 'Pesca permitida todo el año.' },
    it: { closedSeasonText: 'Nessun fermo', dailyLimitText: 'Senza limiti', note: 'Pesca consentita tutto l’anno.' },
    pl: { closedSeasonText: 'Brak okresu ochronnego', dailyLimitText: 'Bez limitu (gatunek obcy)', note: 'Połów dozwolony przez cały rok bez wymiaru ochronnego.' },
    nl: { closedSeasonText: 'Geen gesloten tijd', dailyLimitText: 'Geen limiet', note: 'Het hele jaar door bevisbaar.' },
    ro: { closedSeasonText: 'Fără prohibiție', dailyLimitText: 'Fără limită (specie alohtonă)', note: 'Pescuit permis tot anul, fără dimensiune minimă.' },
    other: { closedSeasonText: 'No closed season', dailyLimitText: 'No limit (non-native)', note: 'Fishing allowed year-round without size limits.' },
  },
  Deverika: {
    en: { dailyLimitText: 'Up to 5 kg coarse fish total', note: '20 cm minimum length.' },
    de: { dailyLimitText: 'Bis 5 kg Weißfisch gesamt', note: 'Mindestmaß 20 cm.' },
    sk: { dailyLimitText: 'Do 5 kg bielych rýb celkovo', note: 'Minimálna miera 20 cm.' },
    hu: { dailyLimitText: 'Összesen max 5 kg egyéb hal', note: 'Legkisebb méret 20 cm.' },
    fr: { dailyLimitText: 'Jusqu’à 5 kg de poissons blancs', note: 'Taille minimale 20 cm.' },
    es: { dailyLimitText: 'Hasta 5 kg de ciprínidos', note: 'Talla mínima 20 cm.' },
    it: { dailyLimitText: 'Fino a 5 kg di ciprinidi', note: 'Misura minima 20 cm.' },
    pl: { dailyLimitText: 'Do 5 kg białej ryby łącznie', note: 'Leszcz — przestrzegaj limitów lokalnego okręgu PZW.' },
    nl: { dailyLimitText: 'Meestal C&R (VISpas)', note: 'Brasem — respecteer lokale viswaterregels.' },
    ro: { dailyLimitText: 'Până la 5 kg/zi total', note: 'Plătică — dimensiune minimă 20 cm.' },
    other: { dailyLimitText: 'Up to 5 kg coarse fish total', note: '20 cm minimum length.' },
  },
  'Jesetra / Moruna': {
    en: { closedSeasonText: 'Year-round ban', dailyLimitText: '0 fish — strictly protected', note: 'Strictly protected sturgeon across the Danube & Europe — release immediately.' },
    de: { closedSeasonText: 'Ganzjährig geschützt', dailyLimitText: '0 Stk. — streng geschützt', note: 'Streng geschützte Störart — sofort zurücksetzen.' },
    sk: { closedSeasonText: 'Celoročná ochrana', dailyLimitText: '0 ks — prísne chránená', note: 'Prísne chránený druh jesetera — ihneď vrátiť do vody.' },
    hu: { closedSeasonText: 'Egész éves tilalom', dailyLimitText: '0 db — fokozottan védett', note: 'Fokozottan védett tokféle — azonnal visszaengedni.' },
    fr: { closedSeasonText: 'Interdiction annuelle', dailyLimitText: '0 poisson — strictement protégé', note: 'Esturgeon strictement protégé — relâcher immédiatement.' },
    es: { closedSeasonText: 'Veda todo el año', dailyLimitText: '0 peces — estrictamente protegido', note: 'Esturión protegido — devolver inmediatamente al agua.' },
    it: { closedSeasonText: 'Divieto annuale', dailyLimitText: '0 pesci — strettamente protetto', note: 'Storione protetto — rilasciare subito in acqua.' },
    pl: { closedSeasonText: 'Całoroczna ochrona', dailyLimitText: '0 szt. — ścisła ochrona', note: 'Jesiotr pod ścisłą ochroną — natychmiast wypuścić.' },
    nl: { closedSeasonText: 'Gehele jaar beschermd', dailyLimitText: '0 stuks — streng beschermd', note: 'Streng beschermde steur — direct terugzetten.' },
    ro: { closedSeasonText: 'Prohibiție permanentă', dailyLimitText: '0 buc. — strict protejat', note: 'Sturioni strict protejați în bazinul Dunării — eliberați imediat.' },
    other: { closedSeasonText: 'Year-round ban', dailyLimitText: '0 fish — strictly protected', note: 'Strictly protected sturgeon — release immediately.' },
  },
  Amur: {
    en: { closedSeasonText: 'No closed season', dailyLimitText: 'Max 3 fish or 5 kg', note: 'No closed season; 40 cm minimum length on most open waters.' },
    de: { closedSeasonText: 'Keine Schonzeit', dailyLimitText: 'Max. 3 Fische oder 5 kg', note: 'Keine Schonzeit; meist 40 cm Mindestmaß.' },
    sk: { closedSeasonText: 'Bez doby hájenia', dailyLimitText: 'Max 2–3 ks alebo 5 kg', note: 'Bez doby hájenia; minimálna miera 40–60 cm podľa revíru.' },
    hu: { closedSeasonText: 'Nincs tilalmi idő', dailyLimitText: 'Max 3 db vagy 5 kg', note: 'Nincs tilalmi idő; legkisebb méret 40 cm.' },
    fr: { closedSeasonText: 'Aucune fermeture', dailyLimitText: 'Selon règlement local', note: 'Amour blanc — vérifier le règlement du plan d’eau.' },
    es: { closedSeasonText: 'Sin veda', dailyLimitText: 'Según normativa local', note: 'Carpa herbívora — consultar normativa autonómica.' },
    it: { closedSeasonText: 'Nessun fermo', dailyLimitText: 'Max 3 pesci o C&R', note: 'Amur — rispettare la misura minima locale.' },
    pl: { closedSeasonText: 'Brak okresu ochronnego', dailyLimitText: 'Maks. 2–3 szt. (PZW)', note: 'Amur biały — sprawdź wymiar ochronny w okręgu PZW.' },
    nl: { closedSeasonText: 'Geen gesloten tijd', dailyLimitText: 'C&R (VISpas)', note: 'Graskarper — bij voorkeur direct terugzetten.' },
    ro: { closedSeasonText: 'Fără prohibiție', dailyLimitText: 'Max. 3 buc. sau 5 kg', note: 'Cteno / Amur — respectați dimensiunea minimă pe apele publice.' },
    other: { closedSeasonText: 'No closed season', dailyLimitText: 'Max 3 fish or 5 kg', note: 'No closed season; verify local minimum length.' },
  },
};

const REGIONAL_RULE_COUNTRIES = new Set(['DE', 'AT', 'ES', 'IT', 'PL', 'BA', 'GR', 'FR']);

export function getCountryRegulationDisclaimer(
  countryCode: string,
  lang: LanguageCode = 'sr'
): { isRegional: boolean; text: string } {
  const code = (countryCode || 'RS').toUpperCase();
  const isRegional = REGIONAL_RULE_COUNTRIES.has(code);

  if (isRegional) {
    const regionalMap: Record<LanguageCode, string> = {
      sr: 'Prikazane su referentne nacionalne mere i lovostaji. U ovoj državi propisi se razlikuju po pokrajinama, regionima ili okruzima — pre izlaska na vodu obavezno proverite pravila konkretnog revira ili savezne pokrajine.',
      en: 'National reference closed seasons and size limits are shown. Regulations in this country vary by state, region, or district — always verify your local water body or regional authority rules before fishing.',
      de: 'Angezeigt werden nationale Richtwerte. In diesem Land variieren Schonzeiten und Mindestmaße je nach Bundesland, Region oder Gewässer — bitte prüfen Sie vorab die lokalen Bestimmungen.',
      sk: 'Zobrazené sú referenčné národné miery a doby hájenia. V tejto krajine sa predpisy líšia podľa regiónov či okrskov — pred lovom si overte miestny revírny poriadok.',
      hu: 'Referencia jellegű országos szabályok láthatók. Ebben az országban a tilalmi idők és mérethatárok tartományonként vagy vízterületenként eltérhetnek — horgászat előtt ellenőrizze a helyi rendet.',
      fr: 'Les périodes et mailles nationales de référence sont affichées. Les règles locales varient selon les départements et parcours — vérifiez toujours l’arrêté préfectoral ou local.',
      es: 'Se muestran vedas y tallas nacionales de referencia. Las normas varían según la comunidad autónoma y el tramo — verifique siempre la orden de vedas regional antes de pescar.',
      it: 'Sono mostrati i riferimenti nazionali. I regolamenti variano per regione e provincia — verifica sempre il calendario ittico locale prima di pescare.',
      pl: 'Wyświetlane są krajowe zasady referencyjne. Wymiary i okresy ochronne mogą różnić się w poszczególnych okręgach PZW — przed połowem sprawdź regulamin konkretnego łowiska.',
      nl: 'Nationale referentiewaarden worden getoond. Regels kunnen per regio of viswater afwijken — controleer altijd de lokale vergunning of VISplanner voor het vissen.',
      ro: 'Sunt afișate reguli naționale de referință. În această țară prevederile pot varia pe regiuni sau fonduri de pescuit — verificați întotdeauna regulamentul local înainte de partidă.',
      other: 'National reference rules are shown. Regulations in this country vary by state/region — always verify local water body rules before fishing.',
    };
    return { isRegional: true, text: regionalMap[lang] || regionalMap.en };
  }

  const generalMap: Record<LanguageCode, string> = {
    sr: 'Informativni pregled zakonskih lovostaja i mera. Na pojedinim revirima i komercijalnim vodama mogu važiti stroža lokalna pravila (npr. obavezan C&R).',
    en: 'Informational overview of national closed seasons and size limits. Specific beats or commercial waters may enforce stricter local rules (e.g. mandatory C&R).',
    de: 'Informativer Überblick der Schonzeiten und Mindestmaße. Einzelne Reviere können strengere lokale Regeln (z. B. C&R) vorschreiben.',
    sk: 'Informatívny prehľad dôb hájenia a lovných mier. Na jednotlivých revíroch môžu platiť prísnejšie miestne pravidlá.',
    hu: 'Tájékoztató jellegű országos tilalmi idők és mérethatárok. Egyes vízterületeken szigorúbb helyi horgászrend (pl. C&R) lehet érvényben.',
    fr: 'Aperçu informatif des périodes de fermeture et tailles légales. Certains parcours peuvent imposer des règles locales plus strictes (ex. No-Kill).',
    es: 'Resumen informativo de vedas y tallas mínimas. Algunos tramos o cotos pueden aplicar normas locales más estrictas (p. ej., C&R).',
    it: 'Panoramica informativa su fermi biologici e misure minime. Alcune acque possono applicare regolamenti locali più restrittivi (es. C&R).',
    pl: 'Informacyjny przegląd okresów i wymiarów ochronnych. Na wybranych łowiskach mogą obowiązywać surowsze zasady lokalne (np. No-Kill).',
    nl: 'Informatief overzicht van gesloten tijden en minimummaten. Controleer voor specifieke wateren altijd de lokale VISpas-voorwaarden.',
    ro: 'Prezentare informativă a perioadelor de prohibiție și dimensiunilor minime. Unele ape pot avea reguli locale mai stricte (ex. C&R).',
    other: 'Informational overview of national closed seasons and size limits. Always verify stricter local water-body rules (e.g. mandatory C&R).',
  };
  return { isRegional: false, text: generalMap[lang] || generalMap.en };
}

export function getLocalizedRegulation(
  reg: FishingRegulation,
  lang: LanguageCode = 'sr'
): FishingRegulation {
  if (lang === 'sr') return reg;
  const entry = LOCALIZED_REG_TEXT[reg.species];
  const loc = entry?.[lang] || entry?.en;
  if (!loc) return reg;
  return {
    ...reg,
    closedSeasonText: loc.closedSeasonText || reg.closedSeasonText,
    dailyLimitText: loc.dailyLimitText,
    note: loc.note,
  };
}

function isDateWithinRange(
  month: number,
  day: number,
  start: [number, number],
  end: [number, number]
): boolean {
  const cur = month * 100 + day;
  const s = start[0] * 100 + start[1];
  const e = end[0] * 100 + end[1];
  if (s <= e) {
    return cur >= s && cur <= e;
  }
  return cur >= s || cur <= e;
}

export function findRegulation(species: string, countryCode = 'RS'): FishingRegulation | undefined {
  const norm = species.trim().toLowerCase();
  const list = getRegulationsForCountry(countryCode);
  return list.find(
    (r) =>
      norm.includes(r.species.toLowerCase()) || r.species.toLowerCase().includes(norm)
  );
}

export function isRegulationActiveNow(
  reg: FishingRegulation,
  date: Date = new Date()
): boolean {
  if (reg.permanentBan) return true;
  if (!reg.closedStartMonthDay || !reg.closedEndMonthDay) return false;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return isDateWithinRange(month, day, reg.closedStartMonthDay, reg.closedEndMonthDay);
}

export function isRegulationClosedInMonth(
  reg: FishingRegulation,
  month1to12: number
): 'permanent' | 'full' | 'partial' | 'open' {
  if (reg.permanentBan) return 'permanent';
  if (!reg.closedStartMonthDay || !reg.closedEndMonthDay) return 'open';

  const daysInMonth = new Date(2025, month1to12, 0).getDate();
  let closedDays = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    if (isDateWithinRange(month1to12, d, reg.closedStartMonthDay, reg.closedEndMonthDay)) {
      closedDays++;
    }
  }
  if (closedDays === 0) return 'open';
  if (closedDays >= daysInMonth - 1) return 'full';
  return 'partial';
}

export function getRegulationTodayStatus(
  reg: FishingRegulation,
  date: Date = new Date()
): 'permanent' | 'closed' | 'soon' | 'open' {
  if (reg.permanentBan) return 'permanent';
  if (isRegulationActiveNow(reg, date)) return 'closed';
  if (!reg.closedStartMonthDay || !reg.closedEndMonthDay) return 'open';

  for (let offset = 1; offset <= 14; offset++) {
    const nextDate = new Date(date.getTime() + offset * 86400000);
    if (isRegulationActiveNow(reg, nextDate)) return 'soon';
  }
  return 'open';
}

export function checkCatchCompliance(
  species: string,
  lengthCm?: number,
  date: Date = new Date(),
  lang: LanguageCode = 'sr',
  countryCode = 'RS'
): {
  warnings: string[];
  regulation?: FishingRegulation;
} {
  const rawReg = findRegulation(species, countryCode);
  if (!rawReg) return { warnings: [] };
  const reg = getLocalizedRegulation(rawReg, lang);
  const spName = translateSpecies(rawReg.species, lang);

  const warnings: string[] = [];
  if (reg.permanentBan) {
    const msgMap: Record<LanguageCode, string> = {
      sr: `${spName} je u TRAJNOM LOVOSTAJU — obavezno odmah vratite ribu u vodu.`,
      en: `${spName} is YEAR-ROUND PROTECTED — please release the fish immediately.`,
      de: `${spName} steht unter GANZJÄHRIGEM SCHUTZ — sofort schonend zurücksetzen.`,
      sk: `${spName} je CELOROČNE CHRÁNENÁ — rybu ihneď šetrne vráťte do vody.`,
      hu: `A(z) ${spName} EGÉSZ ÉVBEN VÉDETT — kérjük, azonnal engedje vissza a vízbe.`,
      fr: `${spName} est PROTÉGÉ TOUTE L’ANNÉE — relâchez le poisson immédiatement.`,
      es: `${spName} está PROTEGIDO TODO EL AÑO — devuélvelo al agua de inmediato.`,
      it: `${spName} è PROTETTO TUTTO L’ANNO — rilascia subito il pesce in acqua.`,
      pl: `${spName} podlega CAŁOROCZNEJ OCHRONIE — natychmiast wypuść rybę do wody.`,
      nl: `${spName} is HET HELE JAAR BESCHERMD — zet de vis direct terug.`,
      ro: `${spName} este PROTEJAT TOT ANUL — eliberați imediat peștele în apă.`,
      other: `${spName} is YEAR-ROUND PROTECTED — please release the fish immediately.`,
    };
    warnings.push(msgMap[lang]);
  } else if (isRegulationActiveNow(reg, date)) {
    const msgMap: Record<LanguageCode, string> = {
      sr: `Trenutno je LOVOSTAJ za vrstu ${spName} (${reg.closedSeasonText}) — obavezno vratite ribu u vodu.`,
      en: `CLOSED SEASON active for ${spName} (${reg.closedSeasonText}) — release immediately.`,
      de: `Aktive SCHONZEIT für ${spName} (${reg.closedSeasonText}) — sofort zurücksetzen.`,
      sk: `Aktuálne platí DOBA HÁJENIA pre ${spName} (${reg.closedSeasonText}) — vráťte do vody.`,
      hu: `Jelenleg TILALMI IDŐ van érvényben: ${spName} (${reg.closedSeasonText}) — engedje vissza!`,
      fr: `FERMETURE EN COURS pour ${spName} (${reg.closedSeasonText}) — relâcher immédiatement.`,
      es: `VEDA ACTIVA para ${spName} (${reg.closedSeasonText}) — devolver inmediatamente.`,
      it: `FERMO ATTIVO per ${spName} (${reg.closedSeasonText}) — rilasciare immediatamente.`,
      pl: `Trwa OKRES OCHRONNY dla ${spName} (${reg.closedSeasonText}) — natychmiast wypuść rybę.`,
      nl: `GESLOTEN TIJD actief voor ${spName} (${reg.closedSeasonText}) — direct terugzetten.`,
      ro: `PROHIBIȚIE ACTIVĂ pentru ${spName} (${reg.closedSeasonText}) — eliberați imediat.`,
      other: `CLOSED SEASON active for ${spName} (${reg.closedSeasonText}) — release immediately.`,
    };
    warnings.push(msgMap[lang]);
  }

  if (
    reg.minLengthCm !== null &&
    lengthCm !== undefined &&
    lengthCm > 0 &&
    lengthCm < reg.minLengthCm
  ) {
    const sizeMap: Record<LanguageCode, string> = {
      sr: `Ulov (${lengthCm} cm) je ispod minimalne zakonske mere za ${spName} (${reg.minLengthCm} cm).`,
      en: `Catch (${lengthCm} cm) is below minimum legal size for ${spName} (${reg.minLengthCm} cm).`,
      de: `Fang (${lengthCm} cm) liegt unter dem Mindestmaß für ${spName} (${reg.minLengthCm} cm).`,
      sk: `Úlovok (${lengthCm} cm) je pod najmenšou lovnou mierou pre ${spName} (${reg.minLengthCm} cm).`,
      hu: `A fogás (${lengthCm} cm) a legkisebb mérethatár alatt van (${spName}: ${reg.minLengthCm} cm).`,
      fr: `Prise (${lengthCm} cm) inférieure à la maille légale pour ${spName} (${reg.minLengthCm} cm).`,
      es: `Captura (${lengthCm} cm) inferior a la talla mínima para ${spName} (${reg.minLengthCm} cm).`,
      it: `Cattura (${lengthCm} cm) sotto la misura minima per ${spName} (${reg.minLengthCm} cm).`,
      pl: `Połów (${lengthCm} cm) jest poniżej wymiaru ochronnego dla ${spName} (${reg.minLengthCm} cm).`,
      nl: `Vangst (${lengthCm} cm) is onder de minimummaat voor ${spName} (${reg.minLengthCm} cm).`,
      ro: `Captura (${lengthCm} cm) este sub dimensiunea minimă legală pentru ${spName} (${reg.minLengthCm} cm).`,
      other: `Catch (${lengthCm} cm) is below minimum legal size for ${spName} (${reg.minLengthCm} cm).`,
    };
    warnings.push(sizeMap[lang]);
  }

  if (
    reg.maxLengthCm !== undefined &&
    reg.maxLengthCm !== null &&
    lengthCm !== undefined &&
    lengthCm > reg.maxLengthCm
  ) {
    const maxMap: Record<LanguageCode, string> = {
      sr: `Trofejni primerak (${lengthCm} cm) prelazi maksimalnu zaštitnu meru za ${spName} (${reg.maxLengthCm} cm) — vratite maticu u vodu.`,
      en: `Trophy catch (${lengthCm} cm) exceeds maximum slot size for ${spName} (${reg.maxLengthCm} cm) — release broodstock.`,
      de: `Großfisch (${lengthCm} cm) überschreitet das Entnahmefenster für ${spName} (${reg.maxLengthCm} cm) — bitte zurücksetzen.`,
      sk: `Trofejný úlovok (${lengthCm} cm) prekračuje hornú mieru pre ${spName} (${reg.maxLengthCm} cm) — vráťte maticu do vody.`,
      hu: `Kapitális fogás (${lengthCm} cm) meghaladja a felső mérethatárt (${spName}: ${reg.maxLengthCm} cm) — engedje vissza!`,
      fr: `Spécimen trophée (${lengthCm} cm) au-dessus de la taille maximale pour ${spName} (${reg.maxLengthCm} cm) — relâcher.`,
      es: `Ejemplar trofeo (${lengthCm} cm) supera la talla máxima para ${spName} (${reg.maxLengthCm} cm) — devolver al agua.`,
      it: `Esemplare trofeo (${lengthCm} cm) oltre la misura massima per ${spName} (${reg.maxLengthCm} cm) — rilasciare.`,
      pl: `Okaz trofealny (${lengthCm} cm) przekracza górny wymiar dla ${spName} (${reg.maxLengthCm} cm) — wypuść tarlaka.`,
      nl: `Trofeevangst (${lengthCm} cm) overschrijdt de maximummaat voor ${spName} (${reg.maxLengthCm} cm) — zet terug.`,
      ro: `Exemplarul trofeu (${lengthCm} cm) depășește dimensiunea maximă pentru ${spName} (${reg.maxLengthCm} cm) — eliberați reproducătorul.`,
      other: `Trophy catch (${lengthCm} cm) exceeds maximum slot size for ${spName} (${reg.maxLengthCm} cm) — release broodstock.`,
    };
    warnings.push(maxMap[lang]);
  }

  return { warnings, regulation: reg };
}
