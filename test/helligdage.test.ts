/**
 * VAGT: den danske helligdagskalender.
 *
 * ══ HVORFOR EN TEST PÅ ÉT ÅR IKKE BEVISER NOGET ═══════════════════════════
 * Helligdagslisten HAR ændret sig: store bededag er afskaffet med virkning fra
 * 1. januar 2024 (lov nr. 214 af 6. marts 2023 § 5). En test der kun kigger på
 * indeværende år ville derfor bestå med en kalender der er forkert for enhver
 * historisk lønkørsel — og en gammel periode med én arbejdsdag for meget er
 * præcis den fejl der koster en medarbejder en feriedag.
 *
 * Testen spænder derfor over år: mindst ét FØR og ét EFTER afskaffelsen, en
 * meget tidlig og en meget sen påske, samt en 900-årig invariant-sweep.
 *
 * ══ DEN ANDEN HALVDEL: DAGE DER *IKKE* ER HELLIGDAGE ══════════════════════
 * Grundlovsdag, juleaftensdag og nytårsaftensdag er ikke lovbestemte
 * helligdage — loven opremser dem netop ved siden af «helligdage». Kom de ind
 * i grundmodellen, ville ethvert firma uden en overenskomst der giver fri,
 * mangle tre arbejdsdage om året. Der er en test på hver af dem.
 *
 * INGEN kilde-scanning: hver påstand måler ADFÆRD (returnerede datoer), ikke
 * om et ord står i en kommentar.
 */

import { describe, it, expect } from "vitest";
import {
  erHelligdag,
  erOverenskomstFridag,
  helligdageForAar,
  helligdageIInterval,
  overenskomstFridagDato,
  paaskesoendag,
  storeBededag,
  OVERENSKOMST_FRIDAG,
  OVERENSKOMST_FRIDAG_ORDEN,
  STORE_BEDEDAG_KILDE,
  STORE_BEDEDAG_SIDSTE_AAR,
} from "../src/index";

/** Ugedag for "YYYY-MM-DD" i UTC (0 = søndag) — uafhængig af serverens zone. */
function utcUgedag(dato: string): number {
  return new Date(`${dato}T00:00:00Z`).getUTCDay();
}

function navne(aar: number): string[] {
  return helligdageForAar(aar).map((h) => h.navn);
}

function datoFor(aar: number, navn: string): string | undefined {
  return helligdageForAar(aar).find((h) => h.navn === navn)?.dato;
}

/* ══ 1. PÅSKEN — fundamentet under syv af de ti dage ══════════════════════ */

describe("påskesøndag (Meeus/Jones/Butcher)", () => {
  it("rammer kendte år", () => {
    // Anker-datoer. De tre midterste er dem enhver dansker kan slå efter i sin
    // egen kalender; 1818 og 1943/2038 er algoritmens yderpunkter.
    expect(paaskesoendag(2019)).toBe("2019-04-21");
    expect(paaskesoendag(2020)).toBe("2020-04-12");
    expect(paaskesoendag(2023)).toBe("2023-04-09");
    expect(paaskesoendag(2024)).toBe("2024-03-31");
    expect(paaskesoendag(2025)).toBe("2025-04-20");
    expect(paaskesoendag(2026)).toBe("2026-04-05");
    expect(paaskesoendag(2027)).toBe("2027-03-28");
  });

  it("rammer den TIDLIGST og SENEST mulige påske", () => {
    // 22. marts og 25. april er de to yderpunkter påsken overhovedet kan lande
    // på. Et år med hver er den bedste enkeltprøve på formlen der findes.
    expect(paaskesoendag(1818)).toBe("1818-03-22"); // tidligst mulige
    expect(paaskesoendag(2008)).toBe("2008-03-23"); // meget tidlig
    expect(paaskesoendag(2011)).toBe("2011-04-24"); // meget sen
    expect(paaskesoendag(1943)).toBe("1943-04-25"); // senest mulige
    expect(paaskesoendag(2038)).toBe("2038-04-25"); // senest mulige igen
  });

  it("er ALTID en søndag, og altid mellem 22. marts og 25. april — 900 år", () => {
    // Invarianten er stærkere end nogen tabel: den fanger stort set enhver
    // tastefejl i formlen, uden at nogen skal vedligeholde en liste.
    let tidligst = "12-31";
    let senest = "01-01";
    for (let aar = 1600; aar <= 2500; aar++) {
      const p = paaskesoendag(aar);
      expect(utcUgedag(p), `${p} skal være en søndag`).toBe(0);
      const md = p.slice(5);
      if (md < tidligst) tidligst = md;
      if (md > senest) senest = md;
    }
    expect(tidligst).toBe("03-22");
    expect(senest).toBe("04-25");
  });
});

