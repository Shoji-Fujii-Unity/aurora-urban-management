const fs = require("fs");
const s = fs.readFileSync("../index.html", "utf8");
const pats = [
  'name="viewport"',
  'max-width:480px',
  '100dvh',
  'touch-action:none',
  'min-height:44',
  '<canvas id="cv"',
  'lang="ja"',
  'user-select:none',
  'localStorage',
  '@media (orientation:landscape)',
  'grid-template-columns:minmax(0,1fr) 210px',
  'grid-template-columns:repeat(4,1fr)',
  'LAND = (vw>=vh)',
  'function mr(px,py,w,h)',
  'function cellAt(px,py)'
];
for (const p of pats) console.log((s.includes(p) ? "ok   " : "MISS ") + p);
const css = (s.match(/<style>([\s\S]*?)<\/style>/) || ["", ""])[1];
const cq = (css.match(/{/g) || []).length, cc = (css.match(/}/g) || []).length;
console.log("css braces open=" + cq + " close=" + cc + (cq === cc ? "  ok" : "  MISMATCH") +
  "  media queries=" + (css.match(/@media/g) || []).length);
const pairs = [["<div", "</div>"], ["<button", "</button>"], ["<style", "</style>"], ["<script", "</script>"], ["<span", "</span>"]];
for (const [a, b] of pairs) {
  const o = (s.match(new RegExp(a, "g")) || []).length, c = (s.match(new RegExp(b.replace("/", "\\/"), "g")) || []).length;
  console.log("tag " + a + " open=" + o + " close=" + c + (o === c ? "  ok" : "  MISMATCH"));
}
// stray replacement chars / suspicious codepoints outside string literals is hard; just report counts
const suspicious = [...s].filter(ch => { const c = ch.codePointAt(0); return c === 0xFFFD || c === 0x2026 || c === 0x00; });
console.log("suspicious codepoints:", suspicious.length, JSON.stringify(suspicious));
console.log("bytes:", Buffer.byteLength(s), "lines:", s.split("\n").length);
