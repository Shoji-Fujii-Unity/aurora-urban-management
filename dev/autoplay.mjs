import { makeSandbox, store } from "./harness.mjs";

const sb = makeSandbox();
const AS = sb.__AS;
const {c:COLS, r:ROWS} = AS.shape();
const CELLS = COLS * ROWS;
const COST = {}; for(const b of AS.BLD) COST[b.id] = b.cost;   // read the real prices from the game
let cursor = 0;

function free(kind){
  const st = AS.state();
  AS.toolSet(kind);
  for(let i=cursor; i<CELLS; i++){
    if(st.grid[i]) continue;
    AS.place(i);
    if(st.grid[i] && st.grid[i].b===kind){ cursor=i+1; return true; }
  }
  return false;
}
function used(){ return AS.state().grid.filter(Boolean).length; }

/* --- expand roads toward unserved buildings across the larger map --- */
let roadTried=new Set();
function bestRoadSlot(){
  const g=AS.state().grid, near=AS.stats().near, R=AS.ROAD_R;
  const unserved=[];
  for(let i=0;i<CELLS;i++){ const c=g[i]; if(c && c.b!=="road" && near && near[i]>R) unserved.push(i); }
  if(!unserved.length) return -1;
  // the way a good player paves: one street should serve as many starved buildings as possible
  let best=-1, bestScore=-1e9;
  for(let i=0;i<CELLS;i++){
    if(g[i] || roadTried.has(i)) continue;
    const x=i%COLS, y=Math.floor(i/COLS);
    let hits=0, nearest=99;
    for(const u of unserved){
      const d=Math.abs(x-(u%COLS))+Math.abs(y-Math.floor(u/COLS));
      if(d<=R) hits++;
      if(d<nearest) nearest=d;
    }
    if(!hits) continue;
    const score = hits*10 - nearest;
    if(score>bestScore){ bestScore=score; best=i; }
  }
  return best;
}
function paveOne(i){
  const st=AS.state();
  AS.toolSet("road"); AS.place(i);
  const done = !!(st.grid[i] && st.grid[i].b==="road");
  if(!done) roadTried.add(i);                          // water or rock: never try that tile again
  return done;
}

// heuristic "decent human player"
function autoplay(si, verbose=false){
  cursor=0; roadTried=new Set(); AS.newGame(si, true);
  const T = AS.stages[si-1];
  let guard=0, flip=0, stall=0;
  const count=id=> AS.state().grid.filter(c=>c && c.b===id).length;
  while(!AS.state().done && guard++ < 20000){
    const st=AS.state(), s=AS.stats(), h=AS.happiness(), poll=AS.pollution();
    // tax policy: raise taxes when the city is happy, ease off when it isn't
    st.tax = (h>=76) ? 20 : (h>=70) ? 17 : (h>=63) ? 14 : (h>=55) ? 11 : 8;
    const runway=Math.max(150, s.up*2.2);
    const can=c=> st.funds-c > runway;
    const jobNeed = 0.45*Math.min(T.pop, Math.max(st.pop*1.25, s.cap*0.85));
    let acted=false;
    // streets first: they are what makes every other building work at full strength
    const slot = (s.cov < 0.99 && s.roads < 60 && stall < 8) ? bestRoadSlot() : -1;
    if(process.env.DBG && si===+process.env.DBG && guard%20===0)
      console.log(`   d=${st.day.toFixed(1)} cov=${Math.round(s.cov*100)}% unserv=${s.unserved}/${s.devN} roads=${s.roads} slot=${slot} funds=${Math.round(st.funds)} runway=${Math.round(runway)} can=${can(COST.road)} stall=${stall}`);
    if(slot>=0 && can(COST.road)){
      const before=s.cov;
      if(paveOne(slot)){
        acted=true;
        // a street that serves nobody is a hopeless pocket (walled off by water or rock)
        if(AS.stats().cov <= before+0.002) stall++; else stall=0;
      }
    }
    else if(s.sup < s.dem*1.25 && can(COST.pw)) acted=free("pw");
    else if(poll>30 && count("plant")<12 && can(COST.plant)) acted=free("plant");
    else if((poll>18 || h<62) && count("park")<Math.min(18, Math.max(4, Math.floor(used()*0.15))) && can(COST.park)) acted=free("park");
    else if(s.jobs < jobNeed && can(COST.ind) && (flip++ % 3 !== 0)) acted=free("ind");
    else if(s.jobs < jobNeed && can(COST.com)) acted=free("com");
    else if(s.cap < T.pop*1.25 && can(COST.res)) acted=free("res");
    else if(h<50 && st.s>=4 && count("hosp")<8 && can(COST.hosp)) acted=free("hosp");
    else if(h<45 && st.s>=6 && count("pol")<8 && can(COST.pol)) acted=free("pol");
    if(acted) AS.run(0.04); else AS.run(0.15);
  }
  const st=AS.state();
  const left=T.days-st.day;
  let stars = st.won ? (left>=T.days*0.40?3:(left>=T.days*0.18?2:1)) : 0;
  if(st.won && st.funds > T.money*0.5 && stars<3) stars=3;
  return {si, won:st.won, day:+st.day.toFixed(1), pop:Math.round(st.pop), T:T.pop, money:T.money,
    funds:Math.round(st.funds), cap:Math.round(AS.stats().cap), jobs:AS.stats().jobs, roads:AS.stats().roads,
    cov:Math.round(AS.stats().cov*100),
    up:Math.round(AS.stats().up), h:Math.round(AS.happiness()), poll:Math.round(AS.pollution()),
    stars, b:used(), lv:AS.state().grid.filter(Boolean).reduce((a,c)=>a+c.l,0)};
}

const rows=[];
for(let si=1; si<=AS.stages.length; si++) rows.push(autoplay(si));
for(const r of rows) console.log(`S${String(r.si).padStart(2)} won=${r.won?"Y":"n"} day=${String(r.day).padStart(5)} pop=${String(r.pop).padStart(5)}/${String(r.T).padStart(5)} cap=${String(r.cap).padStart(5)} jobs=${String(r.jobs).padStart(5)} roads=${String(r.roads).padStart(3)} cov=${String(r.cov).padStart(4)}% up=${String(r.up).padStart(5)} h=${String(r.h).padStart(3)} poll=${String(r.poll).padStart(3)} funds=${String(r.funds).padStart(6)} bld=${String(r.b).padStart(3)} lvSum=${String(r.lv).padStart(4)} stars=${r.stars}`);
const wins=rows.filter(r=>r.won).length;
console.log("wins:",wins,"/",rows.length," stars avg:",(rows.reduce((a,r)=>a+r.stars,0)/rows.length).toFixed(2));
const raw=store.get("aurora_urban_management_v2");
console.log("save:", raw? JSON.stringify(JSON.parse(raw).stars) : "none");
