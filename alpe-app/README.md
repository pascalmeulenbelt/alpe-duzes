# Alpe d'HuZes Trainingsplan

Persoonlijke trainingsapp naar 6× Alpe d'Huez op 3 juni 2027. Draait op Netlify, koppelt met Strava en is op je telefoon te installeren als app.

## Wat de app doet

- 30 weken plan met wattages op basis van je FTP (bovenin aan te passen).
- **Lukt niet?** per training: minder tijd, andere dag in dezelfde week, of overslaan. Bij minder tijd past de app de training aan: werkblokken gaan voor, zone 2 wordt korter. Is de tijd te kort voor de opbouw, dan wordt het een rit op hoge zone 2.
- **Strava-koppeling**: een rit wordt automatisch gekoppeld aan de training van dezelfde datum (de geplande dag, of de dag waarnaar je de training verplaatst hebt).
- **intervals.icu → Zwift**: met de knop **Week naar intervals.icu** zet de app de trainingen van die week (vanaf vandaag) in je intervals.icu-kalender. intervals.icu zet ze via de officiële Zwift-koppeling in Zwift onder *Workouts → Custom → Intervals.icu*. Pas je een verstuurde training aan of sla je hem over, dan werkt de app intervals.icu meteen bij. Polarized.cc heeft geen openbare API, daarom loopt dit via intervals.icu.
- **Historie**: de app haalt de ritten van de 12 maanden vóór het plan op en toont per week je gereden uren, naast de weken van het plan.
- Voortgang wordt per Strava-account opgeslagen, dus telefoon en laptop tonen hetzelfde.

### Winter, daglicht en weer (tab Indeling)

- Per buitentraining kiest de app **buiten of binnen** op basis van de weersverwachting voor Nijverdal (Open-Meteo, geen sleutel nodig, 16 dagen vooruit) en het daglicht (zonsopkomst en -ondergang worden berekend).
- Binnen wordt een lange rit een **binnenversie** van standaard maximaal 1:30 (instelbaar): blokken blijven, zone 2 wordt korter en iets hoger. Een uur Zwift is ongeveer 1:15 tot 1:30 buiten.
- Buiten maar langer dan het daglicht? Dan wordt de rit ingekort tot het licht, met een uiterlijke vertrektijd.
- Verder dan 16 dagen vooruit plant de app winterzondagen (december tot en met februari) als binnenrit; zodra er een verwachting is, beslist het weer.
- Per training kies je altijd zelf met **Toch buiten** of **Toch binnen**.

### Inhaaldag na een binnenrit

- Is het op de dag van je training slecht weer en op een andere vrije dag in dezelfde week wel goed (bijvoorbeeld zondag regen, zaterdag droog), dan adviseert de app eerst om de training te verplaatsen, met een knop. Een lange rit gaat nooit naar de dinsdag (dag voor de harde woensdag). Pas als schuiven niet kan, volgt het inhaaldag-advies.
- Gaat een training naar binnen en mis je daardoor die week meer dan een half uur, dan verschijnt bovenaan de week een advies: pak een extra dag.
- De inhaaltraining is altijd zone 2, zo lang als wat je mist (afgerond op 15 minuten, 45 minuten tot 3 uur). Op Zwift nooit langer dan je binnenlimiet (standaard 1:30); de rest laat je gaan. Buiten mag hij langer, binnen het daglicht. Woensdag en vrijdag veranderen niet.
- De app stelt de beste vrije dag voor: zaterdag, dan donderdag, dan maandag; dinsdag liever niet (dag voor de harde woensdag). Droog weer telt mee.
- Je kiest de dag en klikt op Inplannen; de inhaaldag verschijnt als training in de week. Weghalen kan met één klik.
- Geen advies in herstel- en taperweken, en niet als je extra dag het gemis al opvangt.

### Voeding per training

- Bij elke training staat een blok **Voeding**: koolhydraten per uur en in totaal, hoeveel je drinkt, en een voorbeeld in bidons, gels en repen. Lange ritten per uur, met een tip om onderweg bij te vullen.
- Verbruik komt uit de geplande wattages en je FTP. Eten per uur volgt gangbare richtlijnen: onder een uur niets, 1 tot 2,5 uur rustig 30 tot 45 g, langer of harder 60 tot 90 g. Lange ritten volgen de darmtraining van het plan (45 g, oplopend naar 80 g per uur).
- **Gewicht** (bovenin) bepaalt het drinken (zweetverlies), het eten vooraf (1 tot 3 g per kilo) en het herstel daarna (1 g koolhydraten en 0,3 g eiwit per kilo).
- **Weer**: binnen telt als warm; buiten gebruikt de app de gevoelstemperatuur uit de verwachting, of het maandgemiddelde voor Twente als er nog geen verwachting is. Kou: eten aan de bovenkant; warmte: meer drinken en meer zout.

### Eten deze week

