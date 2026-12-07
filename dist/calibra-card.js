/*
 * Calibra Card
 * https://github.com/JanJoh/calibra-card
 *
 * A Lovelace card for a Thermia Calibra / Diplomat Inverter ground source heat pump read
 * through the thermiagenesis integration: borehole, compressor, the diverting valve between
 * the radiator circuit and the TWC tank, and a separate water heater in series after the tank.
 *
 * MIT License
 */

const CARD_VERSION = "0.10.0";

// Entity defaults: the thermiagenesis entity ids. Anything else (power meter, price, the
// valve, the water heater) is site specific and only shown when configured.
const TG = "diplomat_inverter_duo";
const DEFAULT_ENTITIES = {
  outdoor: `sensor.${TG}_outdoor_temperature`,
  demand: `sensor.${TG}_first_prioritised_demand`,
  compressor_running: `binary_sensor.${TG}_compressor_control_signal`,
  compressor_pct: `sensor.${TG}_compressor_speed_percent`,
  compressor_rpm: `sensor.${TG}_compressor_speed_rpm`,
  gear: `sensor.${TG}_compressor_current_gear`,
  gears_available: `sensor.${TG}_compressor_available_gears`,
  gear_max_heat: `number.${TG}_maximum_allowed_gear_in_heating`,
  gear_max_tap: `number.${TG}_maximum_allowed_gear_in_tap_water`,
  gear_min_tap: `number.${TG}_minimum_allowed_gear_in_tap_water`,
  compressor_blocked: `sensor.${TG}_compressor_temporarily_blocked`,
  brine_in: `sensor.${TG}_brine_in_temperature`,
  brine_out: `sensor.${TG}_brine_out_temperature`,
  brine_pump: `sensor.${TG}_brine_circulation_pump_speed`,
  condenser_pump: `sensor.${TG}_condenser_circulation_pump_speed`,
  condenser_in: `sensor.${TG}_condenser_in_temperature`,
  condenser_out: `sensor.${TG}_condenser_out_temperature`,
  tank_top: `sensor.${TG}_tap_water_top_temperature`,
  tank_bottom: `sensor.${TG}_tap_water_lower_temperature`,
  tap_start: `number.${TG}_start_temperature_tap_water`,
  tap_stop: `number.${TG}_stop_temperature_tap_water`,
  heating_season_active: `binary_sensor.${TG}_heating_season_active`,
  heating_season_stop: `number.${TG}_heating_season_stop_temperature`,
  integral: `sensor.${TG}_heating_season_integral_value`,
  alarm: `binary_sensor.${TG}_sum_alarm`,
  high_pressure: `sensor.${TG}_high_pressure_side`,
  low_pressure: `sensor.${TG}_low_pressure_side`,
  bubble_point: `sensor.${TG}_bubble_point`,
  dew_point: `sensor.${TG}_dew_point`,
  compressor_hours: `sensor.${TG}_compressor_operating_hours`,
  tap_water_hours: `sensor.${TG}_tap_water_operating_hours`,
  gear_min_heat: `number.${TG}_minimum_allowed_gear_in_heating`,
  phase_alarm: `binary_sensor.${TG}_power_input_phase_detection_alarm`,
  // thermiagenesis 1.1 and later. All of these are disabled by default there, and each is
  // only drawn when its entity exists. Power and energy are the pump's own estimate; no
  // electric meter module is needed.
  heat_output: `sensor.${TG}_heat_output_power`,
  consumed_power: `sensor.${TG}_consumed_electrical_power`,
  cop_day: `sensor.${TG}_reported_cop`,
  source_energy: `sensor.${TG}_energy_from_natural_source`,
  supply_setpoint: `sensor.${TG}_system_supply_line_calculated_set_point`,
  superheat: `sensor.${TG}_superheat_temperature`,
  subcooling: `sensor.${TG}_sub_cooling_temperature`,
  // The heat curve: seven outdoor temperatures and the supply set point at each. Disabled by
  // default in thermiagenesis too. The radiator box opens the curve only when they exist.
  curve_x: [1, 2, 3, 4, 5, 6, 7].map((i) => `sensor.${TG}_heat_curve_x_coordinate_${i}`),
  curve_y: [1, 2, 3, 4, 5, 6, 7].map((i) => `number.${TG}_set_point_heat_curve_y_${i}`),
  curve_min: `number.${TG}_min_limitation`,
  curve_max: `number.${TG}_max_limitation`,
};

const COLORS = {
  // Brine in (from the borehole) is the warmer side, so the paler blue; brine out, the colder, deeper blue
  brineIn: "#8db8e3", brineOut: "#2f6fb3",
  heat: "#d9622b", heatRet: "#f0a77f",
  hw: "#d0453a", hwRet: "#ec9a92",
  tap: "#d0453a", idle: "var(--calibra-idle, rgba(127, 127, 127, 0.45))",
  gear: "#2f6fb3", gearLimited: "#b26b00", immersion: "#d9822b",
};

const T = {
  sv: {
    title: "Värmepump", borehole: "Borrhål", in: "In", out: "Ut", compressor: "Kompressor",
    stopped: "Står still", brinePump: "Brinepump", condPump: "Kondensorpump", immersion: "Intern elpatron", immersionShort: "Elpatron",
    off: "av", on: "på", circuit: "Kylkrets ›", radiators: "Radiatorer", supply: "Fram", ret: "Retur", floor: "Golvvärme", floorShort: "Golv", floorOn: "går", floorOff: "står",
    valve: "Ventil →", toHeat: "värme", toTap: "varmvatten", heater: "Beredare", heaterSub: "Egen termostat",
    heaterIdle: "vilar", heaterOn: "värmer", taps: "Kranar", outdoor: "Ute", power: "Effekt nu", price: "Elpris",
    heatStopOn: (t) => `Värmestopp på${t}`, heatStopOff: (t) => `Värmestopp av${t}`, limit: (t) => ` (${t})`,
    pumpToday: "Värmepump el idag", heaterToday: "Beredare idag", brineMin: "Lägsta brine idag", immHours: "Intern elpatron, totalt",
    heatNow: "Värme ut nu", copDay: "COP, senaste dygnet", sourceDay: "Borrhål, senaste dygnet",
    setpoint: (v) => `bör ${v}`, superheat: "Överhettning", subcooling: "Underkylning",
    back: "‹ Tillbaka", hp: "Högtryck (kondensor)", lp: "Lågtryck (förångare)", bubble: "Bubbelpunkt", dew: "Daggpunkt",
    compHours: "Kompressor, drifttid", tapHours: "Varmvatten, drifttid", gearsHeat: "Tillåtna växlar, värme",
    gearsTap: "Tillåtna växlar, varmvatten", blocked: "Omstartsspärr", minLeft: (m) => `${m} min kvar`, yes: "Ja", no: "Nej",
    alarm: "Samlingslarm", noAlarm: "Inget", active: "Aktivt", phaseAlarm: "Fasdetektering", ok: "OK", fault: "Fel",
    whyRunning: (since) => `Går${since}`, whyIdle: (since) => `Står still${since}`, since: (w) => ` sedan ${w}`,
    yesterday: "igår", stopLimit: "Värmestopp, gräns", seasonIntegral: "Värmesäsongsintegral",
    whyHeatStop: (o, s) => `Värmestopp: ute ${o} är över gränsen ${s}. Radiatorerna får ingen värme, bara varmvatten laddas vid behov.`,
    whyBlocked: (m) => `Omstartsspärr efter stopp · ${m} min kvar.`, whyImmersion: "Intern elpatron har gått in.",
    whyAlarm: "Värmepumpen har ett aktivt larm.",
    demands: { "No demand": "Inget behov", Heat: "Värme", "Hot water": "Varmvatten", "Anti legionella": "Legionella",
      Pool: "Pool", Cooling: "Kyla", "Passive cooling": "Passiv kyla", "Pool 2": "Pool 2", "Brine heating": "Brinevärmning" },
    heatStopChip: "Värmestopp",
    tank: "Varmvattentanken", tankTop: "Topp", tankBottom: "Botten", tankOpen: "Visa varmvattentankens temperaturer",
    tankStart: (a) => `Laddning startar under ${a}`, tankStop: (b) => `slutar vid ${b}`,
    loading: "Hämtar historik…", noHistory: "Ingen historik för perioden.",
    ranges: [[24, "1 dygn"], [72, "3 dygn"], [168, "7 dygn"]],
    legio: "Legionella", legioNow: "Legionella pågår nu", legioLast: (w) => `Legionella senast ${w}`, legioNext: (w) => `nästa omkring ${w}`,
    curve: "Värmekurva", curveOpen: "Visa värmekurvan", curveOut: "Ute nu", curveGives: "Kurvan ger", curveSet: "Pumpens börvärde",
    curveSupply: "Framledning nu", curveLimits: (a, b) => `Framledningen begränsas till ${a}–${b}.`,
    curveX: "Utetemperatur", curveY: "Framledning", curveAria: "Värmekurvan: framledningens börvärde mot utetemperaturen",
    curveOutside: "Utetemperaturen ligger utanför kurvans punkter, så kurvan hålls vid sitt ändvärde.",
  },
  en: {
    title: "Heat pump", borehole: "Borehole", in: "In", out: "Out", compressor: "Compressor",
    stopped: "Stopped", brinePump: "Brine pump", condPump: "Condenser pump", immersion: "Immersion heater", immersionShort: "Immersion",
    off: "off", on: "on", circuit: "Refrigerant ›", radiators: "Radiators", supply: "Supply", ret: "Return", floor: "Floor heating", floorShort: "Floor", floorOn: "running", floorOff: "stopped",
    valve: "Valve →", toHeat: "heating", toTap: "hot water", heater: "Water heater", heaterSub: "Own thermostat",
    heaterIdle: "idle", heaterOn: "heating", taps: "Taps", outdoor: "Outdoor", power: "Power", price: "Price",
    heatStopOn: (t) => `Heating stop on${t}`, heatStopOff: (t) => `Heating stop off${t}`, limit: (t) => ` (${t})`,
    pumpToday: "Heat pump today", heaterToday: "Water heater today", brineMin: "Lowest brine today", immHours: "Immersion heater, total",
    heatNow: "Heat output", copDay: "COP, last day", sourceDay: "Borehole, last day",
    setpoint: (v) => `→ ${v}`, superheat: "Superheat", subcooling: "Subcooling",
    back: "‹ Back", hp: "High pressure (condenser)", lp: "Low pressure (evaporator)", bubble: "Bubble point", dew: "Dew point",
    compHours: "Compressor hours", tapHours: "Hot water hours", gearsHeat: "Allowed gears, heating",
    gearsTap: "Allowed gears, hot water", blocked: "Restart delay", minLeft: (m) => `${m} min left`, yes: "Yes", no: "No",
    alarm: "Sum alarm", noAlarm: "None", active: "Active", phaseAlarm: "Phase detection", ok: "OK", fault: "Fault",
    whyRunning: (since) => `Running${since}`, whyIdle: (since) => `Stopped${since}`, since: (w) => ` since ${w}`,
    yesterday: "yesterday", stopLimit: "Heating stop, limit", seasonIntegral: "Heating season integral",
    whyHeatStop: (o, s) => `Heating stop: outdoor ${o} is above the limit ${s}. Only hot water is made when needed.`,
    whyBlocked: (m) => `Restart delay after a stop · ${m} min left.`, whyImmersion: "The immersion heater is on.",
    whyAlarm: "The heat pump has an active alarm.",
    demands: {},
    heatStopChip: "Heating stop",
    tank: "Hot water tank", tankTop: "Top", tankBottom: "Bottom", tankOpen: "Show the hot water tank temperatures",
    tankStart: (a) => `Charging starts below ${a}`, tankStop: (b) => `stops at ${b}`,
    loading: "Loading history…", noHistory: "No history for this period.",
    ranges: [[24, "1 day"], [72, "3 days"], [168, "7 days"]],
    legio: "Legionella", legioNow: "Legionella cycle running now", legioLast: (w) => `Legionella last ${w}`, legioNext: (w) => `next around ${w}`,
    curve: "Heat curve", curveOpen: "Show the heat curve", curveOut: "Outdoor now", curveGives: "Curve gives", curveSet: "Pump set point",
    curveSupply: "Supply now", curveLimits: (a, b) => `The supply is limited to ${a}–${b}.`,
    curveX: "Outdoor temperature", curveY: "Supply", curveAria: "Heat curve: supply set point against outdoor temperature",
    curveOutside: "The outdoor temperature is beyond the curve's points, so the curve holds its end value.",
  },
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function num(hass, id) {
  const s = id && hass?.states?.[id];
  if (!s) return null;
  const v = parseFloat(s.state);
  return Number.isFinite(v) ? v : null;
}

function str(hass, id) {
  const s = id && hass?.states?.[id];
  if (!s || s.state === "unknown" || s.state === "unavailable") return null;
  return s.state;
}

function isOn(hass, id) {
  return str(hass, id) === "on";
}

function fmt(v, digits = 1, unit = "", lang = "sv") {
  if (v === null || v === undefined || !Number.isFinite(v)) return "–";
  const s = v.toLocaleString(lang === "sv" ? "sv-SE" : "en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return unit ? `${s}${unit === "°" ? "" : " "}${unit}` : s;
}

// "17:23" today, "igår 17:23" yesterday, else "21 okt 17:23" (local time).
function sinceWhen(iso, lang, t, now = new Date()) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const loc = lang === "sv" ? "sv-SE" : "en-GB";
  const hm = d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 864e5);
  if (diff <= 0) return hm;
  if (diff === 1) return `${t.yesterday} ${hm}`;
  return `${d.toLocaleDateString(loc, { day: "numeric", month: "short" }).replace(".", "")} ${hm}`;
}

