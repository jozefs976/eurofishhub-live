import React, { useMemo, useState } from 'react';
import { Anchor, BookOpen, CheckCircle2, Info, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { translateSpecies } from '../i18n/translations';
import { LanguageCode } from '../types/fishing';

interface StepSpec {
  caption: string;
  renderSvg: () => React.ReactNode;
}

interface BestKnotSpec {
  id: 'palomar' | 'clinch' | 'knotless' | 'albright' | 'rapala';
  name: Record<LanguageCode, string>;
  subtitle: Record<LanguageCode, string>;
  strengthPct: number;
  bestLine: Record<LanguageCode, string>;
  tip: Record<LanguageCode, string>;
  steps: (lang: LanguageCode) => StepSpec[];
}

function pick<T>(rec: Record<LanguageCode, T>, lang: LanguageCode): T {
  return rec[lang] ?? rec.en;
}

const BEST_FIVE_KNOTS: BestKnotSpec[] = [
  {
    id: 'palomar',
    name: {
      sr: '1. Palomar čvor',
      en: '1. Palomar Knot',
      de: '1. Palomar-Knoten',
      sk: '1. Palomar uzol',
      hu: '1. Palomar-csomó',
      fr: '1. Nœud Palomar',
      es: '1. Nudo Palomar',
      it: '1. Nodo Palomar',
      other: '1. Palomar Knot',
    },
    subtitle: {
      sr: 'Najjači univerzalni čvor za upredenicu (strunu) i najlon — za udice, virble i džig glave.',
      en: 'Strongest all-around knot for braided line and mono — ideal for hooks, swivels & jig heads.',
      de: 'Stärkster Universalknoten für Geflecht und Mono — Haken, Wirbel und Jigköpfe.',
      sk: 'Najsilnejší univerzálny uzol na šnúru aj vlasec — háčiky, obratlíky, jigy.',
      hu: 'Legerősebb univerzális csomó fonott és monofil zsinórhoz.',
      fr: 'Le nœud le plus solide pour tresse et nylon — hameçons, émerillons et têtes plombées.',
      es: 'El nudo más fuerte para trenzado y monofilamento — anzuelos, quitavueltas y jigs.',
      it: 'Il nodo più resistente per trecciato e nylon — ami, girelle e testine piombate.',
      other: 'Strongest all-around knot for braided line and mono.',
    },
    strengthPct: 97,
    bestLine: {
      sr: 'Upredenica (PE), najlon, fluorokarbon',
      en: 'Braid (PE), Monofilament, Fluorocarbon',
      de: 'Geflecht (PE), Mono, Fluorocarbon',
      sk: 'Šnúra (PE), vlasec, fluorokarbón',
      hu: 'Fonott (PE), monofil, fluorokarbon',
      fr: 'Tresse (PE), nylon, fluorocarbone',
      es: 'Trenzado (PE), nylon, fluorocarbono',
      it: 'Trecciato (PE), nylon, fluorocarbon',
      other: 'Braid, Mono, Fluorocarbon',
    },
    tip: {
      sr: 'Uvek nakvasi čvor pre zatezanja i proveri da se niti ne preklapaju preko ušice.',
      en: 'Always wet the knot before tightening and keep both strands parallel inside the eye.',
      de: 'Immer anfeuchten vor dem Zuziehen und beide Stränge sauber anlegen.',
      sk: 'Pred utiahnutím uzol vždy navlhči.',
      hu: 'Összehúzás előtt mindig nedvesítsd be a zsinórt.',
      fr: 'Humidifiez toujours avant de serrer.',
      es: 'Humedece siempre el nudo antes de apretarlo.',
      it: 'Bagna sempre il nodo prima di stringere.',
      other: 'Always wet the knot before tightening.',
    },
    steps: (lang) => [
      {
        caption:
          lang === 'sr'
            ? 'Presavij 15 cm strune i provuci duplu omču kroz ušicu udice/virble.'
            : 'Double 15 cm of line and pass the folded loop through the hook eye.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="48" cy="45" r="10" fill="none" stroke="#334155" strokeWidth="4" />
            <path d="M38 45 L14 45 C10 45 10 70 24 70 C30 70 32 64 29 60" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M168 39 L48 39 C34 39 34 51 48 51 L168 51" fill="none" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" />
            <path d="M92 31 L70 31" stroke="#D97706" strokeWidth="2" markerEnd="url(#arr)" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Sa duplom strunom napravi običan prost čvor (ne zateži ga još).'
            : 'Tie a loose overhand knot with the doubled line (keep the loop open).',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="88" cy="64" r="9" fill="none" stroke="#334155" strokeWidth="3.5" />
            <path d="M88 73 L88 84" stroke="#334155" strokeWidth="3" />
            <path d="M165 42 L112 42 C96 42 96 18 78 24 C62 30 68 54 90 54 C112 54 114 30 96 24 C74 18 54 44 36 44 C20 44 20 26 42 26" fill="none" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="36" cy="35" r="12" fill="none" stroke="#D97706" strokeWidth="2" strokeDasharray="3 3" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Prebaci otvorenu omču skroz preko cele udice ili virble.'
            : 'Pass the entire hook or lure straight through the open bottom loop.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="52" cy="45" r="9" fill="none" stroke="#334155" strokeWidth="3.5" />
            <path d="M43 45 L20 45 C14 45 14 66 28 66 C34 66 36 60 33 57" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
            <path d="M166 42 L94 42 C78 42 74 28 60 38 C46 48 64 60 80 50 L166 50" fill="none" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" />
            <path d="M60 36 C26 14 6 82 54 78 C74 76 80 60 80 50" fill="none" stroke="#D97706" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Nakvasi, ravnomerno zategni oba kraja i odseci višak na 3 mm.'
            : 'Moisten, pull main line and tag end smoothly tight, then trim excess.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#EEF2EC" />
            <circle cx="48" cy="45" r="10" fill="none" stroke="#334155" strokeWidth="4" />
            <path d="M38 45 L16 45 C10 45 10 68 25 68 C31 68 33 62 30 58" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="57" y="37" width="16" height="16" rx="5" fill="#134E3A" />
            <line x1="73" y1="45" x2="168" y2="45" stroke="#134E3A" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="70" y1="38" x2="80" y2="27" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        ),
      },
    ],
  },
  {
    id: 'clinch',
    name: {
      sr: '2. Poboljšani Clinch čvor',
      en: '2. Improved Clinch Knot',
      de: '2. Verbesserter Clinch-Knoten',
      sk: '2. Vylepšený Clinch uzol',
      hu: '2. Javított Clinch-csomó',
      fr: '2. Nœud Clinch amélioré',
      es: '2. Nudo Clinch mejorado',
      it: '2. Nodo Clinch migliorato',
      other: '2. Improved Clinch Knot',
    },
    subtitle: {
      sr: 'Klasik za monofilament i fluorokarbon — brz, pouzdan za virble, kopče i varalice.',
      en: 'The classic knot for mono and fluorocarbon — fast and reliable for swivels & snaps.',
      de: 'Der Klassiker für Mono und Fluorocarbon — schnell für Wirbel & Karabiner.',
      sk: 'Klasika na vlasec a fluorokarbón — rýchly uzol na obratlíky a karabínky.',
      hu: 'Klasszikus monofil és fluorokarbon csomó forgókhoz, kapcsokhoz.',
      fr: 'Le grand classique pour nylon et fluorocarbone — rapide pour émerillons et agrafes.',
      es: 'El clásico para monofilamento y fluorocarbono — rápido para grapas y quitavueltas.',
      it: 'Il classico per nylon e fluorocarbon — rapido per girelle e moschettoni.',
      other: 'Classic knot for mono and fluorocarbon.',
    },
    strengthPct: 92,
    bestLine: {
      sr: 'Najlon (mono) i fluorokarbon 0.14 – 0.45 mm',
      en: 'Monofilament & Fluorocarbon 0.14 – 0.45 mm',
      de: 'Mono & Fluorocarbon 0,14 – 0,45 mm',
      sk: 'Vlasec a fluorokarbón 0,14 – 0,45 mm',
      hu: 'Monofil és fluorokarbon 0,14 – 0,45 mm',
      fr: 'Nylon & Fluorocarbone 0,14 – 0,45 mm',
      es: 'Monofilamento y Fluorocarbono 0,14 – 0,45 mm',
      it: 'Nylon e Fluorocarbon 0,14 – 0,45 mm',
      other: 'Monofilament & Fluorocarbon',
    },
    tip: {
      sr: 'Za tanji najlon napravi 6–7 namotaja; za deblji fluorokarbon (0.35+) dovoljno je 4–5 namotaja.',
      en: 'Use 6–7 wraps on thin line; 4–5 wraps on thicker fluorocarbon (0.35mm+).',
      de: '6–7 Wicklungen bei dünner Schnur, 4–5 bei dickerem Fluorocarbon.',
      sk: 'Pre tenký vlasec 6–7 ovinov, pre hrubší 4–5.',
      hu: 'Vékony zsinórnál 6–7, vastagabbnál 4–5 tekerés.',
      fr: '6–7 tours en fil fin, 4–5 en gros fluorocarbone.',
      es: '6–7 vueltas en hilo fino, 4–5 en fluorocarbono grueso.',
      it: '6–7 spire su filo sottile, 4–5 su fluorocarbon spesso.',
      other: 'Use 5–7 wraps depending on line diameter.',
    },
    steps: (lang) => [
      {
        caption:
          lang === 'sr'
            ? 'Provuci kraj najlona kroz ušicu i obmotaj ga 5–6 puta oko glavne strune.'
            : 'Pass the tag end through the eye and wrap it 5–6 times around the standing line.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="34" cy="45" r="10" fill="none" stroke="#334155" strokeWidth="4" />
            <line x1="44" y1="45" x2="170" y2="45" stroke="#134E3A" strokeWidth="3" />
            {[68, 80, 92, 104, 116].map((x) => (
              <path key={x} d={`M${x} 36 C${x + 6} 36 ${x + 6} 54 ${x} 54`} fill="none" stroke="#D97706" strokeWidth="2.6" />
            ))}
            <path d="M116 54 L138 66" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Vrati slobodan kraj i provuci ga kroz malu omču odmah pored ušice.'
            : 'Thread the tag end back through the small loop right next to the eye.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="34" cy="45" r="10" fill="none" stroke="#334155" strokeWidth="4" />
            <line x1="44" y1="45" x2="170" y2="45" stroke="#134E3A" strokeWidth="3" />
            {[70, 81, 92, 103, 114].map((x) => (
              <path key={x} d={`M${x} 36 C${x + 5} 36 ${x + 5} 54 ${x} 54`} fill="none" stroke="#D97706" strokeWidth="2.6" />
            ))}
            <path d="M114 54 C128 66 78 72 56 50 C52 46 52 34 62 34" fill="none" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Zatim provuci taj isti kraj kroz veliku omču koju si upravo napravio (ovo zaključava čvor).'
            : 'Pass the tag end back through the large loop just formed (locks the knot).',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="34" cy="45" r="10" fill="none" stroke="#334155" strokeWidth="4" />
            <line x1="44" y1="45" x2="170" y2="45" stroke="#134E3A" strokeWidth="3" />
            {[70, 81, 92, 103, 114].map((x) => (
              <path key={x} d={`M${x} 36 C${x + 5} 36 ${x + 5} 54 ${x} 54`} fill="none" stroke="#D97706" strokeWidth="2.6" />
            ))}
            <path d="M114 54 C132 68 78 76 56 48 C52 36 68 24 88 30 C106 36 106 66 136 66" fill="none" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Nakvasi čvor, klizni namotaje do ušice i čvrsto zategni.'
            : 'Moisten thoroughly, slide coils down tightly against the eye, and trim.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#EEF2EC" />
            <circle cx="38" cy="45" r="10" fill="none" stroke="#334155" strokeWidth="4" />
            {[52, 57, 62, 67, 72].map((x) => (
              <rect key={x} x={x} y="37" width="4" height="16" rx="2" fill="#D97706" />
            ))}
            <line x1="76" y1="45" x2="170" y2="45" stroke="#134E3A" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="74" y1="39" x2="84" y2="28" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        ),
      },
    ],
  },
  {
    id: 'knotless',
    name: {
      sr: '3. Bezčvorni čvor (Dlaka / Hair Rig)',
      en: '3. Knotless Knot (Hair Rig)',
      de: '3. No-Knot (Haar-Montage)',
      sk: '3. Bezuzlový uzol (Na vlas)',
      hu: '3. Csomómentes kötés (Hajszálelőkés)',
      fr: '3. Nœud sans nœud (Montage cheveu)',
      es: '3. Nudo sin nudo (Hair Rig)',
      it: '3. Nodo senza nodo (Hair Rig)',
      other: '3. Knotless Knot (Hair Rig)',
    },
    subtitle: {
      sr: 'Obavezan za šaranski i feeder ribolov — udica se sama okreće i ubada donju usnu ribe.',
      en: 'Essential for carp & feeder fishing — makes the hook flip and prick the bottom lip automatically.',
      de: 'Standard für Karpfen & Feeder — dreht den Haken sauber in die Unterlippe.',
      sk: 'Základ pre kaprárinu a feeder — háčik sa otáča do spodnej pery.',
      hu: 'Alapvető pontyozó és feeder kötés — tökéletes akadás.',
      fr: 'Indispensable carpe & feeder — optimise l’auto-ferrage.',
      es: 'Esencial para carpfishing y feeder — gira el anzuelo hacia el labio inferior.',
      it: 'Essenziale per carpfishing e feeder — migliora l’autoferrata.',
      other: 'Essential for carp and feeder fishing.',
    },
    strengthPct: 98,
    bestLine: {
      sr: 'Šaranski predvez (upredenica sa košuljicom ili meka struna)',
      en: 'Coated braid, supple hooklink, or mono feeder rig',
      de: 'Ummanteltes Vorfach, weiches Geflecht oder Mono',
      sk: 'Nadväzcová šnúrka alebo vlasec',
      hu: 'Bevonatos vagy lágy előkezsinór',
      fr: 'Tresse gainée, souple ou nylon',
      es: 'Trenzado recubierto o monofilamento',
      it: 'Trecciato rivestito o nylon',
      other: 'Braided or mono hooklinks',
    },
    tip: {
      sr: 'Strunu UVEK izvlači na kraju kroz ušicu sa zadnje strane ka vrhu udice (ka unutra) da bi udica imala agresivan ugao uboda!',
      en: 'ALWAYS exit the line back through the eye toward the hook point — this creates the self-hooking angle.',
      de: 'Vorfach IMMER von hinten nach vorne Richtung Hakenspitze aus dem Öhr führen!',
      sk: 'Šnúru vždy vytiahni očkom smerom k hrotu háčika!',
      hu: 'A zsinórt mindig a horog hegye felé vezesd ki a fülön!',
      fr: 'Ressortez toujours le fil côté pointe de l’hameçon !',
      es: 'Saca siempre el hilo por el ojo mirando hacia la punta del anzuelo.',
      it: 'Fai uscire sempre il filo dal lato della punta dell’amo.',
      other: 'Always exit the eye toward the hook point.',
    },
    steps: (lang) => [
      {
        caption:
          lang === 'sr'
            ? 'Napravi malu omču za stoper na kraju predveza i provuci strunu od zadnje strane ušice.'
            : 'Tie a tiny bait-stop loop at the end and thread the line from the back of the hook eye.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="122" cy="36" r="6" fill="none" stroke="#334155" strokeWidth="3.5" />
            <path d="M116 36 L66 36 C46 36 46 68 68 68 C80 68 85 57 80 51" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M168 36 L128 36 M116 42 L68 42 C54 42 46 66 34 66" fill="none" stroke="#134E3A" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="26" cy="66" r="7" fill="none" stroke="#D97706" strokeWidth="2.4" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Namesti dužinu „dlake“ (1–2 cm ispod luka) i namotaj 7–9 urednih namotaja niz vrat udice.'
            : 'Set hair length (1–2 cm past bend) and whip 7–9 tight turns down the hook shank.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="126" cy="36" r="6" fill="none" stroke="#334155" strokeWidth="3.5" />
            <path d="M120 36 L68 36 C48 36 48 68 70 68 C82 68 87 57 82 51" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            {[82, 87, 92, 97, 102, 107, 112].map((x) => (
              <line key={x} x1={x} y1="31" x2={x} y2="41" stroke="#D97706" strokeWidth="2.8" strokeLinecap="round" />
            ))}
            <path d="M82 41 C70 62 56 72 40 72" fill="none" stroke="#134E3A" strokeWidth="2.4" />
            <circle cx="32" cy="72" r="8" fill="#D97706" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Provuci glavni kraj strune nazad kroz ušicu udice — od zadnje strane ka vrhu udice!'
            : 'Pass the main line back through the eye from the rear toward the hook point side.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#EEF2EC" />
            <circle cx="126" cy="36" r="6" fill="none" stroke="#334155" strokeWidth="3.5" />
            <path d="M120 36 L68 36 C48 36 48 68 70 68 C82 68 87 57 82 51" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            {[84, 89, 94, 99, 104, 109, 114].map((x) => (
              <line key={x} x1={x} y1="31" x2={x} y2="41" stroke="#D97706" strokeWidth="2.8" strokeLinecap="round" />
            ))}
            <path d="M114 41 C124 46 130 42 132 36 L170 46" fill="none" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" />
            <path d="M84 41 C72 62 56 72 40 72" fill="none" stroke="#134E3A" strokeWidth="2.2" />
            <circle cx="30" cy="72" r="9" fill="#D97706" />
            <line x1="18" y1="72" x2="23" y2="72" stroke="#141E19" strokeWidth="3" />
          </svg>
        ),
      },
    ],
  },
  {
    id: 'albright',
    name: {
      sr: '4. Albright / FG čvor (Struna + Predvez)',
      en: '4. Albright / Leader-to-Braid Knot',
      de: '4. Albright-Knoten (Geflecht + Vorfach)',
      sk: '4. Albright uzol (Šnúra + Fluorokarbón)',
      hu: '4. Albright-csomó (Fonott + Előke)',
      fr: '4. Nœud Albright (Tresse + Bas de ligne)',
      es: '4. Nudo Albright (Trenzado + Bajo)',
      it: '4. Nodo Albright (Trecciato + Terminale)',
      other: '4. Albright Leader Knot',
    },
    subtitle: {
      sr: 'Tanak i ultra-jak spoj upredenice sa fluorokarbonom ili šok-predvezom — glatko prolazi kroz sprovodnike.',
      en: 'Slim, high-strength connection between braided mainline and fluorocarbon/mono shock leader.',
      de: 'Schlanker, extrem starker Verbindungsknoten — gleitet sauber durch die Rutenringe.',
      sk: 'Tenký a silný spoj šnúry a fluorokarbónu — ľahko prechádza očkami.',
      hu: 'Vékony, rendkívül erős kötés fonott és fluorokarbon közé.',
      fr: 'Raccord fin et très résistant entre tresse et fluorocarbone.',
      es: 'Unión fina y muy fuerte entre trenzado y bajo de fluorocarbono.',
      it: 'Giunzione sottile e fortissima tra trecciato e fluorocarbon.',
      other: 'Slim connection between braid and fluorocarbon leader.',
    },
    strengthPct: 95,
    bestLine: {
      sr: 'Upredenica (glavna) + Fluorokarbon / Deblji najlon',
      en: 'Braided Mainline + Fluorocarbon / Heavy Mono Leader',
      de: 'Geflecht + Fluorocarbon / Schlagschnur',
      sk: 'Pletená šnúra + Fluorokarbón',
      hu: 'Fonott főzsinór + Fluorokarbon előke',
      fr: 'Tresse + Fluorocarbone',
      es: 'Trenzado + Fluorocarbono',
      it: 'Trecciato + Fluorocarbon',
      other: 'Braid + Fluorocarbon Leader',
    },
    tip: {
      sr: 'Upredenicu obmotaj 10–12 puta oko presavijenog fluorokarbona i izađi na ISTU stranu omče sa koje si ušao.',
      en: 'Wrap braid 10–12 times around the folded leader and exit on the SAME side you entered.',
      de: '10–12 Wicklungen legen und auf derselben Seite aus der Schlaufe herausführen.',
      sk: 'Šnúru oviň 10–12x a vyveď na rovnakej strane slučky.',
      hu: '10–12 tekerés után ugyanazon az oldalon bújj ki a hurokból.',
      fr: 'Faites 10 à 12 spires et ressortez du même côté de la boucle.',
      es: 'Da 10–12 vueltas y sal por el mismo lado del bucle por el que entraste.',
      it: 'Fai 10–12 spire ed esci dallo stesso lato dell’asola.',
      other: 'Exit the leader loop on the same side you entered.',
    },
    steps: (lang) => [
      {
        caption:
          lang === 'sr'
            ? 'Napravi U-omču od debljeg fluorokarbona i provuci upredenicu kroz nju (15 cm).'
            : 'Form a simple U-loop in the thicker fluorocarbon and insert 15 cm of braid through it.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <path d="M16 34 L112 34 C126 34 126 56 112 56 L50 56" fill="none" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
            <path d="M168 45 L100 45 C82 45 78 24 62 24 L36 24" fill="none" stroke="#134E3A" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Čvrsto namotaj upredenicu 10–12 puta preko OBE grane fluorokarbona prema vrhu omče.'
            : 'Wrap the braid tightly 10–12 times around BOTH strands of the leader loop toward the bend.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <path d="M16 36 L124 36 C138 36 138 54 124 54 L52 54" fill="none" stroke="#2563EB" strokeWidth="3.8" strokeLinecap="round" />
            {[62, 70, 78, 86, 94, 102, 110].map((x) => (
              <path key={x} d={`M${x} 30 L${x + 4} 60`} stroke="#134E3A" strokeWidth="2.6" strokeLinecap="round" />
            ))}
            <path d="M114 60 C124 66 132 52 132 45 L168 45" fill="none" stroke="#134E3A" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Provuci kraj upredenice nazad kroz vrh omče (na istu stranu), nakvasi i polako zategni obe glavne niti.'
            : 'Pass braid tag back through the loop tip (same side), moisten, and pull both mainlines tight.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#EEF2EC" />
            <line x1="12" y1="45" x2="72" y2="45" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
            <rect x="68" y="38" width="44" height="14" rx="6" fill="#134E3A" />
            {[74, 80, 86, 92, 98, 104].map((x) => (
              <line key={x} x1={x} y1="39" x2={x} y2="51" stroke="#D97706" strokeWidth="1.8" />
            ))}
            <line x1="112" y1="45" x2="170" y2="45" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" />
          </svg>
        ),
      },
    ],
  },
  {
    id: 'rapala',
    name: {
      sr: '5. Rapala čvor (Slobodna omča za varalice)',
      en: '5. Rapala Loop Knot (Free Lure Action)',
      de: '5. Rapala-Knoten (Freie Köderaktion)',
      sk: '5. Rapala uzol (Voľná slučka na voblery)',
      hu: '5. Rapala-csomó (Szabad wobbler-mozgás)',
      fr: '5. Nœud Rapala (Boucle libre leurres)',
      es: '5. Nudo Rapala (Lazo libre señuelos)',
      it: '5. Nodo Rapala (Asola libera artificiali)',
      other: '5. Rapala Loop Knot',
    },
    subtitle: {
      sr: 'Daje voblerima, džigovima i strimerima potpuno prirodan, slobodan rad bez kopče.',
      en: 'Gives crankbaits, jerkbaits, and flies completely natural free swimming action without a snap.',
      de: 'Verleiht Wobblern und Streamern maximales Spiel ohne Karabiner.',
      sk: 'Dodáva voblerom a strímrom prirodzený chod bez karabínky.',
      hu: 'Természetes mozgást ad a wobblereknek kapocs nélkül is.',
      fr: 'Offre une nage 100 % naturelle aux poissons nageurs et streamers.',
      es: 'Da a los señuelos y moscas un movimiento totalmente natural sin grapa.',
      it: 'Dona a minnow e streamer un nuoto naturale senza moschettone.',
      other: 'Creates a non-slip loop for natural lure action.',
    },
    strengthPct: 91,
    bestLine: {
      sr: 'Fluorokarbon ili najlon (vobleri za klena, pastrmku, smuđa, štuku)',
      en: 'Fluorocarbon or mono (crankbaits for chub, trout, zander, pike)',
      de: 'Fluorocarbon oder Mono (Wobbler, Forelle, Zander)',
      sk: 'Fluorokarbón alebo vlasec (voblery)',
      hu: 'Fluorokarbon vagy monofil (wobblerekhez)',
      fr: 'Fluorocarbone ou nylon (poissons nageurs)',
      es: 'Fluorocarbono o nylon (señuelos)',
      it: 'Fluorocarbon o nylon (artificiali)',
      other: 'Fluorocarbon or Monofilament',
    },
    tip: {
      sr: 'Ova omča se NE steže pod opterećenjem — idealno kada želiš da mali vobler radi maksimalno živahno.',
      en: 'This loop never slips closed under tension — ideal for lively ultralight & crankbait action.',
      de: 'Die Schlaufe zieht sich unter Last nicht zu — perfekt für kleine Wobbler.',
      sk: 'Slučka sa pri zábere nesťahuje — skvelé na malé voblery.',
      hu: 'A hurok terhelés alatt sem szorul össze.',
      fr: 'La boucle ne se referme jamais sous tension.',
      es: 'El bucle no se cierra al tensar — perfecto para señuelos pequeños.',
      it: 'L’asola non si chiude mai sotto trazione.',
      other: 'Non-slip loop preserves lure wobble.',
    },
    steps: (lang) => [
      {
        caption:
          lang === 'sr'
            ? 'Napravi labav prost čvor na 15 cm od kraja, pa provuci kraj kroz ušicu varalice.'
            : 'Tie a loose overhand knot 15 cm from the tip, then thread the tag through the lure eye.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="30" cy="45" r="9" fill="none" stroke="#334155" strokeWidth="3.5" />
            <path d="M168 45 L116 45 C106 45 106 26 94 26 C82 26 82 64 94 64 C106 64 106 45 94 45 L39 45 C24 45 24 62 44 62 L78 62" fill="none" stroke="#134E3A" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Provuci kraj nazad kroz taj prost čvor i obmotaj 3–4 puta oko glavne strune.'
            : 'Thread the tag back through the overhand knot and wrap 3–4 times around the main line.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#F7F8F5" />
            <circle cx="28" cy="45" r="9" fill="none" stroke="#334155" strokeWidth="3.5" />
            <path d="M37 45 C52 28 74 30 82 45 C74 60 52 62 37 45" fill="none" stroke="#134E3A" strokeWidth="2.8" />
            <line x1="82" y1="45" x2="170" y2="45" stroke="#134E3A" strokeWidth="3" />
            {[96, 106, 116, 126].map((x) => (
              <path key={x} d={`M${x} 37 C${x + 5} 37 ${x + 5} 53 ${x} 53`} fill="none" stroke="#D97706" strokeWidth="2.6" />
            ))}
          </svg>
        ),
      },
      {
        caption:
          lang === 'sr'
            ? 'Vrati kraj još jednom kroz prost čvor, nakvasi i zategni — ostaje stabilna slobodna omča!'
            : 'Return the tag through the overhand knot & loop, moisten and tighten to lock the free loop.',
        renderSvg: () => (
          <svg viewBox="0 0 180 90" className="h-24 w-full" aria-hidden="true">
            <rect width="180" height="90" rx="10" fill="#EEF2EC" />
            <circle cx="28" cy="45" r="9" fill="none" stroke="#334155" strokeWidth="3.5" />
            <ellipse cx="56" cy="45" rx="22" ry="11" fill="none" stroke="#134E3A" strokeWidth="3" />
            <rect x="78" y="38" width="24" height="14" rx="5" fill="#D97706" />
            <line x1="102" y1="45" x2="170" y2="45" stroke="#134E3A" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        ),
      },
    ],
  },
];

