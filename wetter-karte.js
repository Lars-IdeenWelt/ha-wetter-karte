/**
 * Wetter-Karte für Home Assistant
 * 5-Tage-Vorhersage mit eigenen Sensoren und Regensensor. Keine Abhängigkeiten.
 */
const VERSION = "1.8.0";
const DAYS = 5;
const DISPLAYS = ["all", "collapsible", "current", "forecast"];
const STYLES = ["standard", "sky"];
const HIDEABLE = ["feels_like", "humidity", "wind", "brightness", "pressure", "rain_amount", "rain_probability"];
// Einstellbare Höhen in Pixeln.
const CURRENT_HEIGHT = { min: 130, max: 400 };
const FORECAST_HEIGHT = { min: 130, max: 500, default: 303 };

// Bausteine der eigenen Anordnung: erlaubte Breite (Spalten) und Höhe (Zeilen), jeweils [min, max, Standard].
const COLUMNS = 6;
const ROW = 32; // Zeilenhöhe und Abstand in Pixeln
const GAP = 6;
const VALUES = ["feels_like", "humidity", "wind", "brightness", "pressure", "rain_amount"];
const BLOCKS = {
  title: { w: [3, 6, 6], h: [1, 2, 1] },
  temperature: { w: [2, 6, 3], h: [1, 8, 3] },
  icon: { w: [1, 6, 2], h: [1, 8, 3] },
  moon: { w: [1, 6, 1], h: [1, 8, 3] },
  ...Object.fromEntries(VALUES.map((v) => [v, { w: [1, 6, 1], h: [1, 6, 1] }])),
  forecast: { w: [6, 6, 6], h: [4, 13, 8] },
  spacer: { w: [1, 6, 1], h: [1, 6, 1] },
  sensor: { w: [1, 6, 2], h: [1, 6, 2] },
};
const REPEATABLE = ["sensor", "spacer"]; // Alle anderen Bausteine gibt es nur einmal.
const VALUE_ICONS = {
  feels_like: "mdi:thermometer", humidity: "mdi:water-percent", wind: "mdi:weather-windy",
  brightness: "mdi:brightness-6", pressure: "mdi:gauge", rain_amount: "mdi:weather-rainy",
};

/* ---------------------------------------------------------------- Texte */

const TEXT = {
  de: {
    display: { all: "Aktuell und Vorhersage", collapsible: "Aktuell, Vorhersage ausklappbar", current: "Nur aktuell", forecast: "Nur Vorhersage" },
    style: { standard: "Bild nur oben", sky: "Bild über die ganze Karte" },
    moon: ["Neumond", "Zunehmende Sichel", "Zunehmender Halbmond", "Zunehmender Mond", "Vollmond", "Abnehmender Mond", "Abnehmender Halbmond", "Abnehmende Sichel"],
    forecastTitle: "5-Tage-Vorhersage", today: "Heute", raining: "Es regnet", rainingSince: "Es regnet seit", snowing: "Es schneit", snowingSince: "Es schneit seit", rainProbability: "Regenwahrscheinlichkeit (Vorhersage)", dry: "Trocken",
    feels: "Gefühlt", humidity: "Feuchte", wind: "Wind", pressure: "Druck", rainToday: "Regen", brightness: "Licht",
    loading: "Vorhersage wird geladen …",
    noForecast: "Diese Wetter-Entität liefert keine Vorhersage. Bitte in den Karteneinstellungen eine andere auswählen.",
    forecastError: "Vorhersage konnte nicht geladen werden. Neuer Versuch in 30 Sekunden.",
    notFound: "Entität nicht gefunden:",
    conditions: {
      "clear-night": "Klare Nacht", cloudy: "Bewölkt", exceptional: "Unwetter", fog: "Nebel", hail: "Hagel",
      lightning: "Gewitter", "lightning-rainy": "Gewitter mit Regen", partlycloudy: "Teils bewölkt",
      pouring: "Starkregen", rainy: "Regen", snowy: "Schnee", "snowy-rainy": "Schneeregen", sunny: "Sonnig",
      windy: "Windig", "windy-variant": "Windig und bewölkt",
    },
    blocks: {
      title: "Name und Regen-Hinweis", temperature: "Temperatur", icon: "Wettersymbol", moon: "Mond",
      feels_like: "Gefühlte Temperatur", humidity: "Luftfeuchtigkeit", wind: "Wind", brightness: "Helligkeit",
      pressure: "Luftdruck", rain_amount: "Regenmenge heute", forecast: "Vorhersage", spacer: "Abstand", sensor: "Eigener Sensor",
    },
    editor: {
      heading: "Eigene Anordnung",
      intro: "Ordne die Karte aus Bausteinen an: Reihenfolge, Breite und Höhe sind frei wählbar, und du kannst eigene Sensoren hinzufügen.",
      start: "Eigene Anordnung starten", reset: "Zurücksetzen", resetHint: "Entfernt alle Bausteine und stellt die normale Ansicht wieder her.",
      active: "Ziehe einen Baustein an eine andere Stelle, am Handy vorher kurz gedrückt halten. Tippe ihn an und ziehe am blauen Punkt, um die Größe zu ändern.",
      stage: "Vorschau zum Bearbeiten", keys: "Pfeiltasten verschieben, Umschalt und Pfeiltasten ändern die Größe",
      onlyForecast: "Bei „Nur Vorhersage“ wird die eigene Anordnung nicht verwendet.",
      up: "nach oben", down: "nach unten", remove: "entfernen", edit: "Größe und Einstellungen",
      width: "Breite", height: "Höhe", add: "Hinzufügen", choose: "Baustein wählen", noForm: "Bitte die Sensoren im Code-Editor eintragen.",
    },
    pickSensor: "Sensor wählen",
    form: {
      sensor_entity: "Sensor", sensor_name: "Name", sensor_icon: "Symbol", sensor_graph: "Verlauf der letzten 24 Stunden",
      entity: "Wetter-Entität (Vorhersage)", name: "Name", display: "Anzeige", style: "Stil", hide: "Ausblenden", size: "Höhe", current_height: "Höhe oben (aktuell)", forecast_height: "Höhe der Vorhersage", temperature_sensor: "Außentemperatur",
      rain_sensor: "Regensensor", rain_threshold: "Regen ab Messwert über",
      rain_amount_sensor: "Regenmenge heute", feels_like_sensor: "Gefühlte Temperatur",
      humidity_sensor: "Luftfeuchtigkeit", wind_sensor: "Windgeschwindigkeit", pressure_sensor: "Luftdruck",
      brightness_sensor: "Helligkeit", brightness_max: "Helligkeit bei voller Sonne",
      own: "Weitere Sensoren", rain: "Regen",
    },
    help: {
      entity: "Liefert die 5-Tage-Vorhersage und alle Werte, für die kein eigener Sensor gewählt ist.",
      brightness_sensor: "Außensensor, z. B. in lx oder W/m². Bestimmt Himmel, Tag und Nacht.",
      brightness_max: "Höchster Wert deines Sensors an einem klaren Sommertag. Standard: 100000 lx, 1000 W/m² oder 100 %.",
      wind_sensor: "Bestimmt, wie stark Wind und Regen im Bild wehen.",
      rain_sensor: "Binärsensor (an = Regen) oder Messwert der Regenrate, z. B. in mm/h.",
      sensor_graph: "Erscheint ab Breite 2 und Höhe 3, wenn der Sensor Zahlen liefert.",
      current_height: "Standard: etwa 220 px",
      forecast_height: "Standard: etwa 300 px. Unter 270 px entfallen die Regenbalken, unter 200 px auch Datum und Temperaturbalken.",
      hide: "Ausgeblendete Werte bestimmen weiterhin das Bild.",
      rain_threshold: "Nur für Sensoren mit Messwert. Standard: 0",
      rain_amount_sensor: "Sensor mit der Tagesmenge, z. B. in mm.",
    },
  },
  en: {
    display: { all: "Current and forecast", collapsible: "Current, expandable forecast", current: "Current only", forecast: "Forecast only" },
    style: { standard: "Picture at the top only", sky: "Picture across the whole card" },
    moon: ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"],
    forecastTitle: "5-day forecast", today: "Today", raining: "Raining", rainingSince: "Raining since", snowing: "Snowing", snowingSince: "Snowing since", rainProbability: "Chance of rain (forecast)", dry: "Dry",
    feels: "Feels like", humidity: "Humidity", wind: "Wind", pressure: "Pressure", rainToday: "Rain", brightness: "Light",
    loading: "Loading forecast …",
    noForecast: "This weather entity has no forecast. Please choose another one in the card settings.",
    forecastError: "The forecast could not be loaded. Retrying in 30 seconds.",
    notFound: "Entity not found:",
    conditions: {
      "clear-night": "Clear night", cloudy: "Cloudy", exceptional: "Severe weather", fog: "Fog", hail: "Hail",
      lightning: "Thunderstorm", "lightning-rainy": "Thunderstorm with rain", partlycloudy: "Partly cloudy",
      pouring: "Heavy rain", rainy: "Rain", snowy: "Snow", "snowy-rainy": "Sleet", sunny: "Sunny",
      windy: "Windy", "windy-variant": "Windy and cloudy",
    },
    blocks: {
      title: "Name and rain status", temperature: "Temperature", icon: "Weather icon", moon: "Moon",
      feels_like: "Feels-like temperature", humidity: "Humidity", wind: "Wind", brightness: "Brightness",
      pressure: "Pressure", rain_amount: "Rain amount today", forecast: "Forecast", spacer: "Empty space", sensor: "Your own sensor",
    },
    editor: {
      heading: "Custom layout",
      intro: "Arrange the card from blocks: choose their order, width and height, and add your own sensors.",
      start: "Start custom layout", reset: "Reset", resetHint: "Removes all blocks and restores the normal view.",
      active: "Drag a block to another place; on a phone, press and hold first. Tap it and drag the blue dot to change its size.",
      stage: "Editable preview", keys: "arrow keys move, Shift and arrow keys resize",
      onlyForecast: "The custom layout is not used with “Forecast only”.",
      up: "move up", down: "move down", remove: "remove", edit: "size and settings",
      width: "Width", height: "Height", add: "Add", choose: "Choose a block", noForm: "Please enter the sensors in the code editor.",
    },
    pickSensor: "Choose a sensor",
    form: {
      sensor_entity: "Sensor", sensor_name: "Name", sensor_icon: "Icon", sensor_graph: "Last 24 hours",
      entity: "Weather entity (forecast)", name: "Name", display: "Display", style: "Style", hide: "Hide", size: "Height", current_height: "Height of the top (current)", forecast_height: "Height of the forecast", temperature_sensor: "Outdoor temperature",
      rain_sensor: "Rain sensor", rain_threshold: "Raining when value is above",
      rain_amount_sensor: "Rain amount today", feels_like_sensor: "Feels-like temperature",
      humidity_sensor: "Humidity", wind_sensor: "Wind speed", pressure_sensor: "Pressure",
      brightness_sensor: "Brightness", brightness_max: "Brightness in full sun",
      own: "More sensors", rain: "Rain",
    },
    help: {
      entity: "Provides the 5-day forecast and every value you do not pick a sensor for.",
      brightness_sensor: "Outdoor sensor, e.g. in lx or W/m². Controls the sky, day and night.",
      brightness_max: "Highest reading of your sensor on a clear summer day. Default: 100000 lx, 1000 W/m² or 100 %.",
      wind_sensor: "Controls how strongly wind and rain blow in the picture.",
      rain_sensor: "Binary sensor (on = rain) or a rain rate reading, e.g. in mm/h.",
      sensor_graph: "Shown from width 2 and height 3 if the sensor provides numbers.",
      current_height: "Default: about 220 px",
      forecast_height: "Default: about 300 px. Below 270 px the rain bars are dropped, below 200 px also the date and temperature bars.",
      hide: "Hidden values still control the picture.",
      rain_threshold: "Only for sensors with a reading. Default: 0",
      rain_amount_sensor: "Sensor with the daily total, e.g. in mm.",
    },
  },
};
const textFor = (lang) => ((lang || "de").startsWith("de") ? TEXT.de : TEXT.en);

/* --------------------------------------------------------------- Helfer */

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const usable = (s) => !!s && s.state !== "unavailable" && s.state !== "unknown";
/** Eingestellte Höhe im erlaubten Bereich, null ohne Einstellung. */
const heightOf = (value, { min, max }) => (num(value) === null ? null : Math.min(Math.max(num(value), min), max));
const clamp = (v, [min, max, def]) => Math.min(Math.max(Math.round(num(v) ?? def), min), max);

/** Bausteine mit gültigen Größen, null ohne eigene Anordnung. */
const readBlocks = (config) =>
  config.blocks ? config.blocks.map((b) => ({ ...b, w: clamp(b.w, BLOCKS[b.type].w), h: clamp(b.h, BLOCKS[b.type].h) })) : null;
const rowsToPx = (h) => h * (ROW + GAP) - GAP;