- Onder de trainingen staat **Eten deze week**: per dag hoeveel koolhydraten (gram per kilo en in gram voor jouw gewicht), afgestemd op de training van vandaag én morgen. Richtlijnen: rustdag 3 tot 4 g/kg, lichte dag 4 tot 5, 1 tot 1,5 uur 5 tot 7, lange training 6 tot 9, zeer lang 8 tot 10.
- De dag voor een lange rit vul je aan (6 tot 7 g/kg), de dag voor de harde woensdag niet lijnen.
- Zaterdag voor de generale repetitie (week 27): licht stapelen oefenen (7 tot 9 g/kg).
- Alpe: 1 en 2 juni stapelen (8 tot 10 g/kg, makkelijk verteerbaar), 3 juni ontbijt 2 tot 3 g/kg drie uur voor de start, 4 juni herstel.
- Eiwit 1,6 g per kilo per dag, verdeeld over vier momenten. Afvallen alleen op rustdagen en niet in de laatste weken.

### FTP-test

- Op de woensdag na elke herstelweek staat een 20-minutentest: week 5, 9, 13, 17, 21 en 25. Hij vervangt de harde training van die dag.
- Op Zwift: Training, FTP-tests, de gewone FTP Test (lange versie, 20 minuten).
- Bij de test vul je je gemiddelde vermogen over de 20 minuten in; de app neemt 95% daarvan als nieuwe FTP en alle wattages in het schema schuiven mee. Ongedaan maken kan.
- Elke FTP-wijziging (test, handmatig of uit Strava) wordt bijgehouden.

### Stopregel en conditiemeter (naar Nils van der Poel)

- **Stopregel** bij elke training met blokken: zakt je vermogen meer dan 3% onder de onderkant van het doel en kom je er binnen een minuut niet bij, stop dan met de blokken, rij rustig uit en neem rust.
- **Meetblok**: elke binnentraining (vanaf 14 december 2026) begint met 5 minuten op 130 W en 6 minuten op 170 W. Deze wattages zijn vast, ook als je FTP verandert. Het meetblok vervangt een deel van de opwarming; de training wordt niet langer.
- De app haalt je gemiddelde hartslag van minuut 6 tot 11 uit Strava (alleen als het vermogen daar binnen 8% van 170 W lag) en toont die bij de training en in de **Conditiemeter** (tab Indeling): een lijn over de weken, een oordeel per meting (normaal, veel hoger of veel lager dan je laatste metingen) en de trend van de laatste maand.

### Hartslag per blok

- Bij elk blok staat naast het vermogen ook de hartslag waarin je hoort te zitten, berekend uit je drempelhartslag (tab Indeling; standaard de ondergrens van zone 4 uit Strava, anders 168): zone 2 80 tot 86%, tempo 87 tot 92%, sweet spot 92 tot 96%, drempel 96 tot 101%. De bovenkant geldt voor het eind van een blok; de eerste 2 tot 3 minuten loopt je hartslag nog op.
- In de Zwift-training (via intervals.icu) staan vermogen en hartslag in het bericht bij de start van elk blok, met tussentijdse coachberichten bij lange blokken (halverwege en in de laatste minuut).

### Live-coach (tab Live)

- Open de app in Chrome op je laptop naast Zwift (of op een Android-telefoon). Koppel je hartslagband en, als dat lukt, je trainer of vermogensmeter via Bluetooth. Druk op Start als je in Zwift begint.
- De coach toont per blok je doel en wat je nu trapt (vermogen over 10 seconden, hartslag, cadans), en zegt het hardop als je afwijkt: te hard, onder het doel (met de stopregel na een minuut), hartslag te hoog voor het blok, of cadans te laag in ERG. Bij het meetblok vergelijkt hij je hartslag met je gemiddelde.
- Na de training een nabespreking per blok. De officiële uitslag komt via Strava.
- Werkt niet in Safari (iPhone/iPad). Staat je trainer maar één verbinding toe (die Zwift al heeft), dan coacht de app op hartslag en cadans van je hartslagband; in ERG houdt Zwift het vermogen vast.
- Met "Demo zonder sensoren" kun je hem uitproberen: alles loopt tien keer zo snel.

### Extra trainingsdag

- Zet vanaf een gekozen week een vierde dag aan (maandag, dinsdag, donderdag of zaterdag) met een maximale duur.
- Altijd zone 2; de eerste twee keer maximaal een uur. Vervalt in herstelweken, de taperweek en de Alpe-week.
- Op zaterdag in de klimfase (vanaf week 17) bevat hij één blok Alpe-tempo: zaterdag en zondag als blok.
- De app geeft advies over wanneer je begint, welke dag en hoe lang, en laat per fase zien wat het met je weekuren doet.

### Koppelen en overeenkomst

