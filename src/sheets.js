// Generated image sheets: each sheet is one image reused for several tiles,
// cropped cell-by-cell in the browser (see components/Ph.jsx).
const BASE = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

const r = (...pairs) => pairs.map(([start, end]) => ({ start, end }));

export const S = {
  pre:     { f: 'hf_20261111_212221_aa358f68-9766-4be1-a25b-4c2a7d766643.png', W: 1360, H: 2048, w: 1200, xs: r([0, 673], [687, 1360]), ys: r([0, 1015], [1029, 2048]) },
  ringa:   { f: 'hf_20261111_212220_9be89454-e5c2-400f-a0c3-ed24fc218fbe.png', W: 2048, H: 2048, w: 1400, xs: r([0, 1014], [1034, 2048]), ys: r([0, 1016], [1032, 2048]) },
  ringb:   { f: 'hf_20261111_212220_40759068-fc82-4598-8924-5f2e465e2e2e.png', W: 2048, H: 2048, w: 1400, xs: r([0, 1016], [1032, 2048]), ys: r([0, 1014], [1030, 2048]) },
  studio:  { f: 'hf_20261111_212220_cd01507d-7e12-4101-b742-bc86e8f02f6a.png', W: 1360, H: 2048, w: 1360, xs: r([0, 676], [685, 1360]), ys: r([0, 1019], [1029, 2048]) },
  life:    { f: 'hf_20261111_212221_aaa82e12-4ddb-46bd-9bd9-8e5189f0d06b.png', W: 1360, H: 2048, w: 1360, xs: r([0, 672], [688, 1360]), ys: r([0, 1016], [1032, 2048]) },
  base:    { f: 'hf_20261111_212221_5918bfdd-271e-420d-87ac-6646f8992931.png', W: 2048, H: 1360, w: 2048, xs: r([0, 674], [687, 1361], [1374, 2048]), ys: r([0, 673], [684, 1360]) },
  styled:  { f: 'hf_20261111_212221_99aed2e6-df64-4910-9867-29f8a8ae31c2.png', W: 2048, H: 1360, w: 2048, xs: r([0, 677], [685, 1365], [1373, 2048]), ys: r([0, 676], [684, 1360]) },
  styled2: { f: 'hf_20261111_212328_615deead-364f-4afb-82e6-ee7589e09dfb.png', W: 2048, H: 2048, w: 2048, xs: r([0, 1017], [1031, 2048]), ys: r([0, 1017], [1031, 2048]) },
  prod:    { f: 'hf_20261111_212131_dac765cc-9d5d-4b23-b99c-9c838e37b5dc.png', W: 2048, H: 1360, w: 1600, xs: r([0, 2048]), ys: r([0, 1360]) },
  faces:   { f: 'hf_20261111_212222_0554bb8d-aacd-4479-9b61-d1c200034665.png', W: 2048, H: 1360, w: 1600, xs: r([0, 675], [687, 1361], [1373, 2048]), ys: r([0, 674], [686, 1360]) },
};

export const sheetUrl = (key) => {
  const s = S[key];
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(BASE + s.f)}&w=${s.w}&q=85`;
};

const IN = 8; // inset that keeps the white gutters out of every crop

export function cellRect(img) {
  const [key, idx] = img.split(':');
  const s = S[key];
  const n = Number(idx) || 0;
  const cols = s.xs.length;
  const col = n % cols;
  const row = Math.floor(n / cols);
  const x0 = s.xs[col].start + IN, x1 = s.xs[col].end - IN;
  const y0 = s.ys[row].start + IN, y1 = s.ys[row].end - IN;
  return { s, key, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