/** Anfangsanordnung, die der normalen Ansicht entspricht. */
function defaultBlocks(config, hass) {
  const block = (type, w = BLOCKS[type].w[2]) => ({ type, w, h: BLOCKS[type].h[2] });
  const attrs = hass?.states[config.entity]?.attributes || {};
  const attrOf = { feels_like: "apparent_temperature", humidity: "humidity", wind: "wind_speed", pressure: "pressure" };
  const values = VALUES.filter((v) => (config[`${v}_sensor`] || num(attrs[attrOf[v]]) !== null) && !(config.hide || []).includes(v));
  const widths = [[], [6], [3, 3], [2, 2, 2], [2, 1, 1, 2], [2, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]][values.length];
  return [block("title"), block("temperature"), block("moon"), block("icon"), ...values.map((v, i) => block(v, widths[i])), block("forecast")];
}

/* Verlauf der letzten 24 Stunden, für alle Karten auf der Seite gemeinsam. */
const HISTORY = new Map();
const HISTORY_SPAN = 24 * 3600e3;
const HISTORY_SLOTS = 96; // je 15 Minuten

/** Mittelwert je Viertelstunde. Zwischen zwei Meldungen gilt der letzte Wert, null heißt: keine Daten. */
function toSlots(raw, start) {
  const slots = [];
  let last = null;
  let i = 0;
  let min = Infinity;
  let max = -Infinity;
  const width = HISTORY_SPAN / HISTORY_SLOTS;
  for (let k = 0; k < HISTORY_SLOTS; k++) {
    const end = start + (k + 1) * width;
    let sum = 0;
    let count = 0;
    for (; i < raw.length && (raw[i].lc ?? raw[i].lu) * 1000 < end; i++) {
      last = num(raw[i].s);
      if (last === null) continue;
      sum += last;
      count++;
      min = Math.min(min, last);
      max = Math.max(max, last);
    }
    slots.push(count ? sum / count : last);
  }
  return { slots, min, max, start };
}

/** Lädt den Verlauf höchstens alle 10 Minuten neu. Bis dahin bleibt der alte stehen. */
function loadHistory(hass, id) {
  const old = HISTORY.get(id);
  if (old && Date.now() - old.at < 600e3) return old;
  const now = Date.now();
  const entry = { at: now, data: old?.data || null };
  HISTORY.set(id, entry);
  const start = now - HISTORY_SPAN;
  entry.promise = Promise.resolve().then(() => hass.callWS({
    type: "history/history_during_period", entity_ids: [id],
    start_time: new Date(start).toISOString(), end_time: new Date(now).toISOString(),
    minimal_response: true, no_attributes: true,
  })).then((result) => { entry.data = toSlots(result?.[id] || [], start); })
    .catch((err) => {
      entry.at = now - 540e3; // In einer Minute noch einmal versuchen.
      console.warn(`wetter-karte: Verlauf von ${id} nicht verfügbar`, err);
    });
  return entry;
}

