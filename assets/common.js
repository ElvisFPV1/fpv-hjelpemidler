/* Felles hjelpefunksjoner og meny for alle sidene */

const PAGES = [
  { file: "kanalfordeling.html", title: "Kanalfordeling", nav: "Kanaler",
    desc: "Finn video-kanaler som ligger lengst mulig fra hverandre når flere piloter flyr samtidig.",
    why: "Unngå at bildet ditt forstyrres av en annen pilot." },
  { file: "harmoniske.html", title: "Harmoniske frekvenser", nav: "Harmoniske",
    desc: "Se hvilke video-kanaler som kan få støy fra overtonene til kontrollsenderen (f.eks. ELRS 868/915 MHz).",
    why: "Forklarer «støy uten grunn» i bildet – og hvilke kanaler du bør unngå." },
  { file: "antennekanaler.html", title: "Kanaler for antennen", nav: "Antenne",
    desc: "Har du en antenne for et bestemt frekvensområde? Finn kanalene som passer best innenfor det.",
    why: "Få mest mulig ut av en smalbåndet eller spesiallaget antenne." },
  { file: "dipol.html", title: "Dipol-antenne", nav: "Dipol",
    desc: "Regn ut hvor lange beina på en dipol skal være for en gitt frekvens – eller motsatt.",
    why: "Bygg eller reparer en antenne selv, eller sjekk hva en antenne er tunet for." },
  { file: "fresnel.html", title: "Fresnel-sone", nav: "Fresnel",
    desc: "Hvor stort område rundt sikteleinja må være fritt for hindringer for at signalet skal komme godt fram?",
    why: "Forstå hvorfor du mister signal bak trær, åser og når du flyr lavt langt unna." },
  { file: "rekkevidde.html", title: "Rekkevidde", nav: "Rekkevidde",
    desc: "Anslå hvor langt video- eller kontrollsignalet kan nå ut fra effekt, antenner og mottaker.",
    why: "Se hva som faktisk gir mer rekkevidde: mer effekt, bedre antenner eller bedre mottaker." },
];

const TOOLS = [
  { file: "elrs.html", title: "ELRS-firmware", nav: "ELRS-firmware",
    desc: "Les ut innstillinger fra en ExpressLRS-firmware (.bin): bindingsfrase-UID, Wi-Fi-passord, versjon, target og pinne-oppsett. Kan også lese firmware direkte fra en mottaker.",
    why: "Finn ut hva som faktisk ligger på en mottaker eller sender – uten å flashe den på nytt." },
  { file: "bf-target.html", title: "Betaflight target-finner", nav: "Target-finner",
    desc: "Lim inn «status» og «dump» fra Betaflight, så finner verktøyet hvilket target (firmware) flygekontrolleren din bruker.",
    why: "Flash riktig firmware – feil target kan gjøre at motorer, gyro eller porter ikke virker." },
  { file: "bf-konverter.html", title: "Betaflight 4.5 → 2025.12", nav: "Konverter",
    desc: "Gjør om en diff/dump fra Betaflight 4.5 slik at den passer i 2025.12, der flere innstillinger har fått nye navn.",
    why: "Ta med oppsettet ditt når du oppgraderer – uten at D-verdier blir byttet om." },
  { file: "bf-rydd.html", title: "Rydd i Betaflight-diff", nav: "Rydd diff",
    desc: "Fjern grupper av linjer (f.eks. pinne-oppsett, OSD eller PID) fra en diff eller dump før du limer den inn på en annen drone.",
    why: "Kopier tuning eller moduser til en annen drone uten å ødelegge maskinvare-oppsettet." },
  { file: "bf-cli.html", title: "Betaflight CLI", nav: "CLI",
    desc: "Koble til flygekontrolleren med USB rett fra nettleseren og skriv CLI-kommandoer – uten Betaflight-appen.",
    why: "Rask backup (diff all), endringer eller feilsøking fra hvilken som helst PC med Chrome/Edge." },
  { file: "osd-font.html", title: "OSD-font og logo", nav: "OSD-font",
    desc: "Rediger MAX7456-fonter (.mcm) tegn for tegn, og lag din egen oppstartslogo fra et bilde.",
    why: "Personlig logo i brillene og tydeligere tegn i OSD-en på analog video." },
  { file: "vtx-tabell.html", title: "VTX-tabell", nav: "VTX-tabell",
    desc: "Lag vtxtable-kommandoer for Betaflight med de båndene og effektnivåene du trenger.",
    why: "Få tilgang til riktige kanaler og effekt i Betaflight og på radioen (VTX-menyen)." },
  { file: "stl-step.html", title: "STL til STEP", nav: "STL → STEP",
    desc: "Gjør om en 3D-modell fra STL (mesh) til STEP, så du kan åpne og endre den i CAD (Fusion, SolidWorks, FreeCAD).",
    why: "Endre en nedlastet ramme-del eller et deksel i CAD i stedet for å tegne alt på nytt." },
];

