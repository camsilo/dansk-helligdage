/**
 * DANMARKS HELLIGDAGE — årsafhængigt, og det er hele pointen.
 *
 * ══ HVORFOR KALENDEREN SKAL KENDE ÅRET ════════════════════════════════════
 * Listen over danske helligdage har ÆNDRET SIG. **Store bededag er afskaffet**,
 * og en kalender der bare «ved hvad der er helligdag i dag» regner derfor
 * forkert på enhver historisk periode: et lønudtræk for foråret 2023 ville få
 * én arbejdsdag for meget, og en medarbejder ville få trukket en feriedag han
 * ikke har holdt. Derfor tager ALLE opslag her et årstal — der findes ingen
 * «nuværende» helligdagsliste i denne fil.
 *
 * ══ LOVEN, ORDRET ═════════════════════════════════════════════════════════
 * **Lov nr. 214 af 6. marts 2023 — «Lov om konsekvenser ved afskaffelsen af
 * store bededag som helligdag»** (Lovtidende A, udgivet 7. marts 2023;
 * Beskæftigelsesmin. j.nr. 2023-179).
 *
 *   § 1: «Loven har til formål at sikre, at store bededag anses som en
 *        almindelig arbejdsdag, hvor de løn- og ansættelsesvilkår, som i øvrigt
 *        gælder på almindelige arbejdsdage, finder anvendelse.»
 *   § 5: «Loven træder i kraft den 1. januar 2024.»
 *
 * Ikrafttrædelsen den 1. januar 2024 er dét der gør skæringen entydig:
 * **store bededag 2023 (5. maj 2023) var stadig helligdag; store bededag 2024
 * (26. april 2024) var den første der ikke var det.** Se
 * `STORE_BEDEDAG_SIDSTE_AAR` nedenfor.
 * Kilde (hentet og læst i fuldtekst 2026-08-02):
 * https://www.retsinformation.dk/eli/lta/2023/214/pdf
 *
 * ══ HVILKE DAGE DER ER TILBAGE — OGSÅ ORDRET FRA SAMME LOV ════════════════
 * Samme lovs § 7 ændrer lukkeloven (lovbekendtgørelse nr. 515 af 30. april
 * 2019) og skriver dermed den gældende opremsning ind i lovteksten:
 *
 *   § 7, nr. 1: «I § 2, stk. 1, ændres »helligdage, grundlovsdag og
 *   juleaftensdag« til: »helligdage (nytårsdag, skærtorsdag, langfredag, første
 *   og anden påskedag, Kr. himmelfartsdag, første og anden pinsedag og første
 *   og anden juledag), grundlovsdag og juleaftensdag«.»
 *
 * Det er de ti dage `helligdageForAar()` returnerer fra 2024 og frem.
 * **1. maj står ikke i opremsningen** og er derfor ikke en lovbestemt helligdag.
 *
 * ══ ⚠️ GRUNDLOVSDAG, JULEAFTENSDAG OG NYTÅRSAFTENSDAG ER *IKKE* HELLIGDAGE ══
 * Læg mærke til hvordan citatet ovenfor er skruet sammen: loven opremser
 * «helligdage (…), **grundlovsdag og juleaftensdag**» — tre adskilte juridiske
 * kategorier. Havde grundlovsdag og juleaftensdag været helligdage, havde de
 * ikke skullet nævnes særskilt. Det samme gælder nytårsaftensdag, som
 * lukkeloven (LBK nr. 515 af 30/04/2019, § 2, stk. 1) behandler for sig:
 * «… på helligdage, grundlovsdag og juleaftensdag samt efter kl. 15 på
 * nytårsaftensdag.» (hentet 2026-08-02,
 * https://www.retsinformation.dk/eli/lta/2019/515/pdf).
 *
 * De tre dage er fri- eller halve dage efter **OVERENSKOMST**, og hvilke der
 * gælder afhænger af firmaets egen overenskomst. De er derfor BEVIDST ikke med
 * i `helligdageForAar()`. De ligger i `OVERENSKOMST_FRIDAG` nedenfor som noget
 * et firma selv kan slå til — vi gætter aldrig på en overenskomst.
 *
 * ══ PÅSKEN REGNES, DEN TABULERES IKKE ═════════════════════════════════════
 * Syv af de ti dage hænger på påskesøndag og flytter sig hvert år. En tabel
 * ville skulle vedligeholdes i det uendelige og ville være forkert netop det år
 * ingen huskede den. `paaskesoendag()` bruger derfor **Meeus/Jones/Butcher-
 * algoritmen** (den «anonyme» gregorianske påskeformel), gengivet i Jean Meeus,
 * *Astronomical Algorithms*, 2. udg. 1998, kapitel 8 «Easter». Det er ren
 * matematik — ikke fagdata — og den er gyldig for alle gregorianske år.
 *
 * Client-safe: ren streng-/heltalsaritmetik, ingen node/next og ingen
 * afhængigheder overhovedet.
 */

