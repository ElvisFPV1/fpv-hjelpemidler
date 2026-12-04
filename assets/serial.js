/*
 * Enkel Betaflight-CLI over Web Serial (Chrome/Edge på PC/Mac).
 * Bruk:
 *   const fc = new BFSerial(txt => logg(txt));
 *   await fc.connect();          // brukeren velger port
 *   await fc.enterCli();         // sender '#'
 *   const svar = await fc.command("status");
 */
class BFSerial {
  constructor(onData) {
    this.onData = onData || (() => {});
    this.port = null; this.reader = null; this.writer = null;
    this.buf = ""; this.lastRx = 0; this.inCli = false;
    this.onClose = () => {};
  }
  get connected() { return !!this.port; }

  async connect(baudRate = 115200) {
    if (!("serial" in navigator)) throw new Error("Nettleseren støtter ikke Web Serial. Bruk Chrome eller Edge på PC/Mac.");
    const port = await navigator.serial.requestPort();
    await port.open({ baudRate });
    this.port = port;
    this.writer = port.writable.getWriter();
    this._readLoop();
    navigator.serial.addEventListener("disconnect", e => { if (e.target === this.port) this._closed(); });
  }

  async _readLoop() {
    const dec = new TextDecoder();
    try {
      while (this.port && this.port.readable) {
        this.reader = this.port.readable.getReader();
        try {
          while (true) {
            const { value, done } = await this.reader.read();
            if (done) break;
            const t = dec.decode(value, { stream: true });
            this.buf += t; this.lastRx = performance.now();
            this.onData(t);
          }
        } finally { this.reader.releaseLock(); }
      }
    } catch (e) { /* porten ble lukket */ }
    this._closed();
  }

  _closed() {
    if (!this.port) return;
    this.port = null; this.inCli = false; this.onClose();
  }

  async write(text) {
    if (!this.writer) throw new Error("Ikke tilkoblet");
    await this.writer.write(new TextEncoder().encode(text));
  }

  /** Venter til FC-en har vært stille i `idle` ms og bufferen slutter med CLI-prompten. */
  waitPrompt(timeout = 15000, idle = 250) {
    const t0 = performance.now();
    return new Promise((resolve, reject) => {
      const tick = () => {
        const now = performance.now();
        const quiet = now - this.lastRx > idle;
        if (quiet && /\n# $/.test(this.buf)) return resolve(this.buf);
        if (now - t0 > timeout) return reject(new Error("Fikk ikke svar fra flygekontrolleren (tidsavbrudd)."));
        setTimeout(tick, 50);
      };
      setTimeout(tick, 80);
    });
  }

  async enterCli() {
    this.buf = "";
    await this.write("#");
    await this.waitPrompt(4000);
    this.inCli = true;
  }

  /** Sender én kommando og returnerer svaret (uten selve kommandoen og prompten). */
  async command(cmd, timeout = 20000) {
    if (!this.inCli) await this.enterCli();
    this.buf = "";
    await this.write(cmd + "\n");
    const out = await this.waitPrompt(timeout, cmd.startsWith("dump") || cmd.startsWith("diff") ? 600 : 250);
    return out.replace(/\r/g, "").split("\n").slice(1, -1).join("\n");
  }

  async disconnect() {
    try { if (this.reader) await this.reader.cancel(); } catch (e) {}
    try { if (this.writer) { this.writer.releaseLock(); } } catch (e) {}
    try { if (this.port) await this.port.close(); } catch (e) {}
    this._closed();
  }
}