// A power sensor's value in kW. thermiagenesis reports kW; a sensor in W is converted.
function kw(hass, id) {
  const v = num(hass, id);
  if (v === null) return null;
  return hass.states[id].attributes?.unit_of_measurement === "W" ? v / 1000 : v;
}

function fmtPower(w, lang) {
  if (w === null) return "–";
  return Math.abs(w) >= 1000 ? fmt(w / 1000, 2, "kW", lang) : fmt(w, 0, "W", lang);
}

// Tank colour from its temperature: pale at 20 °C, deep red at 60 °C.
function tankColor(t) {
  const a = [246, 211, 196], b = [192, 57, 43];
  const k = t === null ? 0 : Math.max(0, Math.min(1, (t - 20) / 40));
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * k));
  return { css: `rgb(${c.join(",")})`, dark: k > 0.45 };
}

class CalibraCard extends HTMLElement {
  static getStubConfig() {
    return { borehole_depth: 88 };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    this._config = {
      borehole_depth: null,
      notices: [],
      ...config,
      entities: { ...DEFAULT_ENTITIES, ...(config.entities || {}) },
    };
    this._detail = false;   // false, "circuit", "tank" or "curve"
    this._tankHours = this._config.tank_hours || 72;
    this._tankHist = null;
    this._stats = {};
    this._statsAt = 0;
    this._sig = null;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const sig = this._signature();
    if (sig !== this._sig) {
      this._sig = sig;
      this._render();
    }
    if (Date.now() - this._statsAt > 5 * 60 * 1000) this._fetchStats();
  }

  getCardSize() {
    return 8;
  }

  getGridOptions() {
    return { columns: "full", min_columns: 6, rows: "auto" };
  }

  get _lang() {
    const l = this._hass?.locale?.language || this._hass?.language || "sv";
    return l.startsWith("sv") ? "sv" : "en";
  }

  get _t() {
    return T[this._lang];
  }

  _signature() {
    const e = this._config?.entities || {};
    const ids = [...Object.values(e).flat(), ...(this._config?.notices || []).map((n) => n.entity)];
    return ids.map((id) => (id && this._hass?.states?.[id]?.state) ?? "").join("|") + `|${this._detail}`;
  }

  // Today's energy and lowest brine temperature come from long-term statistics.
  async _fetchStats() {
    const hass = this._hass;
    if (!hass?.callWS) return;
    this._statsAt = Date.now();
    const e = this._config.entities;
    const ask = async (id, type) => {
      if (!id || !hass.states[id]) return null;
      try {
        const r = await hass.callWS({ type: "recorder/statistic_during_period", statistic_id: id, calendar: { period: "day" }, types: [type] });
        return r?.[type] ?? null;
      } catch (_) {
        return null;
      }
    };
    const [pump, heater, brine] = await Promise.all([ask(e.energy, "change"), ask(e.heater_energy, "change"), ask(e.brine_in, "min")]);
    this._stats = { pump, heater, brine };
    this._render();
  }

  _model() {
    const hass = this._hass, e = this._config.entities, t = this._t, lang = this._lang;
    const n = (k) => num(hass, e[k]);
    const demandRaw = str(hass, e.demand);
    const demand = demandRaw ? (t.demands[demandRaw] || demandRaw) : "–";
    const running = e.compressor_running ? isOn(hass, e.compressor_running) : (n("compressor_pct") || 0) > 0;
    const valveTap = e.valve ? isOn(hass, e.valve) : demandRaw === "Hot water" || demandRaw === "Anti legionella";
    const immersion = e.immersion ? (str(hass, e.immersion) === "on" || (num(hass, e.immersion) || 0) > 0) : false;
    // The immersion heater sits on the supply, so its heat flows to the radiators or the tank as well
    const heating = running || immersion;
    const heatOn = heating && !valveTap;
    const hwOn = heating && valveTap;
    const brineOn = (n("brine_pump") ?? (running ? 1 : 0)) > 0;
    const gear = Math.round(n("gear") ?? 0);
    const gears = Math.round(n("gears_available") ?? 10) || 10;
    const maxKey = valveTap ? "gear_max_tap" : "gear_max_heat";
    const maxAllowed = Math.round(n(maxKey) ?? gears);
    const limited = maxAllowed < gears;
    // Seconds left of the restart delay the pump starts each time the compressor stops (about 5 min).
    const blockedS = n("compressor_blocked") || 0, blocked = blockedS > 0, blockedMin = Math.max(1, Math.ceil(blockedS / 60));
    const alarm = isOn(hass, e.alarm);
    const seasonActive = e.heating_season_active ? isOn(hass, e.heating_season_active) : true;
    const heatStop = e.heating_season_active && str(hass, e.heating_season_active) !== null && !seasonActive;
    const stopT = n("heating_season_stop");
    const outdoor = n("outdoor");

    // The explanation line: what limits the pump right now, most important first.
    const notices = (this._config.notices || [])
      .filter((x) => x && x.entity && str(hass, x.entity) === String(x.state ?? "on"))
      .map((x) => x.text);
    let why, tone = "neutral";
    if (alarm) { why = t.whyAlarm; tone = "alert"; }
    else if (heatStop && !running) { why = t.whyHeatStop(fmt(outdoor, 1, "°C", lang), fmt(stopT, 0, "°C", lang)); tone = "stop"; }
    // The chip already says what the pump wants; the line says how long it has run or stood still,
    // and (below) what holds it back.
    else {
      const at = e.compressor_running && str(hass, e.compressor_running) !== null ? hass.states[e.compressor_running].last_changed : null;
      const since = at ? t.since(sinceWhen(at, lang, t)) : "";
      why = running ? t.whyRunning(since) : t.whyIdle(since);
    }
    const extra = [...notices];
    if (blocked) extra.push(t.whyBlocked(blockedMin));
    if (immersion) extra.push(t.whyImmersion);
    if (extra.length) {
      why = `${why}. ${extra.join(" ")}`.replace(/\.\. /, ". ");
      if (tone === "neutral") tone = "warn";
    }

    const segs = [];
    for (let i = 1; i <= gears; i++) {
      segs.push(running && i <= gear ? (limited || notices.length ? "on-limited" : "on") : i > maxAllowed ? "blocked" : "off");
    }

    const tankTop = n("tank_top"), tankBot = n("tank_bottom");
    const heaterW = num(hass, e.heater_power);
    let chip = { text: demand, tone: "neutral" };
    if (heatStop && !running) chip = { text: t.heatStopChip, tone: "stop" };
    else if (demandRaw === "Heat") chip.tone = "heat";
    else if (demandRaw === "Hot water" || demandRaw === "Anti legionella") chip.tone = "hw";

    const immIds = Array.isArray(e.immersion_hours) ? e.immersion_hours : e.immersion_hours ? [e.immersion_hours] : [];
    const immHours = immIds.map((id) => num(hass, id));

    // The pump's own estimate of what it draws and delivers. A configured power meter still
    // owns the header; without one the estimate takes its place.
    const pumpKw = kw(hass, e.consumed_power), heatKw = kw(hass, e.heat_output);
    const elecKw = pumpKw ?? (e.power && num(hass, e.power) !== null ? num(hass, e.power) / 1000 : null);
    const copNow = running && heatKw > 0 && elecKw > 0.1 ? heatKw / elecKw : null;
    // COP is computed here, so its figure opens the electricity half of the ratio.
    const copEntity = pumpKw !== null ? e.consumed_power : e.power;
    const powerEntity = e.power || (pumpKw !== null ? e.consumed_power : null);

    return {
      chip, why, tone,
      outdoor: fmt(outdoor, 1, "°C", lang),
      power: e.power ? fmtPower(num(hass, e.power), lang) : pumpKw !== null ? fmtPower(pumpKw * 1000, lang) : null,
      powerEntity,
      price: e.price ? `${fmt(num(hass, e.price), 2, "", lang)} ${hass?.states?.[e.price]?.attributes?.unit_of_measurement || ""}`.trim() : null,
      brineIn: fmt(n("brine_in"), 1, "°", lang), brineOut: fmt(n("brine_out"), 1, "°", lang),
      brineDt: n("brine_in") !== null && n("brine_out") !== null ? fmt(n("brine_in") - n("brine_out"), 1, "", lang) : "–",
      brineOn, heatOn, hwOn, valveTap, segs, limited: limited || notices.length > 0,
      // The gear bar shows used and allowed gears; the text line only carries speed.
      compText: running ? `${fmt(n("compressor_pct"), 0, "%", lang)} · ${fmt(n("compressor_rpm"), 0, "rpm", lang)}` : t.stopped,
      compShort: running ? fmt(n("compressor_pct"), 0, "%", lang) : t.stopped,
      brinePump: fmt(n("brine_pump"), 0, "%", lang), condPump: fmt(n("condenser_pump"), 0, "%", lang),
      brinePct: n("brine_pump"), condPct: n("condenser_pump"),
      immersion: e.immersion ? this._immersionModel(immersion) : null,
      supply: heatOn || heatStop ? fmt(n("condenser_out"), 1, "°", lang) : fmt(n("condenser_out"), 1, "°", lang),
      ret: fmt(n("condenser_in"), 1, "°", lang),
      supplySet: n("supply_setpoint") !== null ? t.setpoint(fmt(n("supply_setpoint"), 1, "°", lang)) : null,
      hasCurve: this._curvePoints().length >= 2,
      heatDt: n("condenser_out") !== null && n("condenser_in") !== null ? fmt(n("condenser_out") - n("condenser_in"), 1, "", lang) : "–",
      // The pump row says whether it runs; the power sensor, when configured, opens on tap.
      floor: e.floor_pump ? (() => { const on = isOn(hass, e.floor_pump); return { on, text: on ? t.floorOn : t.floorOff }; })() : null,
      heatStop, seasonKnown: !!e.heating_season_active && str(hass, e.heating_season_active) !== null,
      stopLimit: stopT !== null ? t.limit(fmt(stopT, 0, "°C", lang)) : "",
      integral: n("integral") !== null ? `${t.seasonIntegral} ${fmt(n("integral"), 0, "", lang)}` : "",
      tankTop: fmt(tankTop, 1, "°", lang), tankBot: fmt(tankBot, 1, "°", lang),
      tankTopC: tankColor(tankTop), tankBotC: tankColor(tankBot),
      heater: e.heater_power ? { on: (heaterW || 0) > 20, short: fmtPower(heaterW, lang), text: `${fmtPower(heaterW, lang)} · ${(heaterW || 0) > 20 ? t.heaterOn : t.heaterIdle}` } : null,
      stats: {
        pump: e.energy ? fmt(this._stats.pump, 1, "kWh", lang) : null,
        heater: e.heater_energy ? fmt(this._stats.heater, 1, "kWh", lang) : null,
        brine: fmt(this._stats.brine, 1, "°C", lang),
        imm: immHours.length ? immHours.map((h) => fmt(h, 0, "h", lang)).join(" · ") : null,
        heat: heatKw !== null ? `${fmt(heatKw, 2, "kW", lang)}${copNow !== null ? ` · COP ${fmt(copNow, 1, "", lang)}` : ""}` : null,
        cop: n("cop_day") !== null ? fmt(n("cop_day"), 1, "", lang) : null,
        source: n("source_energy") !== null ? fmt(n("source_energy"), 0, "kWh", lang) : null,
      },
      // A badge that shows several figures gives each its own graph: [text, entity] per figure.
      statParts: {
        imm: immHours.length > 1 ? immHours.map((h, i) => [fmt(h, 0, "h", lang), immIds[i]]) : null,
        heat: heatKw !== null && copNow !== null && copEntity
          ? [[fmt(heatKw, 2, "kW", lang), e.heat_output], [`COP ${fmt(copNow, 1, "", lang)}`, copEntity]]
          : null,
      },
    };
  }

