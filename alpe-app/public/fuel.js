/* Voeding per training: verbruik, koolhydraten per uur, drinken en een praktisch voorbeeld.
   Puur rekenwerk, zonder DOM. Richtlijnen:
   - Onder een uur: niets nodig, alleen drinken.
   - 1 tot 2 uur rustig: 30 tot 45 g per uur volstaat; meer geeft vooral maagklachten.
   - Langer of harder: 60 tot 90 g per uur; boven 90 g is voor amateurs niet bewezen nuttig.
   - Darmtraining: in het plan bouw je op de lange rit op van 60 naar 80 tot 90 g per uur. */
(function (g) {
  "use strict";
  const P = g.AlpePlan;

  // Aandeel koolhydraten in de verbranding, naar intensiteit (% FTP). Benadering op basis van gangbare waarden.
  function carbShare(pct) {
    const pts = [[45, 0.40], [55, 0.48], [65, 0.55], [75, 0.65], [85, 0.75], [95, 0.85], [105, 0.92], [120, 0.96]];
    if (pct <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (pct <= pts[i][0]) {
      const a = pts[i - 1], b = pts[i];
      return a[1] + (b[1] - a[1]) * (pct - a[0]) / (b[0] - a[0]);
    }
    return 0.96;
  }

  // Verbruik: 1 kJ arbeid op de fiets kost ongeveer 1 kcal (rendement van zo'n 24%).
  function burn(w, ftp) {
    let kj = 0, carbs = 0, min = 0, hard = 0;
    w.steps.forEach(function (s) {
      const pct = s[1] == null ? 105 : (s[1] + s[2]) / 2;
      const k = s[0] * 60 * ftp * pct / 100 / 1000;
      kj += k; carbs += k * carbShare(pct) / 4; min += s[0];
      if (pct >= 85) hard += s[0];
    });
    return { kcal: Math.round(kj), carbs: Math.round(carbs), min: min, hard: hard };
  }

  // Doel voor de lange rit volgens de darmtraining in het plan
  function gutTarget(week) { return week < 9 ? 45 : week < 17 ? 60 : week < 25 ? 70 : 80; }

  // opts: { ftp, kg, week, day, where: 'binnen'|'zwift'|'buiten', tmax (°C, optioneel), event }
  function plan(w, opts) {
    const b = burn(w, opts.ftp);
    const min = w.fixedMin || b.min, h = min / 60;
    const hardShare = b.min ? b.hard / b.min : 0;
    const indoor = opts.where === "binnen" || opts.where === "zwift";
    let lo, hi, why;
    if (w.kind === "event") { lo = 80; hi = 90; why = "de Alpe-dag zelf: wat je in de lange ritten hebt geoefend"; }
    else if (min < 60) { lo = 0; hi = 0; why = "korter dan een uur: je voorraad is genoeg"; }
    else if (min <= 90) {
      if (hardShare >= 0.2) { lo = 30; hi = 30; why = "korte training met blokken: een beetje suiker houdt de kwaliteit hoog"; }
      else { lo = 0; hi = 30; why = "korte rustige rit: eten mag, hoeft niet"; }
    } else if (min <= 150) {
      if (hardShare >= 0.2) { lo = 45; hi = 60; why = "langer dan 1,5 uur met blokken"; }
      else { lo = 30; hi = 45; why = "1,5 tot 2,5 uur rustig: meer dan 45 g per uur geeft vooral maagklachten"; }
    } else {
      const t = gutTarget(opts.week || 0);
      lo = Math.max(45, t - 10); hi = t;
      why = "lange rit: dit is ook darmtraining voor juni (doel deze fase " + t + " g per uur)";
    }
    // Wat je eet in de eerste 20 minuten telt niet: eten begint na minuut 20.
    const eatH = Math.max(0, (min - 20) / 60);
    // Kou: je lichaam verbruikt iets meer om warm te blijven; eet dan aan de bovenkant van de bandbreedte.
    const tAir = indoor ? 22 : (opts.tfeel != null ? opts.tfeel : opts.tmax != null ? opts.tmax : 15);
    if (!indoor && tAir < 5 && lo > 0) lo = hi;
    const optional = lo === 0 && hi > 0;   // eten mag, hoeft niet
    const gPerH = optional ? 0 : Math.round((lo + hi) / 2 / 5) * 5;
    const total = optional ? 30 : Math.round(gPerH * eatH / 5) * 5;

    // Drinken: zweetverlies hangt af van temperatuur, intensiteit en lichaamsgewicht.
    // Basis voor 75 kg bij matige inspanning; binnen telt als warm (geen rijwind). Maximaal ongeveer 1 liter per uur opneembaar.
    const kg = opts.kg || 75;
    const t = tAir;
    const base = t < 5 ? 400 : t < 10 ? 500 : t < 15 ? 600 : t < 20 ? 700 : t < 25 ? 850 : 1000;
    const avgPct = b.min ? (function () { let a = 0; w.steps.forEach(function (s) { a += (s[1] == null ? 105 : (s[1] + s[2]) / 2) * s[0]; }); return a / b.min; })() : 65;
    const mlH = Math.max(300, Math.min(1100, base * (kg / 75) * (0.75 + 0.35 * avgPct / 100)));
    const mlLo = Math.round(mlH * 0.85 / 50) * 50, mlHi = Math.round(mlH * 1.15 / 50) * 50;
    const ml = Math.round(mlH * h / 50) * 50;
    // Zout: bij warmte, binnen of lange ritten verlies je veel natrium.
    const naH = (t >= 25 || indoor) ? [500, 800] : (min >= 120 || t >= 18) ? [300, 600] : null;
    // Kou: je lichaam verbruikt iets meer om warm te blijven; eet dan aan de bovenkant.
    const bidons = Math.max(min >= 45 ? 1 : 0, Math.ceil(ml / 500));

    // Praktisch: sportdrank (30 g per bidon van 500 ml), aangevuld met gels (25 g) of repen (40 g).
    // Lange ritten: per uur, want zoveel bidons neem je niet mee; je vult onderweg bij.
    const perHour = min > 150 || w.kind === "event";
    function mix(gTot, nBidons) {
      const out = [];
      if (gTot <= 0) { out.push(nBidons + (nBidons === 1 ? " bidon" : " bidons") + " water" + (indoor && min >= 60 ? " met elektrolyten" : "")); return out; }
      const drinkB = Math.min(nBidons, Math.round(gTot / 30));
      const left = gTot - drinkB * 30;
      if (drinkB) out.push(fmtN(drinkB) + (drinkB === 1 ? " bidon" : " bidons") + " sportdrank (30 g per bidon)");
      if (nBidons - drinkB > 0) out.push(fmtN(nBidons - drinkB) + (nBidons - drinkB === 1 ? " bidon" : " bidons") + " water" + (indoor ? " met elektrolyten" : ""));
      if (left >= 10) {
        if (indoor || left < 40) { const n = Math.max(1, Math.round(left / 25)); out.push(n + (n === 1 ? " gel" : " gels") + " (25 g per gel)"); }
        else {
          const bars = Math.floor(left / 40), rest = left - bars * 40;
          if (bars) out.push(bars + (bars === 1 ? " reep" : " repen") + " (40 g per reep)");
          if (rest >= 10) out.push(Math.max(1, Math.round(rest / 25)) + " gel (25 g)");
        }
      }
      return out;
    }
    function fmtN(x) { return String(x).replace(".", ","); }
    let items;
    if (perHour) {
      const bh = Math.max(1, Math.round((mlLo + mlHi) / 2 / 250) / 2); // halve bidons per uur
      items = mix(gPerH, bh).map(function (t) { return t + " per uur"; });
    } else items = mix(total, bidons);
    if (optional) items[0] = items[0].replace("sportdrank", "sportdrank of water");

    const tips = [];
    if (perHour && w.kind !== "event") tips.push("In totaal ongeveer " + bidons + " bidons: neem er 2 mee en plan een stop om bij te vullen, bijvoorbeeld halverwege bij een tankstation of café.");
    if (w.kind === "event") tips.push("Per klim met afdaling (ongeveer 1:45): zo'n " + Math.round(gPerH * 1.75 / 5) * 5 + " g koolhydraten en 1 tot 1,5 liter drinken. Vul in Bourg-d'Oisans bij en eet op de afdaling als het veilig kan, of beneden.");
    if (total > 0 && !optional) tips.push("Begin na 20 minuten en eet of drink daarna elke 20 minuten een beetje (" + Math.round(gPerH / 3) + " g per keer).");
    if (b.hard >= 20 || min >= 150) {
      const pre = min >= 180 ? 2 : 1;
      tips.push("Vooraf: 2 tot 3 uur voor de start " + pre + " tot " + (pre + 1) + " g koolhydraten per kilo, voor jou " + Math.round(kg * pre / 10) * 10 + " tot " + Math.round(kg * (pre + 1) / 10) * 10 + " g. Bijvoorbeeld havermout met banaan en honing, of brood met jam.");
    }
    if (min >= 120 || b.hard >= 30) tips.push("Daarna: binnen een uur ongeveer 1 g koolhydraten per kilo (" + Math.round(kg / 5) * 5 + " g) en 0,3 g eiwit per kilo (" + Math.round(kg * 0.3) + " g), bijvoorbeeld kwark met muesli en fruit.");
    if (naH) tips.push("Zout: " + naH[0] + " tot " + naH[1] + " mg natrium per uur via elektrolyttabletten of sportdrank" + (t >= 25 ? "; bij deze warmte aan de bovenkant." : "."));
    if (indoor) tips.push("Binnen: ventilator vol aan. Je zweet meer dan buiten, daarom ligt het drinken hoger.");
    else if (t < 5) tips.push("Kou (" + Math.round(t) + "°): je verbruikt iets meer om warm te blijven, eet daarom aan de bovenkant. Warm water of thee in de bidon, repen in een binnenzak zodat ze niet hard worden. Je hebt minder dorst, maar drink toch.");
    else if (t >= 25) tips.push("Warmte (" + Math.round(t) + "°): drink vóór je dorst krijgt, en weeg jezelf voor en na: elke kilo verlies is ongeveer een liter die je had moeten drinken.");

    return { temp: Math.round(t), kg: kg, mlH: Math.round(mlH / 50) * 50, optional: optional, perHour: perHour, event: w.kind === "event", kcal: b.kcal, carbsBurn: b.carbs, min: min, gLo: lo, gHi: hi, gPerH: gPerH, total: total, ml: ml, mlLo: mlLo, mlHi: mlHi, bidons: bidons, items: items, tips: tips, why: why };
  }

  g.AlpeFuel = { carbShare, burn, plan, gutTarget };
})(typeof window !== "undefined" ? window : globalThis);
