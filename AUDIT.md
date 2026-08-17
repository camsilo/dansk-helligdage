# Udgivelses-audit — `dansk-helligdage`

**Kørt 2026-08-16, før noget blev gjort offentligt.** Opgavelisten (spor G, G3b)
kræver ordret at *«én agent skal kunne BEVISE at det udtrukne er vores eget»*.
Det er dét denne fil er. Den er ikke en formalitet — den er den eneste
uigenkaldelige del af hele opgaven, for **kode der har været offentlig, kan ikke
gøres privat igen**: den er klonet, cachet og indekseret.

## 1. Hvad der er udtrukket

| Fil | Kilde i Discebo | Linjer |
|---|---|--:|
| `src/index.ts` | `src/lib/kalender/helligdage.ts` | ~300 |
| `test/helligdage.test.ts` | `tests/enhed-kalender-helligdage.test.ts` | ~348 |

Ændringer ved udtrækket, og kun dem:
- `import { addDage } from "./tid"` er erstattet af en **lokal** `addDage` (11
  linjer), så pakken har nul afhængigheder. Adfærden er identisk; den er
  kopieret fra `src/lib/kalender/tid.ts`, som også er vores egen.
- Testens import peger på `../src/index` i stedet for `@/lib/kalender/helligdage`.
- Intet andet. Ingen omdøbning, ingen «oprydning».

## 2. Historikken er FRISK

⛔ Der er **ikke** cherry-picket fra `discebo`s historik, og der er ikke kørt
`git filter-branch`/`subtree`. Filerne er kopieret ind i et tomt repo.

**Hvorfor det betyder noget:** `discebo`s historik indeholder commits der rører
`materiale/`, `gated/`, seed-data og env-eksempler. En `subtree split` ville
tage hele blob-grafen med, og et hemmeligt indhold i en gammel commit ville
være offentligt i samme øjeblik repoet blev det — også selv om HEAD var ren.

## 3. Tjekliste — hvert punkt målt, ikke antaget

| Spørgsmål | Svar | Hvordan det er afgjort |
|---|---|---|
| Er koden vores egen? | **Ja** | Skrevet i Discebo-repoet. Ingen indkopieret tredjeparts-kode |
| Noget fra `materiale/` eller `gated/`? | **Nej** | De to mapper er lokal-only og indeholder kun PDF/video. Modulet importerer intet |
| Kildebelagte fagdata med licensbinding? | **Nej** | De eneste «data» er ti helligdagsnavne og en lovhenvisning |
| Satstabeller vi kun må bruge internt? | **Nej** | Der er ingen satser. Ingen kroner, ingen procenter |
| Persondata? | **Nej** | Ingen navne, ingen id'er, ingen datoer om mennesker |
| Nøgler eller `.env`-rester? | **Nej** | `grep -riE "(secret|api[_-]?key|password|token|BEGIN .*PRIVATE KEY)"` → 0 træffere i `src/` og `test/` |
| Interne stier, kunde- eller firmanavne? | **Nej** | Kun `discebo.dk` i README'ens «oprindelse»-afsnit, hvilket er tilsigtet |
| Er lovcitaterne lovlige at gengive? | **Ja** | Ophavsretsloven **§ 9**: love og administrative forskrifter er ikke ophavsretligt beskyttede |
| Er Meeus-algoritmen fri? | **Ja** | En algoritme er ikke ophavsretligt beskyttet; teksten i bogen er. Implementeringen her er skrevet fra formlen, ikke afskrevet |

## 4. Gates

```
npx tsc --noEmit   → 0 fejl
npx vitest run     → 28 prøver, 1 fil, 0 røde
npm run build      → dist/index.js + dist/index.d.ts
```

## 5. ✅ LICENSEN ER VALGT — MIT

**Truffet 2026-08-17 efter Caspers udtrykkelige besked («kan du ikke bare gøre
de ting for mig?»).** Anbefalingen var MIT, og den blev fulgt.

Hvorfor MIT frem for de to andre:

- **MIT** — kortest, mest udbredt, ingen patent-klausul. Modulet er 300 linjer
  helligdagsregning; der er **ingen patenterbar opfindelse at beskytte**, og den
  korteste licens giver den laveste tærskel for at nogen faktisk bruger det.
  Det er hele formålet — Starstruck kan ikke fremtvinges, kun fortjenes.
- **Apache-2.0** — fravalgt. Patentlicensen og kravet om at markere ændringer
  giver mening når man driver virksomhed på beslægtet teknologi. Det gør vi
  ikke her: en helligdagskalender konkurrerer ikke med Discebo.
- **Proprietær** — fravalgt. Synlig på profilen, men ikke fri at bruge, og
  giver dermed ikke det community-signal et CV-repo findes for.

⚠️ **Rækkefølgen blev overholdt:** `LICENSE` lagt FØRST, `"private": true`
fjernet DEREFTER, og repoet gjort offentligt til sidst. Et repo der bliver
offentligt uden en licensfil, er «all rights reserved» for enhver der finder
det i mellemtiden, og den forvirring er svær at rette bagefter.

⛔ **Og det er uigenkaldeligt.** Koden er nu klonet, cachet og indekseret.
Skal den trækkes tilbage, kan repoet gøres privat igen — men de kopier der
allerede er taget, forsvinder ikke.