  // Step sensor (0..n) or binary sensor; a binary "on" counts as step 1.
  _immersionModel(on) {
    const t = this._t, lang = this._lang, raw = str(this._hass, this._config.entities.immersion);
    const n = Math.max(1, Math.round(this._config.immersion_steps ?? 3));
    const step = !on ? 0 : raw === "on" ? 1 : Math.min(n, Math.max(1, Math.round(parseFloat(raw) || 1)));
    const kw = this._config.immersion_step_kw;
    // The bar shows the step; the text only adds power when kW per step is configured.
    const power = on && kw ? fmt(step * kw, 0, "kW", lang) : "";
    return { on, step, steps: Array.from({ length: n }, (_, i) => i < step), text: power, short: power };
  }

  _detailModel() {
    const hass = this._hass, e = this._config.entities, t = this._t, lang = this._lang;
    const n = (k) => num(hass, e[k]);
    const rng = (a, b) => `${n(a) ?? "–"}–${n(b) ?? "–"}`;
    // Superheat and subcooling, when the pump's sensors for them are enabled
    const health = [["superheat", t.superheat], ["subcooling", t.subcooling]]
      .filter(([k]) => n(k) !== null).map(([k, label]) => [label, fmt(n(k), 1, "K", lang), e[k]]);
    if (health.length) health.push(null);
    return [
      ["hp", fmt(n("high_pressure"), 1, "bar", lang), `${t.bubble} ${fmt(n("bubble_point"), 1, "°C", lang)}`, "high_pressure", "warm"],
      ["lp", fmt(n("low_pressure"), 1, "bar", lang), `${t.dew} ${fmt(n("dew_point"), 1, "°C", lang)}`, "low_pressure", "cold"],
    ].map(([k, v, sub, ent, kind]) => ({ label: t[k], value: v, sub, entity: e[ent], kind }))
      .concat([{ rows: [
        ...health,
        [t.compHours, fmt(n("compressor_hours"), 0, "h", lang), e.compressor_hours],
        [t.tapHours, fmt(n("tap_water_hours"), 0, "h", lang), e.tap_water_hours],
        [t.gearsHeat, rng("gear_min_heat", "gear_max_heat"), e.gear_max_heat],
        [t.gearsTap, rng("gear_min_tap", "gear_max_tap"), e.gear_max_tap],
        [t.blocked, (n("compressor_blocked") || 0) > 0 ? t.minLeft(Math.max(1, Math.ceil(n("compressor_blocked") / 60))) : t.no, e.compressor_blocked],
        null,
        // The heating season integral decides heating stop against the limit; it is not the
        // degree minutes that start the compressor (those aren't in the register map).
        [t.stopLimit, fmt(n("heating_season_stop"), 0, "°C", lang), e.heating_season_stop],
        [t.seasonIntegral, fmt(n("integral"), 0, "", lang), e.integral],
        null,
        [t.alarm, isOn(hass, e.alarm) ? t.active : t.noAlarm, e.alarm],
        ...(e.alarm_classes || []).map((id) => [hass?.states?.[id]?.attributes?.friendly_name || id, isOn(hass, id) ? t.active : t.off, id]),
        [t.phaseAlarm, isOn(hass, e.phase_alarm) ? t.fault : t.ok, e.phase_alarm],
      ] }]);
  }

  // The tank's two temperatures over the chosen period, from the recorder's history.
  async _fetchTank() {
    const hass = this._hass, e = this._config.entities, hours = this._tankHours;
    if (!hass?.callWS) return;
    const h = this._tankHist;
    if (h && h.hours === hours && Date.now() - h.at < 5 * 60 * 1000) return;
    this._tankHist = { hours, at: Date.now(), loading: true, series: h?.hours === hours ? h.series : null };
    const end = new Date(), start = new Date(end.getTime() - hours * 3600 * 1000);
    // The demand sensor over 15 days: legionella runs to shade, and the interval between them
    const dStart = new Date(end.getTime() - Math.max(hours, 15 * 24) * 3600 * 1000);
    const ask = (from, ids) => hass.callWS({
      type: "history/history_during_period", start_time: from.toISOString(), end_time: end.toISOString(),
      entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false,
    });
    try {
      const [r, d] = await Promise.all([ask(start, [e.tank_top, e.tank_bottom]), e.demand ? ask(dStart, [e.demand]).catch(() => null) : null]);
      const series = [e.tank_top, e.tank_bottom].map((id) => tankPoints(r?.[id]));
      const runs = legionellaRuns(d?.[e.demand], end.getTime());
      this._tankHist = { hours, at: Date.now(), start: start.getTime(), end: end.getTime(), series, runs };
    } catch (err) {
      this._tankHist = { hours, at: Date.now(), error: String(err?.message || err) };
    }
    if (this._detail === "tank") this._render();
  }

  _tankHtml() {
    const t = this._t, lang = this._lang, e = this._config.entities, hass = this._hass;
    const top = num(hass, e.tank_top), bot = num(hass, e.tank_bottom);
    const a = num(hass, e.tap_start), b = num(hass, e.tap_stop);
    const h = this._tankHist;
    const leg = (cls, label, v, ent) => `<div class="tleg" data-entity="${esc(ent)}"><i class="${cls}"></i><span class="lbl">${esc(label)}</span><span class="v">${esc(fmt(v, 1, "°C", lang))}</span></div>`;
    const ranges = t.ranges.map(([hrs, label]) => `<button type="button" class="rng${hrs === this._tankHours ? " on" : ""}" data-action="tankrange" data-hours="${hrs}" aria-pressed="${hrs === this._tankHours}">${esc(label)}</button>`).join("");
    const limits = a !== null || b !== null
      ? `<div class="lbl tlim">${esc([a !== null ? t.tankStart(fmt(a, 0, "°C", lang)) : "", b !== null ? t.tankStop(fmt(b, 0, "°C", lang)) : ""].filter(Boolean).join(", "))}</div>` : "";
    let chart;
    if (!h || h.loading && !h.series) chart = `<div class="tmsg">${esc(t.loading)}</div>`;
    else if (h.error) chart = `<div class="tmsg">${esc(h.error)}</div>`;
    else if (!h.series || !h.series.some((pts) => pts.length)) chart = `<div class="tmsg">${esc(t.noHistory)}</div>`;
    else chart = tankChart(h, a, b, lang, t.legio);
    // When the last legionella cycle ran, and roughly when the next one is due
    let legio = "";
    if (h?.runs?.length) {
      const last = h.runs.at(-1), next = nextLegionella(h.runs);
      legio = last.ongoing ? t.legioNow
        : [t.legioLast(whenLong(last.start, lang)), next && next > Date.now() ? t.legioNext(whenLong(next, lang)) : ""].filter(Boolean).join(", ");
    }
    return `<div class="detail">
      <div class="dhead"><div class="dtitle">${esc(t.tank)}</div><button class="back" data-action="detail">${esc(t.back)}</button></div>
      <div class="thead"><div class="tlegs">${leg("top", t.tankTop, top, e.tank_top)}${leg("bot", t.tankBottom, bot, e.tank_bottom)}</div><div class="rngs">${ranges}</div></div>
      ${limits}
      ${legio ? `<div class="lbl tlim"><i class="lgsw"></i>${esc(legio)}</div>` : ""}
      ${chart}
    </div>`;
  }

  // The curve's points as [outdoor °C, supply set point °C], warmest first. A pair is kept
  // only when both of its entities hold a number.
  _curvePoints() {
    const hass = this._hass, e = this._config.entities;
    const xs = Array.isArray(e.curve_x) ? e.curve_x : [], ys = Array.isArray(e.curve_y) ? e.curve_y : [];
    const pts = [];
    for (let i = 0; i < Math.min(xs.length, ys.length); i++) {
      const x = num(hass, xs[i]), y = num(hass, ys[i]);
      if (x !== null && y !== null) pts.push([x, y]);
    }
    return pts.sort((a, b) => b[0] - a[0]);
  }

