/*
 * Leser innstillinger ut av en ExpressLRS-firmware (.bin / .bin.gz / full flash-dump).
 *
 * Oppbygning av en «unified» ELRS-firmware (fra ELRS sin UnifiedConfiguration.py):
 *   [ESP-app-image] → slutt, rundet opp til 16 byte (+32 byte på ESP32)
 *   produktnavn   128 byte
 *   lua-navn       16 byte
 *   defines-JSON  512 byte   (uid, wifi-ssid, wifi-password, domain, …)
 *   layout-JSON  2048 byte   (pinne-oppsett / maskinvare)
 *   [logo]  [0xBEEFCAFE + tidligere target-navn]
 */
const ELRS = (() => {
  const td = new TextDecoder("utf-8", { fatal: false });
  const cstr = (u8, start, max) => {
    let end = start;
    while (end < u8.length && end - start < max && u8[end] !== 0) end++;
    return td.decode(u8.subarray(start, end));
  };
  const u32 = (u8, o) => (u8[o] | (u8[o + 1] << 8) | (u8[o + 2] << 16) | (u8[o + 3] << 24)) >>> 0;

  const CHIP_IDS = { 0: "ESP32", 2: "ESP32-S2", 5: "ESP32-C3", 9: "ESP32-S3", 12: "ESP32-C2", 13: "ESP32-C6", 16: "ESP32-H2" };
  const DOMAINS = ["AU 915 MHz", "FCC 915 MHz", "EU 868 MHz", "IN 866 MHz", "AU 433 MHz", "EU 433 MHz", "US 433 MHz", "US 433 MHz (bred)", "TH 920 MHz"];

  async function maybeGunzip(u8) {
    if (u8[0] === 0x1f && u8[1] === 0x8b) {
      if (!("DecompressionStream" in window)) throw new Error("Nettleseren kan ikke pakke ut .gz-filer.");
      const ds = new DecompressionStream("gzip");
      const buf = await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();
      return { data: new Uint8Array(buf), gz: true };
    }
    return { data: u8, gz: false };
  }

  /** Finn hvor app-imaget starter (støtter både ren .bin og full flash-dump). */
  function findApp(u8) {
    const notes = [];
    if (u8[0] === 0xe9 && !(u8.length > 0x10000 && u8[0x10000] === 0xe9 && u8[0x8000] === 0xaa && u8[0x8001] === 0x50))
      return { base: 0, notes };
    // Full dump fra ESP32: partisjonstabell på 0x8000, app på 0x10000 eller 0x1F0000 (OTA)
    if (u8.length > 0x10000) {
      let base = 0x10000;
      const s0 = u8.length > 0xe004 ? u32(u8, 0xe000) : 0xffffffff, s1 = u8.length > 0xf004 ? u32(u8, 0xf000) : 0xffffffff;
      const valid = [s0, s1].filter(s => s !== 0xffffffff && s !== 0);
      if (valid.length) {
        const seq = Math.max(...valid);
        if ((seq - 1) % 2 === 1 && u8.length > 0x1f0000 && u8[0x1f0000] === 0xe9) base = 0x1f0000;
      }
      if (u8[base] === 0xe9) { notes.push(`Full flash-dump – firmware funnet på 0x${base.toString(16).toUpperCase()}.`); return { base, notes }; }
    }
    if (u8[0x1000] === 0xe9) return { base: 0, notes };
    throw new Error("Fant ikke en ESP-firmware i filen (mangler 0xE9-signatur). Er dette riktig fil?");
  }

  function firmwareEnd(u8, base) {
    let o = base, segments = u8[o + 1], is8285 = false, chip = null;
    if (u8[o] !== 0xe9) throw new Error("Ugyldig firmware-header.");
    if (segments === 2 && u8[o + 0x1000] === 0xe9) {
      o = base + 0x1000; segments = u8[o + 1]; is8285 = true;
      o += 8;
    } else {
      chip = CHIP_IDS[u8[o + 12] | (u8[o + 13] << 8)] || "ESP32 (ukjent variant)";
      o += 24;
    }
    for (let i = 0; i < segments; i++) {
      const size = u32(u8, o + 4);
      o += 8 + size;
      if (o > u8.length) throw new Error("Firmwaren ser ut til å være avkuttet.");
    }
    let pos = (o + 16) & ~15;
    if (!is8285) pos += 32;
    return { pos, chip: is8285 ? "ESP8285 / ESP8266" : chip, is8285 };
  }

  function findAll(u8, pattern, from = 0) {
    const hits = [];
    outer: for (let i = from; i <= u8.length - pattern.length; i++) {
      for (let j = 0; j < pattern.length; j++) if (u8[i + j] !== pattern[j]) continue outer;
      hits.push(i);
    }
    return hits;
  }

  function readStrings(u8, start, count) {
    const out = []; let o = start;
    while (out.length < count && o < u8.length) {
      while (o < u8.length && u8[o] === 0) o++;
      const s = cstr(u8, o, 200); out.push({ s, o }); o += s.length + 1;
    }
    return out;
  }

  async function parse(input) {
    const { data, gz } = await maybeGunzip(input instanceof Uint8Array ? input : new Uint8Array(input));
    const { base, notes } = findApp(data);
    const end = firmwareEnd(data, base);
    const r = { size: data.length, gz, chip: end.chip, notes, configFound: false };
    if (gz) notes.push("Filen var gzip-komprimert og er pakket ut.");

    let o = end.pos;
    if (o + 128 + 16 + 512 <= data.length) {
      r.product = cstr(data, o, 128).trim();
      r.luaName = cstr(data, o + 128, 16).trim();
      let defs = cstr(data, o + 144, 512).trim(), layoutAt = o + 144 + 512;
      if (defs && !defs.endsWith("}")) { // MILELRS o.l. bruker 1024 byte
        const d2 = cstr(data, o + 144, 1024).trim();
        if (d2.endsWith("}")) { defs = d2; layoutAt = o + 144 + 1024; r.bigDefines = true; }
      }
      const layout = cstr(data, layoutAt, 2048).trim();
      try { r.defines = defs ? JSON.parse(defs) : null; } catch (e) { r.definesRaw = defs; }
      try { r.layout = layout.startsWith("{") ? JSON.parse(layout) : null; } catch (e) { r.layoutRaw = layout; }
      r.configFound = !!(r.product || r.defines || r.layout);
    }

    // Target-navn: 0xBEEFCAFE etterfulgt av tekst
    const tHits = findAll(data, [0xbe, 0xef, 0xca, 0xfe], base);
    const targets = [...new Set(tHits.map(i => cstr(data, i + 4, 60)).filter(s => /^[\w.-]{3,}$/.test(s)))];
    r.target = targets[0] || null;
    if (targets.length > 1) r.priorTarget = targets[targets.length - 1];

    // Versjon og Wi-Fi-hotspot: strenger rett etter "10.0.0.1"
    const ip = findAll(data, [...new TextEncoder().encode("10.0.0.1"), 0], base);
    if (ip.length) {
      const s = readStrings(data, ip[0] + 9, 6).map(x => x.s);
      const verIdx = s.findIndex(x => /^\d+\.\d+\.\d+/.test(x));
      r.hotspot = { password: s[0], ssid: s[1], host: s[2] };
      if (verIdx >= 0) { r.version = s[verIdx]; if (/^[0-9a-f]{6,8}$/i.test(s[verIdx + 1] || "")) r.commit = s[verIdx + 1]; }
    }
    if (!r.version) {
      const m = td.decode(data.subarray(base, Math.min(data.length, base + 0x200000))).match(/\b([1-9]\.\d+\.\d+(?:-RC\d+)?)\0/);
      if (m) r.version = m[1];
    }

    const name = (r.target || "") + " " + (r.product || "");
    r.deviceType = /_TX|\bTX\b|TX_/i.test(name) ? "Sender (TX)" : /_RX|\bRX\b|RX_/i.test(name) ? "Mottaker (RX)" : "ukjent";
    r.radio = r.layout && ("radio_rfsw_ctrl" in r.layout || "power_values_dual" in r.layout) ? "LR1121 (dual-band)"
      : /LR1121/i.test(name) ? "LR1121 (dual-band)" : /2400/.test(name) ? "SX128x (2,4 GHz)" : /900|868|915/.test(name) ? "SX127x (900 MHz)" : null;
    if (r.defines && Number.isInteger(r.defines.domain)) r.domainName = DOMAINS[r.defines.domain] || "ukjent (" + r.defines.domain + ")";

    // Vurder om dette ser ut som standard ELRS eller en modifisert variant
    const scanText = td.decode(data.subarray(base, Math.min(data.length, base + 0x300000)));
    r.auth = assessAuthenticity(r, scanText);
    return r;
  }

  /* --- Ekte ELRS eller modifisert? (heuristikk, ikke fasit) --- */
  const MOD_MARKERS = [
    { re: /mafia[\s_-]?lrs|mafialrs/i, name: "MafiaLRS" },
    { re: /\bmafia\b/i, name: "Mafia-markør" },
    { re: /MILELRS|MIL[\s_-]?ELRS/i, name: "MILELRS" },
    { re: /jyelrs/i, name: "JYELRS" },
    { re: /godlrs|god[\s_-]?lrs/i, name: "GodLRS" },
    { re: /nocheck|no[\s_-]?region|unlocked[\s_-]?power|fcc[\s_-]?unlock/i, name: "opplåst region/effekt" },
  ];
  function assessAuthenticity(r, text) {
    const reasons = [], found = [];
    for (const m of MOD_MARKERS) if (m.re.test(text) || m.re.test(r.product || "") || m.re.test(r.target || "")) found.push(m.name);
    if (r.bigDefines) found.push("utvidet defines-blokk (1024 byte)");
    const verOk = /^[1-9]\.\d+\.\d+(-RC\d+)?$/.test(r.version || "");
    const targetOk = /ESP|STM|UNIFIED|_TX|_RX|2400|900|LR1121/i.test(r.target || r.product || "");

    if (found.length) {
      reasons.push("Fant kjennetegn på en modifisert variant: " + found.join(", ") + ".");
      return { level: "red", label: "Modifisert / ikke-standard ELRS", reasons };
    }
    if (verOk && targetOk && r.configFound) {
      reasons.push(`Versjon (${r.version}) og target ser ut som en offisiell ELRS-utgivelse, og ingen modifikasjonsmerker ble funnet.`);
      return { level: "green", label: "Ser ut som standard ExpressLRS", reasons };
    }
    if (!r.configFound) reasons.push("Fant ingen innstillingsblokk – kan være en ren/eldre firmware.");
    if (!verOk) reasons.push("Fant ingen standard versjonsstreng.");
    if (!targetOk) reasons.push("Target-navnet ligner ikke et vanlig ELRS-target.");
    return { level: "yellow", label: "Usikkert – klarte ikke å bekrefte", reasons };
  }

  /* --- MD5 (for å sjekke bindingsfrase) --- */
  function md5(bytes) {
    const K = new Uint32Array(64), S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0;
    const len = bytes.length, nBlk = ((len + 8) >> 6) + 1, w = new Uint32Array(nBlk * 16);
    for (let i = 0; i < len; i++) w[i >> 2] |= bytes[i] << ((i % 4) * 8);
    w[len >> 2] |= 0x80 << ((len % 4) * 8);
    w[nBlk * 16 - 2] = (len * 8) >>> 0; w[nBlk * 16 - 1] = Math.floor(len / 0x20000000);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (let blk = 0; blk < nBlk; blk++) {
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        const s = S[(i >> 4) * 4 + (i % 4)];
        F = (F + A + K[i] + w[blk * 16 + g]) >>> 0;
        A = D; D = C; C = B; B = (B + ((F << s) | (F >>> (32 - s)))) >>> 0;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    const out = new Uint8Array(16);
    [a0, b0, c0, d0].forEach((v, i) => { for (let j = 0; j < 4; j++) out[i * 4 + j] = (v >>> (8 * j)) & 255; });
    return out;
  }
  /** Samme utregning som ELRS: UID = første 6 byte av MD5('-DMY_BINDING_PHRASE="frase"') */
  function uidFromPhrase(phrase) {
    const parts = phrase.split(",");
    if (parts.length >= 4 && parts.length <= 6 && parts.every(p => /^\d+$/.test(p) && +p < 256))
      return [...Array(6 - parts.length).fill(0), ...parts.map(Number)];
    return [...md5(new TextEncoder().encode(`-DMY_BINDING_PHRASE="${phrase}"`)).slice(0, 6)];
  }

  /** Sant hvis frasen gir nøyaktig denne UID-en. */
  function phraseMatches(phrase, uid) {
    const c = uidFromPhrase(phrase);
    return uid.length >= 6 && c.every((v, i) => v === uid[i]);
  }
  /** Prøv en ordliste av vanlige fraser mot en UID. Returnerer frasen som treffer, eller null. */
  const COMMON_PHRASES = [
    "test test", "test", "elrs", "expresslrs", "ExpressLRS", "password", "passord",
    "my binding phrase", "binding", "fpv", "drone", "1234", "12345", "123456",
    "hello", "hello world", "secret", "admin", "crossfire", "radiomaster", "betafpv",
  ];
  function guessPhrase(uid, extra = []) {
    for (const p of [...extra, ...COMMON_PHRASES]) if (phraseMatches(p, uid)) return p;
    return null;
  }

  return { parse, uidFromPhrase, phraseMatches, guessPhrase, md5, DOMAINS, COMMON_PHRASES };
})();
