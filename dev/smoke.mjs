import fs from "node:fs";
import { makeSandbox, store } from "./harness.mjs";

const src = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const SAVE_KEY = "aurora_urban_management_v2";
const LEGACY_SAVE_KEY = "aurora_skyline_v1";
store.set(LEGACY_SAVE_KEY, JSON.stringify({lang:"ja",sound:true,stars:{},sessions:{}}));
const sb = makeSandbox();
const AS = sb.__AS;
const {c:COLS, r:ROWS} = AS.shape();
const CELLS = COLS * ROWS;
const RES = AS.BLD.find(b => b.id === "res");
const ROAD = AS.BLD.find(b => b.id === "road");
let fails = 0;
const ok = (cond, msg) => { if(!cond){ fails++; console.log("FAIL  " + msg); } else console.log("ok    " + msg); };
const raw = () => store.get(SAVE_KEY);
const saved = () => JSON.parse(raw());

/* helper: money that never gets in the way of a mechanics check, then a street grid */
function rich(){ AS.state().funds = 200000; }
function pave(){
  AS.toolSet("road");
  for(const r of [2, Math.floor(ROWS/3), Math.floor(2*ROWS/3), ROWS-3])
    for(let x=0;x<COLS;x++) AS.place(r*COLS+x);
  AS.toolSet("res");
}

/* ---- 1. structure ---- */
ok(!!AS && Array.isArray(AS.stages) && AS.stages.length === 14, "14 stages exposed");
ok(store.has(SAVE_KEY) && store.has(LEGACY_SAVE_KEY), "legacy progress migrates to this game's dedicated save key");
ok(COLS === 24 && ROWS === 32, "map expanded to " + COLS + "x" + ROWS);
ok(AS.BLD[0].id === "road" && sb.document.getElementById("palette").children[0].children[1].textContent === "道路",
   "road is the first building in the menu");
ok(["school","fire","solar","water","stadium"].every(id => AS.BLD.some(b => b.id === id)),
   "five new building types are available");

/* ---- 2. i18n completeness ---- */
const langs = ["ja", "en", "zh"];
const keySets = langs.map(L => Object.keys(AS.STR[L]).sort().join(","));
ok(keySets[0] === keySets[1] && keySets[1] === keySets[2], "ja/en/zh have identical key sets");
for(const L of langs) ok(AS.STR[L].st_name.length === 14, L + " has 14 stage names");

