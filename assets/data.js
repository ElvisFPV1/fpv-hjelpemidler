/*
 * Kanaltabeller for FPV-video.
 * Kilde: samme frekvenser som originalen på vtx.in.ua, ryddet og kommentert.
 * type: "analog" eller "digital"
 * bw:   omtrentlig båndbredde (MHz) signalet bruker rundt senterfrekvensen
 */
const BANDS = {
  "A":   { name: "A (Boscam A)",  short: "A",  type: "analog", group: "5.8", bw: 25, color: "#ff8a3d",
           f: [5865, 5845, 5825, 5805, 5785, 5765, 5745, 5725] },
  "B":   { name: "B (Boscam B)",  short: "B",  type: "analog", group: "5.8", bw: 25, color: "#ffb347",
           f: [5733, 5752, 5771, 5790, 5809, 5828, 5847, 5866] },
  "E":   { name: "E (Boscam E)",  short: "E",  type: "analog", group: "5.8", bw: 25, color: "#ffd166",
           f: [5705, 5685, 5665, 5645, 5885, 5905, 5925, 5945] },
  "F":   { name: "F (Fatshark)",  short: "F",  type: "analog", group: "5.8", bw: 25, color: "#f78fb3",
           f: [5740, 5760, 5780, 5800, 5820, 5840, 5860, 5880] },
  "R":   { name: "R (Raceband)",  short: "R",  type: "analog", group: "5.8", bw: 25, color: "#ff5d5d",
           f: [5658, 5695, 5732, 5769, 5806, 5843, 5880, 5917] },
  "L":   { name: "L (Lowband)",   short: "L",  type: "analog", group: "low", bw: 25, color: "#b388ff",
           f: [5362, 5399, 5436, 5473, 5510, 5547, 5584, 5621] },
  "L2":  { name: "L v2 (Lowband v2)", short: "Lv2", type: "analog", group: "low", bw: 25, color: "#9575cd",
           f: [5333, 5373, 5413, 5453, 5493, 5533, 5573, 5613] },
  "X":   { name: "X (4.9–5.2 GHz)", short: "X", type: "analog", group: "low", bw: 25, color: "#7c4dff",
           f: [4990, 5020, 5050, 5080, 5110, 5140, 5170, 5200] },
  "1.3G":{ name: "1.3 GHz",       short: "1.3G", type: "analog", group: "1.3", bw: 20, color: "#4fc3f7",
           f: [1080, 1120, 1160, 1200, 1240, 1258, 1280, 1320, 1360] },
  "3.3A":{ name: "3.3 GHz A",     short: "3.3A", type: "analog", group: "3.3", bw: 20, color: "#26c6da",
           f: [3320, 3345, 3370, 3395, 3420, 3445, 3470, 3495] },
  "3.3B":{ name: "3.3 GHz B",     short: "3.3B", type: "analog", group: "3.3", bw: 20, color: "#26a69a",
           f: [3310, 3330, 3355, 3380, 3405, 3430, 3455, 3480] },
  "3.3C":{ name: "3.3 GHz C",     short: "3.3C", type: "analog", group: "3.3", bw: 20, color: "#4db6ac",
           f: [3000, 3025, 3050, 3075, 3100, 3125, 3150, 3175] },
  "3.3D":{ name: "3.3 GHz D",     short: "3.3D", type: "analog", group: "3.3", bw: 20, color: "#80cbc4",
           f: [3200, 3225, 3250, 3275, 3300, 3325, 3350, 3375] },
  "O3-10":{ name: "DJI O3 – 10 MHz", short: "O3·10", type: "digital", group: "dig", bw: 10, color: "#3ecf8e",
           f: [5668.5, 5804.5, 5839.5] },
  "O3-20":{ name: "DJI O3 – 20 MHz", short: "O3·20", type: "digital", group: "dig", bw: 20, color: "#2fb67a",
           f: [5668.5, 5804.5, 5839.5] },
  "O3-40":{ name: "DJI O3 – 40 MHz", short: "O3·40", type: "digital", group: "dig", bw: 40, color: "#1f9d66",
           f: [5677.5, 5794.5, 5902.5] },
  "WS-20":{ name: "Walksnail – 20 MHz", short: "WS·20", type: "digital", group: "dig", bw: 20, color: "#9ccc65",
           f: [5660, 5695, 5735, 5770, 5805, 5839, 5878, 5914] },
  "WS-40":{ name: "Walksnail – 40 MHz", short: "WS·40", type: "digital", group: "dig", bw: 40, color: "#7cb342",
           f: [5695, 5770, 5878] },
};

/** Liste over alle kanaler som objekter: {band, ch, f, id, label} */
function allChannels(bandKeys) {
  const keys = bandKeys || Object.keys(BANDS);
  const out = [];
  for (const b of keys) {
    BANDS[b].f.forEach((f, i) => {
      out.push({ band: b, ch: i + 1, f, id: b + "-" + (i + 1), label: BANDS[b].type === "digital" ? BANDS[b].short + " K" + (i + 1) : BANDS[b].short + (i + 1) });
    });
  }
  return out;
}
