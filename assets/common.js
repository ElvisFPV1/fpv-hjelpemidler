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
  { file: "vtx-konfigurator.html", title: "VTX-konfigurator", nav: "VTX-konfig",
    desc: "Lag komplett Betaflight-oppsett for en VTX: seriellport, kanaltabell og effekt-styring fra radioen. Velg modell fra katalogen.",
    why: "Få ny VTX til å virke riktig i Betaflight, med riktige kanaler og effekt." },
  { file: "vtx-katalog.html", title: "VTX-katalog", nav: "VTX-katalog",
    desc: "Søk opp vanlige video-sendere og send dem rett inn i konfiguratoren med ett klikk.",
    why: "Slipp å finne bånd- og effekttabellen for VTX-en din manuelt." },
  { file: "vtx-tabell.html", title: "VTX-tabell (enkel)", nav: "VTX-tabell",
    desc: "Enkel generator for bare vtxtable-kommandoer med de båndene og effektnivåene du velger.",
    why: "Rask vtxtable uten resten av oppsettet." },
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
    Utregningene er teoretiske anslag – virkeligheten (terreng, vær, støy, utstyr) avgjør alltid.`;
  document.body.append(footer);
}

/* --- Enkel kodeport (ikke ekte sikkerhet, bare en terskel) --- */
const GATE_CODE = "6969";
function requireCode() {
  try { if (sessionStorage.getItem("fpvh_gate") === "ok") return; } catch (e) {}
  const ov = document.createElement("div");
  ov.id = "gate";
  ov.innerHTML = `<div class="gate-box">
      <div class="brand" style="justify-content:center;font-size:18px;margin-bottom:4px"><span class="brand-dot"></span>FPV Hjelpemidler</div>
      <p class="muted" style="margin:0 0 14px">Skriv tilgangskoden for å bruke verktøyene.</p>
      <input id="gateInput" type="password" inputmode="numeric" placeholder="Kode" autocomplete="off" style="text-align:center;font-size:20px;letter-spacing:4px">
      <div id="gateMsg" class="small" style="color:var(--bad);min-height:18px;margin-top:6px"></div>
      <button id="gateBtn" style="width:100%">Lås opp</button>
    </div>`;
  document.documentElement.appendChild(ov);
  const input = ov.querySelector("#gateInput"), btn = ov.querySelector("#gateBtn"), msg = ov.querySelector("#gateMsg");
  const tryOpen = () => {
    if (input.value.trim() === GATE_CODE) {
      try { sessionStorage.setItem("fpvh_gate", "ok"); } catch (e) {}
      ov.remove();
    } else { msg.textContent = "Feil kode."; input.value = ""; input.focus(); }
  };
  btn.addEventListener("click", tryOpen);
  input.addEventListener("keydown", e => { if (e.key === "Enter") tryOpen(); });
  setTimeout(() => input.focus(), 50);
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

/* --- Kanal-merke (HTML). Virker for både analoge og digitale kanaler. --- */
function chBadge(c, extra = "") {
  const b = BANDS[c.band];
  const color = c.color || (b ? b.color : "#9aa4b2");
  const title = b ? `${b.name}, kanal ${c.ch}` : (c.label || "");
  return `<span class="ch ${extra}" title="${title}">
    <span class="band-dot" style="background:${color}"></span><b>${c.label}</b>
    <span class="f">${fmtF(c.f)} MHz</span></span>`;
}

/* --- Digitale video-hjelpere (brukes av flere kalkulatorer) --- */
/** Fyll et <select> med alle digitale moduser, gruppert per system. */
function fillDigitalSelect(sel, { blank = null } = {}) {
  let html = blank ? `<option value="">${blank}</option>` : "";
  for (const [sk, sys] of Object.entries(DIGITAL)) {
    html += `<optgroup label="${sys.name}">`;
    for (const [mk, m] of Object.entries(sys.modes))
      html += `<option value="${sk}:${mk}">${m.label}</option>`;
    html += `</optgroup>`;
  }
  sel.innerHTML = html;
}
/** Returner kanaler (allChannels-format) for en "sys:mode"-verdi. */
function digitalChannelsFor(value) {
  if (!value || !value.includes(":")) return [];
  const [sk, mk] = value.split(":");
  return (DIGITAL[sk] && DIGITAL[sk].modes[mk]) ? digitalChannels(sk, mk) : [];
}

document.addEventListener("DOMContentLoaded", () => { renderChrome(); requireCode(); });
