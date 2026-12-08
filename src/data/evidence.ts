/**
 * Kort forklaring af hvorfor hver type pas er med – og hvor stærk evidensen er.
 * Studierne er gengivet ud fra almen viden; tal er afrundede.
 */
export type EvidenceKey =
  | 'power'
  | 'unilateral'
  | 'prehab'
  | 'upper'
  | 'activation'
  | 'intervals'
  | 'easy'
  | 'sprints'
  | 'structure';

export type Strength = 'stærk' | 'moderat' | 'begrænset';

export interface Evidence {
  key: EvidenceKey;
  title: string;
  icon: string;
  strength: Strength;
  summary: string;
  studies: { ref: string; finding: string }[];
  inApp: string;
}

export const EVIDENCE: Evidence[] = [
  {
    key: 'prehab',
    title: 'Prehab & skadesforebyggelse',
    icon: '🛡️',
    strength: 'stærk',
    summary:
      'Den del af programmet med den bedste dokumentation. Specifikke øvelser for baglår og lyske reducerer skader markant hos fodboldspillere.',
    studies: [
      {
        ref: 'Petersen m.fl. 2011 (danske fodboldspillere)',
        finding: 'Nordic hamstring-træning gav markant færre nye baglårsskader (ca. 60–70 % færre).',
      },
      {
        ref: 'van der Horst m.fl. 2015 (hollandske amatører)',
        finding: 'Nordic hamstring-programmet ca. halverede antallet af baglårsskader.',
      },
      {
        ref: 'van Dyk m.fl. 2019 (samlet analyse)',
        finding: 'Programmer med Nordic curls reducerede baglårsskader med omkring halvdelen.',
      },
      {
        ref: 'Harøy m.fl. 2019 (norske fodboldspillere)',
        finding: 'Copenhagen-programmet gav ca. 41 % færre lyskeproblemer i sæsonen.',
      },
      {
        ref: 'Lauersen m.fl. 2014 (samlet analyse)',
        finding: 'Styrketræning reducerede sportsskader til omkring en tredjedel – mere effektivt end udstrækning.',
      },
    ],
    inApp: 'Nordic curl og Copenhagen plank går igen hver uge med langsom progression. Lægge- og ankeløvelser supplerer.',
  },
  {
    key: 'power',
    title: 'Power & ben',
    icon: '⚡',
    strength: 'moderat',
    summary:
      'Tung benstyrke kombineret med eksplosive øvelser (hop, swing) forbedrer sprint og spring. Stærkere spillere er typisk hurtigere over korte distancer.',
    studies: [
      {
        ref: 'Wisløff m.fl. 2004 (elite-fodboldspillere)',
        finding: 'Maksimal squat-styrke hang tæt sammen med 10 og 30 m sprinttid og springhøjde.',
      },
      {
        ref: 'Rønnestad m.fl. 2008 (fodboldspillere)',
        finding: 'Styrketræning kombineret med plyometri forbedrede sprint og spring.',
      },
    ],
    inApp: 'Eksplosive øvelser først i passet (mens du er frisk), derefter tunge benøvelser og et-bens arbejde.',
  },
  {
    key: 'unilateral',
    title: 'Et-bens styrke',
    icon: '🦵',
    strength: 'moderat',
    summary:
      'Fodbold spilles mest på ét ben ad gangen – i løb, skud og landinger. Et-bens øvelser bygger styrke og balance og afslører side-forskelle.',
    studies: [
      {
        ref: 'Speirs m.fl. 2016 (rugbyspillere)',
        finding: 'Bulgarsk split squat gav samme fremgang i styrke, sprint og retningsskift som almindelig squat.',
      },
    ],
    inApp: 'Bulgarsk split squat, et-bens RDL og step-ups giver tung træning med håndvægte – uden behov for stang.',
  },
  {
    key: 'upper',
    title: 'Overkrop & rotation',
    icon: '💪',
    strength: 'begrænset',
    summary:
      'Overkropsstyrke hjælper i dueller, hovedstød og når du skærmer bolden, men der er få studier der direkte måler effekten i fodbold. Er med for balance, skulderhelbred og core-stabilitet.',
    studies: [],
    inApp: 'Pres- og trækøvelser i balance, plus anti-rotation (Pallof) og rotation (woodchop) for core.',
  },
  {
    key: 'activation',
    title: 'Let pas dagen før kamp',
    icon: '⚽',
    strength: 'begrænset',
    summary:
      'Almindelig praksis i professionelle klubber: lav volumen og høj fart dagen før kamp, så musklerne er "tændte" men friske. Bygger mest på erfaring, ikke på kontrollerede forsøg.',
    studies: [],
    inApp: 'Bruges kun hvis du har valgt en fast kampdag.',
  },
  {
    key: 'intervals',
    title: 'Intervaller (4×4)',
    icon: '❤️',
    strength: 'stærk',
    summary:
      '4 × 4 minutter på 90–95 % af maks puls med 3 minutters aktiv pause er den bedst undersøgte konditionsform i fodbold.',
    studies: [
      {
        ref: 'Helgerud m.fl. 2001 (juniorfodboldspillere)',
        finding:
          '4×4-intervaller 2 gange om ugen i 8 uger øgede iltoptagelsen med ca. 10 %, og spillerne løb længere og havde flere sprints i kamp.',
      },
    ],
    inApp: '4 × 4 min hver uge (3 × 4 i den lette sidste uge). Kan køres som løb eller på cykel.',
  },
  {
    key: 'easy',
    title: 'Rolig tur (zone 2)',
    icon: '🌿',
    strength: 'moderat',
    summary:
      'Rolig træning i snakketempo bygger den aerobe grundform og hjælper restitution. Udholdenhedsatleter træner typisk det meste roligt og en mindre del hårdt.',
    studies: [
      {
        ref: 'Seiler m.fl. (udholdenhedsatleter)',
        finding: 'Elite-udholdenhedsatleter træner ca. 80 % roligt og 20 % hårdt – "polariseret træning".',
      },
    ],
    inApp: 'Én rolig tur om ugen ved 2+ cardio-dage, gradvist længere. Studierne er fra udholdenhedssport, ikke fodbold.',
  },
  {
    key: 'sprints',
    title: 'Sprints',
    icon: '🏃',
    strength: 'moderat',
    summary:
      'Lige sprints er den hyppigste aktion før mål, og regelmæssig løb tæt på topfart ser ud til at beskytte baglårene.',
    studies: [
      {
        ref: 'Faude m.fl. 2012 (Bundesliga-mål)',
        finding: 'En lige sprint var den hyppigste aktion hos målscoreren eller oplæggeren lige før et mål.',
      },
      {
        ref: 'Malone m.fl. 2017 (gælisk fodbold)',
        finding: 'Spillere der jævnligt løb tæt på topfart havde lavere skadesrisiko end dem der sjældent gjorde.',
      },
    ],
    inApp: 'Korte sprints på 20 sek med fuld pause, varieret start (fra knæ, sidelæns).',
  },
  {
    key: 'structure',
    title: 'Progression & let uge',
    icon: '📈',
    strength: 'moderat',
    summary:
      'Gradvist stigende belastning er grundprincippet i al styrketræning. En lettere uge til sidst (deload) er almindelig praksis for at restituere og "høste" formen – den præcise opbygning er et skøn.',
    studies: [],
    inApp: 'Flere sæt i anden halvdel af programmet, færre sæt i sidste uge. I sæson maks 3 sæt pr. øvelse.',
  },
];

export const EVIDENCE_BY_KEY = Object.fromEntries(EVIDENCE.map((e) => [e.key, e])) as Record<EvidenceKey, Evidence>;

export function evidenceKeyFor(type: string, firstExId?: string): EvidenceKey {
  if (type === 'cardio') {
    if (firstExId?.endsWith('easy')) return 'easy';
    if (firstExId?.endsWith('sprints')) return 'sprints';
    return 'intervals';
  }
  return (['power', 'unilateral', 'prehab', 'upper', 'activation'].includes(type) ? type : 'structure') as EvidenceKey;
}