/** Ungefähre Textbreite in em, damit Werte immer in ihren Baustein passen. */
const textEm = (text) => [...String(text)].reduce((sum, c) => sum + (/[.,:°'il ]/.test(c) ? 0.3 : /[mwMW%]/.test(c) ? 0.9 : 0.6), 0);
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const WET = ["rainy", "pouring", "lightning-rainy", "snowy", "snowy-rainy", "hail"];

/** Fasst Vorhersage-Einträge (täglich, halbtäglich oder stündlich) zu Kalendertagen zusammen. */
function toDays(forecast, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = new Map();
  for (const f of forecast || []) {
    const date = new Date(f.datetime);
    if (Number.isNaN(date.getTime()) || date < start) continue;
    const key = dayKey(date);
    if (!days.has(key)) days.set(key, { date, temps: [], conds: [], rain: null, prob: null });
    const d = days.get(key);
    for (const t of [num(f.temperature), num(f.templow)]) if (t !== null) d.temps.push(t);
    const rain = num(f.precipitation);
    if (rain !== null) d.rain = (d.rain ?? 0) + rain;
    const prob = num(f.precipitation_probability);
    if (prob !== null) d.prob = Math.max(d.prob ?? 0, prob);
    const h = date.getHours();
    if (f.condition) d.conds.push({ c: f.condition, day: f.is_daytime ?? (h >= 7 && h < 21) });
  }
  return [...days.values()].sort((a, b) => a.date - b.date).slice(0, DAYS).map((d) => {
    const pool = d.conds.some((c) => c.day) ? d.conds.filter((c) => c.day) : d.conds;
    const count = {};
    for (const { c } of pool) count[c] = (count[c] || 0) + 1;
    return {
      date: d.date,
      high: d.temps.length ? Math.max(...d.temps) : null,
      low: d.temps.length > 1 ? Math.min(...d.temps) : null,
      rain: d.rain,
      prob: d.prob,
      condition: Object.keys(count).sort((a, b) => count[b] - count[a])[0] || "cloudy",
    };
  });
}

/**
 * Wertet den Regensensor aus.
 * raining: true / false, oder null, wenn der Sensor dazu nichts aussagen kann.
 */
function readRain(state, threshold = 0) {
  if (!usable(state)) return { raining: null };
  const value = num(state.state);
  if (value === null) {
    const s = state.state.toLowerCase();
    if (["on", "rain", "raining", "wet", "regen", "nass", "true", "yes", "ja"].includes(s)) return { raining: true };
    if (["off", "dry", "no_rain", "none", "trocken", "false", "no", "nein"].includes(s)) return { raining: false };
    return { raining: null };
  }
  const unit = state.attributes.unit_of_measurement || "";
  // Reine Mengen (mm ohne Zeitbezug) steigen nur an: daraus folgt nicht, dass es gerade regnet.
  if (/^(mm|cm|in|l\/m²)$/i.test(unit)) return { raining: null, total: true };
  return { raining: value > threshold, rate: true };
}

/** Windgeschwindigkeit in km/h, egal in welcher Einheit der Sensor misst. */
function toKmh(value, unit = "") {
  const u = unit.toLowerCase();
  if (u === "m/s") return value * 3.6;
  if (u === "mph") return value * 1.609;
  if (["kn", "kt", "kts"].includes(u)) return value * 1.852;
  if (u === "ft/s") return value * 1.097;
  if (["bft", "beaufort"].includes(u)) return 3 * value ** 1.5;
  return value;
}

/**
 * Wertet den Helligkeitssensor aus.
 * share: Anteil an voller Sonne (0–1). clear: Anteil an dem, was bei diesem
 * Sonnenstand unter klarem Himmel möglich wäre, oder null bei zu tiefer Sonne.
 */
function readLight(state, fullSun, sunState) {
  if (!usable(state) || num(state.state) === null) return null;
  const unit = state.attributes.unit_of_measurement || "";
  const max = fullSun > 0 ? fullSun : /^w/i.test(unit) ? 1000 : unit === "%" ? 100 : 100000;
  const share = Math.max(num(state.state), 0) / max;
  const elevation = num(sunState?.attributes?.elevation);
  // Unter 8° Sonnenhöhe entscheidet vor allem Schatten, nicht die Bewölkung.
  const clear = elevation !== null && elevation >= 8 ? share / Math.sin((elevation * Math.PI) / 180) ** 1.2 : null;
  const below = sunState?.state === "below_horizon";
  return { share, clear, night: share < (below ? 0.0005 : 0.0001) };
}

/** Dunkelt eine Farbe ab, f = 0 (unverändert) bis 1 (fast schwarz). */
const darken = (hex, f) =>
  `rgb(${[1, 3, 5].map((i, k) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - f) + [12, 18, 32][k] * f))})`;

const TEMP_STOPS = [[-10, [106, 108, 214]], [0, [66, 139, 222]], [10, [52, 176, 178]], [18, [122, 186, 84]], [25, [240, 178, 50]], [32, [229, 88, 56]]];
function tempColor(t, fahrenheit) {
  const c = fahrenheit ? ((t - 32) * 5) / 9 : t;
  if (c <= TEMP_STOPS[0][0]) return `rgb(${TEMP_STOPS[0][1]})`;
  for (let i = 1; i < TEMP_STOPS.length; i++) {
    const [t1, a] = TEMP_STOPS[i - 1];
    const [t2, b] = TEMP_STOPS[i];
    if (c <= t2) return `rgb(${a.map((v, k) => Math.round(v + ((b[k] - v) * (c - t1)) / (t2 - t1)))})`;
  }
  return `rgb(${TEMP_STOPS[TEMP_STOPS.length - 1][1]})`;
}

/* --------------------------------------------------------------- Symbole */

const cloud = (x = 0, y = 0, s = 1, cls = "cl") =>
  `<path class="${cls}" transform="translate(${x} ${y}) scale(${s})" d="M18 46a11 11 0 0 1-1.200-21.900A15 15 0 0 1 45.600 21.500 12.300 12.300 0 0 1 46 46Z"/>`;
const sun = (cx, cy, r) => {
  let rays = "";
  for (let a = 0; a < 360; a += 45) rays += `<line x1="${cx}" y1="${cy - r - 4.5}" x2="${cx}" y2="${cy - r - 9}" transform="rotate(${a} ${cx} ${cy})"/>`;
  return `<g class="rays">${rays}</g><circle class="sun" cx="${cx}" cy="${cy}" r="${r}"/>`;
};

/**
 * Mondphase als Winkel in Grad: 0 Neumond, 90 erstes Viertel, 180 Vollmond, 270 letztes Viertel.
 * Näherung nach Meeus, "Astronomical Algorithms", Kap. 48.
 */
function moonPhase(date = new Date()) {
  const T = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525;
  const sin = (deg) => Math.sin((deg * Math.PI) / 180);
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const N = 134.9633964 + 477198.8675055 * T;
  const e = D + 6.289 * sin(N) - 2.1 * sin(M) + 1.274 * sin(2 * D - N) + 0.658 * sin(2 * D) + 0.214 * sin(2 * N) + 0.11 * sin(D);
  return ((e % 360) + 360) % 360;
}

/** Mond in seiner aktuellen Phase. flip spiegelt ihn für die Südhalbkugel. */
const moon = (phase, flip) => {
  const R = 21;
  const waxing = phase < 180;
  const c = Math.cos((phase * Math.PI) / 180);
  // Beleuchtet: äußerer Halbkreis plus Schattengrenze als halbe Ellipse.
  const lit = `M0 ${-R}A${R} ${R} 0 0 ${waxing ? 1 : 0} 0 ${R}A${(Math.abs(c) * R).toFixed(2)} ${R} 0 0 ${(c > 0) === waxing ? 0 : 1} 0 ${-R}Z`;
  return `<svg viewBox="-22 -22 44 44"><g${flip ? ' transform="scale(-1 1)"' : ""}><circle class="moon-dark" r="${R}"/><path class="moon" d="${lit}"/>
    <g class="crater"><circle cx="-7" cy="-7" r="4.500"/><circle cx="6" cy="-11" r="2.500"/><circle cx="8" cy="4" r="5"/><circle cx="-5" cy="9" r="3"/><circle cx="-14" cy="3" r="2"/></g></g></svg>`;
};
const drops = (xs) => xs.map((x, i) => `<line class="drop" x1="${x}" y1="${50 + (i % 2) * 2}" x2="${x - 3}" y2="${57 + (i % 2) * 2}"/>`).join("");
const flakes = (xs) => xs.map((x, i) => `<circle class="flake" cx="${x}" cy="${53 + (i % 2) * 5}" r="2.300"/>`).join("");
const bolt = `<path class="bolt" d="M34 38 25 51h7l-3 10 11-14h-7l4-9Z"/>`;
const windLines = (y) => `<g class="wind"><path d="M8 ${y}h30a6 6 0 1 0-6-6"/><path d="M14 ${y + 9}h36a5.500 5.500 0 1 1-5.500 5.500"/></g>`;

const ICONS = {
  "clear-night": (night) => (night ? "" : sun(32, 32, 12)), // Den Mond zeigt der Hintergrund.
  sunny: () => sun(32, 32, 12),
  partlycloudy: (night) => (night ? cloud(0, 0) : sun(42, 22, 9) + cloud(-2, 9, 0.95)),
  cloudy: () => cloud(18, 0, 0.7, "cl2") + cloud(-1, 8, 0.98),
  fog: () => cloud(0, -7) + `<g class="fog"><line x1="12" y1="46" x2="52" y2="46"/><line x1="18" y1="53" x2="46" y2="53"/></g>`,
  rainy: () => cloud(0, -3) + drops([22, 33, 44]),
  pouring: () => cloud(0, -3, 1, "cl2") + drops([17, 25, 33, 41, 49]),
  snowy: () => cloud(0, -3) + flakes([20, 32, 44]),
  "snowy-rainy": () => cloud(0, -3) + drops([20, 44]) + flakes([32]),
  hail: () => cloud(0, -3, 1, "cl2") + flakes([18, 27, 36, 45]),
  lightning: () => cloud(0, -5, 1, "cl2") + bolt,
  "lightning-rainy": () => cloud(0, -5, 1, "cl2") + bolt + drops([18, 49]),
  windy: () => windLines(28),
  "windy-variant": () => cloud(8, -8, 0.85) + windLines(41),
  exceptional: () => `<path class="bolt" d="M32 10 56 52H8Z" stroke-linejoin="round"/><path d="M32 25v13M32 44.500v.500" stroke="#3b2a00" stroke-width="4" stroke-linecap="round"/>`,
};
const icon = (condition, night = false) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true">${(ICONS[condition] || ICONS.cloudy)(night)}</svg>`;

/** Himmel-Verlauf, passend zu Wetterlage und Tageszeit. */
function sky(condition, night) {
  if (night) return WET.includes(condition) || condition.startsWith("lightning") ? ["#151d2b", "#34445a"] : ["#101a3a", "#38497c"];
  if (condition.startsWith("lightning") || condition === "exceptional") return ["#2e3448", "#59617a"];
  if (["snowy", "snowy-rainy", "hail"].includes(condition)) return ["#4b6780", "#6f8ba3"];
  if (WET.includes(condition)) return ["#2f4a63", "#54758f"];
  if (["cloudy", "fog", "windy-variant"].includes(condition)) return ["#466079", "#6d879d"];
  if (condition === "partlycloudy") return ["#27639c", "#5488b4"];
  return ["#1559a3", "#3f8bc9"];
}

/* ------------------------------------------------------------------ CSS */

const CSS = `
:host { display: block; }
ha-card { display: block; position: relative; overflow: hidden; container-type: inline-size; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; text-align: inherit; cursor: pointer; }
button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; border-radius: 6px; }
svg { display: block; width: 100%; height: 100%; overflow: visible; }

.cl { fill: var(--wk-cloud); } .cl2 { fill: var(--wk-cloud-dark); }
.sun { fill: #ffc531; } .rays { stroke: #ffc531; stroke-width: 3; stroke-linecap: round; }
.moon { fill: var(--wk-moon); } .moon-dark { fill: #2b3658; stroke: rgba(244,231,181,.35); stroke-width: .8; } .crater { fill: #7d6a2c; opacity: .16; } .bolt { fill: #ffc531; stroke: #ffc531; stroke-width: 1; }
.drop { stroke: var(--wk-drop); stroke-width: 3; stroke-linecap: round; }
.flake { fill: var(--wk-flake); }
.fog, .wind { fill: none; stroke: var(--wk-cloud-dark); stroke-width: 3.500; stroke-linecap: round; }

.hero {
  --wk-cloud: #fff; --wk-cloud-dark: #cfdbe6; --wk-moon: #f4e7b5; --wk-drop: #a6dcff; --wk-flake: #fff;
  position: relative; overflow: hidden; color: #fff; padding: 18px 20px 16px;
  background: linear-gradient(170deg, var(--sky1), var(--sky2));
}
.hero > *:not(.scene) { position: relative; }
.metrics:empty { display: none; }
/* Feste Höhe: --n-h ist der Platz für Temperatur und Symbol. */
.hero.sized { height: var(--ch); box-sizing: border-box; display: flex; flex-direction: column; padding-top: var(--pad); padding-bottom: var(--pad); }
.sized .now { flex: 1; min-height: 0; margin-top: 4px; }
.sized .temp { font-size: min(calc(var(--n-h) * .56), 84px, 17.6cqw); }
.sized .big { width: min(var(--n-h), 150px, 29cqw); height: min(var(--n-h), 150px, 29cqw); }
.sized .metrics { margin-top: 6px; }
.sized.low .cur { display: flex; align-items: baseline; gap: 12px; }
.sized.low .cur { min-width: 0; }
.sized.low .temp { flex: none; font-size: min(calc(var(--n-h) * .85), 13cqw); }
.sized.low .cond { min-width: 0; margin: 0; font-size: min(16px, 5.1cqw); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sized.low .big { width: min(var(--n-h), 17cqw); height: min(var(--n-h), 17cqw); }
.top { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 28px; font-size: 14px; }
.name { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pill { flex: none; display: flex; align-items: center; gap: 6px; padding: 5px 11px 5px 9px; border-radius: 99px; font-size: 13px; font-weight: 500; background: rgba(0,0,0,.24); }
.pill i { width: 9px; height: 9px; border: 1.500px solid currentColor; border-radius: 0 50% 50% 50%; transform: rotate(45deg); box-sizing: border-box; }
.pill.wet { background: #d9f0ff; color: #0b3f66; }
.pill.wet i { background: currentColor; }
.now { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 6px; }
.temp { font-size: 60px; line-height: 1.050; font-weight: 300; letter-spacing: -.03em; white-space: nowrap; }
.temp small { font-size: .42em; font-weight: 400; letter-spacing: 0; vertical-align: .85em; margin-left: 3px; }
.cond { font-size: 16px; margin-top: 2px; }
.big { flex: none; width: 104px; height: 104px; }
/* Immer eine Zeile: Die Schrift schrumpft mit Kartenbreite und Anzahl der Werte (--m). */
.metrics { display: flex; justify-content: space-between; gap: 4px; margin-top: 14px; font-size: min(14px, calc(100cqw / var(--m, 5) / 4.6)); }
.metrics.few { justify-content: flex-start; gap: 28px; }
.metrics span { display: block; font-size: .88em; white-space: nowrap; }
.metrics b { display: block; font-size: 1em; font-weight: 500; white-space: nowrap; }
.metrics small { font-size: .82em; font-weight: 400; }

.scene { --wk-moon: #d2c9a4; position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.moonlight { --size: min(72px, 22cqw, calc(var(--n-h, 104px) * .8)); position: absolute; left: calc(50% - var(--size) / 2); top: calc(var(--moon-y, 102px) - var(--size) / 2); width: var(--size); height: var(--size); }
.moonlight.dim { opacity: .4; }
.sized.low .moonlight, .scene:has(~ .sized.low) .moonlight { left: 66%; }
/* Ohne oberen Bereich wirkte der Mond wie ein Symbol des mittleren Tages. */
.scene:has(~ .hero[hidden]) .moonlight { display: none; }
.stars i { position: absolute; border-radius: 50%; background: #fff; }
.fall i { position: absolute; top: -24px; rotate: var(--tilt); width: 1.500px; height: 20px; border-radius: 2px; background: linear-gradient(transparent, rgba(205,235,255,.6)); animation: fall linear infinite; }
.flakes i { position: absolute; top: -8px; border-radius: 50%; background: #fff; animation: fall linear infinite, drift 3s ease-in-out infinite alternate; }
@keyframes drift { from { translate: -7px 0; } to { translate: 7px 0; } }
.gusts i { position: absolute; right: -180px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, rgba(255,255,255,.32), transparent); animation: gust linear infinite; }
@keyframes gust { to { transform: translateX(-1100px); } }
.big.sway { animation: sway var(--sway) ease-in-out infinite alternate; }
@keyframes sway { from { transform: translateX(5px); } to { transform: translateX(-7px) skewX(4deg); } }
@keyframes fall { to { transform: translate(var(--dx), var(--fall)); } }
.rays { transform-origin: 32px 32px; }
.hero .drop { animation: drip 1.200s ease-in infinite; } .hero .drop:nth-of-type(even) { animation-delay: -.6s; }
@keyframes drip { 0% { opacity: 0; transform: translateY(-4px); } 40% { opacity: 1; } 100% { opacity: 0; transform: translate(-2px, 5px); } }

.days, .gb { --wk-cloud: #aebccb; --wk-cloud-dark: #8496a9; --wk-moon: #d9b84a; --wk-drop: #2f95dc; --wk-flake: #7fb4dc; }
.days {
  display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); width: 100%; padding: 14px 8px 16px; box-sizing: border-box;
  color: var(--primary-text-color); text-align: center;
}
.day { display: flex; flex-direction: column; align-items: center; min-width: 0; font-variant-numeric: tabular-nums; }
.day + .day { border-left: 1px solid var(--divider-color, rgba(127,127,127,.2)); }
.dn { font-size: 14px; line-height: 18px; font-weight: 500; } .dd { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
.ic { width: 42px; height: 42px; margin: 8px 0 6px; }
.range { box-sizing: border-box; height: calc(var(--scale) + 44px); width: 100%; display: flex; flex-direction: column; align-items: center; font-size: 15px; line-height: 22px; }
.hi { font-weight: 600; } .lo { color: var(--secondary-text-color); }
.bar { background: linear-gradient(var(--hi), var(--lo)); width: 8px; border-radius: 4px; flex: none; }
.gauge { box-sizing: border-box; width: 26px; height: var(--gauge); margin-top: 8px; display: flex; align-items: flex-end; border-bottom: 1.500px solid var(--divider-color, rgba(127,127,127,.3)); }
.gauge i { width: 100%; background: #2f95dc; border-radius: 3px 3px 0 0; }
.mm { margin-top: 5px; font-size: 13px; line-height: 18px; font-weight: 500; white-space: nowrap; } .mm.none { font-weight: 400; color: var(--secondary-text-color); }
.medium { padding-block: 10px; } .medium .ic { width: 34px; height: 34px; margin: 4px 0 2px; } .medium .gauge { display: none; }
.small { padding-block: 8px; height: var(--fh); } .small .day { justify-content: space-between; } .small .dd, .small .gauge, .small .bar { display: none; }
.small .ic { width: 30px; height: 30px; margin: 0; } .small .mm { margin: 0; }
.small .range { height: 20px; padding: 0 !important; flex-direction: row; justify-content: center; gap: 5px; font-size: 13px; line-height: 20px; }
.pp { line-height: 16px; font-size: 12px; color: var(--secondary-text-color); }
.title { padding: 16px 20px 0; font-size: 16px; font-weight: 500; color: var(--primary-text-color); }
.toggle { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 44px; padding: 0 20px; box-sizing: border-box; font-size: 14px; font-weight: 500; color: var(--primary-text-color); }
.toggle:focus-visible { outline-offset: -4px; }
.toggle svg { width: 20px; height: 20px; fill: none; stroke: var(--secondary-text-color); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: transform .25s; }
.toggle[aria-expanded="true"] svg { transform: rotate(180deg); }
.fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows .25s ease, visibility .25s; }
.fold.closed { grid-template-rows: 0fr; visibility: hidden; }
.fc { min-height: 0; overflow: hidden; }
[hidden] { display: none !important; }
/* Eigene Anordnung: Raster aus 6 Spalten. */
.hero.blocks { padding: 14px 16px; }
.hero.blocks > .top, .hero.blocks > .now, .hero.blocks > .metrics { display: none; }
.grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-auto-rows: 32px; gap: 6px; }
.gb { padding: 6px 16px 16px; color: var(--primary-text-color); }
.b { container-type: size; min-width: 0; overflow: hidden; grid-column: span var(--w); grid-row: span var(--h); display: flex; }
.b-title { align-items: center; justify-content: space-between; gap: 12px; font-size: 14px; }
.b-title.tall .name { font-size: 22px; }
.b-icon, .b-moon { align-items: center; justify-content: center; overflow: visible; }
.b-icon svg, .b-moon svg { width: min(100cqw, 100cqh); height: min(100cqw, 100cqh); flex: none; }
.b-moon { --wk-moon: #d2c9a4; } .b-moon svg { width: min(94cqw, 72cqh); height: min(94cqw, 72cqh); }
.b-moon.dim { opacity: .4; }
.b-icon.sway svg { animation: sway var(--sway) ease-in-out infinite alternate; }
.b-temperature { flex-direction: column; justify-content: center; }
.b-temperature .temp { font-size: min(60cqh, calc(100cqw / var(--em))); }
.b-temperature .cond { max-width: 100%; margin-top: 2px; font-size: clamp(12px, 15cqh, 24px); line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.b-temperature.one { flex-direction: row; align-items: center; justify-content: flex-start; gap: 10px; }
.b-temperature.one .temp { font-size: min(28px, calc(60cqw / var(--em))); } .b-temperature.one .cond { margin: 0; font-size: 14px; }
.b-val { flex-direction: column; justify-content: center; }
.b-val span, .b-val b { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.b-val span { font-size: 12px; line-height: 14px; } .b-val b { font-weight: 500; font-size: clamp(9px, calc(100cqw / var(--em)), 14px); line-height: 18px; }
.b-val small { font-size: .82em; font-weight: 400; }
.b-val.tall { justify-content: flex-start; } .b-val.tall small { font-size: .55em; }
.b-val.tall span { display: flex; align-items: center; gap: 5px; font-size: 13px; line-height: 20px; }
.b-val.tall em { font-style: normal; overflow: hidden; text-overflow: ellipsis; }
.b-val.tall ha-icon { --mdc-icon-size: 18px; flex: none; }
.graph .chart { position: relative; flex: 1; min-height: 0; width: calc(100% - 6px); margin: 4px 0 2px; color: #fff; }
.gb .chart { color: #2f95dc; } .gb .chart i { box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color, #fff)); } .full .gb .chart { color: #fff; } .full .gb .chart i { box-shadow: 0 0 0 2px rgba(0,0,0,.25); }
.chart svg { position: absolute; inset: 0; } .chart path { vector-effect: non-scaling-stroke; }
.chart .ln { fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; } .chart .ar { fill: currentColor; opacity: .16; }
.chart i { position: absolute; left: 100%; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 2px rgba(0,0,0,.25); }
.chart u { position: absolute; top: 0; bottom: 0; width: 1px; background: currentColor; display: none; }
.b-val .cap { flex: none; max-width: 100%; font-size: 12px; line-height: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
.b-val .cap:not(.at)::before { content: "24 h · "; }
@container (max-width: 125px) { .b-val .cap { font-size: 10.5px; letter-spacing: -.2px; } .b-val .cap:not(.at)::before { content: none; } }
.b-val.tall b { font-size: clamp(11px, min(calc(100cqw / var(--em)), calc((100cqh - 20px) * .72)), 56px); line-height: 1.2; }
.b-val.graph b { flex: none; font-size: clamp(11px, min(calc(100cqw / var(--em)), 26cqh), 48px); }
@container (max-width: 340px) { .hero.blocks { padding: 12px; } .gb { padding-inline: 12px; } .b-val.w1 { grid-column: span 2; } }

/* Stil "sky": Himmel, Regen und Wind über die ganze Karte. */
.full { background: linear-gradient(170deg, var(--sky1), var(--sky2)); --primary-text-color: #fff; --secondary-text-color: rgba(255,255,255,.88); --divider-color: rgba(255,255,255,.22); }
.full .hero { background: none; }
.full > *:not(.scene) { position: relative; }
.full .days, .full .gb { --wk-cloud: #fff; --wk-cloud-dark: #cfdbe6; --wk-moon: #f4e7b5; --wk-drop: #a6dcff; --wk-flake: #fff; }
.full .bar { background: linear-gradient(color-mix(in srgb, var(--hi) 60%, #fff), color-mix(in srgb, var(--lo) 60%, #fff)); }
.full .gauge i { background: #a6dcff; }
.full .toggle { border-top: 1px solid var(--divider-color); }
.msg { padding: 20px; color: var(--secondary-text-color); font-size: 14px; line-height: 1.450; }

@container (max-width: 340px) {
  .hero { padding: 14px 14px 13px; } .temp { font-size: 48px; } .big { width: 80px; height: 80px; }
  .days { padding-inline: 2px; } .mm { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) { .fold, .toggle svg { transition: none; } .hero .drop, .big.sway, .b-icon.sway svg { animation: none; } .scene { display: none; } }
`;

/* ---------------------------------------------------------------- Karte */

class WetterKarte extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card>
      <div class="hero"><div class="scene"></div><div class="top"></div>
        <div class="now"><button class="cur"></button><div class="big"></div></div><div class="metrics"></div><div class="grid ga" hidden></div></div>
      <div class="title" hidden></div>
      <button class="toggle" aria-expanded="false" hidden><span class="tl"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
      <div class="fold"><div class="fc"></div></div><div class="grid gb" hidden></div></ha-card>`;
    this._card = this.shadowRoot.querySelector("ha-card");
    this._slots = {};
    for (const n of ["hero", "scene", "top", "cur", "big", "metrics", "title", "toggle", "tl", "fold", "fc", "ga", "gb"]) this._slots[n] = { el: this._card.querySelector(`.${n}`), html: "" };
    this._open = false;
    this._slots.toggle.el.addEventListener("click", () => { this._open = !this._open; this._layout(); });
    this._card.addEventListener("pointermove", (ev) => this._hoverGraph(ev));
    this._card.addEventListener("pointerout", (ev) => this._hoverGraph(ev, true));
    this._card.addEventListener("click", (ev) => {
      const id = ev.target.closest("[data-entity]")?.dataset.entity;
      if (id) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
    });
  }

  static getStubConfig(hass) {
    return { entity: Object.keys(hass?.states || {}).find((id) => id.startsWith("weather.")) || "" };
  }

  static getConfigElement() {
    return document.createElement("wetter-karte-editor");
  }

  static getConfigForm() {
    const t = textFor(document.querySelector("home-assistant")?.hass?.language);
    const sensor = (name, device_class) => ({
      name, selector: { entity: { filter: device_class ? { domain: "sensor", device_class } : { domain: "sensor" } } },
    });
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { filter: { domain: "weather" } } } },
        { name: "name", selector: { text: {} } },
        { name: "display", selector: { select: { mode: "dropdown", options: DISPLAYS.map((value) => ({ value, label: t.display[value] })) } } },
        { name: "style", selector: { select: { mode: "dropdown", options: STYLES.map((value) => ({ value, label: t.style[value] })) } } },
        {
          name: "hide",
          selector: {
            select: {
              multiple: true, mode: "list",
              options: HIDEABLE.map((value) => ({
                value,
                label: value === "rain_probability" ? t.rainProbability : t.form[`${value}_sensor`],
              })),
            },
          },
        },
        sensor("temperature_sensor", "temperature"),
        sensor("wind_sensor"),
        sensor("brightness_sensor"),
        { name: "brightness_max", selector: { number: { min: 0, step: "any", mode: "box" } } },
        {
          type: "expandable", name: "size", title: t.form.size, flatten: true,
          schema: [["forecast_height", FORECAST_HEIGHT], ["current_height", CURRENT_HEIGHT]].map(([name, { min, max }]) => ({
            name, selector: { number: { min, max, step: 10, mode: "slider", unit_of_measurement: "px" } },
          })),
        },
        {
          type: "expandable", name: "rain", title: t.form.rain, flatten: true, expanded: true,
          schema: [
            { name: "rain_sensor", selector: { entity: { filter: [{ domain: "binary_sensor" }, { domain: "sensor" }, { domain: "input_boolean" }] } } },
            { name: "rain_threshold", selector: { number: { min: 0, step: "any", mode: "box" } } },
            sensor("rain_amount_sensor"),
          ],
        },
        {
          type: "expandable", name: "own", title: t.form.own, flatten: true,
          schema: [sensor("feels_like_sensor", "temperature"), sensor("humidity_sensor", "humidity"), sensor("pressure_sensor")],
        },
      ],
      computeLabel: (s) => t.form[s.name],
      computeHelper: (s) => t.help[s.name],
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Ungültige Konfiguration");
    if (config.entity && !config.entity.startsWith("weather.")) throw new Error("„entity“ muss eine weather-Entität sein");
    if (config.display && !DISPLAYS.includes(config.display)) throw new Error(`„display“ muss einer dieser Werte sein: ${DISPLAYS.join(", ")}`);
    if (config.style && !STYLES.includes(config.style)) throw new Error(`„style“ muss einer dieser Werte sein: ${STYLES.join(", ")}`);
    if (config.hide && !Array.isArray(config.hide)) throw new Error("„hide“ muss eine Liste sein, z. B. [pressure, humidity]");
    if (config.blocks) {
      if (!Array.isArray(config.blocks)) throw new Error("„blocks“ muss eine Liste sein");
      const wrong = config.blocks.find((b) => !BLOCKS[b?.type]);
      if (wrong !== undefined) throw new Error(`Unbekannter Baustein „${wrong?.type}“. Möglich sind: ${Object.keys(BLOCKS).join(", ")}`);
    }
    this._config = { ...config };
    this._blocks = readBlocks(config);
    this._sig = null;
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  getCardSize() {
    if (this._blocks && this._config.display !== "forecast") {
      return Math.max(Math.ceil((this._blocks.reduce((sum, b) => sum + b.w * b.h, 0) / COLUMNS) * 0.76), 1);
    }
    return { current: 4, collapsible: 5, forecast: 5 }[this._config?.display] || 8;
  }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }

  /** Sensor, dessen Verlauf der Baustein zeigen kann, sonst null. */
  _graphId(b) {
    if (b.w < 2 || b.h < 3 || b.graph === false) return null;
    const id = b.type === "sensor" ? b.entity : VALUES.includes(b.type) ? this._config[`${b.type}_sensor`] : null;
    return id && num(this._hass.states[id]?.state) !== null ? id : null;
  }

  _loadGraphs() {
    if (!this._blocks || !this.isConnected || this._config.display === "forecast") return;
    this._awaited ??= new WeakSet();
    for (const b of this._blocks) {
      const id = this._graphId(b);
      const entry = id && loadHistory(this._hass, id);
      if (!entry || this._awaited.has(entry)) continue;
      this._awaited.add(entry);
      entry.promise.then(() => { this._sig = null; this._update(); });
    }
  }

  connectedCallback() {
    // Hält "Heute" auch dann richtig, wenn das Dashboard über Mitternacht offen bleibt.
    this._timer = setInterval(() => this._update(), 60000);
    this._update();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._unsubscribe();
  }

  /* --- Vorhersage abonnieren --- */

  _unsubscribe() {
    clearTimeout(this._retry);
    const sub = this._sub;
    this._sub = this._subKey = null;
    sub?.then((off) => off?.()).catch(() => {});
  }

  _subscribe() {
    const id = this._config.entity;
    const state = this._hass.states[id];
    // Bei kurzem Ausfall die letzte Vorhersage behalten.
    if (!this.isConnected || !state || (state.state === "unavailable" && this._subKey?.startsWith(id))) return;
    const f = Number(state.attributes.supported_features) || 0;
    const type = f & 1 ? "daily" : f & 4 ? "twice_daily" : f & 2 ? "hourly" : null;
    const key = `${id}|${type}`;
    if (key === this._subKey) return;
    this._unsubscribe();
    if (this._forecastId !== id) this._forecast = null;
    this._forecastId = id;
    this._subKey = key;
    this._error = type || state.state === "unavailable" ? null : "noForecast";
    if (!type) return;
    this._sub = this._hass.connection.subscribeMessage(
      (msg) => {
        if (this._subKey !== key) return;
        this._forecast = msg.forecast || [];
        this._error = null;
        this._update();
      },
      { type: "weather/subscribe_forecast", forecast_type: type, entity_id: id }
    );
    this._sub.catch((err) => {
      if (this._subKey !== key) return;
      console.warn("wetter-karte: Vorhersage nicht verfügbar", err);
      this._sub = null;
      this._error = "forecastError";
      this._retry = setTimeout(() => { this._subKey = null; this._update(); }, 30000);
      this._update();
    });
  }

  /* --- Darstellung --- */

  _showsForecast() {
    const { display } = this._config;
    return display === "forecast" || (display !== "current" && (!this._blocks || this._blocks.some((b) => b.type === "forecast")));
  }

  _update() {
    if (!this._config || !this._hass) return;
    if (!this._showsForecast()) this._unsubscribe();
    else if (this._config.entity) this._subscribe();
    this._loadGraphs();
    const c = this._config;
    const s = this._hass.states;
    const deps = [c.entity, c.temperature_sensor, c.rain_sensor, c.rain_amount_sensor, c.feels_like_sensor, c.humidity_sensor, c.wind_sensor, c.pressure_sensor, c.brightness_sensor, ...(this._blocks || []).map((b) => b.entity)]
      .map((id) => (id ? s[id] : undefined));
    const sig = [...deps, s["sun.sun"]?.state, s["sun.sun"]?.attributes?.elevation, this._forecast, this._error, this._hass.locale, dayKey(new Date()), new Date().getHours()];
    if (this._sig && sig.every((v, i) => v === this._sig[i])) return;
    this._sig = sig;
    this._render();
  }

  _fmt(value, digits = 0, min = 0) {
    const rounded = Number(value.toFixed(digits)) + 0; // +0 verhindert "-0"
    return new Intl.NumberFormat(this._hass.locale?.language || this._hass.language || "de", {
      minimumFractionDigits: min, maximumFractionDigits: digits,
    }).format(rounded);
  }

  /** Eigener Sensor, sonst das Attribut der Wetter-Entität. */
  _reading(sensorId, weather, attr, unit) {
    const own = sensorId && this._hass.states[sensorId];
    if (usable(own) && num(own.state) !== null) {
      return { value: num(own.state), unit: own.attributes.unit_of_measurement || unit || "", id: sensorId };
    }
    const value = attr ? num(weather.attributes[attr]) : null;
    return value === null ? null : { value, unit: unit || "", id: this._config.entity };
  }

  /** Ersetzt nur geänderte Teile, damit laufende Animationen nicht springen. */
  _put(name, html) {
    const slot = this._slots[name];
    if (slot.html === html) return;
    slot.html = html;
    slot.el.innerHTML = html;
  }

  /** Blendet die Bereiche passend zur Option "display" ein und aus. */
  _layout(missing = false) {
    let mode = missing ? "forecast" : this._config.display || "all";
    if (!missing && !this._showsForecast()) mode = "current";
    const blocks = !!this._blocks && mode !== "forecast";
    this._slots.hero.el.classList.toggle("blocks", blocks);
    this._slots.ga.el.hidden = this._slots.gb.el.hidden = !blocks;
    const { hero, scene, title, toggle, fold } = this._slots;
    const full = !missing && this._config.style === "sky";
    this._card.classList.toggle("full", full);
    const sceneHost = full ? this._card : hero.el;
    if (scene.el.parentNode !== sceneHost) sceneHost.prepend(scene.el);
    hero.el.hidden = mode === "forecast";
    title.el.hidden = mode !== "forecast" || missing || !this._config.name;
    toggle.el.hidden = mode !== "collapsible";
    toggle.el.setAttribute("aria-expanded", String(this._open));
    fold.el.hidden = mode === "current";
    fold.el.classList.toggle("closed", mode === "collapsible" && !this._open);
  }

  _render() {
    const c = this._config;
    const t = textFor(this._hass.language);
    const lang = this._hass.locale?.language || this._hass.language || "de";
    const w = this._hass.states[c.entity];
    if (!w) {
      this._layout(true);
      this._put("fc", `<div class="msg">${t.notFound} ${esc(c.entity || "–")}</div>`);
      return;
    }
    this._layout();
    this._put("tl", t.forecastTitle);
    this._put("title", esc(c.name));
    const a = w.attributes;
    const sunState = this._hass.states["sun.sun"];
    const light = readLight(c.brightness_sensor && this._hass.states[c.brightness_sensor], num(c.brightness_max), sunState);
    const night = light ? light.night : sunState?.state === "below_horizon";
    const wind = this._reading(c.wind_sensor, w, "wind_speed", a.wind_speed_unit);
    const kmh = wind ? toKmh(wind.value, wind.unit) : 0;

    // Der eigene Regensensor hat Vorrang vor der Wetterlage des Dienstes.
    const rainState = c.rain_sensor && this._hass.states[c.rain_sensor];
    const rain = readRain(rainState, num(c.rain_threshold) ?? 0);
    let condition = ICONS[w.state] ? w.state : null;
    const temp = this._reading(c.temperature_sensor, w, "temperature", a.temperature_unit || "°C");
    const frost = temp !== null && temp.value <= (temp.unit.includes("F") ? 32 : 0);
    if (rain.raining === true && !WET.includes(condition)) condition = condition === "lightning" ? "lightning-rainy" : frost ? "snowy" : "rainy";
    // Schnee bleibt: Viele Regensensoren erkennen ihn nicht.
    if (rain.raining === false && condition !== "snowy" && WET.includes(condition)) condition = condition === "lightning-rainy" ? "lightning" : "cloudy";
    // Bewölkung aus der gemessenen Helligkeit, sofern kein Niederschlag, Nebel oder Gewitter herrscht.
    const plain = ["sunny", "clear-night", "partlycloudy", "cloudy", "windy", "windy-variant"];
    if (!night && light && light.clear !== null && plain.includes(condition)) {
      condition = light.clear > 0.6 ? "sunny" : light.clear > 0.3 ? "partlycloudy" : "cloudy";
    }
    // Wind: ab 40 km/h windig. Meldet der eigene Sensor weniger, gilt "windig" vom Dienst nicht.
    if (kmh >= 40 && plain.includes(condition)) condition = ["cloudy", "windy-variant"].includes(condition) ? "windy-variant" : "windy";
    else if (wind && wind.id === c.wind_sensor && condition === "windy") condition = "partlycloudy";
    else if (wind && wind.id === c.wind_sensor && condition === "windy-variant") condition = "cloudy";
    if (night && condition === "sunny") condition = "clear-night";
    if (!night && condition === "clear-night") condition = "sunny";
    const falling = rain.raining ?? ["rainy", "pouring", "lightning-rainy", "snowy-rainy"].includes(condition);
    const showFlakes = ["snowy", "snowy-rainy"].includes(condition);
    const showDrops = falling && !["snowy", "hail"].includes(condition);

    // Je dunkler es draußen ist, desto dunkler der Himmel (in Stufen, logarithmisch wie das Auge).
    const full = c.style === "sky";
    const dim = light && !night ? Math.round(Math.min(Math.max(-1 - Math.log10(Math.max(light.share, 1e-6)), 0) / 3, 1) * 12) / 20 : 0;
    const [sky1, sky2] = sky(condition || "cloudy", night).map((hex, i) => darken(hex, Math.max(dim, full && i ? 0.22 : 0)));

    const hidden = c.hide || [];
    const currentHeight = heightOf(c.current_height, CURRENT_HEIGHT);
    const forecastHeight = heightOf(c.forecast_height, FORECAST_HEIGHT);
    const values = [
      ["feels_like", t.feels, this._reading(c.feels_like_sensor, w, "apparent_temperature", a.temperature_unit || "°C"), 1],
      ["humidity", t.humidity, this._reading(c.humidity_sensor, w, "humidity", "%"), 0],
      ["wind", t.wind, wind, 0],
      ["brightness", t.brightness, this._reading(c.brightness_sensor, w, null, ""), 0],
      ["pressure", t.pressure, this._reading(c.pressure_sensor, w, "pressure", a.pressure_unit), 0],
      // Liefert der Regensensor selbst eine Menge, wird sie hier gezeigt.
      ["rain_amount", t.rainToday, this._reading(c.rain_amount_sensor || (rain.total ? c.rain_sensor : null), w, null, "mm"), 1],
    ];
    const metrics = values.filter(([key, , value]) => value && !hidden.includes(key));

    const title = c.name ?? a.friendly_name ?? "";
    this._card.style.setProperty("--sky1", sky1);
    this._card.style.setProperty("--sky2", sky2);
    // Auf ganze Grad gerundet, damit laufende Animationen nicht ständig neu starten.
    const phase = Math.round(moonPhase()) % 360;
    const clear = ["clear-night", "partlycloudy", "windy"].includes(condition);
    const moonHtml = night && !["fog", "exceptional"].includes(condition)
      ? `<div class="moonlight ${clear ? "" : "dim"}" role="img" aria-label="${t.moon[Math.round(phase / 45) % 8]}">${moon(phase, (this._hass.config?.latitude ?? 0) < 0)}</div>` : "";
    const starry = night && clear;
    const step = Math.min(Math.round(kmh / 10), 8); // Windstufe 0–8 in 10-km/h-Schritten
    const custom = !!this._blocks && c.display !== "forecast";
    if (custom) {
      this._renderBlocks({
        t, title, temp, condition, night, step, phase, clear, values,
        pill: this._pill(rain, rainState, t, lang, condition === "snowy"),
      });
    }
    this._sizeCurrent(custom ? null : currentHeight, metrics.length > 0);
    // Fallstrecke von Regen und Schnee: mindestens so hoch wie das Bild.
    const fall = full
      ? Math.max(680, (custom ? this._blocksHeight(this._blocks) : (currentHeight ?? 220) + (forecastHeight ?? FORECAST_HEIGHT.default)) + 80)
      : Math.max(340, (custom ? this._blocksHeight(this._splitBlocks()[0]) : currentHeight ?? 0) + 40);
    this._put("scene", (starry ? this._stars(full) : "") + (custom ? "" : moonHtml) + (showDrops ? this._drops(condition === "pouring" ? 44 : 26, step, fall) : "") + (showFlakes ? this._flakes(condition === "snowy" ? 48 : 20, step, fall) : "") + (step >= 2 ? this._gusts(step, full) : ""));
    this._put("top", `<div class="name">${esc(title)}</div>${this._pill(rain, rainState, t, lang, condition === "snowy")}`);
    this._slots.cur.el.dataset.entity = temp?.id || c.entity;
    this._put("cur", `<div class="temp">${temp ? `${this._fmt(temp.value, 1)}<small>${esc(temp.unit)}</small>` : "–"}</div>
      <div class="cond">${condition ? esc(t.conditions[condition]) : "–"}</div>`);
    this._slots.big.el.classList.toggle("sway", step >= 2);
    this._slots.big.el.style.setProperty("--sway", `${(3.4 - step * 0.3).toFixed(1)}s`);
    this._put("big", icon(condition || "cloudy", night));
    this._slots.metrics.el.style.setProperty("--m", Math.max(metrics.length, 4));
    this._slots.metrics.el.classList.toggle("few", metrics.length < 4);
    this._put("metrics", metrics.map(([, label, m, digits]) =>
      `<button data-entity="${esc(m.id)}"><span>${label}</span><b>${this._fmt(m.value, digits)} <small>${esc(m.unit)}</small></b></button>`).join(""));
    if (this._showsForecast()) this._put("fc", this._days(a, t, lang));
  }

  /** Höhe der Vorhersage aus dem Baustein oder der Option forecast_height. */
  _forecastHeight() {
    const block = this._config.display !== "forecast" && this._blocks?.find((b) => b.type === "forecast");
    return block ? rowsToPx(block.h) : heightOf(this._config.forecast_height, FORECAST_HEIGHT);
  }

  /** Bausteine vor und nach der Vorhersage. Die vorderen stehen im Wetterbild. */
  _splitBlocks() {
    const i = this._blocks.findIndex((b) => b.type === "forecast");
    return i < 0 ? [this._blocks, []] : [this._blocks.slice(0, i), this._blocks.slice(i + 1)];
  }

  /** Für den Editor: die Elemente der Bausteine in ihrer Reihenfolge. */
  get blockElements() {
    const { ga, fc, gb } = this._slots;
    const [above] = this._splitBlocks();
    const forecast = above.length < this._blocks.length ? [fc.el] : [];
    return [...ga.el.children, ...forecast, ...gb.el.children];
  }

  /** Geschätzte Höhe, großzügig gerechnet: Auf schmalen Karten werden kleine Bausteine doppelt so breit. */
  _blocksHeight(blocks) {
    return rowsToPx(Math.ceil(blocks.reduce((sum, b) => sum + Math.max(b.w, 2) * b.h, 0) / COLUMNS) + 2) + 60;
  }

  _renderBlocks(data) {
    const [above, below] = this._splitBlocks();
    this._slots.hero.el.hidden = !above.length;
    this._slots.gb.el.hidden = !below.length;
    this._putBlocks(this._slots.ga, above.map((b) => this._block(b, data)));
    this._putBlocks(this._slots.gb, below.map((b) => this._block(b, data)));
  }

  /** Ersetzt nur geänderte Bausteine, damit Animationen in den anderen weiterlaufen. */
  _putBlocks(slot, list) {
    const old = slot.list || [];
    if (old.length !== list.length) slot.el.innerHTML = list.join("");
    else {
      list.forEach((html, i) => {
        if (html === old[i]) return;
        const tpl = document.createElement("template");
        tpl.innerHTML = html;
        slot.el.children[i].replaceWith(tpl.content.firstElementChild);
      });
    }
    slot.list = list;
  }

  _block(b, d) {
    const open = (tag, cls, attrs = "", style = "") =>
      `<${tag} class="b b-${cls} w${b.w} ${b.h > 1 ? "tall" : "one"}" style="--w:${b.w};--h:${b.h};${style}" ${attrs}>`;
    const entity = (id) => `data-entity="${esc(id)}"`;
    switch (b.type) {
      case "title":
        return `${open("div", "title")}<div class="name">${esc(d.title)}</div>${d.pill}</div>`;
      case "temperature": {
        const value = d.temp ? this._fmt(d.temp.value, 1) : "–";
        const unit = d.temp?.unit || "";
        const em = (textEm(value) + textEm(unit) * 0.42 + 0.1).toFixed(2);
        return `${open("button", "temperature", entity(d.temp?.id || this._config.entity), `--em:${em}`)}
          <div class="temp">${value}<small>${esc(unit)}</small></div><div class="cond">${d.condition ? esc(d.t.conditions[d.condition]) : "–"}</div></button>`;
      }
      case "icon":
        return `${open("div", `icon ${d.step >= 2 ? "sway" : ""}`, "", `--sway:${(3.4 - d.step * 0.3).toFixed(1)}s`)}${icon(d.condition || "cloudy", d.night)}</div>`;
      case "moon": {
        const visible = d.night && !["fog", "exceptional"].includes(d.condition);
        const label = d.t.moon[Math.round(d.phase / 45) % 8];
        return `${open("div", `moon ${d.clear ? "" : "dim"}`, visible ? `role="img" aria-label="${label}"` : "")}${visible ? moon(d.phase, (this._hass.config?.latitude ?? 0) < 0) : ""}</div>`;
      }
      case "spacer":
        return `${open("div", "spacer")}</div>`;
      case "sensor":
        return this._valueBlock(b, open, this._sensor(b, d.t));
      default: {
        const [, label, m, digits] = d.values.find(([key]) => key === b.type);
        return this._valueBlock(b, open, {
          id: m?.id || this._config.entity, label, icon: VALUE_ICONS[b.type], value: m ? this._fmt(m.value, digits) : "–", unit: m?.unit || "",
        });
      }
    }
  }

  _valueBlock(b, open, v) {
    const em = (textEm(v.value) + (v.unit ? 0.3 + textEm(v.unit) * (b.h > 1 ? 0.55 : 0.82) : 0) + 0.1).toFixed(2);
    const label = b.h > 1 ? `${v.icon ? `<ha-icon icon="${esc(v.icon)}"></ha-icon>` : ""}<em>${esc(v.label)}</em>` : esc(v.label);
    const graph = this._graph(b, v.unit);
    return `${open("button", `val ${graph ? "graph" : ""}`, v.id ? `data-entity="${esc(v.id)}"` : "", `--em:${em}`)}<span>${label}</span><b>${esc(v.value)}${v.unit ? ` <small>${esc(v.unit)}</small>` : ""}</b>${graph}</button>`;
  }

  /** Verlaufslinie der letzten 24 Stunden mit kleinstem und größtem Wert. */
  _graph(b, unit) {
    const id = this._graphId(b);
    const data = id && HISTORY.get(id)?.data;
    if (!data) return "";
    const state = this._hass.states[id].state;
    const now = num(state);
    const values = [...data.slots.slice(0, -1), now];
    if (values.filter((v) => v !== null).length < 2) return "";
    const min = Math.min(data.min, now);
    const max = Math.max(data.max, now);
    const y = (v) => (max === min ? 50 : 96 - ((v - min) / (max - min)) * 92).toFixed(1);
    let line = "";
    let area = "";
    let from = -1; // Lücken ohne Daten unterbrechen die Linie.
    values.forEach((v, i) => {
      if (v === null) return;
      if (i === 0 || values[i - 1] === null) from = i;
      line += `${from === i ? "M" : "L"}${i} ${y(v)}`;
      area += `${from === i ? `M${i} 100L` : "L"}${i} ${y(v)}`;
      if (i === values.length - 1 || values[i + 1] === null) area += `L${i} 100Z`;
    });
    const digits = Math.min((state.split(".")[1] || "").length, 2);
    const text = (v) => this._fmt(v, digits);
    const label = `${text(min)}${text(min) === text(max) ? "" : ` – ${text(max)}`}${unit ? ` ${unit}` : ""}`;
    return `<div class="chart" data-graph="${esc(id)}" data-digits="${digits}" data-unit="${esc(unit)}"><svg viewBox="0 0 ${values.length - 1} 100" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="${area}"/><path class="ln" d="${line}"/></svg><u></u><i style="top:${y(now)}%"></i></div><div class="cap" data-text="${esc(label)}">${esc(label)}</div>`;
  }

  /** Zeigt mit der Maus Uhrzeit und Wert an der Stelle des Zeigers. */
  _hoverGraph(ev, leave = false) {
    const block = ev.target.closest?.(".graph");
    if (!block || ev.pointerType === "touch") return;
    const chart = block.querySelector(".chart");
    const cap = block.querySelector(".cap");
    const mark = chart.querySelector("u");
    const data = HISTORY.get(chart.dataset.graph)?.data;
    const rect = chart.getBoundingClientRect();
    const i = Math.min(Math.max(Math.round(((ev.clientX - rect.left) / rect.width) * (HISTORY_SLOTS - 1)), 0), HISTORY_SLOTS - 1);
    const value = i === HISTORY_SLOTS - 1 ? num(this._hass.states[chart.dataset.graph]?.state) : data?.slots[i] ?? null;
    if ((leave && !block.contains(ev.relatedTarget)) || value === null) {
      cap.textContent = cap.dataset.text;
      cap.classList.remove("at");
      mark.style.display = "";
      return;
    }
    if (leave) return;
    const time = new Date(data.start + ((i + 0.5) * HISTORY_SPAN) / HISTORY_SLOTS)
      .toLocaleTimeString(this._hass.locale?.language || this._hass.language, { hour: "2-digit", minute: "2-digit" });
    cap.classList.add("at");
    cap.textContent = `${time} · ${this._fmt(value, Number(chart.dataset.digits))} ${chart.dataset.unit}`;
    mark.style.display = "block";
    mark.style.left = `${(i / (HISTORY_SLOTS - 1)) * 100}%`;
  }

  /** Name, Symbol und formatierter Wert eines eigenen Sensors. */
  _sensor(b, t) {
    const state = this._hass.states[b.entity];
    const label = b.name || state?.attributes.friendly_name || b.entity || t.pickSensor;
    const result = { id: state ? b.entity : "", label, icon: b.icon || state?.attributes.icon || "", value: "–", unit: "" };
    if (!usable(state)) return result;
    result.unit = state.attributes.unit_of_measurement || "";
    const text = this._hass.formatEntityState?.(state);
    if (text) result.value = result.unit && text.endsWith(result.unit) ? text.slice(0, -result.unit.length).trim() : text;
    else result.value = num(state.state) !== null ? this._fmt(num(state.state), 2) : state.state;
    if (text && !text.endsWith(result.unit)) result.unit = "";
    return result;
  }

  /** Verteilt die eingestellte Höhe des oberen Bereichs. */
  _sizeCurrent(height, hasMetrics) {
    const hero = this._slots.hero.el;
    hero.classList.toggle("sized", height !== null);
    if (height === null) {
      hero.classList.remove("low");
      for (const v of ["--ch", "--pad", "--n-h", "--moon-y"]) this._card.style.removeProperty(v);
      return;
    }
    const pad = height < 200 ? 10 : 16;
    const free = height - 2 * pad - 28 - 4 - (hasMetrics ? 40 : 0); // Rand, Titelzeile, Abstand, Messwerte
    hero.classList.toggle("low", free < 76);
    this._card.style.setProperty("--ch", `${height}px`);
    this._card.style.setProperty("--pad", `${pad}px`);
    this._card.style.setProperty("--n-h", `${free}px`);
    this._card.style.setProperty("--moon-y", `${pad + 32 + free / 2}px`);
  }

  /** Verteilt die eingestellte Höhe der Vorhersage und lässt bei wenig Platz Teile weg. */
  _forecastLayout(height, hasProb) {
    const target = height ?? FORECAST_HEIGHT.default - (hasProb ? 0 : 16);
    const extra = hasProb ? 16 : 0;
    const large = target - 219 - extra; // Rest nach Texten, Symbol und Abständen (siehe CSS)
    const medium = target - 161 - extra;
    if (large >= 36) {
      const more = Math.max(large - 68, 0) / 4; // Bei viel Platz wachsen auch die Regenbalken.
      return { cls: "", scale: large - more, gauge: 24 + more, target };
    }
    if (medium >= 24) return { cls: "medium", scale: medium, gauge: 0, target };
    return { cls: "small", scale: 0, gauge: 0, target };
  }

  _pill(rain, state, t, lang, snow) {
    if (rain.raining === null || (snow && !rain.raining)) return "";
    let text = !rain.raining ? t.dry : snow ? t.snowing : t.raining;
    if (rain.raining && rain.rate) {
      const unit = state.attributes.unit_of_measurement;
      if (unit) text += ` · ${this._fmt(num(state.state), 1)} ${unit}`;
    } else if (rain.raining && state.last_changed) {
      const since = new Date(state.last_changed);
      if (Date.now() - since < 12 * 3600e3) text = `${snow ? t.snowingSince : t.rainingSince} ${since.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" })}`;
    }
    return `<button class="pill ${rain.raining ? "wet" : ""}" data-entity="${esc(this._config.rain_sensor)}"><i></i>${esc(text)}</button>`;
  }

  /** Regen: mit mehr Wind schräger und schneller. */
  _drops(n, step, fall) {
    const dx = ((12 + step * 32) * fall) / 340;
    const tilt = (Math.atan(dx / fall) * 180) / Math.PI;
    n = Math.round(n * (1 + 0.8 * (fall / 340 - 1)));
    let out = "";
    for (let i = 0; i < n; i++) {
      const dur = (0.8 + ((i * 7) % 10) / 14) * (1 - step * 0.05) * (fall / 340);
      // Rechts vom Rand starten, damit schräger Regen die ganze Fläche füllt.
      const left = ((i * 0.618) % 1).toFixed(3);
      out += `<i style="left:calc((100% + ${dx}px) * ${left});animation-duration:${dur.toFixed(2)}s;animation-delay:-${((i * 0.37) % dur).toFixed(2)}s"></i>`;
    }
    return `<div class="fall" style="--fall:${fall}px;--dx:-${dx}px;--tilt:${tilt.toFixed(1)}deg">${out}</div>`;
  }

  /** Schnee: langsam und taumelnd, mit mehr Wind schräger und schneller. */
  _flakes(n, step, fall) {
    const dx = ((10 + step * 50) * fall) / 340;
    // Schräg fallende Flocken verteilen sich auf eine breitere Fläche.
    n = Math.round(n * (1 + 0.8 * (fall / 340 - 1)) * (1 + dx / 500));
    let out = "";
    for (let i = 0; i < n; i++) {
      const size = 2.5 + ((i * 5) % 7) / 2; // Große Flocken sind näher: heller und schneller.
      const dur = ((10 - size) * (1 - step * 0.07) * fall) / 340;
      const left = ((i * 0.618) % 1).toFixed(3);
      out += `<i style="left:calc((100% + ${dx}px) * ${left});width:${size}px;height:${size}px;opacity:${(0.3 + size / 14).toFixed(2)};animation-duration:${dur.toFixed(2)}s,${(2.4 + ((i * 3) % 5) / 3).toFixed(1)}s;animation-delay:-${((i * 0.37 * dur) % dur).toFixed(2)}s,-${(i * 0.7 % 3).toFixed(1)}s"></i>`;
    }
    return `<div class="flakes" style="--fall:${fall}px;--dx:-${dx}px">${out}</div>`;
  }

  /** Sterne in klaren Nächten. */
  _stars(full) {
    let out = "";
    for (let i = 0; i < 34; i++) {
      const size = [1, 1.5, 2][(i * 7) % 3];
      out += `<i style="left:${((i * 61.8 + 3) % 100).toFixed(1)}%;top:${((i * 37.7 + 5) % (full ? 44 : 92)).toFixed(1)}%;width:${size}px;height:${size}px;opacity:${(0.3 + ((i * 5) % 7) / 12).toFixed(2)}"></i>`;
    }
    return `<div class="stars">${out}</div>`;
  }

  /** Windstreifen: mit mehr Wind zahlreicher und schneller. */
  _gusts(step, full) {
    let out = "";
    for (let i = 0; i < step * 2; i++) {
      const dur = (7 - step * 0.6) * (0.8 + ((i * 3) % 5) / 10);
      out += `<i style="top:${(6 + ((i * 38.2) % (full ? 24 : 56))).toFixed(1)}%;width:${60 + ((i * 47) % 110)}px;animation-duration:${dur.toFixed(2)}s;animation-delay:-${((i * 0.618 * dur) % dur).toFixed(2)}s"></i>`;
    }
    return `<div class="gusts">${out}</div>`;
  }

  _days(a, t, lang) {
    if (!this._forecast) return `<div class="msg">${this._error ? t[this._error] : t.loading}</div>`;
    const days = toDays(this._forecast);
    if (!days.length) return `<div class="msg">${t.noForecast}</div>`;

    const temps = days.flatMap((d) => [d.high, d.low]).filter((v) => v !== null);
    const max = Math.max(...temps);
    const span = Math.max(max - Math.min(...temps), 1);
    const showProb = !(this._config.hide || []).includes("rain_probability") && days.some((d) => d.prob !== null);
    const size = this._forecastLayout(this._forecastHeight(), showProb);
    const H = size.scale; // Pixelhöhe der gemeinsamen Temperaturskala
    const f = (a.temperature_unit || "").includes("F");
    const unit = a.precipitation_unit || "mm";
    const inch = unit === "in";
    const rainMax = Math.max(inch ? 0.4 : 10, ...days.map((d) => d.rain ?? 0));
    const today = dayKey(new Date());

    return `<button class="days ${size.cls}" style="--n:${days.length};--scale:${size.scale}px;--gauge:${size.gauge}px;--fh:${size.target}px" data-entity="${esc(this._config.entity)}">${days.map((d) => {
      const hi = d.high ?? max;
      const lo = d.low ?? hi;
      const top = ((max - hi) / span) * H;
      const height = Math.max(((hi - lo) / span) * H, 8);
      const wet = d.rain !== null && Number(d.rain.toFixed(inch ? 2 : 1)) > 0;
      return `<div class="day">
        <div class="dn">${dayKey(d.date) === today ? t.today : esc(d.date.toLocaleDateString(lang, { weekday: "short" }))}</div>
        <div class="dd">${esc(d.date.toLocaleDateString(lang, { day: "numeric", month: "numeric" }))}</div>
        <div class="ic" title="${esc(t.conditions[d.condition] || "")}">${icon(d.condition)}</div>
        <div class="range" style="padding-top:${Math.max(Math.min(top, H - 8), 0).toFixed(1)}px">
          <div class="hi">${d.high === null ? "–" : `${this._fmt(d.high)}°`}</div>
          <div class="bar" style="height:${height.toFixed(1)}px;--hi:${tempColor(hi, f)};--lo:${tempColor(lo, f)}"></div>
          <div class="lo">${d.low === null ? "–" : `${this._fmt(d.low)}°`}</div>
        </div>
        <div class="gauge">${wet ? `<i style="height:${Math.max((d.rain / rainMax) * 100, 8).toFixed(0)}%"></i>` : ""}</div>
        <div class="mm ${wet ? "" : "none"}">${d.rain === null ? "–" : `${this._fmt(d.rain, inch ? 2 : 1)} ${esc(unit)}`}</div>
        ${showProb ? `<div class="pp">${d.prob === null ? "–" : `${this._fmt(d.prob)} %`}</div>` : ""}
      </div>`;
    }).join("")}</button>`;
  }
}

/* --------------------------------------------------------------- Editor */

const EDITOR_CSS = `
:host { display: block; }
h3 { margin: 24px 0 4px; font-size: 16px; font-weight: 500; }
p { margin: 0 0 12px; font-size: 14px; line-height: 1.450; color: var(--secondary-text-color); }
ul { list-style: none; margin: 0 0 12px; padding: 0; }
li { border: 1px solid var(--divider-color, #ccc); border-radius: 10px; margin-bottom: 6px; }
.row { display: flex; align-items: center; min-height: 48px; }
.row .label { flex: 1; min-width: 0; height: 48px; padding: 0 12px; text-align: left; display: flex; align-items: center; gap: 8px; }
.row .label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row .label small { flex: none; margin-left: auto; color: var(--secondary-text-color); font-size: 13px; }
button { font: inherit; font-size: 14px; color: var(--primary-text-color); background: none; border: 0; cursor: pointer; border-radius: 8px; }
button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 1px; }
button:disabled { opacity: .3; cursor: default; }
.act { width: 40px; height: 44px; flex: none; display: grid; place-items: center; }
.act svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.detail { padding: 4px 12px 14px; }
.slider { display: grid; grid-template-columns: 56px 1fr 24px; align-items: center; gap: 10px; min-height: 44px; font-size: 14px; }
.slider input { width: 100%; accent-color: var(--primary-color, #03a9f4); } .slider output { text-align: right; }
.bar { display: flex; flex-wrap: wrap; gap: 8px; }
.bar select { flex: 1 1 180px; min-height: 44px; padding: 0 10px; font: inherit; font-size: 14px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); color: var(--primary-text-color); background: var(--card-background-color, #fff); }
.btn { min-height: 44px; padding: 0 16px; font-weight: 500; border: 1px solid var(--divider-color, #ccc); }
.btn.main { background: var(--primary-color, #03a9f4); border-color: transparent; color: var(--text-primary-color, #fff); }
.reset { margin-top: 16px; }
.panel { border: 2px solid var(--primary-color, #03a9f4); border-radius: 10px; margin-bottom: 12px; }
.panel { position: relative; }
.panel .text { position: absolute; top: 0; right: 0; min-height: 44px; padding: 0 14px; border: 0; background: none; font: inherit; font-size: 14px; color: var(--error-color, #db4437); cursor: pointer; }
.panel .text::first-letter { text-transform: uppercase; }
.panel h4 { display: flex; align-items: center; margin: 0; padding: 0 110px 0 12px; min-height: 44px; font-size: 15px; font-weight: 500; outline: none; }
.panel h4 span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.layout > .bar { margin-bottom: 16px; }
.stage { position: relative; margin-bottom: 16px; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.box { position: absolute; box-sizing: border-box; padding: 0; border: 1px dashed #fff; outline: 1px solid rgba(0,0,0,.35); border-radius: 6px; cursor: grab; touch-action: pan-y; font-size: 11px; color: inherit; overflow: visible; }
.box:hover { background: rgba(255,255,255,.14); }
.box.on, .box:focus-visible { z-index: 1; border: 1px solid #fff; outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 0; }
.box.moving { opacity: .45; }
.box .empty { pointer-events: none; padding: 1px 5px; border-radius: 4px; background: rgba(0,0,0,.55); color: #fff; }
.box .empty:empty { display: none; }
.grip { display: none; position: absolute; right: -14px; bottom: -14px; width: 36px; height: 36px; cursor: nwse-resize; touch-action: none; }
.grip.v { cursor: ns-resize; right: calc(50% - 18px); }
.grip::after { content: ""; position: absolute; inset: 10px; border-radius: 50%; background: var(--primary-color, #03a9f4); border: 2px solid #fff; box-shadow: 0 1px 3px rgba(0,0,0,.5); }
.box.on .grip, .box:hover .grip { display: block; }
.dragging .box:not(.on) .grip { display: none; }
.dragging, .dragging .box { cursor: grabbing; }
.line { position: absolute; z-index: 2; background: var(--primary-color, #03a9f4); border-radius: 3px; box-shadow: 0 0 0 1.500px #fff; pointer-events: none; }
.ghost { position: fixed; z-index: 3; pointer-events: none; max-width: 200px; padding: 8px 14px; border-radius: 8px; font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); box-shadow: 0 4px 14px rgba(0,0,0,.4); }
[hidden] { display: none !important; }
`;
const GLYPHS = { up: "m6 15 6-6 6 6", down: "m6 9 6 6 6-6", remove: "M6 6l12 12M18 6 6 18" };

class WetterKarteEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${EDITOR_CSS}</style><div class="form"></div><div class="head"></div><div class="stage" role="group" hidden></div><div class="layout"></div>`;
    this._open = -1;
    const layout = this.shadowRoot.querySelector(".layout");
    for (const el of [layout, this.shadowRoot.querySelector(".head")]) el.addEventListener("click", (ev) => this._click(ev));
    this._stage = this.shadowRoot.querySelector(".stage");
    this._stage.addEventListener("pointerdown", (ev) => this._press(ev));
    this._stage.addEventListener("keydown", (ev) => this._key(ev));
    // Klicks ohne Zeiger, etwa von einem Screenreader.
    this._stage.addEventListener("click", (ev) => {
      const box = ev.target.closest(".box");
      if (box && ev.detail === 0) this._toggle(Number(box.dataset.i));
    });
    this._stage.addEventListener("contextmenu", (ev) => ev.preventDefault());
    // Solange gezogen wird, darf der Finger die Seite nicht scrollen.
    this._stage.addEventListener("touchmove", (ev) => { if (this._drag?.active) ev.preventDefault(); }, { passive: false });
    this._resize = new ResizeObserver(() => this._placeBoxes());
    layout.addEventListener("input", (ev) => {
      if (ev.target.type === "range") ev.target.nextElementSibling.textContent = ev.target.value;
    });
    layout.addEventListener("change", (ev) => {
      if (ev.target.type !== "range") return;
      const { i, dim } = ev.target.dataset;
      this._change(Number(i), { [dim]: Number(ev.target.value) });
    });
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._build();
    for (const form of this.shadowRoot.querySelectorAll("ha-form")) form.hass = hass;
    if (this._preview) this._preview.hass = hass;
  }

  connectedCallback() {
    if (this._preview) this._resize.observe(this._preview);
  }

  disconnectedCallback() {
    this._resize.disconnect();
    this._endDrag();
  }

  setConfig(config) {
    // Eigene Änderungen kommen als neue Konfiguration zurück: nicht neu aufbauen, sonst geht der Fokus verloren.
    if (this._config && JSON.stringify(config) === JSON.stringify(this._config)) return;
    this._config = config;
    this._build();
  }

  _emit(config) {
    this._config = config;
    this._syncStage();
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  async _build() {
    if (!this._hass || !this._config) return;
    this._t = textFor(this._hass.language);
    this._list();
    this._syncStage();
    if (!customElements.get("ha-form")) {
      // Home Assistant lädt sein Formular erst mit dem ersten eingebauten Editor.
      try {
        const helpers = await window.loadCardHelpers?.();
        const card = await helpers?.createCardElement({ type: "button" });
        await card?.constructor.getConfigElement?.();
      } catch (err) {
        console.warn("wetter-karte: Formular konnte nicht geladen werden", err);
      }
    }
    this._general();
  }

  _makeForm(schema, data, onChange) {
    const form = document.createElement("ha-form");
    form.hass = this._hass;
    form.schema = schema;
    form.data = data;
    form.computeLabel = (s) => this._t.form[s.name];
    form.computeHelper = (s) => this._t.help[s.name];
    form.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      form.data = ev.detail.value;
      onChange(ev.detail.value);
    });
    return form;
  }

  /** Allgemeine Einstellungen. Mit eigener Anordnung entfallen die Felder, die dort die Bausteine regeln. */
  _general() {
    const blocks = !!this._config.blocks;
    let { schema } = customElements.get("wetter-karte").getConfigForm();
    if (blocks) {
      schema = schema.filter((s) => s.name !== "size").map((s) => {
        if (s.name !== "hide") return s;
        const { select } = s.selector;
        return { ...s, selector: { select: { ...select, options: select.options.filter((o) => o.value === "rain_probability") } } };
      });
    }
    const host = this.shadowRoot.querySelector(".form");
    if (this._form && this._formBlocks === blocks) {
      this._form.data = this._config;
      return;
    }
    this._formBlocks = blocks;
    this._form = this._makeForm(schema, this._config, (value) => {
      const display = this._config.display;
      this._emit({ ...value, ...(this._config.blocks ? { blocks: this._config.blocks } : {}) });
      if (value.display !== display) this._list();
    });
    host.replaceChildren(this._form);
  }

  _name(b) {
    if (b.type !== "sensor") return this._t.blocks[b.type];
    return b.name || this._hass.states[b.entity]?.attributes.friendly_name || b.entity || this._t.blocks.sensor;
  }

  _list(focus) {
    const { editor: e, blocks: names } = this._t;
    const host = this.shadowRoot.querySelector(".layout");
    const blocks = readBlocks(this._config);
    const text = !blocks ? e.intro : this._config.display === "forecast" ? e.onlyForecast : e.active;
    this.shadowRoot.querySelector(".head").innerHTML =
      `<h3>${e.heading}</h3><p>${text}</p>${blocks ? "" : `<button class="btn main" data-do="start">${e.start}</button>`}`;
    this._select();
    if (!blocks) {
      host.innerHTML = "";
      return;
    }
    const act = (what, i, name, disabled = false) =>
      `<button class="act" data-do="${what}" data-i="${i}" data-k="${what}${i}" aria-label="${esc(name)} ${e[what]}" title="${e[what]}" ${disabled ? "disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPHS[what]}"/></svg></button>`;
    const slider = (i, b, dim, label) => {
      const [min, max] = BLOCKS[b.type][dim];
      return min === max ? "" : `<label class="slider">${label}<input type="range" min="${min}" max="${max}" step="1" value="${b[dim]}" data-i="${i}" data-dim="${dim}"><output>${b[dim]}</output></label>`;
    };
    // Bausteine gibt es je einmal, eigene Sensoren beliebig oft.
    const free = Object.keys(BLOCKS).filter((type) => REPEATABLE.includes(type) || !blocks.some((b) => b.type === type));
    const detail = (i, b) => `<div class="detail"><div class="sensor"></div>${slider(i, b, "w", e.width)}${slider(i, b, "h", e.height)}</div>`;
    const selected = blocks[this._open];
    // In der Vorschau gewählt: Einstellungen direkt darunter, damit man am Handy nicht suchen muss.
    const panel = this._near && selected
      ? `<div class="panel"><h4 tabindex="-1" data-k="panel"><span>${esc(this._name(selected))}</span></h4><button class="text" data-do="remove" data-i="${this._open}" aria-label="${esc(this._name(selected))} ${e.remove}">${e.remove}</button>${detail(this._open, selected)}</div>` : "";
    host.innerHTML = `${panel}
      <div class="bar"><select aria-label="${e.choose}">${free.reverse().map((type) => `<option value="${type}">${names[type]}</option>`).join("")}</select><button class="btn main" data-do="add" data-k="add">${e.add}</button></div>
      <ul>${blocks.map((b, i) => {
        const name = this._name(b);
        const open = i === this._open && !this._near;
        return `<li><div class="row"><button class="label" data-do="edit" data-i="${i}" data-k="edit${i}" aria-expanded="${open}" title="${e.edit}"><span>${esc(name)}</span><small>${b.w} × ${b.h}</small></button>
          ${act("up", i, name, i === 0)}${act("down", i, name, i === blocks.length - 1)}${act("remove", i, name)}</div>
          ${open ? detail(i, b) : ""}</li>`;
      }).join("")}</ul>
      <div class="reset"><button class="btn" data-do="reset">${e.reset}</button><p>${e.resetHint}</p></div>`;
    if (selected?.type === "sensor") this._sensorForm(host.querySelector(".sensor"), this._open, selected);
    if (focus) {
      const el = host.querySelector(`[data-k="${focus}"]`);
      (el?.disabled ? el.parentNode.querySelector(".label") : el)?.focus();
    }
  }

  _sensorForm(host, i, b) {
    if (!customElements.get("ha-form")) {
      host.textContent = this._t.editor.noForm;
      return;
    }
    const schema = [
      { name: "sensor_entity", required: true, selector: { entity: {} } },
      { name: "sensor_name", selector: { text: {} } },
      { name: "sensor_icon", selector: { icon: {} } },
      { name: "sensor_graph", selector: { boolean: {} } },
    ];
    const data = { sensor_entity: b.entity, sensor_name: b.name, sensor_icon: b.icon, sensor_graph: b.graph !== false };
    host.append(this._makeForm(schema, data, (v) =>
      this._change(i, {
        entity: v.sensor_entity || undefined, name: v.sensor_name || undefined, icon: v.sensor_icon || undefined,
        graph: v.sensor_graph === false ? false : undefined,
      })));
  }

  /** Ändert einen Baustein, ohne die Liste neu aufzubauen. */
  _change(i, patch) {
    const blocks = readBlocks(this._config);
    blocks[i] = { ...blocks[i], ...patch };
    for (const key of Object.keys(blocks[i])) if (blocks[i][key] === undefined) delete blocks[i][key];
    this._emit({ ...this._config, blocks });
    const label = this.shadowRoot.querySelector(`[data-k="edit${i}"]`);
    label.querySelector("span").textContent = this._name(blocks[i]);
    label.querySelector("small").textContent = `${blocks[i].w} × ${blocks[i].h}`;
    const title = this.shadowRoot.querySelector(".panel h4 span");
    if (title && i === this._open) title.textContent = this._name(blocks[i]);
  }

  /* --- Vorschau zum Bearbeiten --- */

  /** Zeigt die echte Karte im Editor, darüber liegt für jeden Baustein ein greifbarer Rahmen. */
  _syncStage(size) {
    const show = !!this._config.blocks && this._config.display !== "forecast" && !!this._hass;
    this._stage.hidden = !show;
    if (!show) return;
    if (!this._preview) {
      this._preview = document.createElement("wetter-karte");
      this._preview.inert = true;
      this._stage.append(this._preview);
      this._stage.setAttribute("aria-label", this._t.editor.stage);
      if (this.isConnected) this._resize.observe(this._preview);
    }
    const blocks = readBlocks(this._config);
    if (size) blocks[size.i] = { ...blocks[size.i], w: size.w, h: size.h };
    // Eingeklappt ließe sich die Vorhersage nicht bearbeiten.
    const display = this._config.display === "current" ? "current" : "all";
    this._preview.setConfig({ ...this._config, blocks, display });
    this._preview.hass = this._hass;
    this._placeBoxes();
  }

  _placeBoxes() {
    if (this._stage.hidden || !this._config?.blocks) return;
    const blocks = readBlocks(this._config);
    let boxes = [...this._stage.querySelectorAll(".box")];
    if (boxes.length !== blocks.length) {
      for (const box of boxes) box.remove();
      boxes = blocks.map(() => {
        const box = document.createElement("button");
        box.className = "box";
        box.innerHTML = '<span class="empty"></span><span class="grip"></span>';
        this._stage.append(box);
        return box;
      });
    }
    const origin = this._stage.getBoundingClientRect();
    const elements = this._preview.blockElements;
    boxes.forEach((box, i) => {
      const b = blocks[i];
      const rect = elements[i]?.getBoundingClientRect();
      box.dataset.i = i;
      box.hidden = !rect?.width; // Bei "Nur aktuell" fehlt die Vorhersage.
      if (box.hidden) return;
      Object.assign(box.style, {
        left: `${rect.left - origin.left}px`, top: `${rect.top - origin.top}px`, width: `${rect.width}px`, height: `${rect.height}px`,
      });
      box.setAttribute("aria-label", `${this._name(b)}, ${b.w} × ${b.h}. ${this._t.editor.keys}`);
      // Leere Bausteine (Abstand, tagsüber der Mond) bekommen ihren Namen, damit man sie findet.
      box.querySelector(".empty").textContent = ["spacer", "moon"].includes(b.type) && !elements[i].childElementCount ? this._name(b) : "";
      box.querySelector(".grip").classList.toggle("v", BLOCKS[b.type].w[0] === BLOCKS[b.type].w[1]);
    });
    this._select();
  }

  _select() {
    for (const box of this._stage.querySelectorAll(".box")) box.classList.toggle("on", Number(box.dataset.i) === this._open);
  }

  _press(ev) {
    const box = ev.target.closest(".box");
    if (!box || ev.button !== 0 || this._drag) return;
    const i = Number(box.dataset.i);
    const drag = {
      box, i, id: ev.pointerId, x: ev.clientX, y: ev.clientY, startX: ev.clientX, startY: ev.clientY,
      resize: !!ev.target.closest(".grip"), touch: ev.pointerType === "touch", active: false,
      scroller: ev.composedPath().find((el) => el instanceof Element && el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY))
        || document.scrollingElement,
      stop: new AbortController(),
    };
    this._drag = drag;
    const options = { signal: drag.stop.signal };
    window.addEventListener("pointermove", (e) => { if (e.pointerId === drag.id) this._dragMove(e); }, options);
    window.addEventListener("pointerup", (e) => { if (e.pointerId === drag.id) this._drop(); }, options);
    window.addEventListener("pointercancel", (e) => { if (e.pointerId === drag.id) this._cancelDrag(); }, options);
    window.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !drag.active) return;
      e.preventDefault();
      e.stopImmediatePropagation(); // Sonst schließt Home Assistant den Dialog.
      this._cancelDrag();
    }, { ...options, capture: true });
    if (drag.resize) this._beginDrag();
    // Mit dem Finger erst nach kurzem Halten ziehen, sonst ließe sich die Seite nicht mehr scrollen.
    else if (drag.touch) drag.timer = setTimeout(() => { navigator.vibrate?.(10); this._beginDrag(); }, 250);
  }

  _beginDrag() {
    const drag = this._drag;
    drag.active = true;
    drag.box.setPointerCapture?.(drag.id);
    this._stage.classList.add("dragging");
    if (drag.resize) {
      this._open = drag.i;
      this._near = true;
      this._select();
      const b = readBlocks(this._config)[drag.i];
      Object.assign(drag, { w: b.w, h: b.h, fromW: b.w, fromH: b.h, scrollStart: drag.scroller.scrollTop });
    } else {
      drag.box.classList.add("moving");
      drag.line = Object.assign(document.createElement("div"), { className: "line", hidden: true });
      drag.ghost = Object.assign(document.createElement("div"), { className: "ghost", textContent: this._name(readBlocks(this._config)[drag.i]) });
      this._stage.append(drag.line, drag.ghost);
      this._dragUpdate();
    }
    const tick = () => {
      if (this._drag !== drag) return;
      // Am oberen und unteren Rand weiterscrollen.
      const view = drag.scroller === document.scrollingElement ? { top: 0, bottom: innerHeight } : drag.scroller.getBoundingClientRect();
      const top = Math.max(view.top, 0);
      const bottom = Math.min(view.bottom, innerHeight);
      const stage = this._stage.getBoundingClientRect(); // Nur scrollen, solange dort noch Vorschau kommt.
      const speed = drag.y < top + 50 && stage.top < top ? -8 : drag.y > bottom - 50 && (stage.bottom > bottom - 30 || drag.resize) ? 8 : 0;
      const moved = Math.hypot(drag.x - drag.startX, drag.y - drag.startY) > 6;
      if (speed && moved) {
        const before = drag.scroller.scrollTop;
        drag.scroller.scrollTop += speed;
        if (drag.scroller.scrollTop !== before) this._dragUpdate();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  _dragMove(ev) {
    const drag = this._drag;
    drag.x = ev.clientX;
    drag.y = ev.clientY;
    if (!drag.active) {
      if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < (drag.touch ? 10 : 5)) return;
      if (drag.touch) {
        this._endDrag(); // Der Finger scrollt.
        return;
      }
      this._beginDrag();
    }
    this._dragUpdate();
  }

  _dragUpdate() {
    const drag = this._drag;
    if (drag.resize) {
      const { type } = this._config.blocks[drag.i];
      const column = (this._stage.clientWidth - 32 + GAP) / COLUMNS;
      const dy = drag.y - drag.startY + drag.scroller.scrollTop - drag.scrollStart;
      const w = clamp(drag.fromW + (drag.x - drag.startX) / column, BLOCKS[type].w);
      const h = clamp(drag.fromH + dy / (ROW + GAP), BLOCKS[type].h);
      if (w === drag.w && h === drag.h) return;
      Object.assign(drag, { w, h });
      this._syncStage(drag);
      return;
    }
    drag.ghost.style.left = `${Math.min(drag.x + 14, innerWidth - drag.ghost.offsetWidth - 8)}px`;
    drag.ghost.style.top = `${drag.y - 48}px`;
    // position: fixed bezieht sich in Dialogen mit transform nicht auf das Fenster: Versatz ausgleichen.
    const g = drag.ghost.getBoundingClientRect();
    const offX = g.left - parseFloat(drag.ghost.style.left);
    const offY = g.top - parseFloat(drag.ghost.style.top);
    if (offX || offY) {
      drag.ghost.style.left = `${parseFloat(drag.ghost.style.left) - offX}px`;
      drag.ghost.style.top = `${parseFloat(drag.ghost.style.top) - offY}px`;
    }
    // Nächster Baustein zum Zeiger; die Linie zeigt, wo losgelassen eingefügt wird.
    let best = null;
    for (const box of this._stage.querySelectorAll(".box:not([hidden])")) {
      const q = box.getBoundingClientRect();
      const distance = Math.hypot(Math.max(q.left - drag.x, 0, drag.x - q.right), Math.max(q.top - drag.y, 0, drag.y - q.bottom));
      if (!best || distance < best.distance) best = { box, q, distance };
    }
    const origin = this._stage.getBoundingClientRect();
    const inside = drag.x > origin.left - 60 && drag.x < origin.right + 60 && drag.y > origin.top - 60 && drag.y < origin.bottom + 60;
    const j = Number(best.box.dataset.i);
    const wide = readBlocks(this._config)[j].w === COLUMNS;
    const after = wide ? drag.y > best.q.top + best.q.height / 2 : drag.x > best.q.left + best.q.width / 2;
    drag.to = inside ? j + (after ? 1 : 0) : null;
    const same = drag.to === null || drag.to === drag.i || drag.to === drag.i + 1;
    drag.line.hidden = same;
    const { q } = best;
    Object.assign(drag.line.style, wide
      ? { left: `${q.left - origin.left}px`, top: `${(after ? q.bottom + 1 : q.top - 5) - origin.top}px`, width: `${q.width}px`, height: "4px" }
      : { left: `${(after ? q.right + 1 : q.left - 5) - origin.left}px`, top: `${q.top - origin.top}px`, width: "4px", height: `${q.height}px` });
  }

  _drop() {
    const { active, resize, i, to, w, h, fromW, fromH } = this._drag;
    this._endDrag();
    if (!active) {
      // Nur angetippt: auswählen und die Einstellungen in der Liste öffnen.
      this._toggle(i);
    } else if (resize) {
      if (w !== fromW || h !== fromH) this._change(i, { w, h });
      this._list();
    } else if (to !== null) this._move(i, to);
  }

  _cancelDrag() {
    const { active, resize } = this._drag;
    this._endDrag();
    if (active && resize) this._syncStage();
  }

  _endDrag() {
    const drag = this._drag;
    if (!drag) return;
    this._drag = null;
    clearTimeout(drag.timer);
    drag.stop.abort();
    drag.box.classList.remove("moving");
    drag.line?.remove();
    drag.ghost?.remove();
    this._stage.classList.remove("dragging");
  }

  _toggle(i) {
    this._near = true;
    this._open = this._open === i ? -1 : i;
    this._list();
  }

  /** Fügt Baustein i vor der bisherigen Stelle "to" ein. */
  _move(i, to) {
    if (to === i || to === i + 1) return;
    const blocks = readBlocks(this._config);
    const [block] = blocks.splice(i, 1);
    this._near = true;
    this._open = to > i ? to - 1 : to;
    blocks.splice(this._open, 0, block);
    this._emit({ ...this._config, blocks });
    this._list();
  }

  _key(ev) {
    const box = ev.target.closest(".box");
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (!box || this._drag) return;
    const i = Number(box.dataset.i);
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      this._toggle(i);
      return;
    }
    if (!step) return;
    ev.preventDefault();
    const blocks = readBlocks(this._config);
    if (ev.shiftKey) {
      const { type, w, h } = blocks[i];
      this._open = i;
      this._near = true;
      this._change(i, { w: clamp(w + step[0], BLOCKS[type].w), h: clamp(h + step[1], BLOCKS[type].h) });
      this._list();
    } else {
      const forward = step[0] + step[1] > 0;
      if (forward ? i === blocks.length - 1 : i === 0) return;
      this._move(i, forward ? i + 2 : i - 1);
    }
    this._stage.querySelector(`.box[data-i="${this._open}"]`)?.focus();
  }

  _click(ev) {
    const button = ev.target.closest("[data-do]");
    if (!button) return;
    const i = Number(button.dataset.i);
    const blocks = readBlocks(this._config) || [];
    let focus;
    switch (button.dataset.do) {
      case "edit":
        this._open = this._open === i && !this._near ? -1 : i;
        this._near = false;
        this._list(`edit${i}`);
        return;
      case "start":
        this._emit({ ...this._config, blocks: defaultBlocks(this._config, this._hass) });
        this._general();
        focus = "edit0";
        break;
      case "reset": {
        const { blocks: _, ...rest } = this._config;
        this._open = -1;
        this._emit(rest);
        this._general();
        break;
      }
      case "up":
      case "down": {
        const j = button.dataset.do === "up" ? i - 1 : i + 1;
        [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
        if (this._open === i) this._open = j;
        else if (this._open === j) this._open = i;
        this._emit({ ...this._config, blocks });
        focus = `${button.dataset.do}${j}`;
        break;
      }
      case "remove":
        blocks.splice(i, 1);
        this._open = this._open === i ? -1 : this._open > i ? this._open - 1 : this._open;
        this._emit({ ...this._config, blocks });
        focus = this._near ? "add" : blocks.length ? `edit${Math.min(i, blocks.length - 1)}` : "add";
        break;
      case "add": {
        const type = this.shadowRoot.querySelector("select").value;
        blocks.push({ type, w: BLOCKS[type].w[2], h: BLOCKS[type].h[2] });
        this._open = blocks.length - 1;
        this._near = true;
        this._emit({ ...this._config, blocks });
        focus = "panel";
        break;
      }
      default:
        return;
    }
    this._list(focus);
  }
}

if (!customElements.get("wetter-karte-editor")) customElements.define("wetter-karte-editor", WetterKarteEditor);
if (!customElements.get("wetter-karte")) {
  customElements.define("wetter-karte", WetterKarte);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "wetter-karte",
    name: "Wetter-Karte",
    description: "5-Tage-Vorhersage mit eigenen Sensoren und Regensensor",
    preview: true,
  });
  console.info(`wetter-karte ${VERSION}`);
}
