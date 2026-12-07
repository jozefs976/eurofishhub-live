import wardenRiverPatrolImg from '../assets/images/warden_river_patrol_1794919987278.jpg';
import wardenShoreInspectionImg from '../assets/images/warden_shore_inspection_1794919987899.jpg';
import riverDawnBannerImg from '../assets/images/river_dawn_banner_1794822528607.jpg';

export interface WardenRiverCatalogEntry {
  river: string;
  aliases: string[];
  revirs: string[];
}

export const WARDEN_RIVER_CATALOG: WardenRiverCatalogEntry[] = [
  {
    river: 'Tamiš',
    aliases: ['tamis', 'tamiš'],
    revirs: [
      'Pančevo – Jabuka',
      'Opovo – Baranda',
      'Tomaševac – Orlovat',
      'Jaša Tomić – Sečanj',
      'Ceo tok reke Tamiš',
    ],
  },
  {
    river: 'Dunav',
    aliases: ['dunav', 'danube', 'dunaj', 'duna', 'donau'],
    revirs: [
      'Apatin – Gornje Podunavlje',
      'Novi Sad – Ribarsko ostrvo',
      'Koviljsko-petrovaradinski rit',
      'Zemun – Ritopek',
      'Smederevo – Ram',
      'Đerdap – Golubac – Kladovo',
    ],
  },
  {
    river: 'Sava',
    aliases: ['sava'],
    revirs: [
      'Sremska Mitrovica',
      'Šabac – Mišar',
      'Obrenovac – Zabran',
      'Beograd – Ada Ciganlija i ušće',
    ],
  },
  {
    river: 'Tisa',
    aliases: ['tisa', 'tisza'],
    revirs: [
      'Kanjiža – Senta',
      'Bečej – Biserno ostrvo',
      'Titel – ušće Tise',
    ],
  },
  {
    river: 'Drina',
    aliases: ['drina'],
    revirs: [
      'Perućac – Bajina Bašta',
      'Ljubovija – Rogačica',
      'Mali Zvornik',
      'Badovinci – ušće Drine',
    ],
  },
  {
    river: 'Velika Morava',
    aliases: ['velika morava', 'morava'],
    revirs: [
      'Ljubičevski most – Požarevac',
      'Ćuprija – Jagodina',
      'Bagrdan – Lapovo',
      'Varvarin – Stalać',
    ],
  },
  {
    river: 'Zapadna Morava',
    aliases: ['zapadna morava'],
    revirs: [
      'Ovčar Banja – Čačak',
      'Kraljevo – Trstenik',
      'Kruševac – Jasika',
    ],
  },
  {
    river: 'Južna Morava',
    aliases: ['južna morava', 'juzna morava'],
    revirs: [
      'Niš – Aleksinac',
      'Leskovac – Grdelica',
      'Vranje – Vladičin Han',
    ],
  },
  {
    river: 'Ibar',
    aliases: ['ibar'],
    revirs: ['Raška – Ušće', 'Mataruška Banja – Kraljevo'],
  },
  {
    river: 'Begej',
    aliases: ['begej'],
    revirs: ['Zrenjanin – Ečka', 'Carska Bara – Stajićevo'],
  },
  {
    river: 'Kanal DTD',
    aliases: ['kanal dtd', 'dtd'],
    revirs: [
      'Sombor – Bezdan',
      'Vrbas – Srbobran',
      'Novi Bečej – Kikinda',
      'Kovin – Banatska Palanka',
    ],
  },
  {
    river: 'Jezera Srbije',
    aliases: ['jezera', 'jezero', 'palic', 'palić', 'vlasina', 'gruza', 'gruža'],
    revirs: [
      'Palić i Ludaško jezero',
      'Belocrkvanska jezera',
      'Gružansko jezero',
      'Vlasinsko jezero',
      'Bovansko jezero',
      'Zlatarsko i Uvačko jezero',
    ],
  },
  {
    river: 'Rajna (Rhine / Rhein)',
    aliases: ['rhine', 'rhein', 'rijn', 'rhin', 'rajna'],
    revirs: [
      'Basel – Strasbourg (Oberrhein)',
      'Mannheim – Mainz – Koblenz',
      'Köln – Düsseldorf – Duisburg',
      'Arnhem – Rotterdam Delta (NL)',
    ],
  },
  {
    river: 'Laba (Elbe / Labe)',
    aliases: ['elbe', 'labe', 'laba'],
    revirs: [
      'Hradec Králové – Pardubice (CZ)',
      'Ústí nad Labem – Děčín (CZ)',
      'Dresden – Magdeburg (DE)',
      'Hamburg – Elbmündung (DE)',
    ],
  },
  {
    river: 'Loara (Loire)',
    aliases: ['loire', 'loara'],
    revirs: ['Nevers – Orléans', 'Tours – Saumur', 'Angers – Nantes'],
  },
  {
    river: 'Rona (Rhône)',
    aliases: ['rhone', 'rhône', 'rona'],
    revirs: ['Genève – Lyon', 'Valence – Avignon', 'Arles – Camargue'],
  },
  {
    river: 'Sena (Seine)',
    aliases: ['seine', 'sena'],
    revirs: ['Troyes – Melun', 'Paris – Poissy', 'Rouen – Le Havre'],
  },
  {
    river: 'Po (Fiume Po)',
    aliases: ['po', 'fiume po'],
    revirs: ['Torino – Piacenza', 'Cremona – Mantova', 'Ferrara – Delta del Po'],
  },
  {
    river: 'Ebro (Río Ebro)',
    aliases: ['ebro', 'rio ebro'],
    revirs: ['Zaragoza', 'Caspe – Mequinenza', 'Riba-roja – Delta del Ebro'],
  },
  {
    river: 'Tajo / Tejo (Tagus)',
    aliases: ['tajo', 'tejo', 'tagus'],
    revirs: ['Toledo – Talavera (ES)', 'Alcántara Reservoir (ES)', 'Santarém – Lisboa (PT)'],
  },
  {
    river: 'Temza (Thames)',
    aliases: ['thames', 'temza'],
    revirs: ['Oxford – Reading', 'Windsor – Hampton Court', 'London Tidal Thames'],
  },
  {
    river: 'Visla (Wisła / Vistula)',
    aliases: ['vistula', 'wisla', 'wisła', 'visla'],
    revirs: ['Kraków – Sandomierz', 'Warszawa – Płock', 'Toruń – Gdańsk'],
  },
  {
    river: 'Odra (Oder)',
    aliases: ['oder', 'odra'],
    revirs: ['Ostrava – Opole', 'Wrocław – Słubice', 'Frankfurt (Oder) – Szczecin'],
  },
  {
    river: 'Drava',
    aliases: ['drava', 'drau'],
    revirs: ['Villach – Maribor', 'Varaždin – Koprivnica', 'Osijek – ušće u Dunav'],
  },
  {
    river: 'Mura (Mur)',
    aliases: ['mura', 'mur'],
    revirs: ['Graz – Bad Radkersburg', 'Mursko Središće – Legrad'],
  },
  {
    river: 'Kupa / Kolpa',
    aliases: ['kupa', 'kolpa'],
    revirs: ['Brod na Kupi', 'Karlovac – Petrinja – Sisak'],
  },
  {
    river: 'Una',
    aliases: ['una'],
    revirs: ['Bihać – Bosanska Krupa', 'Kostajnica – Jasenovac'],
  },
  {
    river: 'Neretva',
    aliases: ['neretva'],
    revirs: ['Konjic – Jablanica', 'Mostar – Čapljina – Metković'],
  },
  {
    river: 'Vardar',
    aliases: ['vardar', 'axios'],
    revirs: ['Skopje – Veles', 'Negotino – Gevgelija'],
  },
  {
    river: 'Marica (Maritsa / Evros)',
    aliases: ['maritsa', 'marica', 'evros'],
    revirs: ['Plovdiv – Haskovo', 'Svilengrad – Edirne'],
  },
  {
    river: 'Vltava',
    aliases: ['vltava', 'moldau'],
    revirs: ['Český Krumlov – Orlík', 'Slapy – Praha', 'Mělník'],
  },
  {
    river: 'Váh',
    aliases: ['vah', 'váh'],
    revirs: ['Liptovský Mikuláš – Žilina', 'Trenčín – Piešťany', 'Komárno'],
  },
  {
    river: 'Mureș / Maros',
    aliases: ['mures', 'mureș', 'maros'],
    revirs: ['Târgu Mureș – Alba Iulia', 'Arad – Szeged'],
  },
  {
    river: 'Olt & Siret (RO)',
    aliases: ['olt', 'siret', 'prut'],
    revirs: ['Făgăraș – Râmnicu Vâlcea', 'Bacău – Galați', 'Iași – Prut'],
  },
  {
    river: 'Inn (AT/DE/CH)',
    aliases: ['inn'],
    revirs: ['Innsbruck – Kufstein', 'Rosenheim – Passau'],
  },
  {
    river: 'Majna i Mozel (Main & Moselle)',
    aliases: ['main', 'moselle', 'mosel', 'majna', 'mozel'],
    revirs: ['Würzburg – Frankfurt am Main', 'Trier – Koblenz (Mosel)'],
  },
  {
    river: 'Vezer i Ems (Weser & Ems)',
    aliases: ['weser', 'ems'],
    revirs: ['Minden – Bremen (Weser)', 'Rheine – Emden (Ems)'],
  },
  {
    river: 'Meza i Šelda (Meuse / Maas & Scheldt)',
    aliases: ['meuse', 'maas', 'scheldt', 'schelde'],
    revirs: ['Namur – Liège', 'Maastricht – Rotterdam', 'Gent – Antwerpen'],
  },
  {
    river: 'Garonne & Dordogne (FR)',
    aliases: ['garonne', 'dordogne'],
    revirs: ['Toulouse – Bordeaux', 'Bergerac – Libourne'],
  },
  {
    river: 'Dnjepar i Dnjestar (Dnipro & Dniester)',
    aliases: ['dnipro', 'dnieper', 'dniester', 'dnjepar'],
    revirs: ['Kyiv – Kaniv – Dnipro', 'Zaporizhzhia – Kherson', 'Mohyliv – Odesa'],
  },
  {
    river: 'Nordijske reke (Klarälven, Glomma, Tornio, Shannon)',
    aliases: ['glomma', 'klaralven', 'tornio', 'shannon'],
    revirs: ['Glomma (NO)', 'Klarälven – Vänern (SE)', 'Tornio (FI/SE)', 'River Shannon (IE)'],
  },
];

