// 잠금 해제 + 하단 탭 + 오프라인(서비스워커) 공통 스크립트
(function(){
const ME=document.currentScript, ROOT=new URL(".",ME.src).href, SRC=ME.dataset.src, PAGE=ME.dataset.page||"", KEEP=ME.dataset.keep==="1";
const SALT="tUZFMi7r79lM8G3ZcEYKgQ==", ITER=200000, CHECK="laTZjrmQY99KKYTLlu4JVs20tcbfcO46wD5CuueA";
const norm=c=>String(c).toLowerCase().replace(/[^a-z0-9]/g,"");
const b64=s=>{const t=atob(s),n=t.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=t.charCodeAt(i);return a};
async function keyOf(code){const km=await crypto.subtle.importKey("raw",new TextEncoder().encode(norm(code)),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt:b64(SALT),iterations:ITER,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["decrypt"])}
async function dec(key,txt){const a=b64(txt.trim());const p=await crypto.subtle.decrypt({name:"AES-GCM",iv:a.slice(0,12)},key,a.slice(12));return new TextDecoder().decode(p)}
const KC={};
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open("xmas_keys",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbGet(n){try{const d=await idb();return await new Promise(r=>{const q=d.transaction("k").objectStore("k").get(n);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}
async function idbPut(n,v){try{const d=await idb();d.transaction("k","readwrite").objectStore("k").put(v,n)}catch(e){}}
// KEEP(일정): 풀어 둔 화면을 이 기기 안(IndexedDB)에만 보관 → 다시 열 때 인터넷·복호화 없이 바로
const PK="p_"+SRC+"_"+SALT.slice(0,8), fpOf=t=>t.length+":"+t.slice(-32);
function pdb(){return new Promise((res,rej)=>{const r=indexedDB.open("xmas_pages",1);r.onupgradeneeded=()=>r.result.createObjectStore("p");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function pget(){try{const d=await pdb();return await new Promise(r=>{const q=d.transaction("p").objectStore("p").get(PK);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}}
async function pset(v){try{const d=await pdb();return await new Promise(r=>{const t=d.transaction("p","readwrite");v===null?t.objectStore("p").delete(PK):t.objectStore("p").put(v,PK);t.oncomplete=()=>r(true);t.onerror=t.onabort=()=>r(false)})}catch(e){return false}}
function pill(msg,ms){let p=document.getElementById("xupd");if(!p){p=document.createElement("div");p.id="xupd";p.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(72px + env(safe-area-inset-bottom));z-index:100000;background:rgba(29,29,31,.86);color:#fff;font:600 13px/1.3 -apple-system,'Apple SD Gothic Neo',sans-serif;padding:7px 14px;border-radius:16px;pointer-events:none;white-space:nowrap;transition:opacity .3s";document.body.appendChild(p)}
 clearTimeout(p._t);p.textContent=msg;p.style.opacity="1";if(ms)p._t=setTimeout(()=>{p.style.opacity="0"},ms)}
async function grab(url,opt,prog){const r=await fetch(url,opt);if(!r.ok)throw new Error("HTTP "+r.status);
 const n=+r.headers.get("content-length")||0;if(!prog||!n||!r.body||!r.body.getReader)return r.text();
 const rd=r.body.getReader(),dc=new TextDecoder(),parts=[];let got=0,last=-1;
 for(;;){const x=await rd.read();if(x.done)break;got+=x.value.length;parts.push(dc.decode(x.value,{stream:true}));const pc=Math.min(99,Math.floor(got*100/n));if(pc!==last){last=pc;prog(pc)}}
 parts.push(dc.decode());return parts.join("")}
let busy=false;
async function refresh(c){if(busy)return;busy=true;pill("새 일정 받는 중…");
 try{const txt=await grab(SRC+"?xfresh="+Date.now(),{cache:"no-store"},p=>pill("새 일정 받는 중… "+p+"%"));
  const rec=await pget();if(rec&&rec.fp===fpOf(txt)){pill("최신 일정이에요 ✓",2200);busy=false;return}
  const html=await dec(await getKey(c),txt);if(!/<\/body>/i.test(html))throw new Error("bad");
  if(!(await pset({html,fp:fpOf(txt),t:Date.now()})))await pset(null);
  try{sessionStorage.setItem("xmas_note","새 일정으로 바꿨어요 ✓")}catch(e){}
  location.reload()}
 catch(e){pill("새 일정을 못 받았어요 · 기존 일정 그대로",3500);busy=false}}
async function getKey(code){code=norm(code);if(KC[code])return KC[code];const n="k_"+code.length+"_"+SALT.slice(0,8);let k=await idbGet(n);
 if(k){try{if((await dec(k,CHECK))==="ok"){KC[code]=k;return k}}catch(e){}}
 k=await keyOf(code);KC[code]=k;idbPut(n,k);return k}
async function ok(code){try{return (await dec(await getKey(code),CHECK))==="ok"}catch(e){return false}}
const h=location.hash.match(/[#&]c=([^&]+)/);if(h){try{localStorage.setItem("xmas_code",norm(decodeURIComponent(h[1])))}catch(e){};document.cookie="xmas_code="+norm(decodeURIComponent(h[1]))+";path=/;max-age=31536000";history.replaceState(null,"",location.pathname)}
const NAV=`<style>#xnav{position:fixed;left:0;right:0;bottom:0;top:auto;height:auto;margin:0;z-index:99999;display:flex;background:rgba(255,255,255,.97);border-top:1px solid #ddd;padding-bottom:env(safe-area-inset-bottom);font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;backdrop-filter:blur(8px)}#xnav a{flex:1;text-align:center;padding:7px 0 6px;color:#777;text-decoration:none;font-size:11px;line-height:1.3}#xnav a b{display:block;font-size:21px;font-weight:400}#xnav a.on{color:#c0612b;font-weight:700}body{padding-bottom:calc(64px + env(safe-area-inset-bottom))!important}</style>
<nav id="xnav"><a href="${ROOT}itin.html" class="${PAGE=="itin"?"on":""}"><b>🗓️</b>일정</a><a href="${ROOT}weather.html" class="${PAGE=="weather"?"on":""}"><b>⛅</b>날씨</a><a href="${ROOT}budget.html" class="${PAGE=="budget"?"on":""}"><b>💰</b>지갑</a><a href="${ROOT}check.html" class="${PAGE=="check"?"on":""}"><b>✅</b>준비</a></nav>
<script>(function(){var s=document.querySelector(".stline");if(!s)return;var d=s.querySelector(".dot"),t=s.lastElementChild;function f(){var x=t.textContent;d.style.background=/실패|오류|달라|미설정/.test(x)?"#c0392b":/중|대기|남음|오프라인/.test(x)?"#e0a100":"#2e9d5b"}f();new MutationObserver(f).observe(t,{childList:true,characterData:true,subtree:true})})();<\/script><script>document.getElementById("xnav").addEventListener("click",function(e){var a=e.target.closest("a");if(!a||!a.classList.contains("on"))return;e.preventDefault();if(window.xmasRefresh)window.xmasRefresh();else{${KEEP?`try{sessionStorage.setItem("xmas_rf",${JSON.stringify(SRC)})}catch(e){}`:""}location.reload()}});<\/script><script>if("serviceWorker" in navigator)navigator.serviceWorker.register("${ROOT}sw.js",{scope:"${ROOT}"});<\/script>`;
function ask(msg){return new Promise(res=>{document.body.innerHTML=`<div style="font-family:-apple-system,'Apple SD Gothic Neo',sans-serif;max-width:360px;margin:22vh auto 0;padding:24px;text-align:center"><div style="font-size:40px">🔒</div><h2 style="margin:8px 0">유럽 겨울여행</h2><p style="color:#999;font-size:12px;margin:0 0 6px">우리 가족 여행 일정·메모장 (개인용). 로그인·계정 정보를 묻지 않아요.</p><p style="color:#777;font-size:14px">${msg}</p><input id="xc" autocomplete="off" autocapitalize="off" placeholder="가족 코드" style="width:100%;padding:13px;font-size:17px;border:1px solid #ccc;border-radius:10px;text-align:center"><button id="xb" style="width:100%;margin-top:10px;padding:13px;font-size:16px;border:0;border-radius:10px;background:#2f5d8a;color:#fff">열기</button></div>`;
 const go=()=>res(document.getElementById("xc").value);document.getElementById("xb").onclick=go;document.getElementById("xc").onkeydown=e=>{if(e.key==="Enter")go()}})}
function saveC(c){try{localStorage.setItem("xmas_code",c)}catch(e){}document.cookie="xmas_code="+c+";path=/;max-age=31536000;SameSite=Lax"}
function readC(){let c=null;try{c=localStorage.getItem("xmas_code")}catch(e){}if(!c){const m=document.cookie.match(/xmas_code=([^;]+)/);if(m)c=m[1]}return c}
async function code(){let c=readC();if(c&&await ok(c)){saveC(c);return c}let m="처음 한 번만 접속 코드를 넣어 주세요.";
 for(;;){c=await ask(m);if(await ok(c)){saveC(norm(c));return c}m="코드가 달라요. 다시 확인해 주세요."}}
async function main(){const c=await code();
 if(!SRC){document.dispatchEvent(new Event("xmas-unlocked"));return}
 if(KEEP){let rf=false;try{rf=sessionStorage.getItem("xmas_rf")===SRC;sessionStorage.removeItem("xmas_rf")}catch(e){}
  const rec=await pget();if(rec&&rec.html){show(rec.html);after(c,rf);return}}   // 저장본 바로 표시, 인터넷 확인 없음
 let html,txt;try{const r=await fetch(SRC,KEEP?{}:{cache:"no-cache"});txt=await r.text();html=await dec(await getKey(c),txt)}catch(e){document.body.innerHTML='<p style="padding:30px;font-family:sans-serif">이 화면이 아직 폰에 저장되지 않았어요. 인터넷에 연결된 상태에서 한 번 열어 주세요.</p>'+NAV;return}
 if(KEEP)pset({html,fp:fpOf(txt),t:Date.now()});
 show(html);if(KEEP)after(c,false)}
function show(html){const ERR=`<script>window.onerror=function(m,s,l,c){var d=document.createElement("pre");d.style.cssText="position:fixed;top:0;left:0;right:0;z-index:999999;background:#fee;color:#900;font-size:11px;white-space:pre-wrap;padding:6px;margin:0";d.textContent="오류: "+m+" (줄 "+l+":"+c+")";(document.body||document.documentElement).appendChild(d)}<\/script>`;
 html=html.replace(/<head[^>]*>/i,m=>m+ERR).replace(/<\/body>/i,NAV+"</body>");document.open();document.write(html);document.close()}
function after(c,rf){window.xmasRefresh=()=>refresh(c);let n=null;try{n=sessionStorage.getItem("xmas_note");sessionStorage.removeItem("xmas_note")}catch(e){}
 if(n)pill(n,2500);if(rf)refresh(c)}
if(document.body)main();else document.addEventListener("DOMContentLoaded",main);
})();