/* ══ 2. DE PÅSKE-AFLEDTE DAGE ════════════════════════════════════════════ */

describe("de bevægelige helligdage hænger korrekt på påsken", () => {
  it("2026: skærtorsdag, langfredag, 2. påskedag, Kr. himmelfart, pinse", () => {
    expect(datoFor(2026, "Skærtorsdag")).toBe("2026-04-02");
    expect(datoFor(2026, "Langfredag")).toBe("2026-04-03");
    expect(datoFor(2026, "Påskedag")).toBe("2026-04-05");
    expect(datoFor(2026, "2. påskedag")).toBe("2026-04-06");
    expect(datoFor(2026, "Kristi himmelfartsdag")).toBe("2026-05-14");
    expect(datoFor(2026, "Pinsedag")).toBe("2026-05-24");
    expect(datoFor(2026, "2. pinsedag")).toBe("2026-05-25");
  });

  it("2024 (kort påske, tidlig marts) hænger lige så præcist", () => {
    expect(datoFor(2024, "Skærtorsdag")).toBe("2024-03-28");
    expect(datoFor(2024, "Langfredag")).toBe("2024-03-29");
    expect(datoFor(2024, "2. påskedag")).toBe("2024-04-01");
    expect(datoFor(2024, "Kristi himmelfartsdag")).toBe("2024-05-09");
    expect(datoFor(2024, "2. pinsedag")).toBe("2024-05-20");
  });

  it("ugedagene er faste, uanset hvor påsken lander — 60 år", () => {
    // Skærtorsdag er torsdag, langfredag er fredag, 2. påskedag er mandag.
    // Rammer offsettet forkert, skrider ugedagen med det samme.
    for (let aar = 1990; aar <= 2050; aar++) {
      expect(utcUgedag(datoFor(aar, "Skærtorsdag")!), `${aar}`).toBe(4);
      expect(utcUgedag(datoFor(aar, "Langfredag")!), `${aar}`).toBe(5);
      expect(utcUgedag(datoFor(aar, "2. påskedag")!), `${aar}`).toBe(1);
      expect(utcUgedag(datoFor(aar, "Kristi himmelfartsdag")!), `${aar}`).toBe(4);
      expect(utcUgedag(datoFor(aar, "Pinsedag")!), `${aar}`).toBe(0);
      expect(utcUgedag(datoFor(aar, "2. pinsedag")!), `${aar}`).toBe(1);
    }
  });
});

/* ══ 3. STORE BEDEDAG — DEN ÅRSAFHÆNGIGE ═════════════════════════════════ */