const keys = new Set();
for(const m of src.matchAll(/\bt\(\s*"([a-z0-9_]+)"/g)) keys.add(m[1]);
for(const m of src.matchAll(/\b(?:tname|tdesc)\(\s*"([a-z0-9_]+)"/g)) keys.add(m[1]);
for(const k of [...keys]) if(/_$/.test(k)) keys.delete(k);          // dynamic prefixes added below
for(const b of AS.BLD) keys.add("b_" + b.id);
for(const e of ["boom","blackout","storm","protest","grant","green","strike","baby"]) keys.add("ev_" + e);
for(const L of langs){
  AS.setLang(L);
  const missing = [...keys].filter(k => AS.t(k) === k || (AS.STR[L][k] === undefined && AS.STR.en[k] === undefined));
  ok(missing.length === 0, L + ": all " + keys.size + " referenced strings resolve" + (missing.length ? " missing=" + missing.join(",") : ""));
}
AS.setLang("ja");

/* ---- 2b. building new services and migrating old saves ---- */
AS.newGame(1, true); rich();
for(const id of ["school","fire","solar","water","stadium"]){
  AS.toolSet(id);
  for(let i=0;i<CELLS;i++) if(!AS.state().grid[i]){
    const before=AS.state().grid.filter(Boolean).length;
    AS.place(i);
    if(AS.state().grid.filter(Boolean).length>before) break;
  }
}
ok(["school","fire","solar","water","stadium"].every(id => AS.state().grid.some(c => c && c.b === id)),
   "all new buildings can be placed");
AS.draw();
ok(true, "the new building graphics render successfully");
const legacyGrid = new Array(300).fill("");
legacyGrid[1*15+2] = "res#1";
legacyGrid[19*15+14] = "road#1";
AS.saveRef().sessions[2] = JSON.stringify({s:2,d:4,f:1000,p:20,tx:10,g:legacyGrid.join(","),m:[]});
AS.newGame(2, false);
ok(AS.state().grid[1*COLS+2].b === "res" && AS.state().grid[19*COLS+14].b === "road",
   "legacy 15x20 saves retain their tile coordinates on the expanded map");
AS.draw();
ok(true, "rendering an unserved building on the larger map succeeds");
AS.saveRef().sessions[3] = "{invalid";
AS.startStage(3, false);
ok(AS.state().s === 3 && AS.state().day === 0 && !AS.saveRef().sessions[3],
   "a corrupt resumable save recovers to a fresh stage instead of crashing");
AS.saveRef().sessions[3] = JSON.stringify({
  s:3,d:4,f:1000,p:20,tx:10,g:new Array(CELLS).fill("").join(","),
  m:[{k:"gro",mu:1.5,d:0,id:"baby"}]
});
AS.startStage(3, false);
ok(AS.state().s === 3 && AS.state().mods.length === 0,
   "expired event modifiers in an existing save are dropped without losing the city");

/* ---- 3. simulation ---- */
AS.newGame(1, true); rich(); pave();
AS.toolSet("pw"); AS.place(4*COLS+Math.floor(COLS/2));
AS.toolSet("com"); AS.place(5*COLS+Math.floor(COLS/2)); AS.place(5*COLS+Math.floor(COLS/2)+1);
AS.toolSet("ind"); AS.place(6*COLS+Math.floor(COLS/2));
AS.toolSet("res"); for(let i=0;i<8;i++) AS.place(i);
AS.toolSet("park"); AS.place(9*COLS+Math.floor(COLS/2)); AS.place(9*COLS+Math.floor(COLS/2)+1);
AS.run(3);
const st3 = AS.state(), s3 = AS.stats();
ok(st3.day > 3, "clock advances (day=" + st3.day.toFixed(2) + ")");
ok(st3.pop > 10, "population grows (" + Math.round(st3.pop) + ")");
ok(s3.cap > 100 && s3.jobs > 0, "capacity/jobs derived (cap=" + s3.cap + " jobs=" + s3.jobs + ")");
ok(s3.sup >= s3.dem, "power supply covers demand");
AS.state().mods.length = 0;
ok(AS.happiness() > 50, "happy city (h=" + Math.round(AS.happiness()) + ")");
const happyBeforeEvent = AS.happiness();
AS.state().mods.push({k:"hap",mu:-10,d:2,id:"storm"});
ok(AS.happiness() === happyBeforeEvent-10, "storm and protest happiness modifiers affect city happiness");
AS.state().mods.length = 0;
AS.state().day = 1; AS.state().lastDay = 0;
const randomBeforeGrant = sb.Math.random, grantRolls = [0,0.6,0];
sb.Math.random = () => grantRolls.length ? grantRolls.shift() : 0;
const fundsBeforeGrant = AS.state().funds;
try{ AS.run(0.1); }finally{ sb.Math.random = randomBeforeGrant; }
const grantSave = saved().sessions[1] && JSON.parse(saved().sessions[1]);
ok(AS.state().funds > fundsBeforeGrant && grantSave && grantSave.d === 1,
   "a grant event still performs the day-boundary autosave");

/* ---- 3b. the road access rule ---- */
AS.newGame(1, true); rich();
AS.toolSet("res");
let houseIdx = -1;
for(let i=0;i<CELLS && houseIdx<0;i++){ AS.place(i); if(AS.state().grid[i] && AS.state().grid[i].b==="res") houseIdx=i; }
ok(houseIdx>=0, "a house could be placed on free land");
ok(AS.stats().roads === 0 && AS.stats().cov === 0, "without streets coverage is 0% and roads=0");
ok(Math.round(AS.stats().cap) === Math.round(RES.cap*AS.ROAD_OFF), "a house with no street nearby keeps " + Math.round(AS.ROAD_OFF*100) + "% capacity (cap=" + AS.stats().cap + ")");
const hUnhappy = AS.happiness();
AS.toolSet("road");
let roadIdx = -1;
for(const d of [COLS, -COLS, 1, -1]){
  const j = houseIdx + d;
  if(j<0 || j>=CELLS) continue;
  if(Math.floor(houseIdx/COLS) !== Math.floor(j/COLS) && (d===1 || d===-1)) continue;   // no wrap-around neighbours
  if(AS.state().grid[j]) continue;
  AS.place(j);
  if(AS.state().grid[j] && AS.state().grid[j].b==="road"){ roadIdx=j; break; }
}
ok(roadIdx>=0, "a road can be laid next to that house");
ok(AS.stats().roads === 1, "the road is counted (roads=" + AS.stats().roads + ")");
ok(Math.round(AS.stats().cov*100) === 100, "road coverage jumps to 100%");
ok(Math.round(AS.stats().cap) === RES.cap, "the same house now holds its full capacity (cap=" + AS.stats().cap + ")");
ok(AS.nearDist(houseIdx) <= AS.ROAD_R, "the house is within " + AS.ROAD_R + " tiles of a street (dist=" + AS.nearDist(houseIdx) + ")");
ok(AS.happiness() > hUnhappy, "served streets lift happiness (" + Math.round(hUnhappy) + " -> " + Math.round(AS.happiness()) + ")");
ok(AS.state().grid[roadIdx].b === "road", "roads are not upgraded by accident");
AS.manualUp(AS.state().grid[roadIdx], ROAD, roadIdx);
ok(AS.state().grid[roadIdx].l === 1, "manual upgrade refuses a road");
/* demolish the only street and the coverage collapses */
AS.toolSet("demo"); AS.place(roadIdx);
ok(!AS.state().grid[roadIdx] && AS.stats().roads === 0, "demolishing a road removes it");
ok(AS.stats().cov === 0, "coverage drops back to 0% when the street is gone");
/* cars drive along the streets */
pave();
for(let k=0;k<40;k++) AS.moveCars(0.4);
const routed = AS.cars().filter(c => c.path);
ok(routed.length > 0, "cars pick a road route once the city has streets (" + routed.length + " routed)");
ok(AS.cars().every(c => !c.path || c.path.every(i => AS.state().grid[i] && AS.state().grid[i].b === "road")),
   "every route uses road tiles only");

/* ---- 4. autosave + resume (with a paved city) ---- */
AS.newGame(1, true); rich(); pave();
AS.toolSet("res"); for(let i=0;i<14;i++) AS.place(i);
AS.run(4);
ok(!!raw(), "localStorage save written at day boundary");
ok(saved().sessions && saved().sessions[1], "session snapshot stored for stage 1");
const dayBefore = AS.state().day, nSaved = AS.state().grid.filter(Boolean).length;
AS.newGame(1, false);
ok(Math.abs(AS.state().day - dayBefore) < 1.2 && AS.state().grid.filter(Boolean).length === nSaved,
   "resume restores day and city (day=" + AS.state().day + ", bld=" + AS.state().grid.filter(Boolean).length + ")");
ok(AS.stats().roads > 0 && AS.stats().cov > 0.9, "resumed city keeps its street network (cov=" + Math.round(AS.stats().cov*100) + "%)");

/* ---- 5. demolish ---- */
const nBefore = AS.state().grid.filter(Boolean).length;
AS.toolSet("demo");
AS.place(AS.state().grid.findIndex(Boolean));
ok(AS.state().grid.filter(Boolean).length === nBefore - 1, "demolish removes a building");

/* ---- 5b. manual upgrade + info panel ---- */
AS.newGame(1, true); rich(); pave();
AS.toolSet("res");
let upIdx = -1;
for(let i=0;i<CELLS && upIdx<0;i++) if(!AS.state().grid[i]){ AS.place(i); if(AS.state().grid[i] && AS.state().grid[i].b==="res") upIdx=i; }
const capA = AS.stats().cap, fundsA = AS.state().funds;
AS.showInfo(upIdx); AS.hideInfo();                 // info panel must not throw
AS.showInfo(AS.state().grid.findIndex(c => c && c.b === "road")); AS.hideInfo();   // road info must not throw
AS.manualUp(AS.state().grid[upIdx], RES, upIdx);
ok(AS.state().grid[upIdx].l === 2, "manual upgrade raises level to 2");
ok(AS.stats().cap === capA + RES.cap, "manual upgrade raises capacity (" + capA + " -> " + AS.stats().cap + ")");
ok(AS.state().funds === fundsA - 84, "manual upgrade charges the listed cost ($" + Math.round(fundsA - AS.state().funds) + ")");

/* ---- 6. placing on an occupied cell does not duplicate ---- */
const grid = AS.state().grid;
const firstIdx = grid.findIndex(Boolean);
const nOcc = grid.filter(Boolean).length;
AS.toolSet("res"); AS.place(firstIdx); AS.place(firstIdx);
ok(grid.filter(Boolean).length === nOcc, "occupied cell rejects a new building");

/* ---- 7. win path: stars saved, session cleared, next stage unlocked ---- */
AS.newGame(1, true); rich(); pave();
AS.toolSet("pw");   AS.place(4*COLS+Math.floor(COLS/2));
AS.toolSet("ind");  let indN=0;
for(let i=0;i<CELLS && indN<2;i++) if(!AS.state().grid[i]){ AS.place(i); if(AS.state().grid[i]&&AS.state().grid[i].b==="ind") indN++; }
AS.toolSet("park"); let pkN=0;
for(let i=0;i<CELLS && pkN<2;i++) if(!AS.state().grid[i]){ AS.place(i); if(AS.state().grid[i]&&AS.state().grid[i].b==="park") pkN++; }
AS.toolSet("res");  let rN=0;
for(let i=0;i<CELLS && rN<13;i++) if(!AS.state().grid[i]){ AS.place(i); if(AS.state().grid[i]&&AS.state().grid[i].b==="res") rN++; }
ok(AS.stats().cap >= AS.stages[0].pop, "city built to target capacity (cap=" + AS.stats().cap + ")");
AS.state().pop = AS.stages[0].pop - 1;                 // deterministic win trigger
AS.run(3);
ok(AS.state().done && AS.state().won, "reaching target population ends the stage as a win");
let S = saved();
ok((S.stars[1] || 0) >= 1, "stars written on win (stars[1]=" + S.stars[1] + ")");
ok(S.sessions[1] === null || S.sessions[1] === undefined, "session cleared after win");
ok(AS.unlocked() >= 2, "stage 2 unlocked after clearing stage 1 (unlocked=" + AS.unlocked() + ")");

/* ---- 8. loss path: bankruptcy ---- */
AS.newGame(4, true); rich(); pave();
AS.toolSet("res"); let badN=0;
for(let i=0;i<CELLS && badN<12;i++) if(!AS.state().grid[i]){ AS.place(i); if(AS.state().grid[i]&&AS.state().grid[i].b==="res") badN++; }
AS.state().tax = 0;
AS.state().funds = -140;
AS.run(3);
ok(AS.state().done && !AS.state().won, "bankruptcy ends the stage as a loss");
S = saved();
ok(!S.stars[4] && (S.sessions[4] === null || S.sessions[4] === undefined), "loss persists: no stars, no resumable session for stage 4");

/* ---- 9. timeout loss ---- */
AS.newGame(5, true);
AS.run(AS.stages[4].days + 1);
ok(AS.state().done && !AS.state().won, "running out of days ends the stage as a loss");

/* ---- 10. language switch keeps state and UI usable ---- */
AS.newGame(3, true); rich(); pave();
AS.run(2);
const snap = AS.state().day;
for(const L of ["zh","en","ja"]) AS.setLang(L);
AS.run(0.5);
ok(AS.state().day > snap, "language switching keeps the sim running");
ok(AS.t("b_stages") !== "b_stages" && AS.t("winT") !== "winT", "ja UI strings present (" + AS.t("b_stages") + ")");
ok(AS.saveRef().lang === "ja", "language choice persisted in save object");

/* ---- 11. sound toggle round-trip ---- */
AS.saveRef().sound = false; AS.saveSave();
ok(saved().sound === false, "sound off persisted");
AS.saveRef().sound = true; AS.saveSave();
ok(saved().sound === true, "sound on persisted");

/* ---- 12. where you click is where the building lands ---- */
const geo = AS.geo();
ok(geo.dpr === 2, "the test runs on a HiDPI screen (dpr=" + geo.dpr + ")");
ok(geo.CS >= 6 && Number.isInteger(geo.CS), "tile size is a whole number of pixels (CS=" + geo.CS + ")");
let rtBad = "";
for(let i=0;i<CELLS;i++){
  const p = AS.cellPX(i);
  const viaGrid = AS.cellAt(p.x + geo.CS/2, p.y + geo.CS/2);
  const viaEvent = AS.hitCell({ clientX: p.x + geo.CS/2, clientY: p.y + geo.CS/2, button: 0 });
  if(viaGrid !== i || viaEvent !== i){ rtBad = "cell " + i + " -> grid " + viaGrid + ", click " + viaEvent; break; }
}
ok(rtBad === "", "the centre of every tile maps back to that same tile, by grid maths and by click (" + rtBad + ")");
const p0 = AS.cellPX(0);
ok(AS.cellAt(p0.x - 1, p0.y - 1) === -1 && AS.hitCell({clientX: p0.x - 1, clientY: p0.y - 1, button: 0}) === -1,
   "clicks outside the map hit nothing");
const last = AS.cellPX(CELLS-1);
ok(AS.cellAt(last.x + geo.CS, last.y + geo.CS) === -1, "clicks past the far corner hit nothing");

/* ---- 13. what is painted lines up with the tile maths ---- */
const cvEl = sb.document.getElementById("cv");
AS.newGame(4, true); rich(); pave();
AS.run(3);
cvEl.ctxCalls.length = 0;
AS.draw();
const calls = cvEl.ctxCalls;
ok(calls.length > 0, "drawing the map actually reaches the canvas (" + calls.length + " calls)");
const tf = calls.filter(c => c[0] === "setTransform").pop();
ok(!!tf && tf[1][0] === geo.dpr && tf[1][1] === 0 && tf[1][2] === 0 && tf[1][3] === geo.dpr && tf[1][4] === 0 && tf[1][5] === 0,
   "the map is drawn under the HiDPI transform, so one unit is one CSS pixel");
const blit = calls.filter(c => c[0] === "drawImage").pop();
ok(!!blit && blit[1][blit[1].length-2] === geo.CW && blit[1][blit[1].length-1] === geo.CH,
   "the terrain picture is painted at logical size " + geo.CW + "x" + geo.CH + ", not at device pixels");
let outside = "";
for(const c of calls){
  if(c[0] !== "fillRect" && c[0] !== "strokeRect" && c[0] !== "roundRect") continue;
  const x = c[1][0], y = c[1][1], w = c[1][2], hgt = c[1][3];
  if(x < -1 || y < -1 || x+w > geo.CW+1 || y+hgt > geo.CH+1){ outside = c[0] + " " + c[1].join(","); break; }
}
ok(outside === "", "nothing is painted outside the visible map area (" + outside + ")");

/* ---- 14. sideways screen (landscape phone): bigger tiles, same city ---- */
const por = AS.geo();                                   /* still the tall test screen */
sb.innerWidth = 780; sb.innerHeight = 500;              /* the device is lying on its side */
cvEl.clientWidth = 700; cvEl.clientHeight = 480;
AS.resize();
const ls = AS.geo();
ok(ls.land === true, "a wide map area lays the view sideways (canvas " + ls.CW + "x" + ls.CH + ")");
const shp = AS.shape(), COLS_N = shp.c, ROWS_N = shp.r;
const flat = Math.floor(Math.min(ls.CW/COLS_N, ls.CH/ROWS_N));   /* tiles if we kept it upright */
ok(ls.CS === Math.floor(Math.min(ls.CW/ROWS_N, ls.CH/COLS_N)) && Number.isInteger(ls.CS),
   "sideways tiles use the whole map area (CS=" + ls.CS + ")");
ok(ls.CS > flat, "sideways tiles are much easier to touch than an upright map would be: " + flat + "px -> " + ls.CS + "px");
const vb = AS.viewBox();
ok(vb.w > vb.h, "the map footprint lies sideways too (" + vb.w + "x" + vb.h + ")");
ok(vb.x >= 0 && vb.y >= 0 && vb.x + vb.w <= ls.CW + 1 && vb.y + vb.h <= ls.CH + 1,
   "the whole map still fits on the canvas");
let rt2 = "";
for(let i=0;i<CELLS;i++){
  const p = AS.cellPX(i);
  const viaGrid = AS.cellAt(p.x + ls.CS/2, p.y + ls.CS/2);
  const viaEvent = AS.hitCell({ clientX: p.x + ls.CS/2, clientY: p.y + ls.CS/2, button: 0 });
  if(viaGrid !== i || viaEvent !== i){ rt2 = "cell " + i + " -> grid " + viaGrid + ", click " + viaEvent; break; }
}
ok(rt2 === "", "sideways: the centre of every tile still maps back to that same tile (" + rt2 + ")");
const edge = [[vb.x-2,vb.y+vb.h/2],[vb.x+vb.w+2,vb.y+vb.h/2],[vb.x+vb.w/2,vb.y-2],[vb.x+vb.w/2,vb.y+vb.h+2]];
let edgeBad = edge.map(p => AS.cellAt(p[0],p[1])).filter(v => v !== -1);
ok(edgeBad.length === 0, "clicks in the empty side bands hit nothing");
const corners = [[vb.x+1,vb.y+1],[vb.x+vb.w-1,vb.y+1],[vb.x+1,vb.y+vb.h-1],[vb.x+vb.w-1,vb.y+vb.h-1]]
  .map(p => AS.cellAt(p[0],p[1]));
ok(new Set(corners).size === 4 && [0, COLS_N-1, (ROWS_N-1)*COLS_N, ROWS_N*COLS_N-1].every(c => corners.indexOf(c) >= 0),
   "the four corners of the picture are the four corners of the city (" + corners.join(", ") + ")");
cvEl.ctxCalls.length = 0;
AS.draw(1234.5);
let outV = "";
for(const c of cvEl.ctxCalls){
  if(c[0] !== "fillRect" && c[0] !== "strokeRect" && c[0] !== "roundRect") continue;
  const x = c[1][0], y = c[1][1], w = c[1][2], hgt = c[1][3];
  if(x < vb.x-1 || y < vb.y-1 || x+w > vb.x+vb.w+1 || y+hgt > vb.y+vb.h+1){ outV = c[0] + " " + c[1].join(","); break; }
}
ok(outV === "", "sideways: the city is painted inside the map area, the side bands stay empty (" + outV + ")");
/* the city is what is saved, not the view: turning back keeps every building */
const popNow = AS.state().pop;
cvEl.clientWidth = 450; cvEl.clientHeight = 560;
AS.resize();
const back = AS.geo();
ok(back.land === false && back.CS === por.CS, "turning back to a tall screen restores the portrait view");
ok(Math.abs(AS.state().pop - popNow) < 1e-9, "turning the screen around changes nothing about the city");
let rt3 = "";
for(let i=0;i<CELLS;i++){ const p = AS.cellPX(i); if(AS.cellAt(p.x + back.CS/2, p.y + back.CS/2) !== i){ rt3 = "cell " + i; break; } }
ok(rt3 === "", "back in portrait every tile maps back to itself again (" + rt3 + ")");
/* a big window (PC / tablet) keeps the city the right way up */
sb.innerWidth = 1400; sb.innerHeight = 900;
cvEl.clientWidth = 1180; cvEl.clientHeight = 800;
AS.resize();
const pc = AS.geo();
ok(pc.land === false, "a tall window keeps the city the right way up (canvas " + pc.CW + "x" + pc.CH + ")");
ok(pc.CS === Math.floor(Math.min(pc.CW/COLS_N, pc.CH/ROWS_N)), "with tiles as big as that window allows (CS=" + pc.CS + ")");
let rtPc = "";
for(let i=0;i<CELLS;i++){ const p = AS.cellPX(i); if(AS.cellAt(p.x + pc.CS/2, p.y + pc.CS/2) !== i){ rtPc = "cell " + i; break; } }
ok(rtPc === "", "on a big window every tile maps back to itself (" + rtPc + ")");
/* a small phone held upright is never turned sideways */
sb.innerWidth = 320; sb.innerHeight = 568;
cvEl.clientWidth = 320; cvEl.clientHeight = 190;
AS.resize();
const sm = AS.geo();
ok(sm.land === false, "a phone held upright never shows the city sideways");
let rtSm = "";
for(let i=0;i<CELLS;i++){ const p = AS.cellPX(i); if(AS.cellAt(p.x + sm.CS/2, p.y + sm.CS/2) !== i){ rtSm = "cell " + i; break; } }
ok(rtSm === "", "even on a tiny screen the clicks land where they should (CS=" + sm.CS + ")");

store.set(SAVE_KEY, JSON.stringify({
  lang:"invalid", sound:"yes", stars:{"1":99,"2":3}, sessions:{"3":"{broken","4":null}
}));
const recoverySandbox = makeSandbox(), repairedSave = JSON.parse(store.get(SAVE_KEY));
ok(recoverySandbox.document.documentElement.lang === "ja" && repairedSave.lang === "ja" &&
   repairedSave.sound === true && !repairedSave.stars["1"] && repairedSave.stars["2"] === 3 &&
   !repairedSave.sessions["3"],
   "invalid save fields are sanitized while valid progress is retained");

console.log(fails === 0 ? "\nALL SMOKE CHECKS PASSED" : "\n" + fails + " CHECK(S) FAILED");
process.exit(fails ? 1 : 0);
