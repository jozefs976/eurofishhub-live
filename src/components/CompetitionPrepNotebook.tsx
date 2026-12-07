import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { CompetitionPrepNote, LangRecord } from '../types/fishing';

export const LOCAL_COMP_PREP_NOTES_KEY = 'bistro_comp_prep_notes_v1';

const COPY: LangRecord<
  {
    title: string;
    subtitle: string;
    newNoteBtn: string;
    compNameLabel: string;
    compNamePh: string;
    waterLabel: string;
    waterPh: string;
    dateLabel: string;
    sectorLabel: string;
    sectorPh: string;
    roundLabel: string;
    roundPh: string;
    prepLabel: string;
    prepPh: string;
    rhythmLabel: string;
    rhythmPh: string;
    weighLabel: string;
    weighPh: string;
    nextTimeLabel: string;
    nextTimePh: string;
    saveBtn: string;
    emptyState: string;
    deleteBtn: string;
  }
> = {
  sr: {
    title: 'Beležnica za takmičenja (po sektoru i kolu)',
    subtitle: 'Zapiši šta je radilo u pripremi, ritam hranjenja i pecanja, merenja i šta poneti sledeći put.',
    newNoteBtn: 'Nova takmičarska beleška',
    compNameLabel: 'Naziv takmičenja / kupa *',
    compNamePh: 'npr. Kup Tamiša / Državna liga',
    waterLabel: 'Voda / pista *',
    waterPh: 'npr. Tamiš – Jaša Tomić',
    dateLabel: 'Datum',
    sectorLabel: 'Sektor / boks *',
    sectorPh: 'npr. Sektor B · Boks 7',
    roundLabel: 'Kolo / trening',
    roundPh: 'npr. 1. kolo / Trening',
    prepLabel: 'Šta je radilo u pripremi (prihrana, mamac, sistem)',
    prepPh: 'npr. Tamna prihrana, 2mm pelete, predvez 0.12mm, udica 14...',
    rhythmLabel: 'Ritam hranjenja i pecanja',
    rhythmPh: 'npr. 5 velikih hranilica na startu, pa dopuna na 4 minuta, riba ušla posle 40 min...',
    weighLabel: 'Merenja i plasman',
    weighPh: 'npr. 12.450 g · 2. mesto u sektoru',
    nextTimeLabel: 'Šta poneti / promeniti sledeći put',
    nextTimePh: 'npr. Više kastera, duži predvez 80cm, teže hranilice 60g za jači tok...',
    saveBtn: 'Sačuvaj belešku',
    emptyState: 'Još nemaš takmičarskih beleški. Dodaj prvu belešku sa treninga ili kola iznad.',
    deleteBtn: 'Obriši',
  },
  en: {
    title: 'Competition Prep Notebook (by Sector & Round)',
    subtitle: 'Track what worked in prep, feeding/fishing rhythm, weigh-ins, and what to pack next time.',
    newNoteBtn: 'New Competition Note',
    compNameLabel: 'Competition / Cup Name *',
    compNamePh: 'e.g. Danube Feeder Cup',
    waterLabel: 'Venue / Water *',
    waterPh: 'e.g. River Tamiš',
    dateLabel: 'Date',
    sectorLabel: 'Sector / Peg *',
    sectorPh: 'e.g. Sector B · Peg 7',
    roundLabel: 'Round / Practice',
    roundPh: 'e.g. Round 1 / Practice',
    prepLabel: 'What worked in prep (groundbait, bait, rig)',
    prepPh: 'e.g. Dark mix, 2mm pellets, 0.12mm hooklength, size 14 hook...',
    rhythmLabel: 'Feeding & fishing rhythm',
    rhythmPh: 'e.g. 5 big feeders at start, cast every 4 mins, fish settled after 40 mins...',
    weighLabel: 'Weigh-in & placement',
    weighPh: 'e.g. 12.45 kg · 2nd in sector',
    nextTimeLabel: 'What to pack / change next time',
    nextTimePh: 'e.g. Extra casters, 80cm hooklength, 60g feeders for stronger flow...',
    saveBtn: 'Save Note',
    emptyState: 'No competition notes yet. Add your first sector & round note above.',
    deleteBtn: 'Delete',
  },
  de: {
    title: 'Wettkampf-Notizbuch (Sektor & Durchgang)',
    subtitle: 'Notiere Vorbereitung, Futterrhythmus, Wiegeergebnisse und was beim nächsten Mal mit muss.',
    newNoteBtn: 'Neue Wettkampf-Notiz',
    compNameLabel: 'Wettkampf / Cup *',
    compNamePh: 'z.B. Donau Feeder Cup',
    waterLabel: 'Gewässer / Strecke *',
    waterPh: 'z.B. Donau',
    dateLabel: 'Datum',
    sectorLabel: 'Sektor / Platz *',
    sectorPh: 'z.B. Sektor B · Platz 7',
    roundLabel: 'Durchgang / Training',
    roundPh: 'z.B. 1. Durchgang',
    prepLabel: 'Was lief in der Vorbereitung (Futter, Köder, Montage)',
    prepPh: 'z.B. Dunkles Futter, 2mm Pellets, 0,12 Vorfach...',
    rhythmLabel: 'Futter- & Angelrhythmus',
    rhythmPh: 'z.B. 5 große Körbe Start, alle 4 Min nachwerfen...',
    weighLabel: 'Wiegeergebnis & Platzierung',
    weighPh: 'z.B. 12.450 g · 2. im Sektor',
    nextTimeLabel: 'Für das nächste Mal einpacken / ändern',
    nextTimePh: 'z.B. Mehr Caster, 60g Körbe für stärkere Strömung...',
    saveBtn: 'Notiz speichern',
    emptyState: 'Noch keine Wettkampf-Notizen vorhanden.',
    deleteBtn: 'Löschen',
  },
  sk: {
    title: 'Zápisník na preteky (sektor a kolo)',
    subtitle: 'Zaznamenaj prípravu, rytmus kŕmenia a lovu, váženie a čo priniesť nabudúce.',
    newNoteBtn: 'Nová poznámka z pretekov',
    compNameLabel: 'Názov pretekov / pohára *',
    compNamePh: 'napr. Dunajský pohár',
    waterLabel: 'Voda / revír *',
    waterPh: 'napr. Dunaj',
    dateLabel: 'Dátum',
    sectorLabel: 'Sektor / štand *',
    sectorPh: 'napr. Sektor B · Štand 7',
    roundLabel: 'Kolo / tréning',
    roundPh: 'napr. 1. kolo',
    prepLabel: 'Čo fungovalo v príprave (krmivo, nástraha, montáž)',
    prepPh: 'napr. Tmavé krmivo, 2mm pelety, nadväzec 0.12mm...',
    rhythmLabel: 'Rytmus kŕmenia a lovu',
    rhythmPh: 'napr. 5 veľkých krmítok na štart, prehadzovať po 4 min...',
    weighLabel: 'Váženie a umiestnenie',
    weighPh: 'napr. 12.450 g · 2. miesto v sektore',
    nextTimeLabel: 'Čo priniesť / zmeniť nabudúce',
    nextTimePh: 'napr. Viac kukiel, 60g krmítka do prúdu...',
    saveBtn: 'Uložiť poznámku',
    emptyState: 'Zatiaľ nemáš žiadne poznámky z pretekov.',
    deleteBtn: 'Vymazať',
  },
  hu: {
    title: 'Versenyfelkészülési jegyzetfüzet (szektor & forduló)',
    subtitle: 'Jegyezd fel a felkészülést, az etetési ritmust, a mérlegelést és a következő teendőket.',
    newNoteBtn: 'Új versenyjegyzet',
    compNameLabel: 'Verseny / Kupa neve *',
    compNamePh: 'pl. Tisza Feeder Kupa',
    waterLabel: 'Vízterület / pálya *',
    waterPh: 'pl. Tisza',
    dateLabel: 'Dátum',
    sectorLabel: 'Szektor / rajthely *',
    sectorPh: 'pl. B szektor · 7. hely',
    roundLabel: 'Forduló / edzés',
    roundPh: 'pl. 1. forduló',
    prepLabel: 'Mi működött a felkészülésben (etetőanyag, csali, szerelék)',
    prepPh: 'pl. Sötét etetőanyag, 2mm pellet, 0.12 előke...',
    rhythmLabel: 'Etetési és horgászati ritmus',
    rhythmPh: 'pl. 5 nagy kosár alapozás, 4 perces ütem...',
    weighLabel: 'Mérlegelés és helyezés',
    weighPh: 'pl. 12.450 g · szektor 2.',
    nextTimeLabel: 'Mit vigyek / változtassak legközelebb',
    nextTimePh: 'pl. Több báb, 60g kosarak erősebb áramlásba...',
    saveBtn: 'Jegyzet mentése',
    emptyState: 'Még nincs versenyjegyzet. Adj hozzá egyet felül.',
    deleteBtn: 'Törlés',
  },
  fr: {
    title: 'Carnet de préparation compétition (secteur & manche)',
    subtitle: 'Notez l’amorçage, le rythme de pêche, les pesées et quoi emporter la prochaine fois.',
    newNoteBtn: 'Nouvelle note compétition',
    compNameLabel: 'Nom de la compétition *',
    compNamePh: 'ex. Coupe Feeder',
    waterLabel: 'Parcours / Eau *',
    waterPh: 'ex. Rhône',
    dateLabel: 'Date',
    sectorLabel: 'Secteur / Poste *',
    sectorPh: 'ex. Secteur B · Poste 7',
    roundLabel: 'Manche / Entraînement',
    roundPh: 'ex. Manche 1',
    prepLabel: 'Ce qui a marché en préparation',
    prepPh: 'Amorce sombre, pellets 2mm, bas de ligne 0.12mm...',
    rhythmLabel: 'Rythme d’amorçage et de pêche',
    rhythmPh: '5 cages au départ, rappel toutes les 4 min...',
    weighLabel: 'Pesée et classement',
    weighPh: '12,45 kg · 2e du secteur',
    nextTimeLabel: 'À emporter / ajuster la prochaine fois',
    nextTimePh: 'Plus de casters, cages 60g pour le courant...',
    saveBtn: 'Enregistrer la note',
    emptyState: 'Aucune note de compétition pour le moment.',
    deleteBtn: 'Supprimer',
  },
  es: {
    title: 'Cuaderno de competición (sector y manga)',
    subtitle: 'Anota preparación, ritmo de cebado y pesca, pesajes y qué llevar la próxima vez.',
    newNoteBtn: 'Nueva nota de competición',
    compNameLabel: 'Competición / Copa *',
    compNamePh: 'ej. Copa Feeder',
    waterLabel: 'Escenario / Agua *',
    waterPh: 'ej. Ebro',
    dateLabel: 'Fecha',
    sectorLabel: 'Sector / Puesto *',
    sectorPh: 'ej. Sector B · Puesto 7',
    roundLabel: 'Manga / Entreno',
    roundPh: 'ej. Manga 1',
    prepLabel: 'Qué funcionó en preparación',
    prepPh: 'Engodo oscuro, pellets 2mm, bajo 0.12mm...',
    rhythmLabel: 'Ritmo de cebado y pesca',
    rhythmPh: '5 cebadores al inicio, lanzar cada 4 min...',
    weighLabel: 'Pesaje y puesto',
    weighPh: '12.45 kg · 2º de sector',
    nextTimeLabel: 'Qué llevar / cambiar la próxima vez',
    nextTimePh: 'Más caster, cebadores 60g para corriente...',
    saveBtn: 'Guardar nota',
    emptyState: 'Aún no hay notas de competición.',
    deleteBtn: 'Eliminar',
  },
  it: {
    title: 'Taccuino gare (settore e manche)',
    subtitle: 'Annota preparazione, ritmo di pasturazione e pesca, pesature e cosa portare la prossima volta.',
    newNoteBtn: 'Nuova nota gara',
    compNameLabel: 'Nome gara / coppa *',
    compNamePh: 'es. Coppa Feeder',
    waterLabel: 'Campo gara / Acqua *',
    waterPh: 'es. Po',
    dateLabel: 'Data',
    sectorLabel: 'Settore / Picchetto *',
    sectorPh: 'es. Settore B · Picchetto 7',
    roundLabel: 'Manche / Prove',
    roundPh: 'es. 1ª Manche',
    prepLabel: 'Cosa ha funzionato in preparazione',
    prepPh: 'Pastura scura, pellet 2mm, finale 0.12mm...',
    rhythmLabel: 'Ritmo pasturazione e pesca',
    rhythmPh: '5 pasturatori iniziali, lancio ogni 4 min...',
    weighLabel: 'Pesatura e piazzamento',
    weighPh: '12,45 kg · 2º di settore',
    nextTimeLabel: 'Cosa portare / cambiare la prossima volta',
    nextTimePh: 'Più caster, pasturatori 60g per corrente...',
    saveBtn: 'Salva nota',
    emptyState: 'Nessuna nota gara ancora inserita.',
    deleteBtn: 'Elimina',
  },
  other: {
    title: 'Competition Prep Notebook (by Sector & Round)',
    subtitle: 'Track what worked in prep, feeding/fishing rhythm, weigh-ins, and what to pack next time.',
    newNoteBtn: 'New Competition Note',
    compNameLabel: 'Competition / Cup Name *',
    compNamePh: 'e.g. River Feeder Cup',
    waterLabel: 'Venue / Water *',
    waterPh: 'e.g. River Tamiš',
    dateLabel: 'Date',
    sectorLabel: 'Sector / Peg *',
    sectorPh: 'e.g. Sector B · Peg 7',
    roundLabel: 'Round / Practice',
    roundPh: 'e.g. Round 1',
    prepLabel: 'What worked in prep',
    prepPh: 'Dark mix, 2mm pellets, 0.12mm hooklength...',
    rhythmLabel: 'Feeding & fishing rhythm',
    rhythmPh: '5 big feeders at start, cast every 4 mins...',
    weighLabel: 'Weigh-in & placement',
    weighPh: '12.45 kg · 2nd in sector',
    nextTimeLabel: 'What to pack / change next time',
    nextTimePh: 'Extra casters, 60g feeders...',
    saveBtn: 'Save Note',
    emptyState: 'No competition notes yet.',
    deleteBtn: 'Delete',
  },
};

