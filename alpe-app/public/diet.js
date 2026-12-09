/* Eten rond de training: koolhydraten per dag, afgestemd op de training van vandaag en morgen,
   en stapelen voor de Alpe-dag. Puur rekenwerk, zonder DOM.
   Richtlijnen (ACSM / sportvoedingsconsensus), in gram per kilo lichaamsgewicht per dag:
   licht 3-5, ongeveer een uur 5-7, 1-3 uur 6-10, meer dan 4-5 uur 8-12.
   Stapelen voor een inspanning van meer dan 90 minuten: 10-12 g/kg gedurende 36-48 uur.
   Eiwit: 1,2-2,0 g/kg per dag, verdeeld over de dag. */
(function (g) {
  "use strict";

  // info: { min, hard } van een dag (minuten training en minuten boven 85% FTP)
  function level(info) {
    const m = info ? info.min : 0, h = info ? info.hard : 0;
    if (!m) return { lo: 3, hi: 4, name: "rustdag" };
    if (m <= 60 && h < 10) return { lo: 4, hi: 5, name: "lichte dag" };
    if (m <= 90) return { lo: 5, hi: 7, name: h >= 20 ? "korte harde training" : "training van een uur of anderhalf" };
    if (m <= 180) return { lo: 6, hi: 8, name: "lange training" };
    if (m <= 270) return { lo: 7, hi: 9, name: "lange rit" };
    return { lo: 8, hi: 10, name: "zeer lange rit" };
  }

  // ctx: { kg, today: {min, hard, event}, tomorrow: {min, hard, event}, loading: 0|1|2 (dagen voor de Alpe), rehearsalEve: bool }
  function day(ctx) {
    const kg = ctx.kg || 75;
    let lv = level(ctx.today), why = [];
    let lo = lv.lo, hi = lv.hi, tag = lv.name;
    if (ctx.today && ctx.today.event) {
      lo = 10; hi = 12; tag = "Alpe-dag";
      why.push("Ontbijt 3 uur voor de start: 2 tot 3 g per kilo (" + r10(kg * 2) + " tot " + r10(kg * 3) + " g), bijvoorbeeld witte bolletjes met jam, rijstpap of havermout met honing. Weinig vezels en vet.");
      why.push("Op de fiets 80 tot 90 g per uur; tussen de klimmen iets hartigs (bouillon, een broodje) tegen de zoetigheid.");
      why.push("Na afloop: herstelmaaltijd met koolhydraten en eiwit, en ruim drinken met zout.");
    } else if (ctx.afterEvent) {
      lo = 5; hi = 7; tag = "herstel na de Alpe";
      why.push("De dag na de Alpe: gewoon goed en ruim eten, met extra eiwit en vocht. Je spieren herstellen nog een paar dagen; niet lijnen deze week.");
    } else if (ctx.loading) {
      lo = 8; hi = 10; tag = "stapelen";
      why.push((ctx.loading === 2 ? "Dag 1" : "Dag 2") + " van stapelen. De richtlijn is 10 tot 12 g per kilo; voor de meeste amateurs is 8 tot 10 g haalbaar zonder maagklachten.");
      why.push("Kies makkelijk verteerbaar: witte pasta, witte rijst, wit brood, aardappels zonder schil, pannenkoeken, sap, ontbijtkoek. Minder vezels, vet en rauwkost, zodat je maag rustig blijft.");
      why.push("Verdeel over 5 tot 6 eetmomenten en drink er goed bij: per gram opgeslagen koolhydraat houd je ook vocht vast. Een kilo zwaarder op de weegschaal is normaal.");
      if (ctx.loading === 1) why.push("Avondeten vroeg (voor 19:00) en vertrouwd: niets nieuws proberen.");
    } else {
      // Morgen bepaalt vandaag mee: wie morgen lang of hard rijdt, vult vandaag aan.
      const tm = ctx.tomorrow || { min: 0, hard: 0 };
      if (ctx.rehearsalEve) {
        lo = Math.max(lo, 7); hi = Math.max(hi, 9); tag = "licht stapelen";
        why.push("Morgen de generale repetitie: oefen hier een lichte versie van het stapelen voor juni (7 tot 9 g per kilo). Let op hoe je maag reageert.");
      } else if (tm.min >= 180) {
        lo = Math.max(lo, 6); hi = Math.max(hi, 7); tag += ", morgen lang";
        why.push("Morgen een lange rit (" + fmtH(tm.min) + "): vul vandaag je voorraad aan. Volledig stapelen is niet nodig, gewoon een extra portie koolhydraten bij het avondeten.");
      } else if (tm.hard >= 20) {
        lo = Math.max(lo, 5); hi = Math.max(hi, 6); tag += ", morgen hard";
        why.push("Morgen je harde training: zorg vandaag voor een normale, koolhydraatrijke avondmaaltijd. Niet lijnen vandaag.");
      }
      if (!ctx.today || !ctx.today.min) {
        if (!why.length) why.push("Rustdag: minder koolhydraten nodig. Eet vooral groente, eiwit en volkoren producten." + (ctx.taper ? " In de laatste weken voor de Alpe niet lijnen." : " Als je wilt afvallen, doe dat op dit soort dagen, met een klein tekort."));
      } else if (ctx.today.min >= 120) {
        why.push("Herstel: binnen een uur na de rit 1 g koolhydraten per kilo (" + r10(kg) + " g) met 20 tot 30 g eiwit, en daarna een gewone maaltijd.");
      } else if (ctx.today.hard >= 20) {
        why.push("Harde training: niet nuchter rijden. Eet 2 tot 3 uur vooraf iets koolhydraatrijks, en na afloop een maaltijd met koolhydraten en eiwit.");
      } else {
        why.push("Rustige training: gewoon eten. Een rustige rit van een uur kan ook zonder veel koolhydraten vooraf.");
      }
    }
    const mid = (lo + hi) / 2;
    return {
      tag: tag, lo: lo, hi: hi, gLo: r10(kg * lo), gHi: r10(kg * hi), g: r10(kg * mid),
      protein: r10(kg * 1.6), why: why,
      meals: split(r10(kg * mid))
    };
  }
  // Verdeling over de dag: ontbijt, lunch, avond, tussendoor (wat je op de fiets eet telt mee als tussendoor).
  function split(g) { return { ontbijt: r10(g * 0.25), lunch: r10(g * 0.25), avond: r10(g * 0.3), tussendoor: r10(g * 0.2) }; }
  function r10(x) { return Math.round(x / 10) * 10; }
  function fmtH(m) { return Math.floor(m / 60) + ":" + String(Math.round(m % 60)).padStart(2, "0"); }

  // Wat is 100 g koolhydraten? Afgeronde waarden.
  const PER100 = "100 g koolhydraten is ongeveer 140 g droge pasta of rijst, 7 sneetjes brood, 4 bananen of 1 liter appelsap.";

  g.AlpeDiet = { level, day, PER100 };
})(typeof window !== "undefined" ? window : globalThis);
