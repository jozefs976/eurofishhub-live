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
][] = [
  ['RS', 'Srbija', 'Serbia', 'Serbien', 'Srbsko', 'Szerbia', 'Serbie', 'Serbia', 'Serbia'],
  ['HR', 'Hrvatska', 'Croatia', 'Kroatien', 'Chorvátsko', 'Horvátország', 'Croatie', 'Croacia', 'Croazia'],
  ['BA', 'Bosna i Hercegovina', 'Bosnia and Herzegovina', 'Bosnien und Herzegowina', 'Bosna a Hercegovina', 'Bosznia-Hercegovina', 'Bosnie-Herzégovine', 'Bosnia y Herzegovina', 'Bosnia ed Erzegovina'],
  ['ME', 'Crna Gora', 'Montenegro', 'Montenegro', 'Čierna Hora', 'Montenegró', 'Monténégro', 'Montenegro', 'Montenegro'],
  ['SI', 'Slovenija', 'Slovenia', 'Slowenien', 'Slovinsko', 'Szlovénia', 'Slovénie', 'Eslovenia', 'Slovenia'],
  ['MK', 'Severna Makedonija', 'North Macedonia', 'Nordmazedonien', 'Severné Macedónsko', 'Észak-Macedónia', 'Macédoine du Nord', 'Macedonia del Norte', 'Macedonia del Nord'],
  ['HU', 'Mađarska', 'Hungary', 'Ungarn', 'Maďarsko', 'Magyarország', 'Hongrie', 'Hungría', 'Ungheria'],
  ['SK', 'Slovačka', 'Slovakia', 'Slowakei', 'Slovensko', 'Szlovákia', 'Slovaquie', 'Eslovaquia', 'Slovacchia'],
  ['CZ', 'Češka', 'Czechia', 'Tschechien', 'Česko', 'Csehország', 'Tchéquie', 'Chequia', 'Cechia'],
  ['RO', 'Rumunija', 'Romania', 'Rumänien', 'Rumunsko', 'Románia', 'Roumanie', 'Rumanía', 'Romania'],
  ['BG', 'Bugarska', 'Bulgaria', 'Bulgarien', 'Bulharsko', 'Bulgária', 'Bulgarie', 'Bulgaria', 'Bulgaria'],
  ['AT', 'Austrija', 'Austria', 'Österreich', 'Rakúsko', 'Ausztria', 'Autriche', 'Austria', 'Austria'],
  ['DE', 'Nemačka', 'Germany', 'Deutschland', 'Nemecko', 'Németország', 'Allemagne', 'Alemania', 'Germania'],
  ['FR', 'Francuska', 'France', 'Frankreich', 'Francúzsko', 'Franciaország', 'France', 'Francia', 'Francia'],
  ['ES', 'Španija', 'Spain', 'Spanien', 'Španielsko', 'Spanyolország', 'Espagne', 'España', 'Spagna'],
  ['IT', 'Italija', 'Italy', 'Italien', 'Taliansko', 'Olaszország', 'Italie', 'Italia', 'Italia'],
  ['CH', 'Švajcarska', 'Switzerland', 'Schweiz', 'Švajčiarsko', 'Svájc', 'Suisse', 'Suiza', 'Svizzera'],
  ['PL', 'Poljska', 'Poland', 'Polen', 'Poľsko', 'Lengyelország', 'Pologne', 'Polonia', 'Polonia'],
  ['NL', 'Holandija', 'Netherlands', 'Niederlande', 'Holandsko', 'Hollandia', 'Pays-Bas', 'Países Bajos', 'Paesi Bassi'],
  ['BE', 'Belgija', 'Belgium', 'Belgien', 'Belgicko', 'Belgium', 'Belgique', 'Bélgica', 'Belgio'],
  ['LU', 'Luksemburg', 'Luxembourg', 'Luxemburg', 'Luxembursko', 'Luxemburg', 'Luxembourg', 'Luxemburgo', 'Lussemburgo'],
  ['GB', 'Ujedinjeno Kraljevstvo', 'United Kingdom', 'Vereinigtes Königreich', 'Spojené kráľovstvo', 'Egyesült Királyság', 'Royaume-Uni', 'Reino Unido', 'Regno Unito'],
  ['IE', 'Irska', 'Ireland', 'Irland', 'Írsko', 'Írország', 'Irlande', 'Irlanda', 'Irlanda'],
  ['PT', 'Portugal', 'Portugal', 'Portugal', 'Portugalsko', 'Portugália', 'Portugal', 'Portugal', 'Portogallo'],
  ['GR', 'Grčka', 'Greece', 'Griechenland', 'Grécko', 'Görögország', 'Grèce', 'Grecia', 'Grecia'],
  ['AL', 'Albanija', 'Albania', 'Albanien', 'Albánsko', 'Albánia', 'Albanie', 'Albania', 'Albania'],
  ['XK', 'Kosovo', 'Kosovo', 'Kosovo', 'Kosovo', 'Koszovó', 'Kosovo', 'Kosovo', 'Kosovo'],
  ['UA', 'Ukrajina', 'Ukraine', 'Ukraine', 'Ukrajina', 'Ukrajna', 'Ukraine', 'Ucrania', 'Ucraina'],
  ['MD', 'Moldavija', 'Moldova', 'Moldau', 'Moldavsko', 'Moldova', 'Moldavie', 'Moldavia', 'Moldavia'],
  ['DK', 'Danska', 'Denmark', 'Dänemark', 'Dánsko', 'Dánia', 'Danemark', 'Dinamarca', 'Danimarca'],
  ['SE', 'Švedska', 'Sweden', 'Schweden', 'Švédsko', 'Svédország', 'Suède', 'Suecia', 'Svezia'],
  ['NO', 'Norveška', 'Norway', 'Norwegen', 'Nórsko', 'Norvégia', 'Norvège', 'Noruega', 'Norvegia'],
  ['FI', 'Finska', 'Finland', 'Finnland', 'Fínsko', 'Finnország', 'Finlande', 'Finlandia', 'Finlandia'],
  ['IS', 'Island', 'Iceland', 'Island', 'Island', 'Izland', 'Islande', 'Islandia', 'Islanda'],
  ['EE', 'Estonija', 'Estonia', 'Estland', 'Estónsko', 'Észtország', 'Estonie', 'Estonia', 'Estonia'],
  ['LV', 'Letonija', 'Latvia', 'Lettland', 'Lotyšsko', 'Lettország', 'Lettonie', 'Letonia', 'Lettonia'],
  ['LT', 'Litvanija', 'Lithuania', 'Litauen', 'Litva', 'Litvánia', 'Lituanie', 'Lituania', 'Lituania'],
  ['BY', 'Belorusija', 'Belarus', 'Belarus', 'Bielorusko', 'Fehéroroszország', 'Biélorussie', 'Bielorrusia', 'Bielorussia'],
  ['MT', 'Malta', 'Malta', 'Malta', 'Malta', 'Málta', 'Malte', 'Malta', 'Malta'],
  ['CY', 'Kipar', 'Cyprus', 'Zypern', 'Cyprus', 'Ciprus', 'Chypre', 'Chipre', 'Cipro'],
  ['AD', 'Andora', 'Andorra', 'Andorra', 'Andorra', 'Andorra', 'Andorre', 'Andorra', 'Andorra'],
  ['LI', 'Lihtenštajn', 'Liechtenstein', 'Liechtenstein', 'Lichtenštajnsko', 'Liechtenstein', 'Liechtenstein', 'Liechtenstein', 'Liechtenstein'],
  ['MC', 'Monako', 'Monaco', 'Monaco', 'Monako', 'Monaco', 'Monaco', 'Mónaco', 'Monaco'],
  ['SM', 'San Marino', 'San Marino', 'San Marino', 'San Maríno', 'San Marino', 'Saint-Marin', 'San Marino', 'San Marino'],
];

export const EUROPEAN_COUNTRIES: EuropeanCountry[] = COUNTRY_ROWS.map(
  ([code, sr, en, de, sk, hu, fr, es, it]) => ({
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