- Alleen ritten op **dezelfde datum** als een training worden automatisch gekoppeld. Meerdere ritten op die dag? Dan gaat de best passende voor.
- Een rit op een vrije dag in dezelfde week verschijnt als suggestie met de knop **Toch koppelen**, en onder *Losse ritten deze week*. Hij telt wel mee in je gereden uren.
- Elke rit wordt maar aan één training gekoppeld. Een koppeling kun je ongedaan maken met **Ontkoppel**.

Bij elke koppeling staat hoe goed de rit overeenkomt met de training:

| Onderdeel | Weging | Wat het meet |
|---|---|---|
| Duur | 40% | Rijtijd van de rit tegenover de geplande duur |
| Zones | 60% | Hoeveel van je trapseconden in dezelfde vermogenszones vallen als gepland (zones op basis van je FTP; freewheelen telt niet mee) |

- Geen vermogensdata in de rit? Dan telt het gemiddelde vermogen tegenover de geplande gemiddelde intensiteit.
- Geen vermogen bekend? Dan alleen de duur, met maximaal 85% score.

## Installeren

### 1. Strava API-app aanmaken

1. Ga naar <https://www.strava.com/settings/api> en maak een app aan.
2. Vul in:
   - **Application Name**: bijvoorbeeld *Alpe Plan*
   - **Category**: Training
   - **Website**: je Netlify-adres (mag je later aanpassen)
   - **Authorization Callback Domain**: alleen het domein, zonder `https://`, bijvoorbeeld `alpe-pascal.netlify.app`
3. Noteer de **Client ID** en het **Client Secret**.

### 2. Op Netlify zetten

De app gebruikt serverfuncties, dus **slepen naar Netlify Drop werkt niet**. Kies één van deze twee manieren.

**Via GitHub (aanbevolen)**
1. Zet deze map in een (privé) GitHub-repository.
2. Netlify → *Add new site* → *Import an existing project* → kies de repository.
3. Build-instellingen laat je leeg; `netlify.toml` regelt alles.

**Via de Netlify CLI**
```bash
npm install
npx netlify-cli login
npx netlify-cli init        # nieuwe site aanmaken
npx netlify-cli deploy --prod
```

### 3. Omgevingsvariabelen instellen

Netlify → je site → *Site configuration* → *Environment variables*:

| Variabele | Waarde |
|---|---|
| `STRAVA_CLIENT_ID` | Client ID uit stap 1 |
| `STRAVA_CLIENT_SECRET` | Client Secret uit stap 1 |
| `INTERVALS_API_KEY` | API-sleutel uit intervals.icu → *Settings* → *Developer Settings* (optioneel, voor de koppeling met intervals.icu en Zwift) |
| `SESSION_SECRET` | Een lange willekeurige tekst, minimaal 32 tekens. Bijvoorbeeld uit `openssl rand -hex 32` |

Deploy daarna opnieuw (*Deploys* → *Trigger deploy*), zodat de functies de variabelen zien.

### 4. intervals.icu en Zwift (optioneel)

1. Maak een gratis account op <https://intervals.icu> en zet in *Settings* je FTP gelijk aan die in Zwift.
2. Kies in *Settings* bij **Zwift** de knop *Connect* en log in met je Zwift-account.
3. Zet de API-sleutel (*Settings* → *Developer Settings*) als `INTERVALS_API_KEY` in Netlify en deploy opnieuw.

### 5. Koppelen en installeren op je telefoon

1. Open de site en klik op **Koppel Strava**. Geef toegang tot je activiteiten.
2. Op iPhone: deel-knop → *Zet op beginscherm*. Op Android: menu → *App installeren*.

## Opbouw

```
public/                  de app zelf
  index.html, app.css    interface
  plan.js                het trainingsplan (weken, sessies, coachteksten)
  season.js              daglicht, weer, binnenversies, extra dag
  logic.js               inkorten van trainingen, Strava-matching en Zwift-export
  app.js                 interface, opslag, Strava-synchronisatie
  sw.js, manifest        installeerbaar en offline bruikbaar
netlify/functions/       serverfuncties (Strava-login, ritten, opslag)
netlify/lib/session.mjs  versleutelde sessie en Strava-tokens
```

## Privacy

- Je Strava-tokens staan versleuteld in een cookie in je eigen browser, niet in een database.
- Je voortgang staat in Netlify Blobs, gekoppeld aan je Strava-account-id.
- Iedereen die de site opent moet zijn eigen Strava koppelen en ziet alleen zijn eigen gegevens. Wil je dat alleen jij de app kunt gebruiken? Laat je Strava-app dan op *single player*-modus staan (de standaard voor nieuwe Strava-apps): dan kan alleen jouw account koppelen.

## Plan aanpassen

Het schema staat in `public/plan.js` in het object `PLAN`. Per week een `wed`, `fri` en `sun` met hulpfuncties zoals `THR(90, 3, 12, 3, 94, 98)` (totaal 90 min, 3 blokken van 12 min, 3 min herstel, 94 tot 98% FTP). Verhoog na een wijziging `VERSION` in `public/sw.js`, zodat telefoons de nieuwe versie ophalen.
