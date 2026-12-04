/*
 * Digitale FPV-videosystemer – moduser, kanaler og båndbredder.
 * Kilde: brukerens egen kartlegging "VTX-oversikt (alle, norsk)", 02.12.2026,
 * bygd på produsentenes manualer/spesifikasjoner (DJI, Walksnail, HDZero, BetaFPV,
 * SkyZone, RunCam/OpenIPC), Oscar Liang m.fl.
 *
 * Hvert system har én eller flere moduser. En modus har:
 *   bw   – kanalbåndbredde (MHz)
 *   ch   – liste [{n: etikett, f: senterfrekvens MHz}]
 *   note – kort merknad (valgfritt)
 * rangeFCC/rangeCE – produsentoppgitt maks videorekkevidde (km), hard grense («cliff»).
 */
const DIGITAL = {
  "O4": {
    name: "DJI O4", color: "#3ecf8e",
    models: "O4 Air Unit Pro · O4 Wide · O4 (Lite)",
    rangeFCC: 15, rangeCE: 8, rangeNote: "Pro: 15 km (FCC) / 8 km (CE). Vanlig O4 og Wide: 10 km (FCC) / 6 km (CE), med Goggles 3/N3. Hard fastvaregrense ca. 26 km.",
    modes: {
      "std2010": { label: "Standard 10/20 MHz", bw: 20, ch: [{n:"CH1",f:5768.5},{n:"CH2",f:5789.5},{n:"CH3",f:5814.5}] },
      "std40":   { label: "Standard 40 MHz", bw: 40, ch: [{n:"CH1",f:5794.5}] },
      "std60":   { label: "Standard 60 MHz (Goggles 3/N3)", bw: 60, ch: [{n:"CH1",f:5794.5}] },
      "fcc20":   { label: "FCC 20 MHz (7 kan.)", bw: 20, ch: [{n:"CH1",f:5669},{n:"CH2",f:5705},{n:"CH3",f:5741},{n:"CH4",f:5769},{n:"CH5",f:5790},{n:"CH6",f:5815},{n:"CH7",f:5876}], note:"Community-tabell etter FCC-opplåsing" },
      "fcc40":   { label: "FCC 40 MHz (3 kan.)", bw: 40, ch: [{n:"CH1",f:5735},{n:"CH2",f:5795},{n:"CH3",f:5855}], note:"Community-tabell" },
      "race":    { label: "Racing mode 20/40 MHz", bw: 20, ch: [{n:"R1",f:5658},{n:"R2",f:5695},{n:"R3",f:5732},{n:"R4",f:5769},{n:"R5",f:5806},{n:"R6",f:5843},{n:"R7",f:5880},{n:"R8",f:5917}], note:"Bruker de analoge race-frekvensene" },
      "auto51":  { label: "Auto 5,1 GHz (5170–5250)", bw: 80, ch: [{n:"Auto",f:5210}] },
    },
  },
  "O3": {
    name: "DJI O3", color: "#2fb67a",
    models: "O3 Air Unit (utgått)",
    rangeFCC: 10, rangeCE: 6, rangeNote: "10 km (FCC) / 6 km (CE). Hard fastvaregrense ca. 23 km.",
    modes: {
      "std2010": { label: "Standard 10/20 MHz", bw: 20, ch: [{n:"CH1",f:5768.5},{n:"CH2",f:5804.5},{n:"CH3",f:5839.5}] },
      "std40":   { label: "Standard 40 MHz", bw: 40, ch: [{n:"CH1",f:5794.5}] },
      "fcc20":   { label: "FCC 20 MHz (7 kan.)", bw: 20, ch: [{n:"CH1",f:5669},{n:"CH2",f:5705},{n:"CH3",f:5768},{n:"CH4",f:5804},{n:"CH5",f:5839},{n:"CH6",f:5876},{n:"CH7",f:5912}], note:"Community-tabell (Oscar Liang)" },
      "fcc40":   { label: "FCC 40 MHz (3 kan.)", bw: 40, ch: [{n:"CH1",f:5677},{n:"CH2",f:5794},{n:"CH3",f:5902}], note:"Community-tabell" },
    },
  },
  "VISTA": {
    name: "DJI V1 / Vista", color: "#4db6ac",
    models: "DJI FPV Air Unit V1 · Caddx Vista · RunCam Link",
    rangeFCC: 4, rangeCE: 0.7, rangeNote: "Eldre system: ca. 4 km (FCC) / 0,7 km (CE). CH8 (5839) er oppstartskanal.",
    modes: {
      "m25":  { label: "25 Mbps 20 MHz (FCC)", bw: 20, ch: [{n:"CH1",f:5660},{n:"CH2",f:5695},{n:"CH3",f:5735},{n:"CH4",f:5770},{n:"CH5",f:5805},{n:"CH8",f:5839},{n:"CH6",f:5878},{n:"CH7",f:5914}] },
      "m50":  { label: "50 Mbps 40 MHz", bw: 40, ch: [{n:"CH1",f:5695},{n:"CH2",f:5770},{n:"CH8",f:5839},{n:"CH3",f:5878}] },
      "mic":  { label: "MIC (Japan) 20 MHz", bw: 20, ch: [{n:"CH1",f:5660},{n:"CH2",f:5700},{n:"CH8",f:5745}] },
    },
  },
  "AVATAR": {
    name: "Walksnail Avatar", color: "#9ccc65",
    models: "Moonlight · GT/GT2 · HD V2 · Mini 1S / Nano",
    rangeFCC: null, rangeCE: null, rangeNote: "Ingen kunstig grense – ren fade og så hard cut. Praktisk rekkevidde avhenger av effekt: 25 mW ≈ 0,3–0,8 km, 200 mW ≈ 0,5–1,5 km, 350–600 mW ≈ 1–2,5 km. CHP (5839) er oppstartskanal.",
    modes: {
      "std":  { label: "Standard 20 MHz (FCC)", bw: 20, ch: [{n:"CH1",f:5660},{n:"CH2",f:5695},{n:"CH3",f:5735},{n:"CH4",f:5770},{n:"CH5",f:5805},{n:"CHP",f:5839},{n:"CH6",f:5878},{n:"CH7",f:5914}] },
      "hb40": { label: "Høy bitrate 40 MHz (FCC)", bw: 40, ch: [{n:"CH1",f:5695},{n:"CH2",f:5770},{n:"CHP",f:5839},{n:"CH3",f:5878}] },
      "mic":  { label: "MIC (Japan) 20 MHz", bw: 20, ch: [{n:"CH1",f:5660},{n:"CH2",f:5700},{n:"CHP",f:5745}] },
      "race": { label: "Race mode 20 MHz", bw: 20, ch: [{n:"R1",f:5658},{n:"R2",f:5695},{n:"R3",f:5732},{n:"R4",f:5769},{n:"R5",f:5806},{n:"R6",f:5843},{n:"R7",f:5880},{n:"R8",f:5917}] },
    },
  },
  "HDZERO": {
    name: "HDZero", color: "#ff5d5d",
    models: "Freestyle V2 · Race V3 · Whoop V2 · Lite/ECO/AIO",
    rangeFCC: 4, rangeCE: null, rangeNote: "Variabel bitrate kollapser utover ca. 3–4 km – ikke bygd for lang rekkevidde. Lav latens og god penetrasjon på kort/mellomdistanse.",
    modes: {
      "race": { label: "Raceband (R1–R8)", bw: 27, ch: [{n:"R1",f:5658},{n:"R2",f:5695},{n:"R3",f:5732},{n:"R4",f:5769},{n:"R5",f:5806},{n:"R6",f:5843},{n:"R7",f:5880},{n:"R8",f:5917}] },
      "extra":{ label: "Ekstra: E1 / F1 / F2 / F4", bw: 27, ch: [{n:"E1",f:5705},{n:"F1",f:5740},{n:"F2",f:5760},{n:"F4",f:5800}] },
      "low":  { label: "Lowband (L1–L8)", bw: 27, ch: [{n:"L1",f:5362},{n:"L2",f:5399},{n:"L3",f:5436},{n:"L4",f:5473},{n:"L5",f:5510},{n:"L6",f:5547},{n:"L7",f:5584},{n:"L8",f:5621}], note:"Må slås på i både VTX og briller" },
    },
  },
  "ASCENT": {
    name: "Walksnail Ascent", color: "#7cb342",
    models: "Ascent Lite · Lite+ · HD",
    rangeFCC: null, rangeCE: null, rangeNote: "Produsent oppgir ikke eksakte sentre. Industry-versjoner dekker 4,90–6,40 GHz.",
    modes: {
      "std": { label: "Standard (3 kan., 5/10/20 MHz)", bw: 20, ch: [{n:"CH1",f:5738.5},{n:"CH2",f:5772.5},{n:"CH3",f:5806.5}], note:"Midtkanal beregnet" },
    },
  },
  "ARTLYNK": {
    name: "ArtLynk", color: "#ffb347",
    models: "BetaFPV P1 · HGLRC Draco · SkyZone SteadyDigital",
    rangeFCC: null, rangeCE: null, rangeNote: "Artosyn AR803x-plattform. Normalmodus bekreftet av BetaFPV (10 MHz).",
    modes: {
      "normal": { label: "Normal (3 kan., 10 MHz)", bw: 10, ch: [{n:"CH1",f:5758},{n:"CH2",f:5788},{n:"CH3",f:5828}] },
      "raceR":  { label: "Race (16 kan.): Raceband · 10 MHz", bw: 10, ch: [{n:"R1",f:5658},{n:"R2",f:5695},{n:"R3",f:5732},{n:"R4",f:5769},{n:"R5",f:5806},{n:"R6",f:5843},{n:"R7",f:5880},{n:"R8",f:5917}], note:"Fra fastvareanalyse" },
      "raceL":  { label: "Race (16 kan.): lavbånd · 10 MHz", bw: 10, ch: [{n:"L1",f:5340},{n:"L2",f:5380},{n:"L3",f:5420},{n:"L4",f:5460},{n:"L5",f:5500},{n:"L6",f:5540},{n:"L7",f:5580},{n:"L8",f:5620}], note:"Fra fastvareanalyse" },
    },
  },
  "OPENIPC": {
    name: "OpenIPC", color: "#4fc3f7",
    models: "RunCam WiFiLink · DarwinFPV HiLink · Emax (WFB-NG)",
    rangeFCC: null, rangeCE: null, rangeNote: "WFB-NG over Wi-Fi-kort. Standard kanal 161 (5805 MHz), 20 MHz. Praktisk ca. 1–3 km, opptil 5–7 km i fri sikt med gode antenner.",
    modes: {
      "lo":  { label: "Wi-Fi kanal 36–64 · 20 MHz", bw: 20, ch: [{n:"36",f:5180},{n:"40",f:5200},{n:"44",f:5220},{n:"48",f:5240},{n:"52",f:5260},{n:"56",f:5280},{n:"60",f:5300},{n:"64",f:5320}] },
      "mid": { label: "Wi-Fi kanal 100–144 · 20 MHz", bw: 20, ch: [{n:"100",f:5500},{n:"104",f:5520},{n:"108",f:5540},{n:"112",f:5560},{n:"116",f:5580},{n:"120",f:5600},{n:"124",f:5620},{n:"128",f:5640},{n:"132",f:5660},{n:"136",f:5680},{n:"140",f:5700},{n:"144",f:5720}] },
      "hi":  { label: "Wi-Fi kanal 149–177 · 20 MHz", bw: 20, ch: [{n:"149",f:5745},{n:"153",f:5765},{n:"157",f:5785},{n:"161",f:5805},{n:"165",f:5825},{n:"169",f:5845},{n:"173",f:5865},{n:"177",f:5885}] },
    },
  },
};