  _curveHtml() {
    const t = this._t, lang = this._lang, e = this._config.entities, hass = this._hass;
    const pts = this._curvePoints();
    const out = num(hass, e.outdoor), set = num(hass, e.supply_setpoint), supply = num(hass, e.condenser_out);
    const lo = num(hass, e.curve_min), hi = num(hass, e.curve_max);
    const gives = out === null ? null : curveAt(pts, out);
    const outside = out !== null && pts.length >= 2 && (out > pts[0][0] || out < pts.at(-1)[0]);
    const leg = (cls, label, v, ent) => v === null ? "" :
      `<div class="tleg"${ent ? ` data-entity="${esc(ent)}"` : ""}><i class="${cls}"></i><span class="lbl">${esc(label)}</span><span class="v">${esc(fmt(v, 1, "°C", lang))}</span></div>`;
    const notes = [
      lo !== null && hi !== null ? t.curveLimits(fmt(lo, 0, "", lang), fmt(hi, 0, "°C", lang)) : "",
      outside ? t.curveOutside : "",
    ].filter(Boolean);
    return `<div class="detail">
      <div class="dhead"><div class="dtitle">${esc(t.curve)}</div><button class="back" data-action="detail">${esc(t.back)}</button></div>
      <div class="tlegs">${leg("cout", t.curveOut, out, e.outdoor)}${leg("ccurve", t.curveGives, gives, "")}${leg("cset", t.curveSet, set, e.supply_setpoint)}${leg("csup", t.curveSupply, supply, e.condenser_out)}</div>
      ${curveChart(pts, { out, set, supply, lo, hi }, lang, t)}
      ${notes.map((n) => `<div class="lbl tlim">${esc(n)}</div>`).join("")}
    </div>`;
  }

  _svg(m) {
    const t = this._t, c = COLORS, e = this._config.entities;
    const col = {
      bIn: m.brineOn ? c.brineIn : c.idle, bOut: m.brineOn ? c.brineOut : c.idle,
      heat: m.heatOn ? c.heat : c.idle, heatRet: m.heatOn ? c.heatRet : c.idle,
      hw: m.hwOn ? c.hw : c.idle, hwRet: m.hwOn ? c.hwRet : c.idle,
      sup: m.heatOn ? c.heat : m.hwOn ? c.hw : c.idle, tap: c.tap,
    };
    const pipe = (x1, y1, x2, y2, color) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
    const arrow = (x, y, rot, color) => `<path d="M-3 -4.5l5 4.5-5 4.5" transform="translate(${x} ${y}) rotate(${rot})" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    const txt = (x, y, s, cls = "", ent = "", anchor = "start") =>
      `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}"${ent ? ` data-entity="${esc(ent)}"` : ""}>${esc(s)}</text>`;
    const depth = this._config.borehole_depth;

    // Gear segments
    const segW = (160 - 3 * (m.segs.length - 1)) / m.segs.length;
    const segs = m.segs.map((s, i) => {
      const fill = s === "on" ? c.gear : s === "on-limited" ? c.gearLimited : s === "blocked" ? "url(#hatch)" : "var(--calibra-seg, rgba(127, 127, 127, 0.28))";
      return `<rect x="${185 + i * (segW + 3)}" y="88" width="${segW.toFixed(2)}" height="14" rx="3" fill="${fill}"/>`;
    }).join("");

    const tankId = "tg";
    // Immersion heater steps, drawn like the compressor's gears
    const immBar = (x, y, h) => {
      const st = m.immersion.steps, w = (160 - 3 * (st.length - 1)) / st.length;
      return st.map((on, i) => `<rect x="${(x + i * (w + 3)).toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="${h}" rx="3" fill="${on ? c.immersion : "var(--calibra-seg, rgba(127, 127, 127, 0.28))"}"/>`).join("");
    };
    // Pump symbol: a ring filled to the speed, with an impeller that spins while running
    const pumpSym = (cx, cy, pct, color, ent) => {
      const r = 12, circ = 2 * Math.PI * r, k = Math.max(0, Math.min(100, pct || 0)) / 100;
      const spin = k > 0 ? ` style="animation-duration:${(2.4 - 1.8 * k).toFixed(2)}s"` : "";   // faster at higher speed
      return `<g class="pump" data-entity="${esc(ent)}">
        <circle cx="${cx}" cy="${cy}" r="${r}" class="pumpbg"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--calibra-seg, rgba(127, 127, 127, 0.28))" stroke-width="3"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${k > 0 ? color : "transparent"}" stroke-width="3"
          stroke-dasharray="${(circ * k).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>
        <g class="${k > 0 ? "spin" : ""}"${spin}><path d="M${cx - 5} ${cy - 5}l10 5-10 5z" fill="${k > 0 ? color : "var(--calibra-idle, #c9cdd2)"}"/></g>
      </g>`;
    };
    return `
<svg viewBox="0 34 712 296" role="img" aria-label="${esc(t.title)}">
  <defs>
    <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="var(--card-background-color, #fff)"/><rect width="3" height="6" fill="var(--calibra-seg, rgba(127, 127, 127, 0.28))"/>
    </pattern>
    <linearGradient id="${tankId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${m.tankTopC.css}"/><stop offset="1" stop-color="${m.tankBotC.css}"/>
    </linearGradient>
  </defs>

  ${txt(0, 48, t.borehole, "lbl strong")}
  <rect x="0" y="60" width="44" height="10" fill="#ece4d6"/><line x1="0" y1="61" x2="44" y2="61" stroke="#8c7b62" stroke-width="2"/>
  <rect x="0" y="72" width="44" height="230" fill="var(--calibra-rock, rgba(127, 127, 127, 0.18))"/>
  ${depth ? txt(0, 318, `${depth} m`, "lbl") : ""}
  ${pipe(16, 160, 16, 292, col.bOut)}${pipe(30, 120, 30, 292, col.bIn)}${pipe(16, 292, 30, 292, col.bOut)}
  ${pipe(30, 120, 170, 120, col.bIn)}${pipe(16, 160, 170, 160, col.bOut)}
  ${txt(60, 110, `${t.in} ${m.brineIn}`, "val", e.brine_in)}
  ${txt(60, 145, `ΔT ${m.brineDt}`, "lbl opt")}
  ${txt(60, 180, `${t.out} ${m.brineOut}`, "val", e.brine_out)}

  <g class="hp" data-action="detail" tabindex="0" role="button" aria-label="${esc(t.circuit)}">
    <rect x="170" y="56" width="190" height="180" rx="12" class="box hpbox"/>
    ${txt(185, 78, t.compressor, "lbl")}
    ${segs}
    ${txt(185, 126, m.compText, "val full", e.compressor_pct)}${txt(185, 130, m.compShort, "val big short", e.compressor_pct)}
    <line x1="185" y1="142" x2="345" y2="142" class="div opt"/>
    ${m.immersion ? `<g class="opt" data-entity="${esc(e.immersion)}">${m.immersion.on ? `<rect x="179" y="150" width="172" height="38" rx="6" fill="var(--calibra-warn-bg, #fff4dc)"/>` : ""}
      ${txt(185, 164, t.immersion, m.immersion.on ? "sm warn" : "lbl")}${txt(345, 164, m.immersion.text, m.immersion.on ? "sm warn strong" : "sm", e.immersion, "end")}
      ${immBar(185, 172, 9)}</g>
    <g class="short imm-compact" data-entity="${esc(e.immersion)}">${m.immersion.on ? `<rect x="179" y="142" width="172" height="46" rx="6" fill="var(--calibra-warn-bg, #fff4dc)"/>` : ""}
      ${txt(185, 163, t.immersionShort, m.immersion.on ? "lbl warn" : "lbl")}${txt(345, 163, m.immersion.short, m.immersion.on ? "sm warn strong" : "sm", e.immersion, "end")}
      ${immBar(185, 172, 10)}</g>` : ""}
    ${txt(185, 222, t.circuit, "link")}
  </g>

  ${pipe(360, 78, 560, 78, col.heatRet)}
  ${pipe(360, 110, 400, 110, col.sup)}
  <circle cx="418" cy="110" r="17" class="valve" stroke="${col.sup}"/>
  <path d="M-7 0h12M1 -5l5 5-5 5" transform="translate(418 110) rotate(${m.valveTap ? 90 : 0})" fill="none" class="valve-arrow" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${e.valve ? ` data-entity="${esc(e.valve)}"` : ""}/>
  ${pipe(436, 110, 560, 110, col.heat)}
  ${pipe(418, 128, 418, 206, col.hw)}${pipe(418, 206, 470, 206, col.hw)}
  <g${e.valve ? ` data-entity="${esc(e.valve)}"` : ""}><rect x="430" y="146" width="122" height="20" rx="10" class="pill opt"/>${txt(491, 160, `${t.valve} ${m.valveTap ? t.toTap : t.toHeat}`, "xs opt", "", "middle")}</g>
  ${pipe(330, 292, 470, 292, col.hwRet)}${pipe(330, 236, 330, 292, col.hwRet)}

  <g class="${m.heatOn || m.heatStop ? "" : "dim"}${m.hasCurve ? " rad" : ""}"${m.hasCurve ? ` data-action="curve" tabindex="0" role="button" aria-label="${esc(t.curveOpen)}"` : ""}>
    <rect x="560" y="52" width="152" height="118" rx="12" class="box radbox"/>
    ${txt(572, 72, m.hasCurve ? `${t.radiators} ›` : t.radiators, "lbl")}
    ${txt(572, 94, t.supply, "sm")}${m.supplySet ? txt(694 - 7.4 * m.supply.length, 94, m.supplySet, "xs muted opt", e.supply_setpoint, "end") : ""}${txt(700, 94, m.supply, "val", e.condenser_out, "end")}
    ${txt(572, 114, t.ret, "sm")}${txt(700, 114, m.ret, "val", e.condenser_in, "end")}
    ${m.floor ? `${txt(700, 72, `ΔT ${m.heatDt}`, "lbl opt", "", "end")}
    <g class="pump" data-entity="${esc(e.floor_pump)}">
      <circle cx="579" cy="128" r="7" class="pumpbg"/>
      <circle cx="579" cy="128" r="7" fill="none" stroke="${m.floor.on ? COLORS.heat : "var(--calibra-seg, rgba(127, 127, 127, 0.28))"}" stroke-width="2.5"/>
      <g class="${m.floor.on ? "spin" : ""}"><path d="M576 125l6 3-6 3z" fill="${m.floor.on ? COLORS.heat : "var(--calibra-idle, #c9cdd2)"}"/></g>
    </g>
    ${txt(592, 132, t.floor, "sm full")}${txt(592, 133, t.floorShort, "sm short")}${txt(700, 132, m.floor.text, "val", e.floor_pump_power || e.floor_pump, "end")}` : txt(572, 132, `ΔT ${m.heatDt}`, "lbl opt")}
  </g>
  ${m.seasonKnown ? `<g class="season" data-entity="${esc(e.heating_season_stop)}">${m.integral ? `<title>${esc(m.integral)}</title>` : ""}<rect x="568" y="140" width="136" height="20" rx="10" class="pill ${m.heatStop ? "stop" : ""}"/>${txt(636, 154, (m.heatStop ? t.heatStopOn : t.heatStopOff)(m.stopLimit), `xs ${m.heatStop ? "stoptxt strong" : ""}`, "", "middle")}</g>` : ""}

  <g class="tank" data-action="tank" tabindex="0" role="button" aria-label="${esc(t.tankOpen)}">
    <rect x="470" y="180" width="72" height="140" rx="28" fill="url(#${tankId})" stroke="var(--divider-color, #c9cdd2)" class="tankbody"/>
    ${txt(506, 206, m.tankTop, `val ${m.tankTopC.dark ? "light" : ""}`, "", "middle")}
    ${txt(506, 254, "TWC", `xs opt ${m.tankTopC.dark ? "light" : ""}`, "", "middle")}
    ${txt(506, 304, m.tankBot, `val ${m.tankBotC.dark ? "light" : ""}`, "", "middle")}
  </g>

  ${m.heater ? `
  ${pipe(542, 198, 590, 198, col.tap)}
  <g data-entity="${esc(e.heater_power)}">
    <rect x="590" y="176" width="122" height="92" rx="12" class="box ${m.heater.on ? "warnbox" : ""}"/>
    ${txt(602, 196, t.heater, "lbl")}
    ${txt(602, 220, m.heater.text, `val full ${m.heater.on ? "warn" : ""}`)}${txt(602, 226, m.heater.short, `val short ${m.heater.on ? "warn" : ""}`)}
    ${txt(602, 240, t.heaterSub, "xs muted opt")}
  </g>
  ${pipe(651, 268, 651, 298, col.tap)}${txt(651, 316, t.taps, "lbl", "", "middle")}
  ${arrow(566, 198, 0, col.tap)}${arrow(651, 284, 90, col.tap)}` : `
  ${pipe(542, 198, 600, 198, col.tap)}${txt(606, 202, t.taps, "lbl")}${arrow(570, 198, 0, col.tap)}`}

  ${arrow(105, 120, 0, col.bIn)}${pumpSym(146, 120, m.brinePct, c.brineIn, e.brine_pump)}${txt(146, 146, m.brinePump, "xs", e.brine_pump, "middle")}${arrow(130, 160, 180, col.bOut)}
  ${arrow(16, 230, 90, col.bOut)}${arrow(30, 230, 270, col.bIn)}
  ${pumpSym(380, 110, m.condPct, col.sup === c.idle ? c.heat : col.sup, e.condenser_pump)}${txt(380, 140, m.condPump, "xs", e.condenser_pump, "middle")}${arrow(500, 110, 0, col.heat)}${arrow(470, 78, 180, col.heatRet)}
  ${arrow(418, 172, 90, col.hw)}${arrow(446, 206, 0, col.hw)}${arrow(416, 292, 180, col.hwRet)}${arrow(330, 266, 270, col.hwRet)}
</svg>`;
  }