export interface WardenGallerySample {
  id: string;
  river: string;
  sector: string;
  title: string;
  wardenName: string;
  serviceName: string;
  dateLabel: string;
  imageUrl: string;
}

export const BUILTIN_WARDEN_GALLERY: WardenGallerySample[] = [
  {
    id: 'wgal-patrol-tamis',
    river: 'Tamiš',
    sector: 'Pančevo – Jabuka',
    title: 'Jutarnja kontrola čamcem i obilazak obale u ritu',
    wardenName: 'Marko Petrović',
    serviceName: 'Ribočuvarska služba Južni Banat',
    dateLabel: 'Terenska patrola',
    imageUrl: wardenRiverPatrolImg,
  },
  {
    id: 'wgal-sector-drina',
    river: 'Drina',
    sector: 'Perućac – Bajina Bašta',
    title: 'Kontrola označenog revira i provera dozvola na obali',
    wardenName: 'Nikola Jovanović',
    serviceName: 'Ribočuvarska služba Zapadna Srbija',
    dateLabel: 'Inspekcija revira',
    imageUrl: wardenShoreInspectionImg,
  },
  {
    id: 'wgal-sector-dunav',
    river: 'Dunav',
    sector: 'Novi Sad – Ribarsko ostrvo',
    title: 'Redovan obilazak rukavaca i stanja vodostaja u svitanje',
    wardenName: 'Dejan Kovačević',
    serviceName: 'Ribočuvarska služba Srednji Dunav',
    dateLabel: 'Jutarnja patrola',
    imageUrl: riverDawnBannerImg,
  },
];

export function normalizeRiverKey(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split('/')[0]
    .trim();
}

export function riversMatch(a: string, b: string): boolean {
  const na = normalizeRiverKey(a);
  const nb = normalizeRiverKey(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  return na.includes(nb) || nb.includes(na);
}

export function findCatalogEntry(riverName: string): WardenRiverCatalogEntry | undefined {
  const norm = normalizeRiverKey(riverName);
  return WARDEN_RIVER_CATALOG.find(
    (entry) =>
      normalizeRiverKey(entry.river) === norm ||
      entry.aliases.some((al) => normalizeRiverKey(al) === norm || norm.includes(normalizeRiverKey(al)))
  );
}