/** Alle digitale (system, modusnøkkel)-par som en flat liste for nedtrekksmenyer. */
function digitalModeList() {
  const out = [];
  for (const [sk, sys] of Object.entries(DIGITAL))
    for (const [mk, m] of Object.entries(sys.modes))
      out.push({ sys: sk, mode: mk, label: `${sys.name} – ${m.label}`, bw: m.bw, color: sys.color });
  return out;
}

/** Kanaler for en digital modus som allChannels-kompatible objekter. */
function digitalChannels(sysKey, modeKey) {
  const sys = DIGITAL[sysKey], m = sys.modes[modeKey];
  return m.ch.map((c, i) => ({
    band: "DIG:" + sysKey + ":" + modeKey, ch: i + 1, f: c.f, bw: m.bw,
    id: sysKey + "-" + modeKey + "-" + c.n, label: sys.name.replace("Walksnail ", "").replace("DJI ", "") + " " + c.n,
    color: sys.color, digital: true,
  }));
}

/* ---- Styringslink (RC-link): pakkefrekvenser og følsomhet ----
 * Følsomhet (s): ELRS fra expresslrs.org/info/signal-health. Crossfire: "opptil -130 dBm", per-modus anslag.
 * freq/width: senter og FHSS-span (MHz) – HENTET FRA ELRS-KILDEKODEN (src/lib/FHSS/FHSS.cpp):
 *   2.4 GHz  2400,4–2479,4  → senter 2440, span 79
 *   FCC915   903,5–926,9    → senter 915,  span 23,4
 *   AU915    915,5–926,9    → senter 921,  span 11,4
 *   EU868    863,275–869,575→ senter 868,  span 6,3
 *   EU433    433,1–434,45   → senter 434,  span 1,35
 * Merk: selve LoRa-signalet er smalt (~0,8–1,6 MHz), men linken hopper (FHSS) over hele spennet,
 * så for harmonisk-beregning er spennet det relevante.
 */