describe("store bededag er afskaffet — og kalenderen er årsafhængig", () => {
  it("skæringsåret er 2023/2024, som lovens ikrafttræden siger", () => {
    expect(STORE_BEDEDAG_SIDSTE_AAR).toBe(2023);
    // Kilden skal pege på en rigtig, hentbar lov — ikke bare være udfyldt.
    expect(STORE_BEDEDAG_KILDE.url).toMatch(/^https:\/\/www\.retsinformation\.dk\//);
    expect(STORE_BEDEDAG_KILDE.lov).toContain("214");
    expect(STORE_BEDEDAG_KILDE.lov).toContain("2023");
  });

  it("dagen er 4. fredag efter påske — og altid en fredag", () => {
    expect(storeBededag(2023)).toBe("2023-05-05");
    expect(storeBededag(2024)).toBe("2024-04-26");
    expect(storeBededag(2019)).toBe("2019-05-17");
    for (let aar = 1990; aar <= 2050; aar++) {
      expect(utcUgedag(storeBededag(aar)), `${aar}`).toBe(5);
    }
  });

  it("ER helligdag til og med 2023", () => {
    expect(navne(2019)).toContain("Store bededag");
    expect(navne(2022)).toContain("Store bededag");
    expect(navne(2023)).toContain("Store bededag");
    expect(erHelligdag("2023-05-05")).toBe(true);
    expect(erHelligdag("2019-05-17")).toBe(true);
  });

  it("er IKKE helligdag fra 2024", () => {
    expect(navne(2024)).not.toContain("Store bededag");
    expect(navne(2026)).not.toContain("Store bededag");
    expect(erHelligdag("2024-04-26")).toBe(false);
    expect(erHelligdag("2026-05-01")).toBe(false);
  });

  it("året læses af DATOEN — ikke af «hvad der gælder i dag»", () => {
    // Kernen i hele opgaven. Et lønudtræk for foråret 2023 skal STADIG regne
    // store bededag som helligdag, selvom udtrækket køres i 2026. Slog vi op i
    // «den nuværende liste», ville den gamle periode få én arbejdsdag for
    // meget, og medarbejderen ville få trukket en feriedag han ikke har holdt.
    expect(erHelligdag("2023-05-05")).toBe(true);
    expect(erHelligdag("2024-04-26")).toBe(false);
  });

  it("giver 11 helligdage før og 10 efter", () => {
    expect(helligdageForAar(2023)).toHaveLength(11);
    expect(helligdageForAar(2024)).toHaveLength(10);
  });
});

/* ══ 4. HELE LISTEN — mod lovens egen opremsning ══════════════════════════ */

describe("listen matcher lovens opremsning", () => {
  const FORVENTET = [
    "Nytårsdag",
    "Skærtorsdag",
    "Langfredag",
    "Påskedag",
    "2. påskedag",
    "Kristi himmelfartsdag",
    "Pinsedag",
    "2. pinsedag",
    "1. juledag",
    "2. juledag",
  ];

  it("præcis de ti dage lov nr. 214/2023 § 7 nævner", () => {
    // § 7 skriver opremsningen ind i lukkeloven: «helligdage (nytårsdag,
    // skærtorsdag, langfredag, første og anden påskedag, Kr. himmelfartsdag,
    // første og anden pinsedag og første og anden juledag)».
    expect([...navne(2026)].sort()).toEqual([...FORVENTET].sort());
  });

  it("1. maj er IKKE med — den står ikke i opremsningen", () => {
    // ⚠️ MÅLT PÅ NAVNENE og ikke på `erHelligdag("…-05-01")`. 1. maj KAN falde
    // sammen med en bevægelig helligdag — Kristi himmelfartsdag lå fx præcis
    // 1. maj 2008 — og en dato-baseret test ville da fejle på en dag hvor
    // kalenderen har helt ret. Se den samme fælde ved grundlovsdag nedenfor.
    for (let aar = 1990; aar <= 2050; aar++) {
      expect(navne(aar).join("|").toLowerCase(), `${aar}`).not.toContain("maj");
    }
    // Og i et år hvor 1. maj IKKE kolliderer med noget, er svaret nej.
    expect(erHelligdag("2026-05-01")).toBe(false);
    expect(erHelligdag("2024-05-01")).toBe(false);
  });

  it("de faste dage ligger fast, år efter år", () => {
    for (const aar of [2019, 2023, 2024, 2026, 2030]) {
      expect(erHelligdag(`${aar}-01-01`), `nytårsdag ${aar}`).toBe(true);
      expect(erHelligdag(`${aar}-12-25`), `1. juledag ${aar}`).toBe(true);
      expect(erHelligdag(`${aar}-12-26`), `2. juledag ${aar}`).toBe(true);
    }
  });

  it("listen er sorteret og uden dubletter — 60 år", () => {
    for (let aar = 1990; aar <= 2050; aar++) {
      const dage = helligdageForAar(aar);
      const datoer = dage.map((d) => d.dato);
      expect(new Set(datoer).size, `${aar} har dubletter`).toBe(datoer.length);
      expect([...datoer].sort()).toEqual(datoer);
      for (const d of datoer) {
        expect(d.slice(0, 4), `${d} hører til ${aar}`).toBe(String(aar));
      }
    }
  });
});

/* ══ 5. DE TRE DER *IKKE* ER HELLIGDAGE ══════════════════════════════════ */

describe("grundlovsdag, juleaftensdag og nytårsaftensdag", () => {
  it("optræder ALDRIG i helligdagslisten — 60 år", () => {
    /* ⚠️ MÅLT PÅ NAVNENE, ikke på datoerne, og det er en lærdom testen selv
       leverede: første udgave slog `erHelligdag("2022-06-05")` op og fejlede —
       ikke fordi kalenderen tog fejl, men fordi **5. juni 2022 var pinsedag**.
       Grundlovsdag KAN falde sammen med en bevægelig helligdag (påsken flytter
       sig over fem uger), og en dato-baseret test ville derfor råbe op på et
       år hvor koden har fuldstændig ret. Det rigtige spørgsmål er: føjer
       kalenderen nogensinde de tre dage til SOM helligdage? Svaret skal være
       nej i alle år. */
    for (let aar = 1990; aar <= 2050; aar++) {
      const tekst = navne(aar).join("|").toLowerCase();
      expect(tekst, `${aar}`).not.toContain("grundlov");
      expect(tekst, `${aar}`).not.toContain("juleaften");
      expect(tekst, `${aar}`).not.toContain("nytårsaften");
    }
  });

  it("er ikke helligdage i år hvor de ikke kolliderer med en bevægelig dag", () => {
    // Juleaftensdag og nytårsaftensdag er FASTE og kan aldrig kollidere; for
    // dem gælder svaret alle år. Grundlovsdag måles i år hvor pinsen ligger
    // andetsteds.
    for (const aar of [2019, 2023, 2024, 2026, 2030]) {
      expect(erHelligdag(`${aar}-12-24`), `juleaftensdag ${aar}`).toBe(false);
      expect(erHelligdag(`${aar}-12-31`), `nytårsaftensdag ${aar}`).toBe(false);
      expect(erHelligdag(`${aar}-06-05`), `grundlovsdag ${aar}`).toBe(false);
    }
  });

  it("dokumenterer sammenfaldet: 5. juni 2022 VAR pinsedag", () => {
    // Står her som en påstand og ikke som en kommentar, fordi den forklarer
    // hvorfor testen ovenfor er navne-baseret. Falder påsken sådan igen, er
    // det ikke en fejl.
    expect(datoFor(2022, "Pinsedag")).toBe("2022-06-05");
    expect(erHelligdag("2022-06-05")).toBe(true);
  });

  it("står IKKE i helligdagslisten under noget navn", () => {
    const datoer = helligdageForAar(2026).map((h) => h.dato);
    expect(datoer).not.toContain("2026-06-05");
    expect(datoer).not.toContain("2026-12-24");
    expect(datoer).not.toContain("2026-12-31");
  });

  it("ligger i stedet som noget firmaet kan slå til — med en begrundelse", () => {
    expect(OVERENSKOMST_FRIDAG_ORDEN).toHaveLength(3);
    for (const d of OVERENSKOMST_FRIDAG_ORDEN) {
      const meta = OVERENSKOMST_FRIDAG[d];
      expect(meta.label.length).toBeGreaterThan(8);
      // Begrundelsen skal sige at det er overenskomsten der bestemmer — ikke os.
      expect(meta.forklaring.toLowerCase(), `${d}`).toContain("overenskomst");
      expect(meta.forklaring.length, `${d} mangler en rigtig begrundelse`)
        .toBeGreaterThan(80);
      expect(meta.maanedDag).toMatch(/^\d{2}-\d{2}$/);
    }
  });

  it("datoerne er de rigtige", () => {
    expect(overenskomstFridagDato("grundlovsdag", 2026)).toBe("2026-06-05");
    expect(overenskomstFridagDato("juleaftensdag", 2026)).toBe("2026-12-24");
    expect(overenskomstFridagDato("nytaarsaftensdag", 2026)).toBe("2026-12-31");
  });

  it("erOverenskomstFridag afviser alt andet", () => {
    expect(erOverenskomstFridag("grundlovsdag")).toBe(true);
    expect(erOverenskomstFridag("paaskedag")).toBe(false);
    expect(erOverenskomstFridag("")).toBe(false);
    expect(erOverenskomstFridag(null)).toBe(false);
  });
});

/* ══ 6. INTERVAL-OPSLAGET ════════════════════════════════════════════════ */

describe("helligdageIInterval", () => {
  it("spænder over et årsskifte og tager begge års dage med", () => {
    const dage = helligdageIInterval("2023-12-20", "2024-01-05");
    expect(dage.map((d) => d.dato)).toEqual([
      "2023-12-25",
      "2023-12-26",
      "2024-01-01",
    ]);
  });

  it("tager store bededag med i 2023 og udelader den i 2024", () => {
    expect(
      helligdageIInterval("2023-05-01", "2023-05-31").map((d) => d.navn),
    ).toContain("Store bededag");
    expect(
      helligdageIInterval("2024-04-01", "2024-05-31").map((d) => d.navn),
    ).not.toContain("Store bededag");
  });

  it("er tom for et omvendt eller helligdagsfrit interval", () => {
    expect(helligdageIInterval("2026-06-01", "2026-06-30")).toEqual([]);
    expect(helligdageIInterval("2026-12-31", "2026-01-01")).toEqual([]);
  });
});

/* ══ 7. ROBUSTHED ════════════════════════════════════════════════════════ */

describe("erHelligdag tåler skidt", () => {
  it("svarer nej i stedet for at kaste", () => {
    for (const skidt of ["", "ikke-en-dato", "0000-01-01", "abcd-12-25"]) {
      expect(erHelligdag(skidt), skidt).toBe(false);
    }
  });

  it("ignorerer en efterhængt klokkeslæt-del", () => {
    expect(erHelligdag("2026-12-25T07:00")).toBe(true);
  });
});
