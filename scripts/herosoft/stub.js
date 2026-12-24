var __glob=()=>({});
{const G=globalThis;G.window??=G;G.location??={search:"",href:"http://studio.local/",hash:"",origin:""};G.sessionStorage??={getItem:()=>null,setItem(){}};G.localStorage??=G.sessionStorage;G.addEventListener??=()=>{};G.matchMedia??=()=>({matches:false,addEventListener(){}});
const img=(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(Math.max(4,(w|0)*(h|0)*4))});
const mk=()=>{const c={width:16,height:16,style:{},dataset:{},addEventListener(){},appendChild(){},append(){},remove(){},setAttribute(){},classList:{add(){},remove(){},toggle(){}},toDataURL:()=>''};
const grad={addColorStop(){}};const x=new Proxy({canvas:c},{get:(t,k)=>k in t?t[k]:k==='createImageData'?(w,h)=>img(w,h):k==='getImageData'?(a,b,w,h)=>img(w,h):/Gradient|Pattern/.test(String(k))?()=>grad:k==='measureText'?()=>({width:1}):()=>undefined,set:(t,k,v)=>(t[k]=v,true)});
c.getContext=()=>x;return c;};
G.document??={createElement:mk,createElementNS:mk,addEventListener(){},body:mk(),head:mk(),documentElement:mk(),getElementById:()=>mk(),querySelector:()=>null,querySelectorAll:()=>[]};G.Image??=class{constructor(){Object.assign(this,mk())}};G.OffscreenCanvas??=class{constructor(w,h){Object.assign(this,mk(),{width:w,height:h})}};G.HTMLElement??=class{};}
