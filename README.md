# dansk-helligdage

Danmarks helligdage — **årsafhængigt**, og det er hele pointen.

```ts
import { helligdageForAar, erHelligdag } from "dansk-helligdage";

helligdageForAar(2023).length; // 11 — store bededag var stadig helligdag
helligdageForAar(2024).length; // 10 — den er væk

erHelligdag("2023-05-05"); // true  (store bededag 2023)
erHelligdag("2024-04-26"); // false (store bededag 2024)
```

**Nul afhængigheder.** Ren streng- og heltalsaritmetik: ingen `Intl`, ingen
tidszone-bibliotek, ingen netværksopslag.

---

## Hvorfor et bibliotek til noget så simpelt

Fordi det ikke er simpelt, og fordi de fleste implementeringer er forkerte på
mindst én af tre måder:

### 1. Listen har ændret sig — store bededag er afskaffet

Et bibliotek der bare «ved hvad der er helligdag» regner forkert på enhver
historisk periode. Et lønudtræk for foråret 2023 får én arbejdsdag for meget, og
en medarbejder får trukket en feriedag han ikke har holdt.

**Derfor tager hvert eneste opslag her et årstal.** Der findes ikke en
«nuværende» helligdagsliste i dette bibliotek.

Skæringen er ikke et skøn. Lov nr. 214 af 6. marts 2023 § 5: *«Loven træder i
kraft den 1. januar 2024.»* Store bededag falder i april/maj, så **2023 er det
sidste år dagen var helligdag**.

### 2. Grundlovsdag og juleaftensdag er ikke helligdage

Det er den fejl der oftest smutter. Loven opremser
*«helligdage (…), **grundlovsdag og juleaftensdag**»* — tre adskilte juridiske
kategorier. Havde de to været helligdage, havde de ikke skullet nævnes
særskilt. Det samme gælder nytårsaftensdag.

De er fri- eller halve dage efter **overenskomst**, og hvilke der gælder,
afhænger af den enkelte arbejdsplads. De ligger derfor i `OVERENSKOMST_FRIDAG`
som noget man selv slår til — biblioteket gætter aldrig på en overenskomst.

1. maj står heller ikke i lovens opremsning.

### 3. Påsken skal regnes, ikke tabuleres

Syv af de ti dage hænger på påskesøndag. En tabel skal vedligeholdes i det
uendelige og er forkert netop det år ingen huskede den.

`paaskesoendag(aar)` bruger **Meeus/Jones/Butcher** (den «anonyme» gregorianske
påskeformel) og er gyldig for alle gregorianske år. Variabelnavnene (`a`, `b`,
`c`, …) er bevaret fra kilden med vilje: omdøbte man dem til noget «sigende»,
kunne ingen længere sammenholde koden med algoritmen, og en tastefejl ville
være usynlig.

---

## API

| Funktion | Svarer |
|---|---|
| `helligdageForAar(aar)` | `Helligdag[]` for året, i dato-orden |
| `erHelligdag(dato)` | `boolean` for `"YYYY-MM-DD"` |
| `helligdageIInterval(fra, til)` | alle helligdage i et interval (begge inklusive) |
| `paaskesoendag(aar)` | `"YYYY-MM-DD"` |
| `storeBededag(aar)` | `"YYYY-MM-DD"` — **også for år hvor den ikke er helligdag** |
| `overenskomstFridagDato(id, aar)` | grundlovsdag · juleaftensdag · nytårsaftensdag |

`storeBededag()` svarer for alle år med vilje: en lønflade skal kunne skrive
«26. april 2024 er ikke længere en helligdag» og dermed have datoen. Om dagen
**tæller**, afgøres alene af `helligdageForAar()` / `erHelligdag()`.

Konstanterne `STORE_BEDEDAG_SIDSTE_AAR` og `STORE_BEDEDAG_KILDE` er
eksporteret, så en brugerflade kan vise hjemlen ved siden af tallet.

---

## Kilder

Alle citater er hentet i fuldtekst fra Retsinformation:

- **Lov nr. 214 af 6. marts 2023** om konsekvenser ved afskaffelsen af store
  bededag som helligdag — <https://www.retsinformation.dk/eli/lta/2023/214>
- **Lukkeloven**, LBK nr. 515 af 30. april 2019, § 2, stk. 1 —
  <https://www.retsinformation.dk/eli/lta/2019/515>
- Jean Meeus, *Astronomical Algorithms*, 2. udg. 1998, kap. 8 «Easter»
  (algoritmen; implementeringen her er skrevet fra formlen)

Danske love og administrative forskrifter er ikke ophavsretligt beskyttede
(ophavsretsloven § 9), og citaterne kan derfor gengives frit.

---

## Prøver

28 prøver, herunder skæringsåret fra begge sider, at hver bevægelig dag falder
på den ugedag den skal, og at grundlovsdag/juleaftensdag **ikke** er med i
`helligdageForAar()`.

```
npm test
```

---

## Oprindelse

Udtrukket fra [Discebo](https://discebo.dk), hvor modulet driver
helligdagsberegningen i løn- og timemodulet. Historikken er frisk med vilje —
der er ikke cherry-picket fra det oprindelige repo.
