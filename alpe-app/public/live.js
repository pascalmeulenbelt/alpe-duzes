/* Live-coach: leest hartslag, vermogen en cadans via Bluetooth (Chrome op laptop of Android),
   volgt de training van vandaag blok voor blok en zegt het als je afwijkt.
   De coachregels staan los van de interface (AlpeCoach), zodat ze zonder sensoren te testen zijn. */
(function (g) {
  "use strict";

  // ---------- coachregels ----------
  // plan: [{ min, lo, hi, name, sub, pLo, pHi, hr: {lo, hi, band}, work, measure }]
  function Coach(plan, opts) {
    this.plan = plan; this.opts = opts || {};
    this.ends = []; let t = 0;
    plan.forEach((s) => { t += s.min * 60; this.ends.push(t); });
    this.total = t;
    this.last = {}; this.low = 0; this.hrHigh = 0; this.cadLow = 0; this.over = 0; this.hrHighZ2 = 0;
    this.stepIdx = -1; this.mHr = []; this.stopped = false;
    this.blocks = plan.map(() => ({ pSum: 0, hSum: 0, n: 0, hn: 0 }));
  }
  Coach.prototype.stepAt = function (sec) {
    for (let i = 0; i < this.ends.length; i++) if (sec < this.ends[i]) return i;
    return -1;
  };
  // Eén tik per seconde. d: { sec, p10 (vermogen 10 s), hr, cad }. Geeft berichten terug: [{ text, level, speak }]
  Coach.prototype.tick = function (d) {
    const out = [], i = this.stepAt(d.sec);
    const say = (key, text, level, cool) => {
      const t = this.last[key];
      if (t != null && d.sec - t < (cool || 60)) return;
      this.last[key] = d.sec; out.push({ text: text, level: level || "info", speak: true });
    };
    if (i < 0) {
      if (!this.done) { this.done = true; out.push({ text: "Training klaar. Goed gedaan. Rij nog even los en vergeet niet te drinken.", level: "ok", speak: true }); }
      return out;
    }
    const s = this.plan[i], into = d.sec - (i ? this.ends[i - 1] : 0), left = this.ends[i] - d.sec;
    const b = this.blocks[i];
    if (d.p10 != null) { b.pSum += d.p10; b.n++; }
    if (d.hr) { b.hSum += d.hr; b.hn++; }

    // Nieuw blok: zeg wat er komt
    if (i !== this.stepIdx) {
      if (this.stepIdx >= 0 && this.plan[this.stepIdx].measure === 2 && this.mHr.length > 60) {
        const avg = Math.round(this.mHr.reduce((a, x) => a + x, 0) / this.mHr.length);
        const ref = this.opts.measureRef;
        out.push({ text: "Meetblok klaar: gemiddeld " + avg + " slagen bij " + this.plan[this.stepIdx].pLo + " watt." + (ref ? (Math.abs(avg - ref) >= 8 ? (avg > ref ? " Dat is veel hoger dan je normale " + ref + ". Houd het vandaag rustig als je je niet lekker voelt." : " Dat is veel lager dan je normale " + ref + ". Fris? Mooi. Zware benen? Dan rustig aan.") : " Normaal, rond je gemiddelde van " + ref + ".") : ""), level: "info", speak: true });
      }
      this.stepIdx = i; this.low = 0; this.hrHigh = 0; this.cadLow = 0; this.over = 0; this.hrHighZ2 = 0; this.mHr = [];
      out.push({ text: "Nu: " + s.name + ", " + fmtMin(s.min) + (s.pLo != null ? ", " + (s.pLo === s.pHi ? s.pLo : s.pLo + " tot " + s.pHi) + " watt" : ", maximaal") + (s.hr ? ", hartslag " + (s.hr.lo ? s.hr.lo + " tot " + s.hr.hi : "onder " + s.hr.hi) : "") + ".", level: "step", speak: true });
    }
    if (left === 10 && this.plan[i + 1]) out.push({ text: "Over 10 seconden: " + this.plan[i + 1].name + (this.plan[i + 1].pLo != null ? ", " + this.plan[i + 1].pLo + (this.plan[i + 1].pHi !== this.plan[i + 1].pLo ? " tot " + this.plan[i + 1].pHi : "") + " watt" : "") + ".", level: "step", speak: true });
    if (s.measure === 2 && d.hr && into >= 60) this.mHr.push(d.hr);
    if (s.pLo == null || this.stopped) return out;

    // Vermogen: te hoog (vooral bij rustige blokken) of te laag (stopregel bij werkblokken)
    if (d.p10 != null && into >= 20) {
      if (d.p10 > s.pHi * 1.06 + 3) { this.over++; if (this.over >= 20) say("over", s.work ? "Je zit " + Math.round(d.p10 - s.pHi) + " watt boven je blok. Rustiger, anders betaal je het in het volgende blok." : "Te hard voor dit blok: " + Math.round(d.p10) + " watt. Terug naar " + s.pLo + " tot " + s.pHi + ".", "let", 75); }
      else this.over = 0;
      if (s.work) {
        const floor = Math.round(s.pLo * 0.97);
        if (d.p10 < floor) {
          this.low++;
          if (this.low === 25) say("low1", "Je zakt onder de " + floor + " watt. Probeer terug te komen naar " + s.pLo + ".", "let", 30);
          if (this.low >= 60) { this.stopped = true; out.push({ text: "Stopregel. Je haalt je vermogen al een minuut niet meer. Stop met de blokken, rij rustig uit en neem morgen rust. Dat is slim trainen, geen falen.", level: "stop", speak: true }); }
        } else this.low = Math.max(0, this.low - 2);
      }
    }
    // Hartslag
    if (d.hr && s.hr && into >= (s.work ? 150 : 90)) {
      if (!s.work && d.hr > s.hr.hi + 2) { this.hrHighZ2++; if (this.hrHighZ2 >= 45) say("hrz2", "Hartslag " + d.hr + ", boven de " + s.hr.hi + " voor " + s.hr.band + ". Zet ERG in Zwift vijf procent lager of trap rustiger. Drink wat.", "let", 120); }
      else this.hrHighZ2 = 0;
      if (s.work && d.hr > s.hr.hi + 4) { this.hrHigh++; if (this.hrHigh >= 45) say("hrw", "Hartslag " + d.hr + ", hoger dan verwacht voor dit blok. Hou het vermogen vast als het gaat, maar forceer niet. Bij zakkend vermogen geldt de stopregel.", "let", 150); }
      else this.hrHigh = 0;
    }
    // Cadans: in ERG wordt het bij lage cadans steeds zwaarder
    if (d.cad != null && d.cad > 0 && into >= 30 && s.work) {
      if (d.cad < 70) { this.cadLow++; if (this.cadLow >= 20) say("cad", "Cadans " + Math.round(d.cad) + ". Trap rond, mik op 85 tot 90. In ERG wordt het bij lage cadans alleen maar zwaarder.", "let", 120); }
      else this.cadLow = 0;
    }
    // Aanmoediging halverwege een werkblok als alles klopt
    if (s.work && s.min >= 8 && Math.abs(into - s.min * 30) < 1 && d.p10 != null && d.p10 >= s.pLo * 0.97 && d.p10 <= s.pHi * 1.06) say("half" + i, "Halverwege dit blok. Strak gereden, zo doorgaan.", "ok", 600);
    return out;
  };
  Coach.prototype.summary = function () {
    return this.plan.map((s, i) => {
      const b = this.blocks[i];
      return { name: s.name, min: s.min, pLo: s.pLo, pHi: s.pHi, hr: s.hr, avgP: b.n ? Math.round(b.pSum / b.n) : null, avgHr: b.hn ? Math.round(b.hSum / b.hn) : null };
    });
  };
  function fmtMin(m) { return m >= 60 ? Math.floor(m / 60) + " uur" + (m % 60 ? " " + m % 60 + " minuten" : "") : m + " minuten"; }

  // ---------- Bluetooth ----------
  const BT = typeof navigator !== "undefined" && navigator.bluetooth ? navigator.bluetooth : null;
  function parseHr(v) { const f = v.getUint8(0); return f & 1 ? v.getUint16(1, true) : v.getUint8(1); }
  // Cycling Power Measurement (0x2A63): vermogen, en cadans uit crank-omwentelingen als die er zijn
  function makeCps(onData) {
    let lastRev = null, lastT = null, lastCad = 0, lastCadAt = 0;
    return function (v) {
      const f = v.getUint16(0, true); let o = 2;
      const p = v.getInt16(o, true); o += 2;
      if (f & 0x01) o += 1; if (f & 0x04) o += 2; if (f & 0x10) o += 6;
      let cad = null;
      if (f & 0x20) {
        const rev = v.getUint16(o, true), t = v.getUint16(o + 2, true);
        if (lastRev != null && t !== lastT) {
          const dr = (rev - lastRev + 65536) % 65536, dt = ((t - lastT + 65536) % 65536) / 1024;
          if (dt > 0 && dr < 10) { lastCad = dr / dt * 60; lastCadAt = Date.now(); }
        }
        lastRev = rev; lastT = t;
        cad = Date.now() - lastCadAt < 3000 ? lastCad : 0;
      }
      onData({ p: p, cad: cad });
    };
  }
  // FTMS Indoor Bike Data (0x2AD2): cadans en vermogen
  function parseFtms(v) {
    const f = v.getUint16(0, true); let o = 2, cad = null, p = null;
    if (!(f & 0x01)) o += 2;          // momentane snelheid
    if (f & 0x02) o += 2;             // gemiddelde snelheid
    if (f & 0x04) { cad = v.getUint16(o, true) / 2; o += 2; }
    if (f & 0x08) o += 2;             // gemiddelde cadans
    if (f & 0x10) o += 3;             // afstand
    if (f & 0x20) o += 2;             // weerstand
    if (f & 0x40) { p = v.getInt16(o, true); o += 2; }
    return { p: p, cad: cad };
  }
  async function connectHr(onHr, onDisc) {
    const dev = await BT.requestDevice({ filters: [{ services: ["heart_rate"] }] });
    dev.addEventListener("gattserverdisconnected", onDisc);
    const srv = await dev.gatt.connect();
    const ch = await (await srv.getPrimaryService("heart_rate")).getCharacteristic("heart_rate_measurement");
    ch.addEventListener("characteristicvaluechanged", (e) => onHr(parseHr(e.target.value)));
    await ch.startNotifications();
    return dev;
  }
  async function connectPower(onData, onDisc) {
    const dev = await BT.requestDevice({ filters: [{ services: ["cycling_power"] }, { services: [0x1826] }], optionalServices: ["cycling_power", 0x1826] });
    dev.addEventListener("gattserverdisconnected", onDisc);
    const srv = await dev.gatt.connect();
    try {
      const ch = await (await srv.getPrimaryService("cycling_power")).getCharacteristic("cycling_power_measurement");
      const h = makeCps(onData);
      ch.addEventListener("characteristicvaluechanged", (e) => h(e.target.value));
      await ch.startNotifications();
    } catch (e) {
      const ch = await (await srv.getPrimaryService(0x1826)).getCharacteristic(0x2AD2);
      ch.addEventListener("characteristicvaluechanged", (ev) => onData(parseFtms(ev.target.value)));
      await ch.startNotifications();
    }
    return dev;
  }

  g.AlpeCoach = { Coach: Coach, parseHr: parseHr, parseFtms: parseFtms, makeCps: makeCps, connectHr: connectHr, connectPower: connectPower, hasBluetooth: !!BT };
})(typeof window !== "undefined" ? window : globalThis);