interface HookSizeRow {
  size: string;
  lengthMm: string;
  gapMm: string;
  scalePx: number;
  target: Record<LanguageCode, string>;
}

const HOOK_SIZES: HookSizeRow[] = [
  {
    size: '#22 – #18',
    lengthMm: '6 – 8 mm',
    gapMm: '2.5 – 3.5 mm',
    scalePx: 14,
    target: {
      sr: 'Kederaš, uklija, bodorka, zimski fider (pinki / larva)',
      en: 'Bleak, roach, winter finesse feeder (bloodworm / pinkie)',
      de: 'Ukelei, Rotauge, Winter-Feinangeln (Mücke / Pinkie)',
      sk: 'Belica, plotica, zimný feeder',
      hu: 'Küsz, bodorka, téli finomszerelék',
      fr: 'Ablette, gardon, pêche fine (vaseux)',
      es: 'Alburno, pesca fina de invierno',
      it: 'Alborella, gardon, pesca fine',
      other: 'Roach, bleak, finesse winter bait',
    },
  },
  {
    size: '#16 – #12',
    lengthMm: '9 – 13 mm',
    gapMm: '4 – 6 mm',
    scalePx: 18,
    target: {
      sr: 'Deverika, babuška, skobalj, plotica, klen (crvi, kukuruz, hleb)',
      en: 'Bream, crucian carp, nase, roach, chub (maggots, sweetcorn)',
      de: 'Brasse, Karausche, Nase, Döbel (Maden, Mais)',
      sk: 'Pleskáč, karas, podustva, jalec (kostniaky, kukurica)',
      hu: 'Dévérkeszeg, kárász, paduc, domolykó',
      fr: 'Brème, carassin, chevesne (asticots, maïs)',
      es: 'Brema, carpín, cacho (asticot, maíz)',
      it: 'Breme, carassio, cavedano (bigattini, mais)',
      other: 'Bream, crucian, chub, nase',
    },
  },
  {
    size: '#10 – #8',
    lengthMm: '14 – 17 mm',
    gapMm: '6.5 – 8 mm',
    scalePx: 22,
    target: {
      sr: 'Krupna deverika, mrena, manji šaran, pastrmka (method feeder, glista, mini boila)',
      en: 'Big bream, barbel, F1 carp, trout (method feeder, worm, mini boilie)',
      de: 'Große Brasse, Barbe, Satzkarpfen, Forelle (Method Feeder)',
      sk: 'Veľký pleskáč, mrena, menší kapor, pstruh',
      hu: 'Nagy dévér, márna, ponty (method feeder)',
      fr: 'Grosse brème, barbeau, petite carpe, truite',
      es: 'Barbo, carpa mediana, trucha (method feeder)',
      it: 'Barbo, carpa media, trota (method feeder)',
      other: 'Barbel, large bream, method feeder carp',
    },
  },
  {
    size: '#6 – #2',
    lengthMm: '19 – 27 mm',
    gapMm: '9 – 13 mm',
    scalePx: 26,
    target: {
      sr: 'Šaran (boila 14–20 mm, tiger nut), amur, krupna mrena, keder za smuđa',
      en: 'Carp (14–20mm boilies), grass carp, big barbel, zander live/deadbait',
      de: 'Karpfen (Boilie 14–20 mm), Graskarpfen, Zander-Köderfisch',
      sk: 'Kapor (boilies 14–20 mm), amur, zubáč',
      hu: 'Ponty (14–20 mm bojli), amur, süllő',
      fr: 'Carpe (bouillette 14–20 mm), amour blanc, sandre',
      es: 'Carpa (boilies 14–20 mm), lucioperca',
      it: 'Carpa (boilies 14–20 mm), amur, lucioperca',
      other: 'Carp, grass carp, zander',
    },
  },
  {
    size: '#1/0 – #4/0',
    lengthMm: '30 – 46 mm',
    gapMm: '15 – 22 mm',
    scalePx: 30,
    target: {
      sr: 'Smuđ (džig 8–14 cm), štuka (silikonci i keder), bas, manji som',
      en: 'Zander (jig shads), pike (softbaits & deadbait), bass, medium catfish',
      de: 'Zander (Gummifisch), Hecht, Barsch, kleiner Wels',
      sk: 'Zubáč (jig), šťuka, menší sumec',
      hu: 'Süllő (jig), csuka, kisebb harcsa',
      fr: 'Sandre (jig), brochet, black-bass, petit silure',
      es: 'Lucioperca, lucio, black bass, siluro mediano',
      it: 'Lucioperca, luccio, black bass, piccolo siluro',
      other: 'Zander, pike, bass, small catfish',
    },
  },
  {
    size: '#5/0 – #8/0',
    lengthMm: '50 – 75 mm',
    gapMm: '24 – 36 mm',
    scalePx: 34,
    target: {
      sr: 'Trofejni som (keder, rovac, durdubak, pelet), krupna štuka na velike mamce',
      en: 'Trophy catfish (livebait, worms, large pellets), giant pike lures',
      de: 'Großwels (Köderfisch, Tauwurm, Pellets), Großhecht',
      sk: 'Trofejný sumec, veľká šťuka',
      hu: 'Nagyharcsa (élőhal, nadály, csokor), kapitális csuka',
      fr: 'Gros silure (vif, vers, pellets), gros brochet',
      es: 'Siluro trofeo, gran lucio',
      it: 'Siluro da trofeo, grande luccio',
      other: 'Trophy catfish & giant pike',
    },
  },
];