const RC_LINKS = {
  "elrs24": {
    name: "ExpressLRS 2,4 GHz", freq: 2440, width: 79, band: "2.4",
    rates: [
      { r: "50 Hz", s: -115 }, { r: "150 Hz", s: -112 }, { r: "250 Hz", s: -108 },
      { r: "333 Hz Full", s: -105 }, { r: "500 Hz", s: -105 }, { r: "F500 (FLRC)", s: -104 },
      { r: "F1000 (FLRC)", s: -104 }, { r: "D250", s: -104 }, { r: "D500", s: -104 },
    ],
  },
  "elrs915": {
    name: "ExpressLRS 915 MHz (FCC)", freq: 915, width: 23.4, band: "900",
    rates: [
      { r: "25 Hz", s: -123 }, { r: "50 Hz", s: -120 }, { r: "100 Hz Full", s: -117 },
      { r: "150 Hz", s: -112 }, { r: "200 Hz Full", s: -112 }, { r: "K1000 Full (FSK)", s: -101 },
    ],
  },
  "elrs868": {
    name: "ExpressLRS 868 MHz (EU)", freq: 868, width: 6.3, band: "900",
    rates: [
      { r: "25 Hz", s: -123 }, { r: "50 Hz", s: -120 }, { r: "100 Hz Full", s: -117 }, { r: "150 Hz", s: -112 },
    ],
  },
  "crossfire": {
    name: "TBS Crossfire 915 MHz", freq: 915, width: 24, band: "900",
    rates: [
      { r: "50 Hz", s: -130 }, { r: "150 Hz", s: -122 }, { r: "Dynamisk", s: -130 },
    ],
    note: "TBS oppgir «opptil -130 dBm». Per-modus og span er anslag (Crossfire hopper også over 900-båndet).",
  },
  "crossfire868": {
    name: "TBS Crossfire 868 MHz (EU)", freq: 868, width: 7, band: "900",
    rates: [
      { r: "50 Hz", s: -130 }, { r: "150 Hz", s: -122 }, { r: "Dynamisk", s: -130 },
    ],
    note: "TBS oppgir «opptil -130 dBm». Per-modus og span er anslag.",
  },
  "tracer": {
    name: "TBS Tracer 2,4 GHz", freq: 2440, width: 79, band: "2.4",
    rates: [
      { r: "50 Hz", s: -122 }, { r: "150 Hz", s: -117 }, { r: "250 Hz", s: -112 },
    ],
    note: "Anslag basert på Tracer-dokumentasjon.",
  },
};

/* ELRS Gemini / dual-band: sender på begge bånd samtidig. */
const RC_GEMINI = {
  "gemini868": { name: "ELRS Gemini: 868 + 2,4 GHz", parts: ["elrs868", "elrs24"] },
  "gemini915": { name: "ELRS Gemini: 915 + 2,4 GHz", parts: ["elrs915", "elrs24"] },
};