  _html() {
    if (!this._hass || !this._config) return "";
    const t = this._t, e = this._config.entities;
    const m = this._model();
    const title = this._config.title ?? "Calibra";
    const stat = (label, value, ent, parts) => value === null ? "" :
      `<div class="stat"${ent ? ` data-entity="${esc(ent)}"` : ""}><div class="lbl">${esc(label)}</div><div class="v">${parts
        ? parts.map(([v, pe]) => `<span class="part"${pe ? ` data-entity="${esc(pe)}"` : ""}>${esc(v)}</span>`).join(" · ")
        : esc(value)}</div></div>`;
    const head = [
      [t.outdoor, m.outdoor, e.outdoor],
      [t.power, m.power, m.powerEntity],
      [t.price, m.price, e.price],
    ].filter((x) => x[1] !== null).map(([l, v, ent]) => `<div class="hstat" data-entity="${esc(ent)}"><div class="lbl">${esc(l)}</div><div class="v">${esc(v)}</div></div>`).join("");

    let body;
    if (this._detail === "tank") {
      body = this._tankHtml();
    } else if (this._detail === "curve") {
      body = this._curveHtml();
    } else if (this._detail) {
      const d = this._detailModel();
      body = `<div class="detail">
        <div class="dhead"><div class="dtitle">${esc(t.circuit.replace(" ›", ""))}</div><button class="back" data-action="detail">${esc(t.back)}</button></div>
        <div class="dgrid">${d.slice(0, 2).map((x) => `<div class="dcard ${x.kind}" data-entity="${esc(x.entity)}"><div class="lbl">${esc(x.label)}</div><div class="v big">${esc(x.value)}</div><div class="lbl">${esc(x.sub)}</div></div>`).join("")}</div>
        <div class="drows">${d[2].rows.map((r) => r === null ? `<div class="hr"></div>` : `<div class="drow" data-entity="${esc(r[2])}"><span class="lbl">${esc(r[0])}</span><span>${esc(r[1])}</span></div>`).join("")}</div>
      </div>`;
    } else {
      body = `<div class="diagram">${this._svg(m)}</div>
      <div class="stats">
        ${stat(t.pumpToday, m.stats.pump, e.energy)}
        ${stat(t.heaterToday, m.stats.heater, e.heater_energy)}
        ${stat(t.brineMin, m.stats.brine, e.brine_in)}
        ${stat(t.immHours, m.stats.imm, Array.isArray(e.immersion_hours) ? e.immersion_hours[0] : e.immersion_hours, m.statParts.imm)}
        ${stat(t.heatNow, m.stats.heat, e.heat_output, m.statParts.heat)}
        ${stat(t.copDay, m.stats.cop, e.cop_day)}
        ${stat(t.sourceDay, m.stats.source, e.source_energy)}
      </div>`;
    }
    return `
<ha-card>
  <div class="wrap${this._compact ? " compact" : ""}">
    <div class="head">
      <div class="tl"><div class="title">${esc(title)}</div><div class="chip ${m.chip.tone}" data-entity="${esc(e.demand)}">${esc(m.chip.text)}</div></div>
      <div class="hstats">${head}</div>
    </div>
    <div class="why ${m.tone}">${esc(m.why)}</div>
    ${body}
  </div>
</ha-card>`;
  }

  connectedCallback() {
    if (typeof ResizeObserver === "undefined" || this._ro) return;
    // Below ~560 px the full diagram's text gets too small; switch to a compact variant.
    this._ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width || 0;
      const compact = w > 0 && w < 560;
      if (compact !== !!this._compact) { this._compact = compact; this._render(); }
    });
    this._ro.observe(this);
  }

  disconnectedCallback() {
    this._ro?.disconnect();
    this._ro = null;
  }

  _render() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener?.("click", (ev) => this._onClick(ev));
      this.shadowRoot.addEventListener?.("keydown", (ev) => {
        if ((ev.key === "Enter" || ev.key === " ") && ev.target?.closest?.("[data-action]")) { ev.preventDefault(); this._onClick(ev); }
      });
    }
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>${this._html()}`;
  }

  _onClick(ev) {
    const path = ev.composedPath ? ev.composedPath() : [ev.target];
    for (const el of path) {
      if (!el?.getAttribute) continue;
      if (el.getAttribute("data-entity")) {
        this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: el.getAttribute("data-entity") } }));
        return;
      }
      const act = el.getAttribute("data-action");
      if (act === "detail") {
        // the refrigerant circuit's button, and every view's "Back"
        this._detail = this._detail ? false : "circuit";
        this._sig = null;
        this._render();
        return;
      }
      if (act === "curve") {
        this._detail = "curve";
        this._sig = null;
        this._render();
        return;
      }
      if (act === "tank" || act === "tankrange") {
        if (act === "tankrange") this._tankHours = Number(el.getAttribute("data-hours")) || 72;
        this._detail = "tank";
        this._sig = null;
        this._render();
        this._fetchTank();
        return;
      }
    }
  }
}

// Compressed history rows ({s, lu}) → [[ms, °C]], skipping non-numeric states
function tankPoints(rows) {
  const out = [];
  for (const r of rows || []) {
    const v = parseFloat(r.s), ts = (r.lu ?? r.lc) * 1000;
    if (Number.isFinite(v) && Number.isFinite(ts)) out.push([ts, v]);
  }
  return out;
}

// Spans where the pump's demand was "Anti legionella": [{start, end, ongoing}] in ms
function legionellaRuns(rows, nowMs) {
  const out = [];
  let cur = null;
  for (const r of rows || []) {
    const ts = (r.lu ?? r.lc) * 1000;
    if (!Number.isFinite(ts)) continue;
    if (r.s === "Anti legionella") { if (!cur) cur = { start: ts }; }
    else if (cur) { out.push({ start: cur.start, end: ts, ongoing: false }); cur = null; }
  }
  if (cur) out.push({ start: cur.start, end: nowMs, ongoing: true });
  return out;
}

// The next run: the last start plus the median gap between starts (a week when there is only one)
function nextLegionella(runs) {
  if (!runs?.length) return null;
  const gaps = runs.slice(1).map((r, i) => r.start - runs[i].start).filter((g) => g > 3600e3).sort((a, b) => a - b);
  const gap = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 7 * 24 * 3600e3;
  return runs.at(-1).start + gap;
}

// "fre 23 okt 20:15"
function whenLong(ms, lang) {
  const d = new Date(ms);
  const day = d.toLocaleDateString(lang === "sv" ? "sv-SE" : "en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(/\.$/, "");
  return `${day} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// One line per series, averaged into time buckets so a week of 10-second readings stays light