interface HookCurveSpec {
  id: string;
  name: Record<LanguageCode, string>;
  sizes: string;
  desc: Record<LanguageCode, string>;
  bestFish: string[];
  renderSvg: () => React.ReactNode;
}

const HOOK_CURVES: HookCurveSpec[] = [
  {
    id: 'wide_gape',
    name: {
      sr: 'Wide Gape (Široki luk — Šaranska)',
      en: 'Wide Gape (Carp Hook)',
      de: 'Wide Gape (Karpfenhaken)',
      sk: 'Wide Gape (Široký oblúk)',
      hu: 'Wide Gape (Széles öblű pontyozó)',
      fr: 'Wide Gape (Large ouverture Carpe)',
      es: 'Wide Gape (Curva ancha Carpa)',
      it: 'Wide Gape (Curva larga Carpa)',
      other: 'Wide Gape Carp Hook',
    },
    sizes: '#8 – #2',
    desc: {
      sr: 'Kratak vrat, širok luk i blago povijen vrh ka unutra. Drži ribu ekstremno sigurno bez cepanja usta — br. 1 za boilu i dlaku.',
      en: 'Short shank, wide bite, slightly beaked point. Ultra-secure hold for hair rigs and boilies.',
      de: 'Kurzer Schenkel, weiter Bogen, leicht nach innen gebogene Spitze — sicherer Halt beim Karpfenangeln.',
      sk: 'Krátke ramienko, široký oblúk — istý zásek na boilies a vlas.',
      hu: 'Rövid szár, széles öböl, enyhén befelé hajló hegy — biztos akadás bojlival.',
      fr: 'Hampe courte, large ouverture — tenue exceptionnelle sur montage cheveu.',
      es: 'Tija corta y gran apertura — agarre seguro en montajes hair rig.',
      it: 'Gambo corto e ampia curvatura — massima tenuta su hair rig.',
      other: 'Short shank, wide gape, ideal for carp hair rigs.',
    },
    bestFish: ['Šaran', 'Amur', 'Mrena'],
    renderSvg: () => (
      <svg viewBox="0 0 110 70" className="h-16 w-24 shrink-0" aria-hidden="true">
        <rect width="110" height="70" rx="10" fill="#F7F8F5" />
        <circle cx="88" cy="24" r="4.5" fill="none" stroke="#134E3A" strokeWidth="3" />
        <path d="M83.5 24 L42 24 C20 24 20 56 44 56 C59 56 64 46 58 37 L53 41" fill="none" stroke="#134E3A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'chinu',
    name: {
      sr: 'Chinu / Krivljena (Kirbed — Feeder & Reka)',
      en: 'Chinu / Offset-Bend (Feeder & River)',
      de: 'Chinu / Geschränkt (Feeder & Fluss)',
      sk: 'Chinu / Vyhnutý hrot (Feeder)',
      hu: 'Chinu / Kihajtott hegyű (Feeder)',
      fr: 'Chinu / Renversé (Feeder & Rivière)',
      es: 'Chinu / Torcido (Feeder y Río)',
      it: 'Chinu / Storto (Feeder e Fiume)',
      other: 'Chinu Kirbed Hook',
    },
    sizes: '#14 – #6',
    desc: {
      sr: 'Vrh je blago iskrenut u stranu u odnosu na vrat (krivulja). Kada riba povuče mamac u struji, udica se odmah kači za ugao usne.',
      en: 'Point offset slightly sideways from the shank for instant hook-ups on cautious river bites.',
      de: 'Leicht seitlich geschränkte Spitze greift bei vorsichtigen Flussbissen sofort.',
      sk: 'Hrot mierne vyhnutý do strany zabezpečí rýchly zásek v prúde.',
      hu: 'Oldalra kihajtott hegy az azonnali akadásért folyóvízen.',
      fr: 'Pointe légèrement renversée pour ferrer les touches fines en courant.',
      es: 'Punta ligeramente ladeada para clavadas instantáneas en corriente.',
      it: 'Punta leggermente storta per ferrate rapide in corrente.',
      other: 'Side-offset point for instant hook-ups in current.',
    },
    bestFish: ['Deverika', 'Mrena', 'Babuška', 'Skobalj'],
    renderSvg: () => (
      <svg viewBox="0 0 110 70" className="h-16 w-24 shrink-0" aria-hidden="true">
        <rect width="110" height="70" rx="10" fill="#F7F8F5" />
        <circle cx="90" cy="22" r="4" fill="none" stroke="#134E3A" strokeWidth="2.8" />
        <path d="M86 22 L42 22 C22 22 22 52 46 52 C60 52 67 42 66 31" fill="none" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" />
        <path d="M66 31 L59 35" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'aberdeen',
    name: {
      sr: 'Aberdeen / Dugi vrat (Crvi, Glista, Plovak)',
      en: 'Aberdeen / Long Shank (Worms & Float)',
      de: 'Aberdeen / Langschenklig (Wurm & Pose)',
      sk: 'Aberdeen / Dlhé ramienko (Červy, Plávaná)',
      hu: 'Aberdeen / Hosszú szárú (Giliszta, Úszó)',
      fr: 'Aberdeen / Hampe longue (Vers & Flotteur)',
      es: 'Aberdeen / Tija larga (Lombriz y Flotador)',
      it: 'Aberdeen / Gambo lungo (Vermi e Galleggiante)',
      other: 'Aberdeen Long Shank Hook',
    },
    sizes: '#18 – #6',
    desc: {
      sr: 'Tanka žica i dugačak vrat čuvaju crve i gliste živim i olakšavaju brzo vađenje udice iz usta bele ribe i bandara.',
      en: 'Fine wire & long shank keep worms lively and make unhooking perch or silverfish effortless.',
      de: 'Feiner Draht & langer Schenkel schonen Würmer und erleichtern das Abhaken.',
      sk: 'Tenký drôt a dlhé ramienko udržia nástrahu živú a uľahčia vyberanie háčika.',
      hu: 'Vékony drót és hosszú szár — könnyű horogszabadítás, élénk csali.',
      fr: 'Fer fin et hampe longue : préserve les vers et facilite le décrochage.',
      es: 'Alambre fino y tija larga para lombrices y desanzuelado fácil.',
      it: 'Filo sottile e gambo lungo ideale per lombrichi e slamatura rapida.',
      other: 'Fine wire and long shank for worms and float fishing.',
    },
    bestFish: ['Bela riba', 'Deverika', 'Bandar', 'Smuđ'],
    renderSvg: () => (
      <svg viewBox="0 0 110 70" className="h-16 w-24 shrink-0" aria-hidden="true">
        <rect width="110" height="70" rx="10" fill="#F7F8F5" />
        <line x1="94" y1="22" x2="34" y2="22" stroke="#134E3A" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="94" y1="18" x2="94" y2="26" stroke="#134E3A" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M34 22 C18 22 18 50 38 50 C50 50 54 42 54 34" fill="none" stroke="#134E3A" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'circle',
    name: {
      sr: 'Circle Hook (Kružna C&R — Som & Dubinka)',
      en: 'Circle Hook (C&R — Catfish & Deadbait)',
      de: 'Circle Hook (Schonhaken — Wels & Grund)',
      sk: 'Circle Hook (Kruhový C&R — Sumec)',
      hu: 'Circle Hook (Körhorog — Harcsa & Fenekező)',
      fr: 'Circle Hook (Silure & Pêche au posé)',
      es: 'Anzuelo Circular (Siluro y Fondo)',
      it: 'Circle Hook (Siluro e Fondo)',
      other: 'Circle Hook',
    },
    sizes: '#2 – #8/0',
    desc: {
      sr: 'Vrh je savijen pod 90° ka vratu! Ne udara se jaka kontra — samo zategneš strunu i udica se sama zaključa tačno u ugao usta bez gutanja.',
      en: 'Point turns 90° inward. Do NOT strike hard — just reel tight and it locks cleanly in the corner of the mouth.',
      de: 'Spitze um 90° nach innen gebogen. Nicht anschlagen — nur einkurbeln, hakt sauber im Maulwinkel.',
      sk: 'Hrot ohnutý o 90° dovnútra — neseká sa prudko, ryba sa sama zasekne v kútiku.',
      hu: '90°-ban befelé hajló hegy — nincs rántás, csak feszesre húzás, szájszélben akad.',
      fr: 'Pointe rentrante à 90° : ne ferrez pas violemment, tendez simplement la ligne.',
      es: 'Punta doblada 90° hacia dentro: sin clavada brusca, se clava en la comisura.',
      it: 'Punta piegata a 90°: non ferrare forte, metti in tensione per una presa all’angolo della bocca.',
      other: '90° inward point locks in the corner of the mouth.',
    },
    bestFish: ['Som', 'Šaran', 'Štuka'],
    renderSvg: () => (
      <svg viewBox="0 0 110 70" className="h-16 w-24 shrink-0" aria-hidden="true">
        <rect width="110" height="70" rx="10" fill="#F7F8F5" />
        <circle cx="88" cy="24" r="5" fill="none" stroke="#134E3A" strokeWidth="3.2" />
        <path d="M83 24 L48 24 C22 24 20 56 46 56 C66 56 72 38 56 32" fill="none" stroke="#134E3A" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M56 32 L50 31" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'jig_offset',
    name: {
      sr: 'Džig & Offset udica (Varaličarenje / Silikonci)',
      en: 'Jig & Wide-Gap Offset (Soft Plastic Lures)',
      de: 'Jig- & Offset-Haken (Gummifisch / Kraut)',
      sk: 'Jig & Offset háčik (Prívlač / Gumy)',
      hu: 'Jig & Offset horog (Pergetés / Gumihal)',
      fr: 'Tête plombée & Texan Offset (Leurres souples)',
      es: 'Jig y Offset Texas (Vinilos y obstáculos)',
      it: 'Jig & Offset Texas (Gomme e ostacoli)',
      other: 'Jig & Offset Lure Hook',
    },
    sizes: '#2 – #5/0',
    desc: {
      sr: 'Z-krak drži silikonsku varalicu pravo; kod Offset varijante vrh je sakriven u leđima mamca za lov u granju i travi bez kačenja.',
      en: 'Z-step holds soft plastics straight; offset profile hides the point weedless inside lures around snags.',
      de: 'Z-Knick hält Gummiköder sicher; Offset-Form schützt die Spitze im Kraut und Holz.',
      sk: 'Z-zalomenie drží gumu rovno; offset chráni hrot v prekážkach.',
      hu: 'Z-lépcső biztosan tartja a gumihalat; offset akadómentes pecához.',
      fr: 'Hampe coudée pour armer les leurres souples en montage anti-herbe.',
      es: 'Codo en Z para vinilos anti-enganches entre ramas y algas.',
      it: 'Curva a Z per esche siliconiche antialga tra rami e ostacoli.',
      other: 'Weedless Z-bend for soft plastic lures.',
    },
    bestFish: ['Smuđ', 'Štuka', 'Bandar', 'Bas'],
    renderSvg: () => (
      <svg viewBox="0 0 110 70" className="h-16 w-24 shrink-0" aria-hidden="true">
        <rect width="110" height="70" rx="10" fill="#F7F8F5" />
        <circle cx="92" cy="24" r="4" fill="none" stroke="#134E3A" strokeWidth="2.8" />
        <path d="M88 24 L80 24 L80 38 L44 54 C24 58 20 34 38 28 L46 28" fill="none" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'treble',
    name: {
      sr: 'Trokraka udica (Vobleri, Kašike, Keder)',
      en: 'Treble Hook (Crankbaits, Spoons & Livebait)',
      de: 'Drilling (Wobbler, Blinker, Köderfisch)',
      sk: 'Trojháčik (Voblery, Blesky, Prívlač)',
      hu: 'Hármashorog (Wobbler, Villantó)',
      fr: 'Hameçon Triple (Poissons nageurs & Cuillers)',
      es: 'Anzuelo Triple (Señuelos y Cucharillas)',
      it: 'Ancoretta (Minnow, Cucchiaini)',
      other: 'Treble Hook',
    },
    sizes: '#12 – #2/0',
    desc: {
      sr: 'Tri simetrična kraka povećavaju procenat realizacije brzih napada grabljivica. Za C&R ribolov pritisni povratne kukice (barbless).',
      en: 'Three symmetrical points maximize hook-ups on fast predator strikes. Crush barbs for easy catch-and-release.',
      de: 'Drei symmetrische Spitzen für schnelle Raubfischbisse. Widerhaken für C&R andrücken.',
      sk: 'Tri hroty zvyšujú úspešnosť záseku dravcov.',
      hu: 'Három szimmetrikus horoghegy a gyors ragadozó kapásokhoz.',
      fr: 'Trois pointes pour ferrer les attaques rapides. Écrasez les ardillons en no-kill.',
      es: 'Tres puntas simétricas para ataques rápidos de depredadores.',
      it: 'Tre punte simmetriche per attacchi veloci dei predatori.',
      other: 'Three points for hard lures and predators.',
    },
    bestFish: ['Štuka', 'Smuđ', 'Klen', 'Som'],
    renderSvg: () => (
      <svg viewBox="0 0 110 70" className="h-16 w-24 shrink-0" aria-hidden="true">
        <rect width="110" height="70" rx="10" fill="#F7F8F5" />
        <circle cx="55" cy="14" r="4" fill="none" stroke="#134E3A" strokeWidth="2.8" />
        <line x1="55" y1="18" x2="55" y2="52" stroke="#134E3A" strokeWidth="3.2" />
        <path d="M55 52 C40 58 30 46 36 36" fill="none" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" />
        <path d="M55 52 C70 58 80 46 74 36" fill="none" stroke="#134E3A" strokeWidth="3" strokeLinecap="round" />
        <path d="M55 52 C55 62 63 58 61 48" fill="none" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
];

export const KnotsGuidePanel: React.FC = () => {
  const { lang } = useI18n();
  const pc = getPhaseCText(lang);
  const [sectionTab, setSectionTab] = useState<'knots' | 'hooks'>('knots');
  const [selectedKnotId, setSelectedKnotId] = useState<BestKnotSpec['id']>('palomar');

  const activeKnot = useMemo(
    () => BEST_FIVE_KNOTS.find((k) => k.id === selectedKnotId) || BEST_FIVE_KNOTS[0],
    [selectedKnotId]
  );

  const activeSteps = useMemo(() => activeKnot.steps(lang), [activeKnot, lang]);

  return (
    <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-[#141E19]">
            {sectionTab === 'knots' ? pc.knotsTabTitle : pc.hooksTabTitle}
          </h2>
          <p className="text-xs text-[#5C6B63]">
            {sectionTab === 'knots' ? pc.knotsSectionSubtitle : pc.hooksSectionSubtitle}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1">
          <button
            type="button"
            onClick={() => setSectionTab('knots')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
              sectionTab === 'knots'
                ? 'bg-[#134E3A] text-white shadow-xs'
                : 'text-[#47554E] hover:text-[#141E19]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {pc.knotsTabTitle}
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('hooks')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
              sectionTab === 'hooks'
                ? 'bg-[#134E3A] text-white shadow-xs'
                : 'text-[#47554E] hover:text-[#141E19]'
            }`}
          >
            <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
            {pc.hooksTabTitle}
          </button>
        </div>
      </div>

      {sectionTab === 'knots' ? (
        <div className="space-y-4">
          {/* 5 Best Knots Selector */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {BEST_FIVE_KNOTS.map((knot) => {
              const isSelected = knot.id === activeKnot.id;
              return (
                <button
                  key={knot.id}
                  type="button"
                  onClick={() => setSelectedKnotId(knot.id)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#134E3A] bg-[#134E3A] text-white shadow-sm'
                      : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                  }`}
                >
                  <span className="text-xs font-bold leading-snug">{pick(knot.name, lang)}</span>
                  <span
                    className={`mt-1 font-mono text-[11px] font-semibold ${
                      isSelected ? 'text-[#D7E8DF]' : 'text-[#134E3A]'
                    }`}
                  >
                    {pc.knotStrengthLabel}: ~{knot.strengthPct}%
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Knot Detail + Step-by-Step Visuals */}
          <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5]/70 p-4 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#DDE3DA] pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#141E19]">
                  {pick(activeKnot.name, lang)}
                </h3>
                <p className="mt-0.5 text-xs text-[#47554E]">{pick(activeKnot.subtitle, lang)}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#EEF2EC] px-2.5 py-1 text-[#134E3A]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {pc.knotStrengthLabel}: {activeKnot.strengthPct}%
                </span>
                <span className="rounded-lg border border-[#DDE3DA] bg-white px-2.5 py-1 text-[#47554E]">
                  {pc.knotLineLabel}: {pick(activeKnot.bestLine, lang)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {activeSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-xl border border-[#DDE3DA] bg-white p-3 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#134E3A] font-mono text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                      {pc.knotStepPrefix} {idx + 1}
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-[#EEF2EC]">
                    {step.renderSvg()}
                  </div>
                  <p className="text-xs leading-relaxed text-[#141E19]">{step.caption}</p>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span>{pick(activeKnot.tip, lang)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* 1. Hook Size Chart */}
          <div className="overflow-x-auto rounded-2xl border border-[#DDE3DA]">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="bg-[#EEF2EC] text-[#134E3A]">
                <tr>
                  <th className="px-3.5 py-2.5 font-bold">{pc.hookSizeCol}</th>
                  <th className="px-3.5 py-2.5 font-bold">{pc.hookLengthCol}</th>
                  <th className="px-3.5 py-2.5 font-bold">{pc.hookGapCol}</th>
                  <th className="px-3.5 py-2.5 font-bold">{pc.hookTargetCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EC] bg-white">
                {HOOK_SIZES.map((row) => (
                  <tr key={row.size} className="hover:bg-[#F7F8F5]">
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <svg
                          width={row.scalePx}
                          height={row.scalePx}
                          viewBox="0 0 28 28"
                          className="shrink-0 text-[#134E3A]"
                          aria-hidden="true"
                        >
                          <path
                            d="M21 5 L21 17 C21 23 11 23 11 17 L11 13 L8 15"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="font-mono font-bold text-[#141E19]">{row.size}</span>
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[#47554E]">{row.lengthMm}</td>
                    <td className="px-3.5 py-2.5 font-mono text-[#47554E]">{row.gapMm}</td>
                    <td className="px-3.5 py-2.5 text-[#141E19]">{pick(row.target, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 2. Hook Curves / Shapes */}
          <div className="space-y-2.5">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
              <Info className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              {pc.hookCurvesTitle}
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {HOOK_CURVES.map((curve) => (
                <div
                  key={curve.id}
                  className="flex items-start gap-3 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5]/70 p-3.5"
                >
                  {curve.renderSvg()}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <h4 className="text-xs font-bold text-[#141E19]">{pick(curve.name, lang)}</h4>
                      <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 font-mono text-[10px] font-bold text-[#134E3A]">
                        {curve.sizes}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#47554E]">
                      {pick(curve.desc, lang)}
                    </p>
                    <p className="text-[11px] font-semibold text-[#134E3A]">
                      {pc.hookSpeciesTitle}:{' '}
                      {curve.bestFish.map((sp) => translateSpecies(sp, lang)).join(', ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