export const CompetitionPrepNotebook: React.FC<{ activeRiver?: string }> = ({ activeRiver }) => {
  const { lang } = useI18n();
  const cp = COPY[lang] || COPY.en;
  const [notes, setNotes] = useState<CompetitionPrepNote[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_COMP_PREP_NOTES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [showForm, setShowForm] = useState(false);
  const [compName, setCompName] = useState('');
  const [waterName, setWaterName] = useState(activeRiver || '');
  const [dateIso, setDateIso] = useState(() => new Date().toISOString().slice(0, 10));
  const [sector, setSector] = useState('');
  const [roundLabel, setRoundLabel] = useState('');
  const [whatWorkedInPrep, setWhatWorkedInPrep] = useState('');
  const [feedingAndFishingRhythm, setFeedingAndFishingRhythm] = useState('');
  const [measurementsAndWeight, setMeasurementsAndWeight] = useState('');
  const [bringNextTime, setBringNextTime] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_COMP_PREP_NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore quota
    }
  }, [notes]);

  useEffect(() => {
    const handleReload = () => {
      try {
        const raw = localStorage.getItem(LOCAL_COMP_PREP_NOTES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setNotes(parsed);
      } catch {
        // ignore corrupted storage
      }
    };
    window.addEventListener('efh:diary-backup-imported', handleReload);
    return () => window.removeEventListener('efh:diary-backup-imported', handleReload);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim() || !waterName.trim() || !sector.trim()) return;
    const next: CompetitionPrepNote = {
      id: `cpn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      competitionName: compName.trim(),
      waterName: waterName.trim(),
      dateIso: dateIso || new Date().toISOString().slice(0, 10),
      sector: sector.trim(),
      roundLabel: roundLabel.trim(),
      whatWorkedInPrep: whatWorkedInPrep.trim(),
      feedingAndFishingRhythm: feedingAndFishingRhythm.trim(),
      measurementsAndWeight: measurementsAndWeight.trim(),
      bringNextTime: bringNextTime.trim(),
      createdAtIso: new Date().toISOString(),
    };
    setNotes((prev) => [next, ...prev]);
    setCompName('');
    setSector('');
    setRoundLabel('');
    setWhatWorkedInPrep('');
    setFeedingAndFishingRhythm('');
    setMeasurementsAndWeight('');
    setBringNextTime('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDE3DA] bg-white p-4 shadow-xs">
        <div className="flex items-start gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2EC] text-[#134E3A]">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#141E19]">{cp.title}</h3>
            <p className="text-xs text-[#5C6B63]">{cp.subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F3B2C]"
        >
          <Plus className="h-4 w-4" />
          {cp.newNoteBtn}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 sm:p-5 shadow-xs space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.compNameLabel}</label>
              <input
                type="text"
                required
                value={compName}
                onChange={(e) => setCompName(e.target.value)}
                placeholder={cp.compNamePh}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.waterLabel}</label>
              <input
                type="text"
                required
                value={waterName}
                onChange={(e) => setWaterName(e.target.value)}
                placeholder={cp.waterPh}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.dateLabel}</label>
              <input
                type="date"
                value={dateIso}
                onChange={(e) => setDateIso(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.sectorLabel}</label>
              <input
                type="text"
                required
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder={cp.sectorPh}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.roundLabel}</label>
              <input
                type="text"
                value={roundLabel}
                onChange={(e) => setRoundLabel(e.target.value)}
                placeholder={cp.roundPh}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.weighLabel}</label>
              <input
                type="text"
                value={measurementsAndWeight}
                onChange={(e) => setMeasurementsAndWeight(e.target.value)}
                placeholder={cp.weighPh}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.prepLabel}</label>
              <textarea
                rows={3}
                value={whatWorkedInPrep}
                onChange={(e) => setWhatWorkedInPrep(e.target.value)}
                placeholder={cp.prepPh}
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2.5 text-xs text-[#141E19]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.rhythmLabel}</label>
              <textarea
                rows={3}
                value={feedingAndFishingRhythm}
                onChange={(e) => setFeedingAndFishingRhythm(e.target.value)}
                placeholder={cp.rhythmPh}
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2.5 text-xs text-[#141E19]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">{cp.nextTimeLabel}</label>
              <textarea
                rows={3}
                value={bringNextTime}
                onChange={(e) => setBringNextTime(e.target.value)}
                placeholder={cp.nextTimePh}
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2.5 text-xs text-[#141E19]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-bold text-white hover:bg-[#B45309]"
            >
              <ClipboardList className="h-4 w-4" />
              {cp.saveBtn}
            </button>
          </div>
        </form>
      )}

      {notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-6 text-center text-xs text-[#5C6B63]">
          {cp.emptyState}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {notes.map((n) => (
            <article
              key={n.id}
              className="rounded-2xl border border-[#DDE3DA] bg-white p-4 shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-sm font-bold text-[#141E19]">
                    {n.competitionName}
                  </h4>
                  <p className="text-xs text-[#5C6B63]">
                    {n.waterName} · <span className="font-semibold text-[#134E3A]">{n.sector}</span>
                    {n.roundLabel ? ` · ${n.roundLabel}` : ''} · {n.dateIso}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotes((prev) => prev.filter((item) => item.id !== n.id))}
                  title={cp.deleteBtn}
                  className="rounded-lg border border-[#DDE3DA] p-1.5 text-[#5C6B63] hover:border-[#FCA5A5] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {n.measurementsAndWeight && (
                <div className="rounded-xl bg-[#EEF2EC] px-3 py-1.5 text-xs font-bold text-[#134E3A]">
                  {n.measurementsAndWeight}
                </div>
              )}
              {n.whatWorkedInPrep && (
                <div className="text-xs text-[#141E19]">
                  <span className="font-bold text-[#5C6B63]">Priprema: </span>
                  {n.whatWorkedInPrep}
                </div>
              )}
              {n.feedingAndFishingRhythm && (
                <div className="text-xs text-[#141E19]">
                  <span className="font-bold text-[#5C6B63]">Ritam: </span>
                  {n.feedingAndFishingRhythm}
                </div>
              )}
              {n.bringNextTime && (
                <div className="rounded-xl border border-[#F59E0B]/30 bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]">
                  <span className="font-bold">Sledeći put: </span>
                  {n.bringNextTime}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
