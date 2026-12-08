import type { PoseKey, PropKind } from './poses';

export type Equip = 'db' | 'kb' | 'bench' | 'cable';
export type Category = 'power' | 'strength' | 'unilateral' | 'prehab' | 'core' | 'upper';

export const EQUIP_LABEL: Record<Equip, string> = {
  db: 'Håndvægte',
  kb: 'Kettlebell',
  bench: 'Bænk',
  cable: 'Kabeltårn',
};

export const CATEGORY_LABEL: Record<Category, string> = {
  power: 'Eksplosiv',
  strength: 'Styrke',
  unilateral: 'Et-bens',
  prehab: 'Skadesforebyggelse',
  core: 'Core & rotation',
  upper: 'Overkrop',
};

export interface Dose {
  amount: number;
  unit: 'reps' | 'sek' | 'm';
  perSide?: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  category: Category;
  /** Alt dette udstyr kræves */
  needs: Equip[];
  /** Mindst ét af dette udstyr kræves (hvis angivet) */
  oneOf?: Equip[];
  muscles: string;
  description: string;
  cues: string[];
  why: string;
  dose: Dose;
  pose: PoseKey;
  prop?: PropKind;
  alternatives: string[];
}

export const EXERCISES: Exercise[] = [
  // ---------- EKSPLOSIV ----------
  {
    id: 'kb-swing',
    name: 'Kettlebell swing',
    category: 'power',
    needs: ['kb'],
    muscles: 'Baglår, baller, lænd',
    description:
      'Hoftehængsel hvor kettlebellen svinges op til brysthøjde med et eksplosivt hofteskub. Armene er kun "reb" – kraften kommer fra hoften.',
    cues: ['Skub hoften bagud, ikke ned', 'Klem ballerne hårdt i toppen', 'Neutral ryg hele vejen'],
    why: 'Bygger eksplosiv hofteekstension – samme bevægelse som i sprint og spring.',
    dose: { amount: 12, unit: 'reps' },
    pose: 'swing',
    prop: 'kb',
    alternatives: ['cable-pull-through', 'db-jump-squat', 'db-rdl'],
  },
  {
    id: 'db-jump-squat',
    name: 'Hop-squat med håndvægte',
    category: 'power',
    needs: ['db'],
    muscles: 'Lår, baller, lægge',
    description:
      'Let vægt i hver hånd, hurtig dyk ned til kvart-squat og eksploder lodret op. Land blødt og nulstil før næste hop.',
    cues: ['Let vægt – fart er målet', 'Land blødt på forfoden', 'Knæ peger over tæerne'],
    why: 'Træner hurtig kraftudvikling til første skridt og hovedstødsdueller.',
    dose: { amount: 5, unit: 'reps' },
    pose: 'jump',
    prop: 'db',
    alternatives: ['squat-jump', 'kb-swing', 'split-jump'],
  },
  {
    id: 'squat-jump',
    name: 'Squat jump',
    category: 'power',
    needs: [],
    muscles: 'Lår, baller, lægge',
    description:
      'Kropsvægts-hop fra halv squat med armsving. Fokus på maksimal højde og stabil landing.',
    cues: ['Sving armene aktivt', 'Fuld strækning i hofte, knæ og ankel', 'Stik landingen i 1 sek'],
    why: 'Simpel plyometri der øger springhøjde og reaktiv styrke.',
    dose: { amount: 5, unit: 'reps' },
    pose: 'jump',
    alternatives: ['db-jump-squat', 'split-jump', 'skater-bound'],
  },
  {
    id: 'skater-bound',
    name: 'Skater-hop',
    category: 'power',
    needs: [],
    muscles: 'Baller, inderlår, ankler',
    description:
      'Hop sidelæns fra ét ben til det andet og stik landingen. Bevæg dig som en skøjteløber.',
    cues: ['Skub fra med hele foden', 'Land på ét ben med bøjet knæ', 'Hold knæet ude over foden'],
    why: 'Lateral eksplosivitet og landingskontrol til retningsskift og finter.',
    dose: { amount: 5, unit: 'reps', perSide: true },
    pose: 'skater',
    alternatives: ['lateral-lunge', 'squat-jump', 'split-jump'],
  },
  {
    id: 'split-jump',
    name: 'Split-squat hop',
    category: 'power',
    needs: [],
    muscles: 'Lår, baller, hoftebøjere',
    description:
      'Start i lunge-position, hop eksplosivt op og skift ben i luften. Land i modsat lunge.',
    cues: ['Hold overkroppen oprejst', 'Skift ben hurtigt i luften', 'Blød landing, kontrol før næste'],
    why: 'Eksplosivitet i løbe-position og hurtigt benskift.',
    dose: { amount: 4, unit: 'reps', perSide: true },
    pose: 'splitjump',
    alternatives: ['step-up-jump', 'squat-jump', 'reverse-lunge'],
  },
  {
    id: 'step-up-jump',
    name: 'Eksplosiv step-up',
    category: 'power',
    needs: ['bench'],
    muscles: 'Lår, baller, lægge',
    description:
      'Fod på bænken, driv eksplosivt op så du letter fra bænken med knædrive. Land kontrolleret.',
    cues: ['Skub kun med benet på bænken', 'Driv modsat knæ højt', 'Arme som i sprint'],
    why: 'Overfører direkte til accelerationen i et sprint.',
    dose: { amount: 5, unit: 'reps', perSide: true },
    pose: 'stepup',
    alternatives: ['split-jump', 'step-up', 'cable-knee-drive'],
  },

  // ---------- STYRKE ----------
  {
    id: 'goblet-squat',
    name: 'Goblet squat',
    category: 'strength',
    needs: [],
    oneOf: ['kb', 'db'],
    muscles: 'Lår, baller, core',
    description:
      'Hold en kettlebell eller håndvægt foran brystet og squat dybt med oprejst overkrop.',
    cues: ['Albuerne inden for knæene i bunden', 'Hele foden i gulvet', 'Brystet op'],
    why: 'Grundstyrke i benene der beskytter knæene og øger skudkraft.',
    dose: { amount: 8, unit: 'reps' },
    pose: 'squat',
    prop: 'kb',
    alternatives: ['db-front-squat', 'bulgarian-split-squat', 'reverse-lunge'],
  },
  {
    id: 'db-front-squat',
    name: 'Front squat med håndvægte',
    category: 'strength',
    needs: ['db'],
    muscles: 'Lår, baller, øvre ryg',
    description:
      'Håndvægte hviler på skuldrene. Squat ned til mindst parallel og pres op gennem hele foden.',
    cues: ['Albuer højt', 'Kontrolleret ned, kraftigt op', 'Knæ følger tæerne'],
    why: 'Tungere benstyrke med oprejst ryg – godt for kraft i dueller.',
    dose: { amount: 6, unit: 'reps' },
    pose: 'frontsquat',
    prop: 'db',
    alternatives: ['goblet-squat', 'bulgarian-split-squat'],
  },
  {
    id: 'db-rdl',
    name: 'Rumænsk dødløft (RDL)',
    category: 'strength',
    needs: [],
    oneOf: ['db', 'kb'],
    muscles: 'Baglår, baller, lænd',
    description:
      'Vægte i hænderne, let bøjede knæ. Skub hoften bagud til du mærker stræk i baglåret, og rejs dig.',
    cues: ['Vægtene tæt på benene', 'Neutral ryg – ingen runding', 'Stop når hoften ikke kan længere bagud'],
    why: 'Stærke baglår er det bedste værn mod baglårsskader i sprint.',
    dose: { amount: 8, unit: 'reps' },
    pose: 'hinge',
    prop: 'db',
    alternatives: ['sl-rdl', 'cable-pull-through', 'kb-swing'],
  },
  {
    id: 'hip-thrust',
    name: 'Hip thrust på bænk',
    category: 'strength',
    needs: ['bench'],
    oneOf: ['db', 'kb'],
    muscles: 'Baller, baglår',
    description:
      'Skulderbladene mod bænken, vægt på hoften. Pres hoften op til kroppen er en lige linje.',
    cues: ['Hagen mod brystet', 'Skinnebenene lodrette i toppen', 'Pause og klem i toppen'],
    why: 'Stærke baller giver mere fart i accelerationen og beskytter lyske og baglår.',
    dose: { amount: 10, unit: 'reps' },
    pose: 'thrust',
    prop: 'db',
    alternatives: ['sl-hip-thrust', 'cable-pull-through', 'db-rdl'],
  },
  {
    id: 'cable-pull-through',
    name: 'Kabel pull-through',
    category: 'strength',
    needs: ['cable'],
    muscles: 'Baller, baglår',
    description:
      'Stå med ryggen til et lavt kabel, rebet mellem benene. Hæng i hoften og skub hoften frem til stående.',
    cues: ['Bevægelsen kommer fra hoften', 'Armene er bare kroge', 'Klem ballerne i toppen'],
    why: 'Lærer hoftehængslet med konstant modstand – skånsomt for ryggen.',
    dose: { amount: 12, unit: 'reps' },
    pose: 'pullthrough',
    prop: 'cable',
    alternatives: ['kb-swing', 'db-rdl', 'hip-thrust'],
  },

  // ---------- ET-BENS ----------
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarsk split squat',
    category: 'unilateral',
    needs: ['bench'],
    oneOf: ['db', 'kb'],
    muscles: 'Lår, baller, hoftebøjere',
    description:
      'Bagerste fod på bænken, vægte i hænderne. Sænk dig lodret ned til forreste lår er vandret.',
    cues: ['Forreste knæ stabilt over foden', 'Let fremadlæn i overkroppen for mere baller', 'Kontrol – 2 sek ned'],
    why: 'Bygger styrke og balance ét ben ad gangen – som når du løber, skyder og lander.',
    dose: { amount: 8, unit: 'reps', perSide: true },
    pose: 'bulgarian',
    prop: 'db',
    alternatives: ['reverse-lunge', 'step-up', 'goblet-squat'],
  },
  {
    id: 'reverse-lunge',
    name: 'Baglæns udfald',
    category: 'unilateral',
    needs: [],
    muscles: 'Lår, baller',
    description:
      'Træd et langt skridt bagud og sænk bageste knæ mod gulvet. Pres op via forreste hæl. Brug håndvægte hvis muligt.',
    cues: ['Langt skridt bagud', 'Overkroppen rolig', 'Pres gennem forreste fod'],
    why: 'Knævenlig et-bens styrke og stabilitet.',
    dose: { amount: 8, unit: 'reps', perSide: true },
    pose: 'split',
    prop: 'db',
    alternatives: ['bulgarian-split-squat', 'step-up', 'lateral-lunge'],
  },
  {
    id: 'sl-rdl',
    name: 'Et-bens RDL',
    category: 'unilateral',
    needs: [],
    oneOf: ['db', 'kb'],
    muscles: 'Baglår, baller, fodstabilitet',
    description:
      'Stå på ét ben med vægt i modsatte hånd. Vip frem med strakt bagben indtil overkroppen er næsten vandret.',
    cues: ['Hofterne holdes lige (ingen åbning)', 'Bagbenet i linje med ryggen', 'Let bøjet standknæ'],
    why: 'Baglårsstyrke + balance + ankelstabilitet i én øvelse.',
    dose: { amount: 8, unit: 'reps', perSide: true },
    pose: 'slrdl',
    prop: 'db',
    alternatives: ['db-rdl', 'nordic-curl', 'cable-pull-through'],
  },
  {
    id: 'step-up',
    name: 'Step-up på bænk',
    category: 'unilateral',
    needs: ['bench'],
    muscles: 'Lår, baller',
    description:
      'Én fod på bænken, træd op ved kun at bruge det ben. Afslut med knædrive og gå kontrolleret ned.',
    cues: ['Ingen afsæt fra bagerste fod', 'Knæ stabilt over tæerne', 'Langsomt ned'],
    why: 'Et-bens kraft i samme vinkel som acceleration.',
    dose: { amount: 8, unit: 'reps', perSide: true },
    pose: 'stepup',
    prop: 'db',
    alternatives: ['bulgarian-split-squat', 'reverse-lunge', 'step-up-jump'],
  },
  {
    id: 'lateral-lunge',
    name: 'Sideudfald',
    category: 'unilateral',
    needs: [],
    oneOf: ['kb', 'db'],
    muscles: 'Inderlår, baller, lår',
    description:
      'Hold vægten foran brystet. Tag et bredt skridt til siden og sæt dig ned i det ene ben med det andet strakt.',
    cues: ['Hoften bagud og ned', 'Fødderne peger fremad', 'Strakt ben = stræk i lysken'],
    why: 'Styrke og mobilitet i lysken – beskytter mod lyskeskader ved sidebevægelser.',
    dose: { amount: 8, unit: 'reps', perSide: true },
    pose: 'lateral',
    prop: 'kb',
    alternatives: ['cossack-squat', 'skater-bound', 'cable-adduction'],
  },
  {
    id: 'cossack-squat',
    name: 'Cossack squat',
    category: 'unilateral',
    needs: [],
    muscles: 'Inderlår, baller, hofte-mobilitet',
    description:
      'Bred stand. Sæt dig dybt ned i ét ben, mens det andet er strakt med tæerne pegende op.',
    cues: ['Hælen i gulvet på arbejdsbenet', 'Brystet op', 'Gå kun så dybt du kan kontrollere'],
    why: 'Mobilitet og styrke i lysken i yderpositioner.',
    dose: { amount: 6, unit: 'reps', perSide: true },
    pose: 'lateral',
    alternatives: ['lateral-lunge', 'copenhagen-plank'],
  },
  {
    id: 'sl-hip-thrust',
    name: 'Et-bens hip thrust',
    category: 'unilateral',
    needs: ['bench'],
    muscles: 'Baller, baglår',
    description:
      'Som hip thrust, men med ét ben løftet. Pres hoften op uden at den vipper.',
    cues: ['Hofterne holdes vandrette', 'Pres gennem hælen', 'Pause i toppen'],
    why: 'Fjerner side-forskelle i ballestyrke – vigtigt for sprint.',
    dose: { amount: 10, unit: 'reps', perSide: true },
    pose: 'thrust',
    alternatives: ['hip-thrust', 'sl-rdl'],
  },

  // ---------- SKADESFOREBYGGELSE ----------
  {
    id: 'nordic-curl',
    name: 'Nordic hamstring curl',
    category: 'prehab',
    needs: ['bench'],
    muscles: 'Baglår (excentrisk)',
    description:
      'Knæl med hælene fastlåst under bænken. Fald langsomt fremover med lige krop og tag fra med hænderne.',
    cues: ['Lige linje fra knæ til hoved', 'Brems så længe som muligt', 'Skub dig op med armene'],
    why: 'Den mest dokumenterede øvelse mod baglårsskader i fodbold (op til ~50 % færre).',
    dose: { amount: 5, unit: 'reps' },
    pose: 'nordic',
    alternatives: ['sl-rdl', 'db-rdl', 'cable-pull-through'],
  },
  {
    id: 'copenhagen-plank',
    name: 'Copenhagen plank',
    category: 'prehab',
    needs: ['bench'],
    muscles: 'Inderlår (adduktorer), core',
    description:
      'Sideplanke med øverste ben på bænken. Løft hoften så kroppen er lige, og hold.',
    cues: ['Start med knæet på bænken (lettere)', 'Hoften i linje med skuldrene', 'Rolig vejrtrækning'],
    why: 'Styrker adduktorerne og reducerer lyskeskader markant.',
    dose: { amount: 20, unit: 'sek', perSide: true },
    pose: 'copenhagen',
    alternatives: ['cable-adduction', 'side-plank', 'lateral-lunge'],
  },
  {
    id: 'cable-adduction',
    name: 'Kabel adduktion',
    category: 'prehab',
    needs: ['cable'],
    muscles: 'Inderlår',
    description:
      'Ankelstrop i lavt kabel. Træk benet ind foran standbenet mod modstanden.',
    cues: ['Stå oprejst, hold fast i tårnet', 'Langsom tilbagevej', 'Ingen sving i overkroppen'],
    why: 'Isoleret lyskestyrke – godt alternativ til Copenhagen.',
    dose: { amount: 12, unit: 'reps', perSide: true },
    pose: 'adduct',
    prop: 'cable',
    alternatives: ['copenhagen-plank', 'lateral-lunge'],
  },
  {
    id: 'cable-abduction',
    name: 'Kabel abduktion',
    category: 'prehab',
    needs: ['cable'],
    muscles: 'Lille sædemuskel (glute med)',
    description:
      'Ankelstrop i lavt kabel. Før benet ud til siden væk fra tårnet.',
    cues: ['Tæerne peger frem', 'Lille bevægelse, fuld kontrol', 'Hoften holdes stille'],
    why: 'Stabiliserer knæ og hofte ved landinger og retningsskift.',
    dose: { amount: 12, unit: 'reps', perSide: true },
    pose: 'abduct',
    prop: 'cable',
    alternatives: ['side-plank', 'lateral-lunge'],
  },
  {
    id: 'sl-calf-raise',
    name: 'Et-bens tåhævning',
    category: 'prehab',
    needs: [],
    muscles: 'Lægge, achillessene',
    description:
      'Stå på ét ben (gerne på kanten af et trin) med håndvægt. Gå helt op på tæerne og langsomt ned.',
    cues: ['Fuld bevægebane', '3 sek ned', 'Hold balancen med en hånd'],
    why: 'Stærke lægge beskytter achilles og giver mere afsæt i sprint.',
    dose: { amount: 12, unit: 'reps', perSide: true },
    pose: 'calf',
    prop: 'db',
    alternatives: ['tibialis-raise', 'sl-rdl'],
  },
  {
    id: 'tibialis-raise',
    name: 'Tibialis-løft',
    category: 'prehab',
    needs: [],
    muscles: 'Skinnebensmuskel',
    description:
      'Læn ryggen mod en væg med fødderne lidt fremme. Løft tæerne mod skinnebenet og sænk langsomt.',
    cues: ['Hælene bliver i gulvet', 'Fuld bevægelse op', 'Højt antal gentagelser'],
    why: 'Forebygger skinnebensbetændelse og styrker anklen.',
    dose: { amount: 20, unit: 'reps' },
    pose: 'tib',
    alternatives: ['sl-calf-raise'],
  },
  {
    id: 'cable-knee-drive',
    name: 'Kabel knædrive',
    category: 'prehab',
    needs: ['cable'],
    muscles: 'Hoftebøjere, core',
    description:
      'Ankelstrop i lavt kabel bag dig. Driv knæet op til hoftehøjde som i et sprint-skridt.',
    cues: ['Stå højt på standbenet', 'Eksplosivt op, langsomt ned', 'Modsat arm frem'],
    why: 'Stærke hoftebøjere giver hurtigere benskift og beskytter lysken.',
    dose: { amount: 10, unit: 'reps', perSide: true },
    pose: 'kneedrive',
    prop: 'cable',
    alternatives: ['step-up', 'dead-bug'],
  },

  // ---------- CORE & ROTATION ----------
  {
    id: 'pallof-press',
    name: 'Pallof press',
    category: 'core',
    needs: ['cable'],
    muscles: 'Core (anti-rotation)',
    description:
      'Stå på siden af kabeltårnet med håndtaget ved brystet. Pres armene lige frem og modstå at blive drejet.',
    cues: ['Hofter og skuldre peger frem', 'Pause 2 sek med strakte arme', 'Spænd maven'],
    why: 'Stabil core i dueller og når du skærmer bolden.',
    dose: { amount: 10, unit: 'reps', perSide: true },
    pose: 'pallof',
    prop: 'cable',
    alternatives: ['side-plank', 'dead-bug', 'suitcase-carry'],
  },
  {
    id: 'cable-woodchop',
    name: 'Kabel woodchop',
    category: 'core',
    needs: ['cable'],
    muscles: 'Skrå mavemuskler, hofte',
    description:
      'Kabel højt. Træk diagonalt fra skulder ned mod modsatte hofte med rotation fra hofterne.',
    cues: ['Drej på bagerste fod', 'Armene næsten strakte', 'Kontrolleret tilbage'],
    why: 'Rotationskraft til skud og lange afleveringer.',
    dose: { amount: 10, unit: 'reps', perSide: true },
    pose: 'chop',
    prop: 'cable',
    alternatives: ['cable-lift', 'pallof-press'],
  },
  {
    id: 'cable-lift',
    name: 'Kabel lift (lav-til-høj)',
    category: 'core',
    needs: ['cable'],
    muscles: 'Skrå mavemuskler, baller',
    description:
      'Kabel lavt. Træk diagonalt fra hoften op over modsatte skulder med eksplosiv hofterotation.',
    cues: ['Start fra benene', 'Brystet følger hænderne', 'Hurtig op, rolig ned'],
    why: 'Eksplosiv rotation fra jorden op – som i et skud.',
    dose: { amount: 10, unit: 'reps', perSide: true },
    pose: 'lift',
    prop: 'cable',
    alternatives: ['cable-woodchop', 'kb-swing'],
  },
  {
    id: 'dead-bug',
    name: 'Dead bug',
    category: 'core',
    needs: [],
    muscles: 'Dybe mavemuskler',
    description:
      'Lig på ryggen med arme og knæ oppe. Stræk modsat arm og ben ud langsomt uden at lænden løfter sig.',
    cues: ['Lænden presset mod gulvet', 'Pust ud når du strækker', 'Langsomt og kontrolleret'],
    why: 'Kobler overkrop og underkrop – vigtigt for løbeøkonomi.',
    dose: { amount: 8, unit: 'reps', perSide: true },
    pose: 'deadbug',
    alternatives: ['pallof-press', 'side-plank'],
  },
  {
    id: 'side-plank',
    name: 'Sideplanke',
    category: 'core',
    needs: [],
    muscles: 'Skrå mavemuskler, hofte',
    description: 'Lig på siden på albuen, løft hoften så kroppen er en lige linje, og hold.',
    cues: ['Albuen under skulderen', 'Skub hoften frem', 'Hovedet i forlængelse'],
    why: 'Lateral stabilitet i hofte og core til dueller.',
    dose: { amount: 30, unit: 'sek', perSide: true },
    pose: 'sideplank',
    alternatives: ['copenhagen-plank', 'pallof-press'],
  },
  {
    id: 'suitcase-carry',
    name: 'Suitcase carry',
    category: 'core',
    needs: [],
    oneOf: ['kb', 'db'],
    muscles: 'Core, greb, hofte',
    description: 'Tung vægt i én hånd. Gå oprejst uden at læne dig til siden.',
    cues: ['Skuldrene vandrette', 'Korte, kontrollerede skridt', 'Spænd maven'],
    why: 'Anti-sidebøj styrke – holder dig stabil i nærkamp.',
    dose: { amount: 30, unit: 'm', perSide: true },
    pose: 'carry',
    prop: 'kb',
    alternatives: ['side-plank', 'pallof-press'],
  },

  // ---------- OVERKROP ----------
  {
    id: 'db-push-press',
    name: 'Push press med håndvægte',
    category: 'upper',
    needs: ['db'],
    muscles: 'Skuldre, triceps, ben',
    description: 'Håndvægte ved skuldrene. Lille dyk i knæene og pres eksplosivt vægtene over hovedet.',
    cues: ['Kort og hurtigt dyk', 'Ben og arme arbejder sammen', 'Lås armene over hovedet'],
    why: 'Kraftoverførsel fra ben til overkrop – til hovedstød og nærkamp.',
    dose: { amount: 6, unit: 'reps' },
    pose: 'press',
    prop: 'db',
    alternatives: ['half-kneeling-cable-press', 'db-bench-press'],
  },
  {
    id: 'db-bench-press',
    name: 'Bænkpres med håndvægte',
    category: 'upper',
    needs: ['db', 'bench'],
    muscles: 'Bryst, skuldre, triceps',
    description: 'Lig på bænken og pres håndvægtene op over brystet. Sænk kontrolleret.',
    cues: ['Skulderbladene samlet', 'Albuer ca. 45° fra kroppen', 'Fødderne i gulvet'],
    why: 'Overkropsstyrke der hjælper i skulder-dueller.',
    dose: { amount: 8, unit: 'reps' },
    pose: 'bench',
    prop: 'db',
    alternatives: ['push-up', 'half-kneeling-cable-press'],
  },
  {
    id: 'push-up',
    name: 'Armstrækninger',
    category: 'upper',
    needs: [],
    muscles: 'Bryst, triceps, core',
    description: 'Klassisk armstrækning med kroppen i en lige linje fra hoved til hæl.',
    cues: ['Spænd maven og ballerne', 'Brystet mod gulvet', 'Albuer ca. 45°'],
    why: 'Overkrop og core-stabilitet uden udstyr.',
    dose: { amount: 12, unit: 'reps' },
    pose: 'pushup',
    alternatives: ['db-bench-press', 'half-kneeling-cable-press'],
  },
  {
    id: 'half-kneeling-cable-press',
    name: 'Et-arms kabelpres',
    category: 'upper',
    needs: ['cable'],
    muscles: 'Bryst, skuldre, core',
    description: 'Ryggen til kabeltårnet. Pres ét håndtag frem fra skulderen, mens du modstår rotation.',
    cues: ['Hofterne peger frem', 'Fuld strækning frem', 'Langsom tilbagevej'],
    why: 'Pressekraft + anti-rotation – som når du skubber fra i en duel.',
    dose: { amount: 10, unit: 'reps', perSide: true },
    pose: 'punch',
    prop: 'cable',
    alternatives: ['push-up', 'db-bench-press', 'db-push-press'],
  },
  {
    id: 'one-arm-cable-row',
    name: 'Et-arms kabelroning',
    category: 'upper',
    needs: ['cable'],
    muscles: 'Ryg, biceps, core',
    description: 'Stå i split-stand foran kablet og ro håndtaget ind til siden af brystet.',
    cues: ['Træk skulderbladet tilbage først', 'Ingen rotation i hoften', 'Kontrolleret ud'],
    why: 'Balancerer pressøvelser og giver stærk holdning.',
    dose: { amount: 10, unit: 'reps', perSide: true },
    pose: 'row',
    prop: 'cable',
    alternatives: ['db-row', 'face-pull'],
  },
  {
    id: 'db-row',
    name: 'Et-arms roning med håndvægt',
    category: 'upper',
    needs: ['db', 'bench'],
    muscles: 'Ryg, biceps',
    description: 'Støt hånd og knæ på bænken. Ro håndvægten op mod hoften.',
    cues: ['Flad ryg', 'Albuen tæt på kroppen', 'Træk mod hoften, ikke skulderen'],
    why: 'Ryg-styrke til holdning og skulder-dueller.',
    dose: { amount: 10, unit: 'reps', perSide: true },
    pose: 'dbrow',
    prop: 'db',
    alternatives: ['one-arm-cable-row', 'face-pull'],
  },
  {
    id: 'face-pull',
    name: 'Face pull',
    category: 'upper',
    needs: ['cable'],
    muscles: 'Bageste skulder, øvre ryg',
    description: 'Reb i højt kabel. Træk mod ansigtet med albuerne højt og ud til siden.',
    cues: ['Albuer over håndled', 'Klem skulderbladene', 'Pause 1 sek'],
    why: 'Sunde skuldre og bedre holdning.',
    dose: { amount: 15, unit: 'reps' },
    pose: 'facepull',
    prop: 'cable',
    alternatives: ['one-arm-cable-row', 'db-row'],
  },
];

export const EX_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export function isAvailable(ex: Exercise, equip: Equip[]): boolean {
  if (!ex.needs.every((n) => equip.includes(n))) return false;
  if (ex.oneOf && !ex.oneOf.some((n) => equip.includes(n))) return false;
  return true;
}

export function formatDose(d: Dose): string {
  const unit = d.unit === 'reps' ? '' : d.unit === 'sek' ? ' sek' : ' m';
  return `${d.amount}${unit}${d.perSide ? ' pr. side' : ''}`;
}

export const ALL_EQUIP: Equip[] = ['db', 'kb', 'bench', 'cable'];
