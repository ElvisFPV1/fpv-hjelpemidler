/*
 * VTX-katalog – vanlige analoge videosendere med bånd og effekttrinn.
 *
 * VIKTIG: Effektverdiene (mW) er typiske for modellen, men varierer mellom
 * fastvareversjoner og regioner. Sjekk alltid mot din egen VTX sin manual/VTX-tabell
 * før du stoler på effekt-tallene. Båndene (A/B/E/F/R/L/X) og frekvensene er standard.
 *
 * Egen, kuratert liste (ikke kopiert fra andre kataloger). Fakta om spesifikasjoner.
 * Felt:
 *   brand, model, w (watt), proto ("sa"|"tramp"), bands (nøkkel i VTX_BAND_SETS),
 *   powers (mW, 0 = pit/av), url (produsentens produktside/nettsted),
 *   img (produsent-hostet bilde-URL; kan mangle), generic (true for maler).
 */
const VTX_BAND_SETS = {
  "40ch": ["A", "B", "E", "F", "R"],
  "48ch": ["A", "B", "E", "F", "R", "L"],
  "56ch": ["A", "B", "E", "F", "R", "L", "X"],
  "raceband": ["R"],
  "xband": ["X"],
};

const VTX_CATALOG = [
  // ---------------- TBS ----------------
  { brand: "TBS", model: "Unify Pro32 HV", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 100, 400, 800], url: "https://www.team-blacksheep.com/products/prod:tbs_u_pro32_hv" },
  { brand: "TBS", model: "Unify Pro32 Nano", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 100, 400, 800], url: "https://www.team-blacksheep.com/products/prod:tbs_u_pro32_nano" },
  { brand: "TBS", model: "Unify Pro32 Nano 5G8", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000], url: "https://www.team-blacksheep.com/" },
  { brand: "TBS", model: "Unify EVO", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000], url: "https://www.team-blacksheep.com/" },
  { brand: "TBS", model: "Sixty9 (VTX-del)", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000], url: "https://www.team-blacksheep.com/" },

  // ---------------- Rush / RushFPV ----------------
  { brand: "Rush", model: "Tank Ultimate Plus", w: 0.8, proto: "sa", bands: "56ch", powers: [0, 25, 200, 500, 800], url: "https://rushfpv.net/" },
  { brand: "Rush", model: "Tank Solo", w: 1.6, proto: "sa", bands: "48ch", powers: [0, 25, 200, 500, 1600], url: "https://rushfpv.net/" },
  { brand: "Rush", model: "Tank Mini", w: 0.8, proto: "sa", bands: "48ch", powers: [0, 25, 200, 500, 800], url: "https://rushfpv.net/" },
  { brand: "Rush", model: "Max Solo", w: 2.5, proto: "sa", bands: "56ch", powers: [0, 25, 400, 1000, 2500], url: "https://rushfpv.net/" },
  { brand: "Rush", model: "Cherry", w: 0.8, proto: "sa", bands: "48ch", powers: [0, 25, 200, 500, 800], url: "https://rushfpv.net/" },
  { brand: "Rush", model: "XSPAN 4.8–6.1G", w: 4.0, proto: "tramp", bands: "56ch", powers: [0, 25, 400, 2000, 4000], url: "https://rushfpv.net/" },

  // ---------------- Foxeer ----------------
  { brand: "Foxeer", model: "Reaper V4", w: 2.5, proto: "sa", bands: "40ch", powers: [25, 100, 400, 1000, 2500], url: "https://www.foxeer.com/" },
  { brand: "Foxeer", model: "Reaper Extreme", w: 2.5, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 2500], url: "https://www.foxeer.com/" },
  { brand: "Foxeer", model: "Reaper Nano", w: 0.4, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 400], url: "https://www.foxeer.com/" },
  { brand: "Foxeer", model: "Cat 3 Mini", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000], url: "https://www.foxeer.com/" },

  // ---------------- HGLRC ----------------
  { brand: "HGLRC", model: "Zeus Nano", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 100, 400, 800], url: "https://www.hglrc.com/" },
  { brand: "HGLRC", model: "Forward 2.5W", w: 2.5, proto: "sa", bands: "40ch", powers: [0, 25, 400, 1000, 2500], url: "https://www.hglrc.com/" },
  { brand: "HGLRC", model: "Zeus 800", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 400, 800], url: "https://www.hglrc.com/" },

  // ---------------- AKK ----------------
  { brand: "AKK", model: "FX2 Ultimate", w: 2.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 600, 1200, 2000], url: "https://www.akktek.com/" },
  { brand: "AKK", model: "FX3 Ultimate", w: 2.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 600, 2000], url: "https://www.akktek.com/" },
  { brand: "AKK", model: "Race Ranger", w: 2.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 800, 2000], url: "https://www.akktek.com/" },
  { brand: "AKK", model: "FX2 Dominator", w: 1.2, proto: "sa", bands: "40ch", powers: [0, 25, 200, 600, 1200], url: "https://www.akktek.com/" },

  // ---------------- iFlight ----------------
  { brand: "iFlight", model: "BLITZ Whoop", w: 0.35, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 350], url: "https://shop.iflight.com/" },
  { brand: "iFlight", model: "BLITZ E80", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 400, 800], url: "https://shop.iflight.com/" },
  { brand: "iFlight", model: "BLITZ 2.5W", w: 2.5, proto: "sa", bands: "40ch", powers: [0, 25, 400, 1000, 2500], url: "https://shop.iflight.com/" },

  // ---------------- BetaFPV ----------------
  { brand: "BetaFPV", model: "M03", w: 0.35, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 350], url: "https://betafpv.com/" },
  { brand: "BetaFPV", model: "A02", w: 0.35, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 350], url: "https://betafpv.com/" },
  { brand: "BetaFPV", model: "Micro VTX 1W", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000], url: "https://betafpv.com/" },

  // ---------------- SpeedyBee ----------------
  { brand: "SpeedyBee", model: "TX800", w: 0.8, proto: "tramp", bands: "40ch", powers: [0, 25, 200, 500, 800], url: "https://www.speedybee.com/" },
  { brand: "SpeedyBee", model: "TX500", w: 0.5, proto: "tramp", bands: "40ch", powers: [0, 25, 200, 500], url: "https://www.speedybee.com/" },

  // ---------------- Happymodel / Eachine / Caddx / Matek ----------------
  { brand: "Happymodel", model: "OVX303", w: 0.4, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 400], url: "https://www.happymodel.cn/" },
  { brand: "Eachine", model: "TX805", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 600, 800], url: "https://www.eachine.com/" },
  { brand: "Caddx", model: "Vista (analog)", w: 0.4, proto: "sa", bands: "40ch", powers: [0, 25, 200, 400], url: "https://caddxfpv.com/" },
  { brand: "Matek", model: "VTX-HV", w: 1.0, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 1000], url: "https://www.mateksys.com/" },
  { brand: "Matek", model: "VTX-1G3 (1,3 GHz)", w: 1.2, proto: "tramp", bands: "40ch", powers: [0, 25, 200, 800, 1200], url: "https://www.mateksys.com/", note13: true },

  // ---------------- ImmersionRC ----------------
  { brand: "ImmersionRC", model: "Tramp HV", w: 0.6, proto: "tramp", bands: "40ch", powers: [0, 25, 100, 200, 400, 600], url: "https://www.immersionrc.com/" },

  // ---------------- Skystars / Emax / GEPRC / Diatone ----------------
  { brand: "GEPRC", model: "RAD 2.5W", w: 2.5, proto: "sa", bands: "40ch", powers: [0, 25, 400, 1000, 2500], url: "https://geprc.com/" },
  { brand: "Emax", model: "Nanohawk VTX", w: 0.2, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200], url: "https://emax-usa.com/" },
  { brand: "Diatone", model: "Mamba TX 800", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 400, 800], url: "https://www.diatone.us/" },

  // ---------------- Generiske maler ----------------
  { brand: "Generisk", model: "Standard 40-kanal, 25–400 mW", w: 0.4, proto: "sa", bands: "40ch", powers: [0, 25, 100, 200, 400], generic: true },
  { brand: "Generisk", model: "Standard 40-kanal, 25–800 mW", w: 0.8, proto: "sa", bands: "40ch", powers: [0, 25, 200, 500, 800], generic: true },
  { brand: "Generisk", model: "48-kanal med lavbånd (L)", w: 0.8, proto: "sa", bands: "48ch", powers: [0, 25, 200, 500, 800], generic: true },
  { brand: "Generisk", model: "56-kanal (med X-bånd)", w: 1.0, proto: "sa", bands: "56ch", powers: [0, 25, 200, 500, 1000], generic: true },
  { brand: "Generisk", model: "2,5 W long range", w: 2.5, proto: "sa", bands: "40ch", powers: [0, 25, 400, 1000, 2500], generic: true },
  { brand: "Generisk", model: "Kun Raceband, 25–600 mW", w: 0.6, proto: "sa", bands: "raceband", powers: [0, 25, 200, 600], generic: true },
  { brand: "Generisk", model: "Tramp 25–1000 mW", w: 1.0, proto: "tramp", bands: "40ch", powers: [0, 25, 200, 500, 1000], generic: true },
];

/** Returner full bånd-definisjon for en katalogoppføring. */
function vtxTemplateBands(entry) {
  return VTX_BAND_SETS[entry.bands].map(k => ({
    key: k, name: BANDS[k].name, short: BANDS[k].short,
    letter: BANDS[k].short[0], f: BANDS[k].f.slice(0, 8),
  }));
}
const vtxId = e => (e.brand + "-" + e.model).replace(/[^\w]+/g, "-");
