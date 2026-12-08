import fs from "node:fs";
import vm from "node:vm";
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const noop=()=>{};
function ctxProxy(rec){const t={};return new Proxy(t,{get:(o,p)=>{if(typeof p==="symbol")return undefined;if(p in o)return o[p];if(p==="measureText")return()=>({width:10});return(...a)=>{if(rec)rec.push([p,a]);if(p==="createLinearGradient"||p==="createRadialGradient"||p==="createPattern")return{addColorStop:noop};return undefined;};},set:(o,p,v)=>{o[p]=v;return true;}});}
function el(tag){const e={tag,style:{},dataset:{},children:[],ctxCalls:[],cls:new Set(),classList:{add:c=>e.cls.add(c),remove:c=>e.cls.delete(c),contains:c=>e.cls.has(c),toggle:(c,f)=>{f?e.cls.add(c):e.cls.delete(c);}},addEventListener:noop,appendChild:c=>{e.children.push(c);return c;},removeChild:c=>{const i=e.children.indexOf(c);if(i>=0)e.children.splice(i,1);return c;},remove:noop,setAttribute:noop,getAttribute:()=>null,querySelector:()=>el("d"),querySelectorAll:()=>[],getBoundingClientRect:()=>({left:0,top:0,width:e.clientWidth,height:e.clientHeight}),getContext:()=>ctxProxy(e.ctxCalls),width:480,height:640,clientWidth:450,clientHeight:560,textContent:"",innerHTML:"",value:""};Object.defineProperty(e,"firstChild",{get:()=>e.children[0]||null});return e;}
const cache=new Map();const get=k=>{if(!cache.has(k))cache.set(k,el("div"));return cache.get(k);};
export const store=new Map();
export const writes=[];
export function makeSandbox(){
  const sb={console,navigator:{language:"ja-JP"},devicePixelRatio:2,
   localStorage:{getItem:k=>{const v=store.get(k);return v===undefined?null:v;},
     setItem:(k,v)=>{writes.push([k,String(v)]);store.set(k,String(v));},removeItem:k=>store.delete(k)},
   requestAnimationFrame:noop,performance:{now:()=>Date.now()},setTimeout:()=>{},
   document:{getElementById:get,querySelector:get,querySelectorAll:()=>[],createElement:el,addEventListener:noop,documentElement:el("html"),body:el("body")}};
  sb.window=sb;sb.globalThis=sb;sb.addEventListener=noop;
  vm.createContext(sb);vm.runInContext(code,sb,{filename:"game.js"});
  sb.Math=vm.runInContext("Math",sb);
  return sb;
}