function renderChrome() {
  const here = location.pathname.split("/").pop() || "index.html";
  const menu = (label, list) => {
    const active = list.some(p => p.file === here);
    return `<details class="menu${active ? " active" : ""}"><summary>${label}</summary><div class="menu-list">
      ${list.map(p => `<a href="${p.file}"${p.file === here ? ' class="active"' : ""}>${p.title}</a>`).join("")}
    </div></details>`;
  };
  const header = document.createElement("header");
  header.className = "topbar";
  header.innerHTML = `<div class="topbar-inner">
      <a class="brand" href="index.html"><span class="brand-dot"></span>FPV Hjelpemidler</a>
      <nav class="topnav">${menu("Kalkulatorer", PAGES)}${menu("Verktøy", TOOLS)}</nav></div>`;
  document.body.prepend(header);
  document.addEventListener("click", e => {
    $$(".topnav details[open]").forEach(d => { if (!d.contains(e.target)) d.removeAttribute("open"); });
  });

  const footer = document.createElement("footer");
  footer.innerHTML = `Norske FPV-kalkulatorer og -verktøy. Alt kjører lokalt i nettleseren din.
    Utregningene er teoretiske anslag – virkeligheten (terreng, vær, støy, utstyr) avgjør alltid.
    Inspirert av verktøyene på <a href="https://vtx.in.ua/igen" target="_blank" rel="noopener">vtx.in.ua</a>.
    Følg gjeldende regler for frekvensbruk og sendereffekt (Nkom).`;
  document.body.append(footer);
}

/* --- Filer: lese, laste ned, slippe --- */
function download(name, data, type = "text/plain") {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function copyText(text, statusEl) {
  try { await navigator.clipboard.writeText(text); if (statusEl) statusEl.textContent = "Kopiert!"; }
  catch (e) { if (statusEl) statusEl.textContent = "Kunne ikke kopiere – merk og kopier manuelt."; }
  if (statusEl) setTimeout(() => statusEl.textContent = "", 2500);
}
/** Gjør et element til slippsone for filer. onFile(file) */
function dropZone(el, onFile) {
  ["dragenter", "dragover"].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); el.classList.add("drag"); }));
  ["dragleave", "drop"].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); el.classList.remove("drag"); }));
  el.addEventListener("drop", e => { const f = e.dataTransfer.files[0]; if (f) onFile(f); });
}
const hasSerial = () => "serial" in navigator;

/* --- Tall og formatering --- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const num = (el) => { const v = parseFloat(String(el.value).replace(",", ".")); return Number.isFinite(v) ? v : NaN; };
function fmt(v, d = 1) {
  if (!Number.isFinite(v)) return "–";
  return v.toLocaleString("nb-NO", { minimumFractionDigits: 0, maximumFractionDigits: d });
}
function fmtFix(v, d = 1) {
  if (!Number.isFinite(v)) return "–";
  return v.toLocaleString("nb-NO", { minimumFractionDigits: d, maximumFractionDigits: d });
}
const fmtF = (f) => f.toLocaleString("nb-NO", { useGrouping: false, maximumFractionDigits: 1 });
const log10 = Math.log10;
const mwToDbm = (mw) => 10 * log10(mw);
const dbmToMw = (dbm) => Math.pow(10, dbm / 10);

/* --- Lagre innstillinger lokalt (best effort) --- */
function store(key, val) { try { localStorage.setItem("fpvh_" + key, JSON.stringify(val)); } catch (e) {} }
function load(key, fallback) {
  try { const v = localStorage.getItem("fpvh_" + key); return v === null ? fallback : JSON.parse(v); }
  catch (e) { return fallback; }
}

/* --- Kanal-merke (HTML) --- */
function chBadge(c, extra = "") {
  const b = BANDS[c.band];
  return `<span class="ch ${extra}" title="${b.name}, kanal ${c.ch}">
    <span class="band-dot" style="background:${b.color}"></span><b>${c.label}</b>
    <span class="f">${fmtF(c.f)} MHz</span></span>`;
}

document.addEventListener("DOMContentLoaded", renderChrome);
