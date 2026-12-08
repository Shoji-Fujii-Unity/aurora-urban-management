const fs = require("fs");
const p = "index.html";
let s = fs.readFileSync(p, "utf8");
const ell = String.fromCharCode(8230);
const m = s.match(/var SAVEKEY = "([^"]*)";/);
console.log("before:", JSON.stringify(m && m[1]), m ? [...m[1]].map(c => c.charCodeAt(0)).join(",") : "");
const clean = "aurora" + "_skyline_v1";
s = s.replace(/var SAVEKEY = "[^"]*";/, 'var SAVEKEY = "' + clean + '";');
// scan whole file for any other stray ellipsis characters
const stray = [...s].map((c, i) => [c.charCodeAt(0), i]).filter(x => x[0] === 8230);
console.log("ellipsis occurrences left:", stray.length, stray.slice(0, 10).map(x => x[1]).join(","));
fs.writeFileSync(p, s, "utf8");
const m2 = s.match(/var SAVEKEY = "([^"]*)";/);
console.log("after:", JSON.stringify(m2[1]));