function tankChart(h, start, stop, lang, legioLabel = "Legionella") {
  const W = 760, H = 260, L = 40, R = 748, T0 = 14, B = 230, buckets = 300;
  const t0 = h.start, t1 = h.end, span = Math.max(1, t1 - t0);
  const all = h.series.flat().map((p) => p[1]).concat([start, stop].filter((v) => v !== null));
  const lo = Math.floor((Math.min(...all) - 2) / 5) * 5, hi = Math.ceil((Math.max(...all) + 2) / 5) * 5;
  const x = (ms) => L + (ms - t0) / span * (R - L), y = (v) => B - (v - lo) / Math.max(1, hi - lo) * (B - T0);
  const line = (pts) => {
    const sums = new Map();
    for (const [ms, v] of pts) {
      if (ms < t0 || ms > t1) continue;
      const k = Math.min(buckets - 1, Math.floor((ms - t0) / span * buckets));
      const a = sums.get(k) || sums.set(k, [0, 0]).get(k);
      a[0] += v; a[1] += 1;
    }
    // Hold the value from before the period until the first reading in it
    const before = pts.filter(([ms]) => ms < t0).at(-1);
    const keys = [...sums.keys()].sort((a, b) => a - b);
    const xy = keys.map((k) => [t0 + (k + 0.5) / buckets * span, sums.get(k)[0] / sums.get(k)[1]]);
    if (before) xy.unshift([t0, before[1]]);
    if (xy.length) xy.push([t1, xy.at(-1)[1]]);
    return xy.map(([ms, v], i) => `${i ? "L" : "M"}${x(ms).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  };
  const step = hi - lo > 40 ? 10 : 5;
  let out = `<svg class="tchart" viewBox="0 0 ${W} ${H + 20}" role="img" aria-label="${lang === "sv" ? "Tankens temperaturer" : "Tank temperatures"}">`;
  for (let v = lo; v <= hi; v += step) out += `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}</text>`;
  // Time ticks: every 6 h for a day, every 12 h for three, midnights for a week
  const tickH = span <= 26 * 3600e3 ? 6 : span <= 80 * 3600e3 ? 12 : 24;
  const d = new Date(t0); d.setMinutes(0, 0, 0); d.setHours(Math.ceil(d.getHours() / tickH) * tickH);
  for (let ms = d.getTime(); ms <= t1; ms += tickH * 3600e3) {
    const dt = new Date(ms), mid = dt.getHours() === 0;
    const label = tickH === 24 || mid
      ? dt.toLocaleDateString(lang === "sv" ? "sv-SE" : "en-GB", { weekday: "short", day: "numeric" })
      : `${String(dt.getHours()).padStart(2, "0")}:00`;
    out += `<line x1="${x(ms)}" x2="${x(ms)}" y1="${T0}" y2="${B}" class="grid${mid ? " mid" : ""}"/><text x="${x(ms)}" y="${B + 16}" text-anchor="middle" class="ax">${esc(label)}</text>`;
  }
  for (const v of [start, stop]) if (v !== null && v >= lo && v <= hi) out += `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" class="lim"/><text x="${R}" y="${y(v) - 4}" text-anchor="end" class="ax">${v} °C</text>`;
  // Legionella cycles as shaded bands (at least 4 px wide, so a short run on a week still shows)
  for (const r of h.runs || []) {
    if (r.end < t0 || r.start > t1) continue;
    const xa = x(Math.max(r.start, t0)), xb = Math.max(xa + 4, x(Math.min(r.end, t1)));
    out += `<rect x="${xa.toFixed(1)}" y="${T0}" width="${(xb - xa).toFixed(1)}" height="${B - T0}" class="legio"><title>${esc(legioLabel)} ${esc(whenLong(r.start, lang))}</title></rect>`;
    out += `<text x="${((xa + xb) / 2).toFixed(1)}" y="${T0 - 3}" text-anchor="middle" class="ax legiotxt">${esc(legioLabel)}</text>`;
  }
  out += `<path d="${line(h.series[1])}" class="tl bot"/><path d="${line(h.series[0])}" class="tl top"/>`;
  return out + "</svg>";
}

// The supply set point the curve gives at an outdoor temperature: straight lines between the
// points, and the end value held beyond the first and last point. Checked against the pump:
// at -1.3 °C between (0, 37) and (-5, 39) it reports 37.52, which is this interpolation.
function curveAt(pts, out) {
  if (!pts || pts.length < 2 || out === null || out === undefined) return null;
  const p = [...pts].sort((a, b) => b[0] - a[0]);
  if (out >= p[0][0]) return p[0][1];
  if (out <= p.at(-1)[0]) return p.at(-1)[1];
  for (let i = 0; i < p.length - 1; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[i + 1];
    if (out <= x0 && out >= x1) return x0 === x1 ? y0 : y0 + (out - x0) / (x1 - x0) * (y1 - y0);
  }
  return null;
}

// The heat curve as a chart. Warm weather is on the left and cold on the right, the way heat
// curves are usually drawn, so the line rises as it gets colder.
function curveChart(pts, now, lang, t) {
  if (!pts || pts.length < 2) return `<div class="tmsg">${esc(t.noHistory)}</div>`;
  const W = 760, H = 300, L = 44, R = 744, T0 = 16, B = 256;
  const p = [...pts].sort((a, b) => b[0] - a[0]);
  const xMax = p[0][0], xMin = p.at(-1)[0];
  const outX = now.out === null ? null : Math.min(xMax, Math.max(xMin, now.out));
  const gives = now.out === null ? null : curveAt(p, now.out);
  const ysAll = p.map((q) => q[1]).concat([now.set, now.supply].filter((v) => v !== null && v !== undefined));
  const lo = Math.floor((Math.min(...ysAll) - 2) / 5) * 5, hi = Math.ceil((Math.max(...ysAll) + 2) / 5) * 5;
  const x = (v) => L + (xMax - v) / Math.max(1, xMax - xMin) * (R - L), y = (v) => B - (v - lo) / Math.max(1, hi - lo) * (B - T0);
  const f = (v) => v.toFixed(1);
  let out = `<svg class="tchart cchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t.curveAria)}">`;
  for (let v = lo; v <= hi; v += hi - lo > 40 ? 10 : 5) out += `<line x1="${L}" x2="${R}" y1="${f(y(v))}" y2="${f(y(v))}" class="grid"/><text x="${L - 6}" y="${f(y(v) + 4)}" text-anchor="end" class="ax">${v}</text>`;
  for (let v = Math.ceil(xMin / 5) * 5; v <= xMax; v += 5) out += `<line x1="${f(x(v))}" x2="${f(x(v))}" y1="${T0}" y2="${B}" class="grid${v === 0 ? " mid" : ""}"/><text x="${f(x(v))}" y="${B + 16}" text-anchor="middle" class="ax">${String(v).replace("-", "−")}</text>`;
  out += `<text x="${R}" y="${H - 6}" text-anchor="end" class="ax">${esc(t.curveX)} °C</text><text x="${L}" y="${T0 - 4}" class="ax">${esc(t.curveY)} °C</text>`;
  for (const v of [now.lo, now.hi]) if (v !== null && v !== undefined && v > lo && v < hi) out += `<line x1="${L}" x2="${R}" y1="${f(y(v))}" y2="${f(y(v))}" class="lim"/>`;
  out += `<path d="${p.map(([a, b], i) => `${i ? "L" : "M"}${f(x(a))},${f(y(b))}`).join(" ")}" class="cline"/>`;
  out += p.map(([a, b]) => `<circle cx="${f(x(a))}" cy="${f(y(b))}" r="4" class="cpt"><title>${esc(fmt(a, 0, "°C", lang))} → ${esc(fmt(b, 0, "°C", lang))}</title></circle>`).join("");
  if (outX !== null) {
    out += `<line x1="${f(x(outX))}" x2="${f(x(outX))}" y1="${T0}" y2="${B}" class="cnow"/>`;
    if (now.supply !== null && now.supply !== undefined) out += `<path d="M${f(x(outX) - 9)},${f(y(now.supply))}h18" class="csupm"/>`;
    if (gives !== null) out += `<circle cx="${f(x(outX))}" cy="${f(y(gives))}" r="6.5" class="cgive"/>`;
    // The pump's own set point, drawn only when it is not where the curve puts it
    if (now.set !== null && now.set !== undefined && (gives === null || Math.abs(now.set - gives) > 0.25)) out += `<circle cx="${f(x(outX))}" cy="${f(y(now.set))}" r="5" class="csetm"/>`;
  }
  return out + "</svg>";
}

const STYLE = `
:host { display: block; }
.wrap { padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; color: var(--primary-text-color); }
.head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.tl { display: flex; align-items: center; gap: 10px; }
.title { font-size: 20px; font-weight: 500; }
.chip { font-size: 13px; font-weight: 500; padding: 4px 10px; border-radius: 999px; cursor: pointer;
  background: var(--secondary-background-color); color: var(--primary-text-color); }
.chip.heat { background: #fde7dc; color: #8a3412; }
.chip.hw { background: #fbe0de; color: #8c1d18; }
.chip.stop { background: #dff1ef; color: #00504a; }
.hstats { display: flex; gap: 18px; }
.hstat { display: flex; flex-direction: column; align-items: flex-end; cursor: pointer; }
.lbl { font-size: 11px; color: var(--secondary-text-color); }
.v { font-size: 16px; font-weight: 500; }
.v.big { font-size: 18px; }
.why { font-size: 13px; line-height: 1.4; padding: 8px 12px; border-radius: 8px; background: var(--secondary-background-color); }
.why.warn { background: #fff4dc; color: #6b4500; }
.why.stop { background: #e8f4f3; color: #00504a; }
.why.alert { background: #fde7e7; color: #8c1d18; }
.short { display: none; }
.compact .full, .compact .opt, .compact .season { display: none; }
.compact .short { display: inline; }
.compact svg text { font-size: 20px; }
.compact svg text.lbl, .compact svg text.link { font-size: 18px; }
.compact svg text.sm { font-size: 17px; }
.compact svg text.xs { font-size: 16px; }
.compact svg text.val, .compact svg text.big { font-size: 22px; }
.compact .hstats { width: 100%; justify-content: space-between; }
.compact .hstat { align-items: flex-start; }
.diagram svg { width: 100%; height: auto; display: block; font-family: inherit; }
svg text { fill: var(--primary-text-color); font-size: 13px; }
svg text.lbl { fill: var(--secondary-text-color); font-size: 11px; }
svg text.sm { font-size: 12px; }
svg text.xs { font-size: 11px; }
svg text.val { font-size: 13px; font-weight: 500; }
svg text.big { font-size: 15px; }
svg text.strong { font-weight: 500; }
svg text.light { fill: #fff; }
svg text.muted { fill: var(--secondary-text-color); }
svg text.warn { fill: #6b4500; }
svg text.stoptxt { fill: #00504a; }
svg text.link { fill: var(--primary-color); font-size: 12px; }
svg [data-entity] { cursor: pointer; }
svg .box { fill: var(--card-background-color, #fff); stroke: var(--divider-color, #d5d9de); }
svg .hpbox { fill: var(--secondary-background-color, #fafbfc); }
svg .box.warnbox { fill: #fff4dc; stroke: #e0b65c; }
svg .hp { cursor: pointer; outline: none; }
svg .hp:focus-visible .hpbox { stroke: var(--primary-color); stroke-width: 2; }
svg .div { stroke: var(--divider-color, #e3e6ea); }
svg .pill { fill: var(--secondary-background-color, #f1f3f4); }
svg .pill.stop { fill: #dff1ef; }
svg .valve { fill: var(--card-background-color, #fff); stroke-width: 2; }
svg .valve-arrow { stroke: var(--primary-text-color); }
svg .pumpbg { fill: var(--card-background-color, #fff); }
svg .pump { cursor: pointer; }
svg .spin { transform-box: fill-box; transform-origin: center; animation: calibra-spin 1.2s linear infinite; }
@keyframes calibra-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { svg .spin { animation: none; } }
svg .dim text { opacity: 0.6; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; }
.stat { padding: 10px 12px; border-radius: 10px; background: var(--secondary-background-color); cursor: pointer; }
.stat .part { text-decoration: underline dotted; text-underline-offset: 3px; text-decoration-color: var(--secondary-text-color); }
.detail { display: flex; flex-direction: column; gap: 12px; }
.dhead { display: flex; justify-content: space-between; align-items: center; }
.dtitle { font-size: 16px; font-weight: 500; }
.back { background: none; border: 0; color: var(--primary-color); font: inherit; font-size: 13px; cursor: pointer; padding: 8px; }
.dgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
.dcard { padding: 12px; border-radius: 10px; cursor: pointer; }
.dcard.warm { background: rgba(217, 98, 43, 0.12); }
.dcard.cold { background: rgba(47, 111, 179, 0.12); }
.drows { display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
.drow { display: flex; justify-content: space-between; cursor: pointer; }
.drow .lbl { font-size: 13px; }
.hr { height: 1px; background: var(--divider-color); }
svg .tank { cursor: pointer; outline: none; }
svg .tank:hover .tankbody, svg .tank:focus-visible .tankbody { stroke: var(--primary-color); stroke-width: 2; }
.thead { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.tlegs { display: flex; gap: 18px; flex-wrap: wrap; }
.tleg { display: flex; align-items: center; gap: 6px; cursor: pointer; }
.tleg i { width: 14px; height: 4px; border-radius: 2px; display: inline-block; }
.tleg i.top, svg .tl.top { background: #d0453a; stroke: #d0453a; }
.tleg i.bot, svg .tl.bot { background: #2f6fb3; stroke: #2f6fb3; }
.tleg .lbl { font-size: 13px; }
.rngs { display: flex; gap: 4px; }
.rng { font: inherit; font-size: 12px; padding: 6px 10px; min-height: 32px; border-radius: 16px; border: 1px solid var(--divider-color, #d5d9de); background: none; color: var(--primary-text-color); cursor: pointer; }
.rng.on { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
.tlim { font-size: 12px; }
.tmsg { font-size: 13px; color: var(--secondary-text-color); padding: 40px 0; text-align: center; }
svg.tchart { width: 100%; height: auto; display: block; font-family: inherit; }
svg .rad { cursor: pointer; outline: none; }
svg .rad:hover .radbox, svg .rad:focus-visible .radbox { stroke: var(--primary-color); stroke-width: 2; }
.tleg i.cout { background: var(--primary-text-color); width: 3px; height: 14px; }
.tleg i.ccurve { background: #d9622b; width: 12px; height: 12px; border-radius: 50%; }
.tleg i.cset { background: none; box-sizing: border-box; border: 2.5px solid #2f6fb3; width: 12px; height: 12px; border-radius: 50%; }
.tleg i.csup { background: #d0453a; }
svg.cchart .cline { fill: none; stroke: #d9622b; stroke-width: 2.5; stroke-linejoin: round; }
svg.cchart .cpt { fill: var(--card-background-color, #fff); stroke: #d9622b; stroke-width: 2; }
svg.cchart .cnow { stroke: var(--primary-text-color); stroke-width: 1.5; stroke-dasharray: 3 4; stroke-opacity: 0.7; }
svg.cchart .cgive { fill: #d9622b; stroke: var(--card-background-color, #fff); stroke-width: 2; }
svg.cchart .csetm { fill: var(--card-background-color, #fff); stroke: #2f6fb3; stroke-width: 2.5; }
svg.cchart .csupm { stroke: #d0453a; stroke-width: 3.5; stroke-linecap: round; fill: none; }
svg.tchart .grid { stroke: var(--divider-color, #e3e6ea); }
svg.tchart .grid.mid { stroke: var(--secondary-text-color); stroke-opacity: 0.35; }
svg.tchart .lim { stroke: var(--secondary-text-color); stroke-dasharray: 4 4; stroke-opacity: 0.7; }
svg.tchart text.ax { fill: var(--secondary-text-color); font-size: 11px; }
svg.tchart .tl { fill: none; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
svg.tchart .legio { fill: rgba(217, 130, 43, 0.18); }
svg.tchart text.legiotxt { fill: #9a5a12; font-weight: 600; font-size: 10px; }
.lgsw { display: inline-block; width: 10px; height: 10px; border-radius: 2px; background: rgba(217, 130, 43, 0.35); margin-right: 6px; vertical-align: -1px; }
`;

// ---------------------------------------------------------------------------------------
// Energy signature: daily electricity use against daily mean outdoor temperature, one
// series per period (e.g. the old heat pump and the new one), from long-term statistics.

const SIG_COLORS = ["var(--calibra-sig-old, #9e9e9e)", "var(--calibra-sig-new, #2f6fb3)", "#d9622b", "#4f8f36"];

// Hourly statistics → one row per local day: kWh used and mean temperature.
// Only complete days count: 24 hours of energy and at least 20 hours of temperature.
function aggregateDays(energyRows, tempRows) {
  const days = new Map();
  const day = (ms) => {
    const d = new Date(ms);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const get = (k) => days.get(k) || days.set(k, { kwh: 0, eh: 0, ts: 0, th: 0 }).get(k);
  for (const r of energyRows || []) {
    if (r.change === null || r.change === undefined) continue;
    const v = get(day(r.start));
    v.kwh += r.change;
    v.eh += 1;
  }
  for (const r of tempRows || []) {
    if (r.mean === null || r.mean === undefined) continue;
    const v = get(day(r.start));
    v.ts += r.mean;
    v.th += 1;
  }
  return [...days.entries()]
    .filter(([, v]) => v.eh >= 24 && v.th >= 20 && v.kwh >= 0)
    .map(([date, v]) => ({ date, kwh: v.kwh, t: v.ts / v.th }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Least-squares y = a + b·t + c·t² (falls back to a straight line for narrow ranges).
// Several temperature sources (an id or a list): for each hour the first one with a value
// is used, so a gap in the main sensor is filled from the next instead of losing the day.
function mergeTemps(rowsPerSource) {
  const byHour = new Map();
  for (const rows of rowsPerSource) {
    for (const r of rows || []) {
      if (r.mean === null || r.mean === undefined || byHour.has(r.start)) continue;
      byHour.set(r.start, r);
    }
  }
  return [...byHour.values()].sort((a, b) => a.start - b.start);
}

const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []);

function fitQuad(points) {
  const n = points.length;
  if (n < 3) return null;
  let s1 = 0, s2 = 0, s3 = 0, s4 = 0, y0 = 0, y1 = 0, y2 = 0;
  for (const p of points) {
    const t = p.t, t2 = t * t;
    s1 += t; s2 += t2; s3 += t2 * t; s4 += t2 * t2; y0 += p.kwh; y1 += p.kwh * t; y2 += p.kwh * t2;
  }
  const det = (a, b, c, d, e, f, g, h, i) => a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  const D = det(n, s1, s2, s1, s2, s3, s2, s3, s4);
  if (Math.abs(D) < 1e-9) return null;
  const a = det(y0, s1, s2, y1, s2, s3, y2, s3, s4) / D;
  const b = det(n, y0, s2, s1, y1, s3, s2, y2, s4) / D;
  const c = det(n, s1, y0, s1, s2, y1, s2, s3, y2) / D;
  return (t) => a + b * t + c * t * t;
}

function inPeriod(date, p) {
  return (!p.start || date >= String(p.start)) && (!p.end || date < String(p.end));
}

class CalibraSignatureCard extends HTMLElement {
  static getStubConfig() {
    return {
      energy: "sensor.heat_pump_energy",
      temperature: `sensor.${TG}_outdoor_temperature`,
      start: "2025-10-01",
      periods: [{ name: "Gammal pump", end: "2026-06-15" }, { name: "Ny pump", start: "2026-09-25" }],
    };
  }

  setConfig(config) {
    if (!config?.energy || !asList(config?.temperature).length) throw new Error("energy and temperature are required");
    if (!Array.isArray(config.periods) || !config.periods.length) throw new Error("periods must be a non-empty list");
    this._config = { reference: 5, title: null, ...config };
    this._days = null;
    this._fetchedAt = 0;
    this._dragRef = null;
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    // A reference that follows a sensor moves the line when the sensor's (rounded) value changes
    if (first || this._ref() !== this._shownRef) this._render();
    if (Date.now() - this._fetchedAt > 60 * 60 * 1000) this._fetch();
  }

  // The reference from the config: a fixed temperature, or an entity id whose state it follows
  // (rounded to half a degree, so the card is not redrawn on every small change).
  _followsEntity() {
    const r = this._config?.reference;
    return typeof r === "string" && r.includes(".");
  }

  _baseRef() {
    const r = this._config?.reference;
    if (r === null || r === undefined || r === "") return null;
    if (this._followsEntity()) {
      const v = parseFloat(this._hass?.states?.[r]?.state);
      // + 0 turns −0 (from rounding −0.2) into 0, which is otherwise printed as "−0 °C"
      return Number.isFinite(v) ? Math.round(v * 2) / 2 + 0 : (this._config.reference_fallback ?? 5);
    }
    return Number(r);
  }

  // What the card reads the curves at: where the viewer dragged the line, else the config's reference
  _ref() {
    return this._dragRef !== null && this._dragRef !== undefined ? this._dragRef : this._baseRef();
  }

  getCardSize() { return 6; }

  getGridOptions() { return { columns: "full", min_columns: 6, rows: "auto" }; }

  async _fetch() {
    if (!this._hass?.callWS) return;
    this._fetchedAt = Date.now();
    const c = this._config;
    try {
      const r = await this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(c.start || Date.now() - 365 * 864e5).toISOString(),
        statistic_ids: [c.energy, ...asList(c.temperature)],
        period: "hour",
        types: ["change", "mean"],
      });
      this._days = aggregateDays(r[c.energy], mergeTemps(asList(c.temperature).map((id) => r[id])));
      this._error = null;
    } catch (err) {
      this._error = String(err?.message || err);
    }
    this._render();
  }

  _model() {
    const c = this._config, ref = this._ref();
    // `exclude` drops date ranges (start inclusive, end exclusive) from every period
    const days = (this._days || []).filter((d) => !asList(c.exclude).some((x) => (x?.start || x?.end) && inPeriod(d.date, x)));
    const series = c.periods.map((p, i) => {
      const pts = days.filter((d) => inPeriod(d.date, p));
      const f = pts.length >= 5 ? fitQuad(pts) : null;
      const lo = pts.length ? Math.min(...pts.map((d) => d.t)) : null;
      const hi = pts.length ? Math.max(...pts.map((d) => d.t)) : null;
      const covers = f && ref !== null && lo <= ref && hi >= ref;
      return { name: p.name || `Period ${i + 1}`, color: p.color || SIG_COLORS[i % SIG_COLORS.length], pts, f, lo, hi,
        atRef: covers ? f(ref) : null, accent: i === c.periods.length - 1 };
    });
    // Last period against the first at the reference: positive = lower use
    const first = series[0], last = series.at(-1);
    const pct = series.length >= 2 && first.atRef !== null && last.atRef !== null && first.atRef > 0
      ? Math.round((1 - last.atRef / first.atRef) * 100) : null;
    return { series, ref, pct };
  }

  _svg(m) {
    const c = this._config, lang = (this._hass?.locale?.language || "sv").startsWith("sv") ? "sv" : "en";
    const all = m.series.flatMap((s) => s.pts);
    const tmin = Math.floor(Math.min(-5, ...all.map((d) => d.t)) / 5) * 5;
    const tmax = Math.ceil(Math.max(15, ...all.map((d) => d.t)) / 5) * 5;
    const kmax = Math.ceil(Math.max(20, ...all.map((d) => d.kwh)) / 10) * 10;
    const L = 52, R = 740, Y0 = 20, B = 300;
    const x = (t) => L + (t - tmin) / (tmax - tmin) * (R - L);
    const y = (k) => B - k / kmax * (B - Y0);
    const step = kmax > 60 ? 20 : 10;
    const yt = Array.from({ length: Math.floor(kmax / step) + 1 }, (_, i) => i * step);
    const xt = Array.from({ length: Math.floor((tmax - tmin) / 5) + 1 }, (_, i) => tmin + i * 5);
    const f1 = (v) => fmt(v, 1, "", lang);
    this._scale = { tmin, tmax, L, R };
    const ref = m.ref;
    const help = lang === "sv"
      ? `Referenstemperatur ${refLabel(ref, lang)} °C. Dra i grafen eller använd vänster- och högerpil för att flytta den.`
      : `Reference temperature ${refLabel(ref, lang)} °C. Drag in the chart or use the left and right arrow keys to move it.`;
    // The focus ring (class "kbd") is for the keyboard, not after a drag with the mouse or a finger
    let out = `<svg class="plot${this._byPointer ? "" : " kbd"}" viewBox="0 0 760 340" role="img" tabindex="0" aria-label="${esc((c.title || "Energisignatur") + ". " + help)}">`;
    out += yt.map((v) => `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="lbl">${v}</text>`).join("");
    out += `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="axis"/>`;
    out += xt.map((v) => `<text x="${x(v)}" y="${B + 16}" text-anchor="middle" class="lbl">${v}</text>`).join("");
    out += `<text x="${R}" y="${B + 34}" text-anchor="end" class="lbl">${lang === "sv" ? "Utetemperatur, dygnsmedel (°C)" : "Outdoor temperature, daily mean (°C)"}</text>`;
    out += `<text x="${L}" y="${Y0 - 6}" class="lbl">kWh/${lang === "sv" ? "dygn" : "day"}</text>`;
    if (ref !== null && ref >= tmin && ref <= tmax) {
      const live = this._dragRef === null && this._followsEntity();
      const tag = `${refLabel(ref, lang)} °C${live ? (lang === "sv" ? " · ute nu" : " · outside now") : ""}`;
      // the difference at this temperature, in the newest period's colour
      const diff = m.pct === null ? "" : pctLabel(m.pct, lang);
      const anchor = x(ref) > R - 120 ? "end" : x(ref) < L + 120 ? "start" : "middle";
      out += `<line x1="${x(ref)}" x2="${x(ref)}" y1="${Y0}" y2="${B}" class="ref"/>`;
      out += `<text x="${x(ref)}" y="${Y0 - 6}" text-anchor="${anchor}" class="reftag">${esc(tag)}${diff
        ? `<tspan class="sep"> · </tspan><tspan class="refpct" fill="${m.series.at(-1).color}">${esc(diff)}</tspan>` : ""}</text>`;
    }
    for (const s of m.series) {
      const op = s.accent ? 0.9 : 0.4, r = s.accent ? 3.5 : 2.5;
      out += s.pts.map((d) => `<circle cx="${x(d.t).toFixed(1)}" cy="${y(d.kwh).toFixed(1)}" r="${r}" fill="${s.color}" fill-opacity="${op}"><title>${esc(s.name)} ${d.date}: ${f1(d.kwh)} kWh, ${f1(d.t)} °C</title></circle>`).join("");
      if (s.f) {
        const pts = Array.from({ length: 41 }, (_, j) => s.lo + (s.hi - s.lo) * j / 40);
        out += `<path d="${pts.map((t, j) => `${j ? "L" : "M"}${x(t).toFixed(1)},${y(Math.max(0, s.f(t))).toFixed(1)}`).join(" ")}" fill="none" stroke="${s.color}" stroke-width="2.5"/>`;
      }
      if (s.atRef !== null) out += `<circle cx="${x(ref)}" cy="${y(s.atRef)}" r="5" fill="none" stroke="${s.color}" stroke-width="2"/>`;
    }
    return out + "</svg>";
  }

  _html() {
    const c = this._config;
    if (!c) return "";
    const lang = (this._hass?.locale?.language || "sv").startsWith("sv") ? "sv" : "en";
    const m = this._model();
    const last = m.series.at(-1), first = m.series.at(0);
    const rl = refLabel(m.ref, lang);
    // The finding row is always there, so the card keeps its height when the line is moved to a
    // temperature where a period has no data: it then says which periods are missing
    let finding = "", missing = false;
    if (m.pct !== null) {
      finding = lang === "sv"
        ? `${last.name}: ${fmt(last.atRef, 1, "", lang)} kWh/dygn vid ${rl} °C mot ${fmt(first.atRef, 1, "", lang)} (${pctLabel(m.pct, lang)})`
        : `${last.name}: ${fmt(last.atRef, 1, "", lang)} kWh/day at ${rl} °C vs ${fmt(first.atRef, 1, "", lang)} (${pctLabel(m.pct, lang)})`;
    } else if (this._days !== null && m.ref !== null && m.series.length >= 2) {
      const names = m.series.filter((s) => s.atRef === null).map((s) => s.name);
      const list = names.join(lang === "sv" ? " och " : " and ");
      finding = lang === "sv"
        ? `Ingen jämförelse vid ${rl} °C: ${list} saknar mätdagar där`
        : `No comparison at ${rl} °C: no days measured there for ${list}`;
      missing = true;
    }
    const legend = m.series.map((s) => `<span class="leg"><i style="background:${s.color}"></i>${esc(s.name)} · ${s.pts.length} ${lang === "sv" ? "dygn" : "days"} · ${s.atRef !== null ? `${fmt(s.atRef, 1, "", lang)} kWh` : "–"} ${lang === "sv" ? "vid" : "at"} ${rl} °C</span>`).join("");
    const body = this._error ? `<div class="msg">${esc(this._error)}</div>`
      : this._days === null ? `<div class="msg">${lang === "sv" ? "Hämtar statistik…" : "Loading statistics…"}</div>`
      : this._svg(m);
    // After a drag: a button back to the configured reference (or the sensor it follows)
    let reset = "";
    if (this._dragRef !== null) {
      const base = this._baseRef();
      const what = this._followsEntity()
        ? (lang === "sv" ? `ute nu (${refLabel(base, lang)} °C)` : `outside now (${refLabel(base, lang)} °C)`)
        : `${refLabel(base, lang)} °C`;
      reset = `<button type="button" class="reset">${lang === "sv" ? "Tillbaka till" : "Back to"} ${esc(what)}</button>`;
    }
    return `<ha-card><div class="wrap">
      <div class="head"><div class="title">${esc(c.title || (lang === "sv" ? "Energisignatur" : "Energy signature"))}</div>${reset}</div>
      <div class="finding${missing ? " none" : ""}">${finding ? esc(finding) : "&nbsp;"}</div>
      <div class="legend">${legend}</div>
      ${body}
    </div></ha-card>`;
  }

  _render() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this._listen();
    }
    this._shownRef = this._ref();
    // Every redraw replaces the chart, so keep the keyboard focus on it when it had it
    const hadFocus = this.shadowRoot.activeElement?.classList?.contains?.("plot");
    this.shadowRoot.innerHTML = `<style>${SIG_STYLE}</style>${this._html()}`;
    if (this._refocus || hadFocus) {
      this._refocus = false;
      this.shadowRoot.querySelector?.("svg.plot")?.focus({ preventScroll: true });
    }
  }

  // Temperature under a pointer, from the chart's on-screen box (half-degree steps, inside the axis)
  _tAt(clientX) {
    const svg = this.shadowRoot?.querySelector?.("svg.plot"), s = this._scale;
    if (!svg || !s) return null;
    const box = svg.getBoundingClientRect();
    if (!box.width) return null;
    const vx = (clientX - box.left) / box.width * 760;
    const t = s.tmin + (vx - s.L) / (s.R - s.L) * (s.tmax - s.tmin);
    return Math.round(Math.min(s.tmax, Math.max(s.tmin, t)) * 2) / 2;
  }

  _setDragRef(t) {
    if (t === null || t === undefined || t === this._dragRef) return;
    this._dragRef = t;
    this._render();
  }

  // Drag (or tap) in the chart to read the curves at another temperature; the arrow keys move it a
  // degree; the button puts it back. The listeners sit on the shadow root, which outlives each redraw.
  _listen() {
    const root = this.shadowRoot;
    if (!root.addEventListener) return;
    const on = (ev, cls) => ev.composedPath().some((n) => n.classList?.contains?.(cls));
    const move = (ev) => this._setDragRef(this._tAt(ev.clientX));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    root.addEventListener("pointerdown", (ev) => {
      if (!on(ev, "plot") || ev.button > 0) return;
      // The redraw replaces the chart under the pointer, so the browser's own focus-on-press
      // would land on a removed element: skip it and focus the new chart instead
      ev.preventDefault();
      this._refocus = true;
      this._byPointer = true;
      this._setDragRef(this._tAt(ev.clientX));
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    });
    root.addEventListener("click", (ev) => {
      if (!on(ev, "reset")) return;
      this._dragRef = null;
      this._render();
    });
    root.addEventListener("keydown", (ev) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
      if (!step || !on(ev, "plot") || !this._scale) return;
      ev.preventDefault();
      const s = this._scale, cur = this._ref() ?? (s.tmin + s.tmax) / 2;
      this._refocus = true;
      this._byPointer = false;
      this._setDragRef(Math.min(s.tmax, Math.max(s.tmin, Math.round(cur) + step)));
    });
  }
}

