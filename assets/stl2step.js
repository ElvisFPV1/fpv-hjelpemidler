/*
 * STL → STEP (AP214) i nettleseren.
 * - Leser binær og ASCII STL
 * - Sveiser sammen like hjørner, fjerner degenererte trekanter
 * - Slår (valgfritt) sammen sammenhengende trekanter i samme plan til én flate
 * - Skriver ADVANCED_FACE/PLANE-flater med delte kanter (ekte B-rep), lukket skall → solid
 * Ingen DOM – kan kjøres i en Web Worker.
 */
const STL2STEP = (() => {

  function parseSTL(buf) {
    const dv = new DataView(buf);
    if (buf.byteLength >= 84) {
      const n = dv.getUint32(80, true);
      if (84 + n * 50 === buf.byteLength) return parseBinary(dv, n);
    }
    const text = new TextDecoder().decode(new Uint8Array(buf));
    if (/^\s*solid/i.test(text) && /facet/i.test(text)) return parseAscii(text);
    if (buf.byteLength >= 84) return parseBinary(dv, Math.floor((buf.byteLength - 84) / 50));
    throw new Error("Kjenner ikke igjen filen som STL.");
  }
  function parseBinary(dv, n) {
    const pos = new Float32Array(n * 9);
    for (let i = 0; i < n; i++) {
      const o = 84 + i * 50 + 12;
      for (let j = 0; j < 9; j++) pos[i * 9 + j] = dv.getFloat32(o + j * 4, true);
    }
    return pos;
  }
  function parseAscii(text) {
    const re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g, out = [];
    let m; while ((m = re.exec(text))) out.push(+m[1], +m[2], +m[3]);
    if (out.length % 9) out.length -= out.length % 9;
    return new Float32Array(out);
  }

  /** Sveis hjørner → { verts: Float64Array, tris: Uint32Array } */
  function weld(pos) {
    let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], pos[i + k]); max[k] = Math.max(max[k], pos[i + k]); }
    const diag = Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 1;
    const tol = diag * 1e-6, map = new Map(), verts = [];
    const idx = new Uint32Array(pos.length / 3);
    for (let i = 0; i < pos.length / 3; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      const key = Math.round(x / tol) + "," + Math.round(y / tol) + "," + Math.round(z / tol);
      let v = map.get(key);
      if (v === undefined) { v = verts.length / 3; map.set(key, v); verts.push(x, y, z); }
      idx[i] = v;
    }
    const tris = [];
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2];
      if (a === b || b === c || a === c) continue;
      tris.push(a, b, c);
    }
    return { verts: new Float64Array(verts), tris: new Uint32Array(tris), bbox: { min, max, diag } };
  }

  const sub = (V, a, b) => [V[a * 3] - V[b * 3], V[a * 3 + 1] - V[b * 3 + 1], V[a * 3 + 2] - V[b * 3 + 2]];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const norm = u => { const l = Math.hypot(...u); return l ? [u[0] / l, u[1] / l, u[2] / l] : [0, 0, 0]; };

  function buildFaces(mesh, merge, progress) {
    const { verts: V, tris: T } = mesh, nT = T.length / 3;
    const normals = new Float64Array(nT * 3), valid = new Uint8Array(nT);
    for (let t = 0; t < nT; t++) {
      const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
      const n = cross(sub(V, b, a), sub(V, c, a)), l = Math.hypot(...n);
      if (l > 1e-14) { normals.set([n[0] / l, n[1] / l, n[2] / l], t * 3); valid[t] = 1; }
    }
    // kant → trekanter
    const edgeTris = new Map();
    const ek = (a, b) => a < b ? a * 4294967296 + b : b * 4294967296 + a;
    for (let t = 0; t < nT; t++) if (valid[t]) for (let k = 0; k < 3; k++) {
      const a = T[t * 3 + k], b = T[t * 3 + (k + 1) % 3], key = ek(a, b);
      let l = edgeTris.get(key); if (!l) edgeTris.set(key, l = []); l.push(t);
    }
    // regioner (sammenhengende i samme plan)
    const region = new Int32Array(nT).fill(-1), regions = [];
    const angTol = 1e-5, distTol = mesh.bbox.diag * 1e-6;
    for (let s = 0; s < nT; s++) {
      if (!valid[s] || region[s] >= 0) continue;
      const rid = regions.length, n0 = [normals[s * 3], normals[s * 3 + 1], normals[s * 3 + 2]];
      const p0 = T[s * 3], d0 = dot(n0, [V[p0 * 3], V[p0 * 3 + 1], V[p0 * 3 + 2]]);
      const list = [s]; region[s] = rid;
      if (merge) {
        for (let q = 0; q < list.length; q++) {
          const t = list[q];
          for (let k = 0; k < 3; k++) {
            const a = T[t * 3 + k], b = T[t * 3 + (k + 1) % 3], nb = edgeTris.get(ek(a, b));
            if (nb.length !== 2) continue; // bare manifold-kanter
            for (const u of nb) {
              if (u === t || region[u] >= 0 || !valid[u]) continue;
              const nu = [normals[u * 3], normals[u * 3 + 1], normals[u * 3 + 2]];
              if (1 - dot(n0, nu) > angTol) continue;
              let ok = true;
              for (let j = 0; j < 3 && ok; j++) { const p = T[u * 3 + j]; if (Math.abs(dot(n0, [V[p * 3], V[p * 3 + 1], V[p * 3 + 2]]) - d0) > distTol) ok = false; }
              if (!ok) continue;
              region[u] = rid; list.push(u);
            }
          }
        }
      }
      regions.push({ tris: list, n: n0 });
      if (progress && rid % 2000 === 0) progress(0.1 + 0.3 * s / nT, "Finner flater …");
    }
    // grensesløyfer for hver region
    const faces = [];
    for (let r = 0; r < regions.length; r++) {
      const R = regions[r];
      const half = new Map(); // "a,b" retning
      for (const t of R.tris) for (let k = 0; k < 3; k++) {
        const a = T[t * 3 + k], b = T[t * 3 + (k + 1) % 3];
        const rev = b + "," + a;
        if (half.has(rev)) half.delete(rev); else half.set(a + "," + b, [a, b]);
      }
      const out = new Map();
      for (const [a, b] of half.values()) { let l = out.get(a); if (!l) out.set(a, l = []); l.push(b); }
      const loops = [];
      for (const start of [...out.keys()]) {
        while (out.get(start) && out.get(start).length) {
          const loop = [start]; let cur = out.get(start).pop(), guard = 0;
          while (cur !== start && guard++ < 1e7) {
            loop.push(cur);
            const nx = out.get(cur);
            if (!nx || !nx.length) { loop.length = 0; break; }
            cur = nx.pop();
          }
          if (loop.length >= 3) loops.push(loop);
        }
      }
      if (!loops.length) continue;
      // ytre løkke = størst areal i normalens retning
      const area = l => { let s = [0, 0, 0]; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; s = [s[0] + V[a * 3 + 1] * V[b * 3 + 2] - V[a * 3 + 2] * V[b * 3 + 1], s[1] + V[a * 3 + 2] * V[b * 3] - V[a * 3] * V[b * 3 + 2], s[2] + V[a * 3] * V[b * 3 + 1] - V[a * 3 + 1] * V[b * 3]]; } return dot(s, R.n) / 2; };
      const withA = loops.map(l => ({ l, a: area(l) })).sort((x, y) => y.a - x.a);
      faces.push({ n: R.n, outer: withA[0].l, inner: withA.slice(1).map(x => x.l), tris: R.tris });
      if (progress && r % 2000 === 0) progress(0.4 + 0.2 * r / regions.length, "Lager kanter …");
    }
    let closed = true;
    for (const l of edgeTris.values()) if (l.length !== 2) { closed = false; break; }
    return { faces, closed, region };
  }

  function fnum(v) {
    if (!isFinite(v) || Math.abs(v) < 1e-12) return "0.";
    let s = String(parseFloat(v.toPrecision(12))).toUpperCase();
    if (s.includes("E")) { if (!s.split("E")[0].includes(".")) s = s.replace("E", ".E"); }
    else if (!s.includes(".")) s += ".";
    return s;
  }

  function writeStep(mesh, faceData, name, progress) {
    const V = mesh.verts, lines = [];
    let id = 0;
    const add = s => { lines.push(`#${++id}=${s};`); return id; };
    const safe = (name || "modell").replace(/[^\w.-]/g, "_");
    const ctxApp = add("APPLICATION_CONTEXT('core data for automotive mechanical design processes')");
    add(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,#${ctxApp})`);
    const pctx = add(`PRODUCT_CONTEXT('',#${ctxApp},'mechanical')`);
    const prod = add(`PRODUCT('${safe}','${safe}','',(#${pctx}))`);
    add(`PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,(#${prod}))`);
    const pdf = add(`PRODUCT_DEFINITION_FORMATION('','',#${prod})`);
    const pdc = add(`PRODUCT_DEFINITION_CONTEXT('part definition',#${ctxApp},'design')`);
    const pd = add(`PRODUCT_DEFINITION('design','',#${pdf},#${pdc})`);
    const pds = add(`PRODUCT_DEFINITION_SHAPE('','',#${pd})`);
    const uLen = add("(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))");
    const uAng = add("(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))");
    const uSol = add("(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())");
    const unc = add(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(${fnum(Math.max(1e-6, mesh.bbox.diag * 1e-7))}),#${uLen},'distance_accuracy_value','confusion accuracy')`);
    const gctx = add(`(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((#${unc}))GLOBAL_UNIT_ASSIGNED_CONTEXT((#${uLen},#${uAng},#${uSol}))REPRESENTATION_CONTEXT('',''))`);
    const o = add("CARTESIAN_POINT('',(0.,0.,0.))"), dz = add("DIRECTION('',(0.,0.,1.))"), dx = add("DIRECTION('',(1.,0.,0.))");
    const origin = add(`AXIS2_PLACEMENT_3D('',#${o},#${dz},#${dx})`);

    const pt = new Map(), vx = new Map();
    const vertex = i => {
      let v = vx.get(i); if (v) return v;
      const p = add(`CARTESIAN_POINT('',(${fnum(V[i * 3])},${fnum(V[i * 3 + 1])},${fnum(V[i * 3 + 2])}))`);
      pt.set(i, p); v = add(`VERTEX_POINT('',#${p})`); vx.set(i, v); return v;
    };
    const edges = new Map();
    const edge = (a, b) => { // returnerer [id, sameSense]
      const key = a < b ? a + "_" + b : b + "_" + a;
      let e = edges.get(key);
      if (!e) {
        const s = Math.min(a, b), t = Math.max(a, b);
        const va = vertex(s), vb = vertex(t);
        const d = sub(V, t, s), len = Math.hypot(...d), n = norm(d);
        const dir = add(`DIRECTION('',(${fnum(n[0])},${fnum(n[1])},${fnum(n[2])}))`);
        const vec = add(`VECTOR('',#${dir},${fnum(len)})`);
        const line = add(`LINE('',#${pt.get(s)},#${vec})`);
        e = add(`EDGE_CURVE('',#${va},#${vb},#${line},.T.)`);
        edges.set(key, e);
      }
      return [e, a < b];
    };
    const loopId = loop => {
      const oe = loop.map((a, i) => { const b = loop[(i + 1) % loop.length]; const [e, same] = edge(a, b); return add(`ORIENTED_EDGE('',*,*,#${e},${same ? ".T." : ".F."})`); });
      return add(`EDGE_LOOP('',(${oe.map(x => "#" + x).join(",")}))`);
    };
    const faceIds = [];
    faceData.faces.forEach((f, i) => {
      const n = f.n;
      // referanseretning vinkelrett på normalen
      const ref = norm(Math.abs(n[0]) < 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0]));
      const p0 = f.outer[0];
      const ax = add(`AXIS2_PLACEMENT_3D('',#${pt.get(p0) || (vertex(p0), pt.get(p0))},#${add(`DIRECTION('',(${fnum(n[0])},${fnum(n[1])},${fnum(n[2])}))`)},#${add(`DIRECTION('',(${fnum(ref[0])},${fnum(ref[1])},${fnum(ref[2])}))`)})`);
      const plane = add(`PLANE('',#${ax})`);
      const bounds = [add(`FACE_OUTER_BOUND('',#${loopId(f.outer)},.T.)`), ...f.inner.map(l => add(`FACE_BOUND('',#${loopId(l)},.T.)`))];
      faceIds.push(add(`ADVANCED_FACE('',(${bounds.map(x => "#" + x).join(",")}),#${plane},.T.)`));
      if (progress && i % 2000 === 0) progress(0.6 + 0.35 * i / faceData.faces.length, "Skriver STEP …");
    });
    const flist = faceIds.map(x => "#" + x).join(",");
    let rep;
    if (faceData.closed) {
      const shell = add(`CLOSED_SHELL('',(${flist}))`);
      const brep = add(`MANIFOLD_SOLID_BREP('${safe}',#${shell})`);
      rep = add(`ADVANCED_BREP_SHAPE_REPRESENTATION('',(#${origin},#${brep}),#${gctx})`);
    } else {
      const shell = add(`OPEN_SHELL('',(${flist}))`);
      const sbsm = add(`SHELL_BASED_SURFACE_MODEL('${safe}',(#${shell}))`);
      rep = add(`MANIFOLD_SURFACE_SHAPE_REPRESENTATION('',(#${origin},#${sbsm}),#${gctx})`);
    }
    add(`SHAPE_DEFINITION_REPRESENTATION(#${pds},#${rep})`);
    const now = new Date().toISOString().slice(0, 19);
    return ["ISO-10303-21;", "HEADER;", "FILE_DESCRIPTION(('STL konvertert til STEP'),'2;1');",
      `FILE_NAME('${safe}.step','${now}',(''),(''),'FPV Hjelpemidler','FPV Hjelpemidler STL2STEP','');`,
      "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));", "ENDSEC;", "DATA;", ...lines, "ENDSEC;", "END-ISO-10303-21;", ""].join("\n");
  }

  function convert(buf, { merge = true, name = "modell" } = {}, progress = () => {}) {
    progress(0.02, "Leser STL …");
    const pos = parseSTL(buf);
    if (!pos.length) throw new Error("Fant ingen trekanter i filen.");
    progress(0.06, "Sveiser hjørner …");
    const mesh = weld(pos);
    const fd = buildFaces(mesh, merge, progress);
    const step = writeStep(mesh, fd, name, progress);
    progress(1, "Ferdig");
    return {
      step, closed: fd.closed, faces: fd.faces.length, triangles: mesh.tris.length / 3, inputTriangles: pos.length / 9,
      verts: mesh.verts, tris: mesh.tris, region: fd.region, bbox: mesh.bbox,
    };
  }
  return { convert, parseSTL };
})();
if (typeof self !== "undefined" && typeof window === "undefined") {
  self.onmessage = e => {
    try {
      const r = STL2STEP.convert(e.data.buf, e.data.opts, (p, msg) => self.postMessage({ type: "progress", p, msg }));
      self.postMessage({ type: "done", step: r.step, closed: r.closed, faces: r.faces, triangles: r.triangles,
        inputTriangles: r.inputTriangles, verts: r.verts, tris: r.tris, region: r.region, bbox: r.bbox });
    } catch (err) { self.postMessage({ type: "error", msg: err.message }); }
  };
}
