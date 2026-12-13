/* Motivatie en aanmoediging per training, naar de mentale lessen van Nils van der Poel
   ("How to skate a 10k"): motivatie is op te maken, saai is een probleem dat je oplost,
   onderhandel met jezelf over uren, herhaling haalt de spanning weg, en spreek af wat
   je supporters roepen als het zwaar wordt.
   pep(e, wk, eventMs) geeft { card, start, mid, end }: een coachregel voor in de app en
   drie korte berichten die via intervals.icu in Zwift en op de Garmin verschijnen. */
(function (g) {
  "use strict";
  const DAY = 86400000;

  function mins(w) { return w.steps.reduce(function (a, s) { return a + s[0]; }, 0); }
  // Vaste maar wisselende keuze per training, zodat dezelfde training altijd dezelfde tekst houdt.
  function pick(list, seed) {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    return list[h % list.length];
  }
  function hard(w) { return w.steps.some(function (s) { return s[1] != null && s[1] >= 85 && !/^(Openen|Prikkel)/.test(s[3]); }); }

  function countdown(days) {
    if (days <= 0) return "";
    if (days <= 14) return "Nog " + days + " dagen tot de Alpe.";
    return "Nog " + Math.round(days / 7) + " weken tot de Alpe.";
  }

  function pep(e, wk, eventMs) {
    const w = e.w, n = wk ? wk.n : 0, min = mins(w), seed = e.id || String(e.date);
    const days = Math.round((eventMs - e.date) / DAY);
    const indoor = !!(e.place && (e.place.where === "zwift" || e.place.where === "binnen")) || !!w.indoor;
    const cd = countdown(days);
    let card, start, mid, end;

    if (w.kind === "event") {
      return {
        card: "Bij klim vier of vijf ga je twijfelen. Dat hoort erbij: Van der Poel twijfelde bij elke 10 km met tien rondes te gaan. Denk aan de zinnen die je met je supporters hebt afgesproken, rij je eigen tempo en eet op elke afdaling. Je hebt dit een half jaar geoefend.",
        start: "", mid: "", end: ""
      };
    }

    if (w.kind === "test") {
      card = "Rond minuut 12 vraagt je hoofd waarom je dit doet. Normaal. Verdeel rustig, en geef pas in de laatste 5 minuten alles. Het getal is geen oordeel over jou, het is alleen de maat voor je volgende blok.";
      start = "FTP-test vandaag. Rustig opwarmen, je hebt alles al gedaan wat nodig is.";
      mid = "Twijfel hoort erbij. Blijf rustig ademen en hou het vermogen gelijk.";
      end = "Test gedaan. Vul je 20-minutenwaarde in de app in, dan schuift alles mee.";
    } else if (w.kind === "herstel") {
      card = wk && wk.rec
        ? "Herstelweek. Hier word je sterker, niet tijdens de blokken. Gebruik de tijd die overblijft voor thuis of iets leuks: Van der Poel zegt dat juist het leven naast de sport hem door de zware weken hielp."
        : pick([
          "Rustig is hier de opdracht. Wie herstel overslaat, betaalt het woensdag terug.",
          "Alleen bloed laten stromen. Voelt het te makkelijk, dan doe je het goed.",
          "Een makkelijke dag is ook training. Je lichaam bouwt nu op wat je eerder deze week hebt gedaan."
        ], seed);
      start = "Herstel vandaag. Klein verzet, geen tempo.";
      mid = "Lekker zo. Makkelijk blijven.";
      end = "Klaar. Goed hersteld is half getraind.";
    } else if (hard(w)) {
      card = pick([
        "Rij het eerste blok zoals je het laatste wilt kunnen rijden. Zo leerde Van der Poel hoe hard hij kon beginnen en toch sterk eindigen.",
        "Deze woensdag ken je inmiddels. Hoe vaker je hem rijdt, hoe minder spanning vooraf. Vertrouw op wat je al gedaan hebt.",
        "Zwaar mag, forceren niet. Zakt je vermogen weg, dan geldt de stopregel. Stoppen op het juiste moment is slim trainen, geen opgeven.",
        "Dit is het blok waar de Alpe-klimmen van worden gemaakt. Ademen, cadans houden en per blok denken, niet aan het geheel."
      ], seed);
      start = pick([
        "Woensdag, kwaliteitsdag. Eén blok tegelijk.",
        "Je kent deze training. Rustig beginnen, sterk eindigen.",
        "Vandaag het harde werk. Daarna mag het weer rustig."
      ], seed);
      mid = pick([
        "Halverwege de training. Je ligt op schema. Drinken.",
        "Goed bezig. Hou het gelijk, niet sneller.",
        "Dit voelt zwaar omdat het werkt. Volgend blok, zelfde aanpak."
      ], seed + "m");
      end = pick([
        "Blokken gedaan. Dat is weer een woensdag in de pocket.",
        "Klaar met het zware werk. Rustig uitrijden en direct eten.",
        "Sterk gereden. Dit telt allemaal mee voor 3 juni."
      ], seed + "e");
    } else if (min >= 150) {
      // Lange duurrit: onderhandelen en belonen zoals Van der Poel.
      card = pick([
        "Onderhandel met jezelf. Bepaal vooraf wat je zeker wilt doen, en koop daarna elk extra uur af met een beloning: een koffiestop, iets lekkers in je achterzak, een mooie route. Van der Poel deed het met snoep.",
        "Plan je beloning vooraf: halverwege koffie of iets lekkers. Een lange rit is mentaal zwaarder dan fysiek, en een vaste stop maakt hem kort.",
        "Rij de eerste uren bewust rustiger dan je zin hebt. Wie aan het eind nog tempo heeft, heeft het goed gedaan. Kies een route die je leuk vindt, of rij met iemand mee."
      ], seed);
      start = "Lange rit. Eerste uur is inrijden. Eten vanaf minuut 20.";
      mid = pick([
        "Halverwege. Tijd voor je beloning: koffie, iets lekkers of even stoppen.",
        "Halverwege de rit. Eten, drinken, en dan nog één stuk.",
        "Dit is het moment waarop het saai wordt. Onderhandel: nog een uur, dan een beloning."
      ], seed + "m");
      end = pick([
        "Laatste stuk. Dit is precies klim zes: blijven trappen als je hoofd wil stoppen.",
        "Bijna thuis. Elke lange zondag is een klim dichter bij de Alpe.",
        "Laatste kwartier. Rustig binnenrijden en meteen eten."
      ], seed + "e");
    } else {
      card = indoor ? pick([
        "Binnen? Maak het jezelf makkelijk: een route of muziek die je leuk vindt, ventilator aan, bidons klaar. Van der Poel zag een saaie training als een probleem om op te lossen, niet als iets om te verduren.",
        "Op de rollerbank telt elke minuut zone 2 mee. Zet iets op wat je leuk vindt en laat ERG het werk doen.",
        "Kort en binnen: zie het als een investering, niet als een straf. Over een paar weken rijd je dit weer buiten."
      ], seed) : pick([
        "Zone 2 voelt makkelijk. Dat is de bedoeling. Hier bouw je de motor voor zes keer de Alpe.",
        "Geniet van buiten zijn. Rij een route die je leuk vindt, dan rij je hem ook graag nog eens.",
        "Rustig tempo, praten moet kunnen. Geduld is hier je sterkste wapen."
      ], seed);
      start = indoor ? "Rustig erin. Zone 2, niets bewijzen vandaag." : "Lekker buiten. Rustig tempo, genieten.";
      mid = "Halverwege. Mooi constant. Drink een slok.";
      end = "Goed gedaan. Weer een bouwsteen erbij.";
    }

    // Laatste weken: aanmoediging afspreken, en de aftelling.
    if (n >= 26 && n <= 29 && (e.day === "sun" || w.kind === "test") && w.kind !== "herstel") {
      card += " Tip voor juni: spreek nu met je supporters af wat ze bij klim vier en vijf roepen. Van der Poel vertelde zijn coach precies welke zinnen hij wilde horen.";
    }
    if (cd && start) start = cd + " " + start;
    return { card: card, start: start, mid: mid, end: end };
  }

  g.AlpeMotivate = { pep: pep };
})(typeof window !== "undefined" ? window : globalThis);