/** To cifre, altid. */
function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Læg `n` dage til en ISO-dato ("YYYY-MM-DD").
 *
 * ⚠️ **`new Date(y, m - 1, d + n)` er ikke doven kode — den er den rigtige.**
 * Konstruktøren normaliserer selv en overskredet dag (32. januar bliver til
 * 1. februar) og håndterer skudår. Og den bygger en LOKAL dato, som læses
 * tilbage med `getFullYear()`/`getMonth()`/`getDate()` — begge ender i samme
 * tidszone, så rundturen er stabil. En UTC-variant ville være lige så
 * korrekt; det farlige er at BLANDE dem.
 */
function addDage(dato: string, n: number): string {
  const [y, m, d] = dato.split("-").map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

/* ══ SKÆRINGEN ════════════════════════════════════════════════════════════ */

/**
 * Sidste kalenderår hvor store bededag var en helligdag i Danmark.
 *
 * Lov nr. 214 af 6. marts 2023, § 5: «Loven træder i kraft den 1. januar 2024.»
 * Store bededag falder altid i april/maj, altså efter 1. januar — så 2023 er
 * det sidste år dagen nåede at være helligdag, og 2024 det første uden.
 */
export const STORE_BEDEDAG_SIDSTE_AAR = 2023;

/** Loven bag skæringen — vises i UI'et, så tallet aldrig står uden hjemmel. */
export const STORE_BEDEDAG_KILDE = {
  lov: "Lov nr. 214 af 6. marts 2023 om konsekvenser ved afskaffelsen af store bededag som helligdag",
  paragraf: "§ 5 (ikrafttræden 1. januar 2024); § 1 (store bededag er en almindelig arbejdsdag)",
  url: "https://www.retsinformation.dk/eli/lta/2023/214",
  hentet: "2026-08-02",
} as const;

/* ══ PÅSKEN ═══════════════════════════════════════════════════════════════ */

/**
 * Påskesøndag i et gregoriansk år, som "YYYY-MM-DD".
 *
 * Meeus/Jones/Butcher («anonymous Gregorian algorithm»), Jean Meeus,
 * *Astronomical Algorithms*, 2. udg., kap. 8. Variabelnavnene er beholdt fra
 * algoritmen (a, b, c, …) med vilje: omdøbte man dem til noget «sigende»,
 * kunne ingen længere sammenholde koden med kilden, og en tastefejl ville være
 * usynlig. Det er ren heltalsaritmetik — ingen flydende komma, intet Date-
 * objekt, ingen tidszone.
 */
export function paaskesoendag(aar: number): string {
  const a = aar % 19;
  const b = Math.floor(aar / 100);
  const c = aar % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const maaned = Math.floor((h + l - 7 * m + 114) / 31); // 3 = marts, 4 = april
  const dag = ((h + l - 7 * m + 114) % 31) + 1;
  return `${aar}-${pad(maaned)}-${pad(dag)}`;
}

/**
 * Store bededag i et år: **4. fredag efter påske**, altså påskesøndag + 26 dage.
 *
 * Funktionen svarer for ALLE år — også dem hvor dagen ikke længere er helligdag.
 * Det er med vilje: en løn-flade skal kunne skrive «26. april 2024 er ikke
 * længere en helligdag» og dermed have datoen. Om dagen TÆLLER, afgøres alene
 * af `helligdageForAar()` / `erHelligdag()`.
 */
export function storeBededag(aar: number): string {
  return addDage(paaskesoendag(aar), 26);
}

/* ══ HELLIGDAGSLISTEN ═════════════════════════════════════════════════════ */

export type Helligdag = {
  /** "YYYY-MM-DD". */
  dato: string;
  /** Dansk navn, som det står i lovens opremsning. */
  navn: string;
  /** Følger den påsken (og flytter sig altså fra år til år)? */
  bevaegelig: boolean;
};

/**
 * Danmarks lovbestemte helligdage i ét kalenderår, sorteret efter dato.
 *
 * Indeholder **kun** de dage lovgivningen kalder helligdage. Grundlovsdag,
 * juleaftensdag og nytårsaftensdag er IKKE med — se filhovedet.
 *
 * ⚠️ Kalenderen modellerer den moderne danske helligdagsordning og den ENE
 * ændring vi har en lov for (store bededag, virkning fra 2024). Den er ikke
 * historisk korrekt for år før store bededags indførelse i 1686, og det er
 * bevidst: et lønudtræk går ikke derhen.
 */
export function helligdageForAar(aar: number): Helligdag[] {
  const paaske = paaskesoendag(aar);
  const dage: Helligdag[] = [
    { dato: `${aar}-01-01`, navn: "Nytårsdag", bevaegelig: false },
    { dato: addDage(paaske, -3), navn: "Skærtorsdag", bevaegelig: true },
    { dato: addDage(paaske, -2), navn: "Langfredag", bevaegelig: true },
    { dato: paaske, navn: "Påskedag", bevaegelig: true },
    { dato: addDage(paaske, 1), navn: "2. påskedag", bevaegelig: true },
    { dato: addDage(paaske, 39), navn: "Kristi himmelfartsdag", bevaegelig: true },
    { dato: addDage(paaske, 49), navn: "Pinsedag", bevaegelig: true },
    { dato: addDage(paaske, 50), navn: "2. pinsedag", bevaegelig: true },
    { dato: `${aar}-12-25`, navn: "1. juledag", bevaegelig: false },
    { dato: `${aar}-12-26`, navn: "2. juledag", bevaegelig: false },
  ];

  // ÅRSAFHÆNGIGHEDEN. Før 2024 var store bededag en helligdag; fra 2024 er den
  // «en almindelig arbejdsdag» (lov nr. 214/2023 § 1, i kraft 1. januar 2024).
  if (aar <= STORE_BEDEDAG_SIDSTE_AAR) {
    dage.push({ dato: storeBededag(aar), navn: "Store bededag", bevaegelig: true });
  }

  return dage.sort((a, b) => a.dato.localeCompare(b.dato));
}

/**
 * Årscache. Helligdagslisten for et år er en ren funktion af årstallet, og
 * `erHelligdag()` kaldes én gang pr. kalenderdag i hver fraværsperiode for hver
 * medarbejder — det bliver hurtigt titusinder af opslag i én lønkørsel.
 */
const cache = new Map<number, Set<string>>();

function datoSaet(aar: number): Set<string> {
  let s = cache.get(aar);
  if (!s) {
    s = new Set(helligdageForAar(aar).map((h) => h.dato));
    cache.set(aar, s);
  }
  return s;
}

/**
 * Er "YYYY-MM-DD" en lovbestemt dansk helligdag?
 *
 * Året læses af selve datostrengen — der er ingen «i år»-antagelse nogen
 * steder. En dato i 2023 måles altså mod 2023's helligdage, også når den slås
 * op i 2026.
 */
export function erHelligdag(dato: string): boolean {
  const aar = Number(dato.slice(0, 4));
  if (!Number.isInteger(aar) || aar < 1583) return false;
  return datoSaet(aar).has(dato.slice(0, 10));
}

/** Helligdagene i et lukket interval [fra..til] (begge "YYYY-MM-DD"). */
export function helligdageIInterval(fra: string, til: string): Helligdag[] {
  if (fra > til) return [];
  const foerste = Number(fra.slice(0, 4));
  const sidste = Number(til.slice(0, 4));
  if (!Number.isInteger(foerste) || !Number.isInteger(sidste)) return [];
  const ud: Helligdag[] = [];
  for (let aar = foerste; aar <= sidste; aar++) {
    for (const h of helligdageForAar(aar)) {
      if (h.dato >= fra && h.dato <= til) ud.push(h);
    }
  }
  return ud;
}

/* ══ DE DAGE DER *IKKE* ER HELLIGDAGE ═════════════════════════════════════ */

export type OverenskomstFridag =
  | "grundlovsdag"
  | "juleaftensdag"
  | "nytaarsaftensdag";

/**
 * Dage der i daglig tale kaldes fridage, men som **ikke er lovbestemte
 * helligdage** — se citaterne i filhovedet.
 *
 * De står her og ikke i `helligdageForAar()`, fordi hvorvidt de giver fri
 * afhænger af firmaets **overenskomst**, og en overenskomst er ikke noget vi
 * må gætte på. Et firma kan slå dem til i sin egen arbejdstids-opsætning
 * (`src/lib/arbejdsuge/`), og UI'et siger hvorfor valget er firmaets.
 *
 * HALVE DAGE ER BEVIDST IKKE MODELLERET. Juleaftensdag og nytårsaftensdag er
 * mange steder halve arbejdsdage, men *hvor* halve — og om det overhovedet
 * gælder — står i overenskomsten. En indbygget «×0,5» ville være præcis det
 * gæt der koster nogen penge. Firmaet vælger hel arbejdsdag eller hel fridag;
 * skal en halv dag registreres, hører den hjemme som en almindelig timeseddel.
 */
export const OVERENSKOMST_FRIDAG: Record<
  OverenskomstFridag,
  { label: string; maanedDag: string; forklaring: string }
> = {
  grundlovsdag: {
    label: "Grundlovsdag (5. juni)",
    maanedDag: "06-05",
    forklaring:
      "Grundlovsdag er IKKE en lovbestemt helligdag. Lov nr. 214 af 6. marts " +
      "2023 § 7 opremser «helligdage (…), grundlovsdag og juleaftensdag» som " +
      "tre adskilte kategorier. Om I har fri — hel eller halv dag — står i " +
      "jeres overenskomst.",
  },
  juleaftensdag: {
    label: "Juleaftensdag (24. december)",
    maanedDag: "12-24",
    forklaring:
      "Juleaftensdag er IKKE en lovbestemt helligdag — den nævnes særskilt " +
      "ved siden af «helligdage» i lov nr. 214 af 6. marts 2023 § 7. Om I har " +
      "fri, og om det er en hel eller halv dag, står i jeres overenskomst.",
  },
  nytaarsaftensdag: {
    label: "Nytårsaftensdag (31. december)",
    maanedDag: "12-31",
    forklaring:
      "Nytårsaftensdag er IKKE en lovbestemt helligdag. Lukkeloven (LBK nr. " +
      "515 af 30. april 2019 § 2, stk. 1) behandler den for sig: butikker må " +
      "have åbent «efter kl. 15» først da. Om I har fri, står i jeres " +
      "overenskomst.",
  },
};

export const OVERENSKOMST_FRIDAG_ORDEN: OverenskomstFridag[] = [
  "grundlovsdag",
  "juleaftensdag",
  "nytaarsaftensdag",
];

export function erOverenskomstFridag(v: unknown): v is OverenskomstFridag {
  return (
    v === "grundlovsdag" || v === "juleaftensdag" || v === "nytaarsaftensdag"
  );
}

/** Datoen for en overenskomst-fridag i et givet år ("YYYY-MM-DD"). */
export function overenskomstFridagDato(
  dag: OverenskomstFridag,
  aar: number,
): string {
  return `${aar}-${OVERENSKOMST_FRIDAG[dag].maanedDag}`;
}
