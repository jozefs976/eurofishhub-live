import { LanguageCode } from '../types/fishing';

export interface EuropeanCountry {
  code: string;
  names: Record<LanguageCode, string>;
}

const COUNTRY_ROWS: [
  code: string,
  sr: string,
  en: string,
  de: string,
  sk: string,
  hu: string,
  fr: string,
  es: string,
  it: string,
  pl: string,
  nl: string,
  ro: string,
][] = [
  ['RS', 'Srbija', 'Serbia', 'Serbien', 'Srbsko', 'Szerbia', 'Serbie', 'Serbia', 'Serbia', 'Serbia', 'Servië', 'Serbia'],
  ['HR', 'Hrvatska', 'Croatia', 'Kroatien', 'Chorvátsko', 'Horvátország', 'Croatie', 'Croacia', 'Croazia', 'Chorwacja', 'Kroatië', 'Croația'],
  ['BA', 'Bosna i Hercegovina', 'Bosnia and Herzegovina', 'Bosnien und Herzegowina', 'Bosna a Hercegovina', 'Bosznia-Hercegovina', 'Bosnie-Herzégovine', 'Bosnia y Herzegovina', 'Bosnia ed Erzegovina', 'Bośnia i Hercegowina', 'Bosnië en Herzegovina', 'Bosnia și Herțegovina'],
  ['ME', 'Crna Gora', 'Montenegro', 'Montenegro', 'Čierna Hora', 'Montenegró', 'Monténégro', 'Montenegro', 'Montenegro', 'Czarnogóra', 'Montenegro', 'Muntenegru'],
  ['SI', 'Slovenija', 'Slovenia', 'Slowenien', 'Slovinsko', 'Szlovénia', 'Slovénie', 'Eslovenia', 'Slovenia', 'Słowenia', 'Slovenië', 'Slovenia'],
  ['MK', 'Severna Makedonija', 'North Macedonia', 'Nordmazedonien', 'Severné Macedónsko', 'Észak-Macedónia', 'Macédoine du Nord', 'Macedonia del Norte', 'Macedonia del Nord', 'Macedonia Północna', 'Noord-Macedonië', 'Macedonia de Nord'],
  ['HU', 'Mađarska', 'Hungary', 'Ungarn', 'Maďarsko', 'Magyarország', 'Hongrie', 'Hungría', 'Ungheria', 'Węgry', 'Hongarije', 'Ungaria'],
  ['SK', 'Slovačka', 'Slovakia', 'Slowakei', 'Slovensko', 'Szlovákia', 'Slovaquie', 'Eslovaquia', 'Slovacchia', 'Słowacja', 'Slowakije', 'Slovacia'],
  ['CZ', 'Češka', 'Czechia', 'Tschechien', 'Česko', 'Csehország', 'Tchéquie', 'Chequia', 'Cechia', 'Czechy', 'Tsjechië', 'Cehia'],
  ['RO', 'Rumunija', 'Romania', 'Rumänien', 'Rumunsko', 'Románia', 'Roumanie', 'Rumanía', 'Romania', 'Rumunia', 'Roemenië', 'România'],
  ['BG', 'Bugarska', 'Bulgaria', 'Bulgarien', 'Bulharsko', 'Bulgária', 'Bulgarie', 'Bulgaria', 'Bulgaria', 'Bułgaria', 'Bulgarije', 'Bulgaria'],
  ['AT', 'Austrija', 'Austria', 'Österreich', 'Rakúsko', 'Ausztria', 'Autriche', 'Austria', 'Austria', 'Austria', 'Oostenrijk', 'Austria'],
  ['DE', 'Nemačka', 'Germany', 'Deutschland', 'Nemecko', 'Németország', 'Allemagne', 'Alemania', 'Germania', 'Niemcy', 'Duitsland', 'Germania'],
  ['FR', 'Francuska', 'France', 'Frankreich', 'Francúzsko', 'Franciaország', 'France', 'Francia', 'Francia', 'Francja', 'Frankrijk', 'Franța'],
  ['ES', 'Španija', 'Spain', 'Spanien', 'Španielsko', 'Spanyolország', 'Espagne', 'España', 'Spagna', 'Hiszpania', 'Spanje', 'Spania'],
  ['IT', 'Italija', 'Italy', 'Italien', 'Taliansko', 'Olaszország', 'Italie', 'Italia', 'Italia', 'Włochy', 'Italië', 'Italia'],
  ['CH', 'Švajcarska', 'Switzerland', 'Schweiz', 'Švajčiarsko', 'Svájc', 'Suisse', 'Suiza', 'Svizzera', 'Szwajcaria', 'Zwitserland', 'Elveția'],
  ['PL', 'Poljska', 'Poland', 'Polen', 'Poľsko', 'Lengyelország', 'Pologne', 'Polonia', 'Polonia', 'Polska', 'Polen', 'Polonia'],
  ['NL', 'Holandija', 'Netherlands', 'Niederlande', 'Holandsko', 'Hollandia', 'Pays-Bas', 'Países Bajos', 'Paesi Bassi', 'Holandia', 'Nederland', 'Țările de Jos (Olanda)'],
  ['BE', 'Belgija', 'Belgium', 'Belgien', 'Belgicko', 'Belgium', 'Belgique', 'Bélgica', 'Belgio', 'Belgia', 'België', 'Belgia'],
  ['LU', 'Luksemburg', 'Luxembourg', 'Luxemburg', 'Luxembursko', 'Luxemburg', 'Luxembourg', 'Luxemburgo', 'Lussemburgo', 'Luksemburg', 'Luxemburg', 'Luxemburg'],
  ['GB', 'Ujedinjeno Kraljevstvo', 'United Kingdom', 'Vereinigtes Königreich', 'Spojené kráľovstvo', 'Egyesült Királyság', 'Royaume-Uni', 'Reino Unido', 'Regno Unito', 'Wielka Brytania', 'Verenigd Koninkrijk', 'Regatul Unit'],
  ['IE', 'Irska', 'Ireland', 'Irland', 'Írsko', 'Írország', 'Irlande', 'Irlanda', 'Irlanda', 'Irlandia', 'Ierland', 'Irlanda'],
  ['PT', 'Portugal', 'Portugal', 'Portugal', 'Portugalsko', 'Portugália', 'Portugal', 'Portugal', 'Portogallo', 'Portugalia', 'Portugal', 'Portugalia'],
  ['GR', 'Grčka', 'Greece', 'Griechenland', 'Grécko', 'Görögország', 'Grèce', 'Grecia', 'Grecia', 'Grecja', 'Griekenland', 'Grecia'],
  ['AL', 'Albanija', 'Albania', 'Albanien', 'Albánsko', 'Albánia', 'Albanie', 'Albania', 'Albania', 'Albania', 'Albanië', 'Albania'],
  ['XK', 'Kosovo', 'Kosovo', 'Kosovo', 'Kosovo', 'Koszovó', 'Kosovo', 'Kosovo', 'Kosovo', 'Kosowo', 'Kosovo', 'Kosovo'],
  ['UA', 'Ukrajina', 'Ukraine', 'Ukraine', 'Ukrajina', 'Ukrajna', 'Ukraine', 'Ucrania', 'Ucraina', 'Ukraina', 'Oekraïne', 'Ucraina'],
  ['MD', 'Moldavija', 'Moldova', 'Moldau', 'Moldavsko', 'Moldova', 'Moldavie', 'Moldavia', 'Moldavia', 'Mołdawia', 'Moldavië', 'Republica Moldova'],
  ['DK', 'Danska', 'Denmark', 'Dänemark', 'Dánsko', 'Dánia', 'Danemark', 'Dinamarca', 'Danimarca', 'Dania', 'Denemarken', 'Danemarca'],
  ['SE', 'Švedska', 'Sweden', 'Schweden', 'Švédsko', 'Svédország', 'Suède', 'Suecia', 'Svezia', 'Szwecja', 'Zweden', 'Suedia'],
  ['NO', 'Norveška', 'Norway', 'Norwegen', 'Nórsko', 'Norvégia', 'Norvège', 'Noruega', 'Norvegia', 'Norwegia', 'Noorwegen', 'Norvegia'],
  ['FI', 'Finska', 'Finland', 'Finnland', 'Fínsko', 'Finnország', 'Finlande', 'Finlandia', 'Finlandia', 'Finlandia', 'Finland', 'Finlanda'],
  ['IS', 'Island', 'Iceland', 'Island', 'Island', 'Izland', 'Islande', 'Islandia', 'Islanda', 'Islandia', 'IJsland', 'Islanda'],
  ['EE', 'Estonija', 'Estonia', 'Estland', 'Estónsko', 'Észtország', 'Estonie', 'Estonia', 'Estonia', 'Estonia', 'Estland', 'Estonia'],
  ['LV', 'Letonija', 'Latvia', 'Lettland', 'Lotyšsko', 'Lettország', 'Lettonie', 'Letonia', 'Lettonia', 'Łotwa', 'Letland', 'Letonia'],
  ['LT', 'Litvanija', 'Lithuania', 'Litauen', 'Litva', 'Litvánia', 'Lituanie', 'Lituania', 'Lituania', 'Litwa', 'Litouwen', 'Lituania'],
  ['BY', 'Belorusija', 'Belarus', 'Belarus', 'Bielorusko', 'Fehéroroszország', 'Biélorussie', 'Bielorrusia', 'Bielorussia', 'Białoruś', 'Belarus', 'Belarus'],
  ['MT', 'Malta', 'Malta', 'Malta', 'Malta', 'Málta', 'Malte', 'Malta', 'Malta', 'Malta', 'Malta', 'Malta'],
  ['CY', 'Kipar', 'Cyprus', 'Zypern', 'Cyprus', 'Ciprus', 'Chypre', 'Chipre', 'Cipro', 'Cypr', 'Cyprus', 'Cipru'],
  ['AD', 'Andora', 'Andorra', 'Andorra', 'Andorra', 'Andorra', 'Andorre', 'Andorra', 'Andorra', 'Andora', 'Andorra', 'Andorra'],
  ['LI', 'Lihtenštajn', 'Liechtenstein', 'Liechtenstein', 'Lichtenštajnsko', 'Liechtenstein', 'Liechtenstein', 'Liechtenstein', 'Liechtenstein', 'Liechtenstein', 'Liechtenstein', 'Liechtenstein'],
  ['MC', 'Monako', 'Monaco', 'Monaco', 'Monako', 'Monaco', 'Monaco', 'Mónaco', 'Monaco', 'Monako', 'Monaco', 'Monaco'],
  ['SM', 'San Marino', 'San Marino', 'San Marino', 'San Maríno', 'San Marino', 'Saint-Marin', 'San Marino', 'San Marino', 'San Marino', 'San Marino', 'San Marino'],
];

export const EUROPEAN_COUNTRIES: EuropeanCountry[] = COUNTRY_ROWS.map(
  ([code, sr, en, de, sk, hu, fr, es, it, pl, nl, ro]) => ({
    code,
    names: {
      sr,
      en,
      de,
      sk,
      hu,
      fr,
      es,
      it,
      pl,
      nl,
      ro,
      other: en,
    },
  })
);

export function getLocalizedCountryName(codeOrName: string | undefined, lang: LanguageCode): string {
  if (!codeOrName) return '';
  const norm = codeOrName.trim().toUpperCase();
  const found = EUROPEAN_COUNTRIES.find((c) => c.code === norm);
  if (found) return found.names[lang] || found.names.en;
  return codeOrName;
}

export function getCountryFlag(code?: string): string {
  const norm = (code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(norm)) return '🇪🇺';
  const base = 0x1f1e6;
  return String.fromCodePoint(
    base + (norm.charCodeAt(0) - 65),
    base + (norm.charCodeAt(1) - 65)
  );
}