// "40 % lägre" / "12 % högre" (positive = the newest period uses less)
function pctLabel(pct, lang) {
  if (lang === "sv") return pct >= 0 ? `${pct} % lägre` : `${-pct} % högre`;
  return pct >= 0 ? `${pct}% lower` : `${-pct}% higher`;
}

// "5" for whole degrees, "6,5" otherwise
function refLabel(t, lang) {
  if (t === null || t === undefined || !Number.isFinite(t)) return "–";
  return fmt(t + 0, Number.isInteger(t) ? 0 : 1, "", lang);
}

const SIG_STYLE = `
:host { display: block; }
.wrap { padding: 16px 20px; display: flex; flex-direction: column; gap: 8px; color: var(--primary-text-color); }
.head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; min-height: 36px; }
.title { font-size: 18px; font-weight: 500; }
.reset { font: inherit; font-size: 13px; color: var(--primary-color); background: none; border: 1px solid var(--divider-color, #e0e0e0); border-radius: 16px; padding: 6px 12px; min-height: 36px; cursor: pointer; }
.finding { font-size: 14px; min-height: 1.45em; }
.finding.none { color: var(--secondary-text-color); }
.legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 12px; color: var(--secondary-text-color); }
.leg i { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 6px; }
.msg { font-size: 13px; color: var(--secondary-text-color); padding: 24px 0; }
svg { width: 100%; height: auto; display: block; font-family: inherit; }
svg text { font-size: 11px; fill: var(--secondary-text-color); }
svg .grid { stroke: var(--divider-color, #e0e0e0); }
svg .axis { stroke: var(--secondary-text-color); stroke-opacity: 0.5; }
svg .ref { stroke: var(--secondary-text-color); stroke-dasharray: 4 4; stroke-opacity: 0.6; }
svg .reftag { font-size: 11px; font-weight: 600; fill: var(--primary-text-color); }
svg .reftag .sep { fill: var(--secondary-text-color); font-weight: 400; }
svg.plot { cursor: ew-resize; touch-action: pan-y; outline: none; border-radius: 4px; }
svg.plot.kbd:focus-visible { box-shadow: 0 0 0 2px var(--primary-color); }
`;

if (!customElements.get("calibra-signature-card")) {
  customElements.define("calibra-signature-card", CalibraSignatureCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "calibra-signature-card",
    name: "Calibra Signature Card",
    description: "Energy signature: daily kWh against outdoor temperature, compared between periods (e.g. old vs new heat pump).",
    documentationURL: "https://github.com/JanJoh/calibra-card",
  });
}

if (!customElements.get("calibra-card")) {
  customElements.define("calibra-card", CalibraCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "calibra-card",
    name: "Calibra Card",
    description: "Thermia Calibra ground source heat pump: borehole, compressor, diverting valve, tank and water heater.",
    documentationURL: "https://github.com/JanJoh/calibra-card",
  });
  console.info(`%c CALIBRA-CARD %c ${CARD_VERSION} `, "color:#fff;background:#d9622b;font-weight:600", "color:#d9622b;background:#fff");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CalibraCard, CalibraSignatureCard, DEFAULT_ENTITIES, curveAt, curveChart, tankColor, fmt, sinceWhen, aggregateDays, mergeTemps, fitQuad, refLabel, pctLabel, tankPoints, tankChart, legionellaRuns, nextLegionella };   // for the tests
}
