/*
 * VTX-katalog – vanlige analoge videosendere med bånd og effekttrinn.
 *
 * VIKTIG: Effektverdiene (mW) er typiske for modellen, men varierer mellom
 * fastvareversjoner og regioner. Sjekk alltid mot din egen VTX sin manual/VTX-tabell
 * før du stoler på effekt-tallene. Båndene (A/B/E/F/R/L/X) og frekvensene er standard.
 *
 * Dette er en egen, kuratert liste (ikke kopiert fra andre kataloger).
 * bands: liste av bånd-nøkler fra BANDS (data.js). powers: effekttrinn i mW (0 = pit/av).
 * proto: "sa" (SmartAudio) eller "tramp".
 */
const VTX_BAND_SETS = {
  "40ch": ["A", "B", "E", "F", "R"],
  "48ch": ["A", "B", "E", "F", "R", "L"],
  "raceband": ["R"],
};

const VTX_CATALOG = [
  // --- TBS ---
  { brand: "TBS", model: "Unify Pro32 HV", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 100, 400, 800] },
  { brand: "TBS", model: "Unify Pro32 Nano", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 100, 400, 800] },
  { brand: "TBS", model: "Unify EVO", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000] },
  // --- Rush ---
  { brand: "Rush", model: "Tank Ultimate Plus", w: 0.8, proto: "sa", bands: "48ch", powers: [0, 25, 200, 500, 800] },
  { brand: "Rush", model: "Tank Mini", w: 0.8, proto: "sa", bands: "48ch", powers: [0, 25, 200, 500, 800] },
  { brand: "Rush", model: "Cherry", w: 0.8, proto: "sa", bands: "48ch", powers: [0, 25, 200, 500, 800] },
  // --- Foxeer ---
  { brand: "Foxeer", model: "Reaper", w: 2.5, proto: "sa", bands: "40ch", powers: [25, 100, 400, 1000, 2500] },
  { brand: "Foxeer", model: "Reaper Extreme", w: 2.5, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 2500] },
  { brand: "Foxeer", model: "Night Wolf", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000] },
  // --- HGLRC ---
  { brand: "HGLRC", model: "Zeus Nano", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 100, 400, 800] },
  { brand: "HGLRC", model: "Forward", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 100, 400, 800] },
  // --- AKK ---
  { brand: "AKK", model: "FX2 Ultimate", w: 2.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 600, 1200, 2000] },
  { brand: "AKK", model: "Race Ranger", w: 2.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 800, 2000] },
  { brand: "AKK", model: "FX3 Ultimate", w: 2.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 600, 2000] },
  // --- iFlight ---
  { brand: "iFlight", model: "BLITZ Whoop", w: 0.35, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 350] },
  { brand: "iFlight", model: "BLITZ E80", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 400, 800] },
  { brand: "iFlight", model: "BLITZ 2.5W", w: 2.5, proto: "sa", bands: "40ch", powers: [0, 25, 400, 1000, 2500] },
  // --- BetaFPV ---
  { brand: "BetaFPV", model: "M03", w: 0.35, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 350] },
  { brand: "BetaFPV", model: "A02", w: 0.35, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 350] },
  { brand: "BetaFPV", model: "Micro VTX 1W", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000] },
  // --- RushFPV / SpeedyBee / Eachine / Happymodel ---
  { brand: "SpeedyBee", model: "TX800", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 800] },
  { brand: "Happymodel", model: "OVX303", w: 0.4, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 400] },
  { brand: "Eachine", model: "TX805", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 600, 800] },
  { brand: "Caddx", model: "Vista (analog modus)", w: 0.4, proto: "sa", bands: "40ch", powers: [0, 25, 200, 400] },
  { brand: "Matek", model: "VTX-HV", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000] },
  { brand: "Foxeer", model: "Cat 3", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000] },
  // --- IRC Tramp-baserte ---
  { brand: "ImmersionRC", model: "Tramp HV", w: 0.6, proto: "tramp", bands: "40ch", powers: [0, 25, 100, 200, 400, 600] },
  { brand: "TBS", model: "Unify Pro HV (Tramp)", w: 0.8, proto: "tramp", bands: "40ch", powers: [0, 25, 100, 400, 800] },

  // --- Generiske maler (ikke en bestemt modell) ---
  { brand: "Generisk", model: "Standard 40-kanal, 25–400 mW", w: 0.4, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 400], generic: true },
  { brand: "Generisk", model: "Standard 40-kanal, 25–800 mW", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 800], generic: true },
  { brand: "Generisk", model: "48-kanal med lavbånd (L)", w: 0.8, proto: "sa", bands: "48ch", powers: [0, 25, 200, 500, 800], generic: true },
  { brand: "Generisk", model: "2,5 W long range", w: 2.5, proto: "sa", bands: "40ch", powers: [0, 25, 400, 1000, 2500], generic: true },
  { brand: "Generisk", model: "Kun Raceband, 25–600 mW", w: 0.6, proto: "sa", bands: "raceband", powers: [0, 25, 200, 600], generic: true },
];

/** Returner full bånd-definisjon for en katalogoppføring. */
function vtxTemplateBands(entry) {
  return VTX_BAND_SETS[entry.bands].map(k => ({
    key: k, name: BANDS[k].name, short: BANDS[k].short,
    letter: BANDS[k].short[0], f: BANDS[k].f.slice(0, 8),
  }));
}
const vtxId = e => (e.brand + "-" + e.model).replace(/[^\w]+/g, "-");
