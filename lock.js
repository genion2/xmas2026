// 잠금 해제 + 하단 탭 + 오프라인(서비스워커) 공통 스크립트
(function(){
const ME=document.currentScript, ROOT=new URL(".",ME.src).href, SRC=ME.dataset.src, PAGE=ME.dataset.page||"";
const SALT="tUZFMi7r79lM8G3ZcEYKgQ==", ITER=200000, CHECK="yWegDhtKAB2JwGhrDHlRCjDkQgFPP5ci0M584sj4";
const norm=c=>String(c).toLowerCase().replace(/[^a-z0-9]/g,"");
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function keyOf(code){const km=await crypto.subtle.importKey("raw",new TextEncoder().encode(norm(code)),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt:b64(SALT),iterations:ITER,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["decrypt"])}
async function dec(key,txt){const a=b64(txt.trim());const p=await crypto.subtle.decrypt({name:"AES-GCM",iv:a.slice(0,12)},key,a.slice(12));return new TextDecoder().decode(p)}
async function ok(code){try{return (await dec(await keyOf(code),CHECK))==="ok"}catch(e){return false}}
const h=location.hash.match(/[#&]c=([^&]+)/);if(h){try{localStorage.setItem("xmas_code",norm(decodeURIComponent(h[1])))}catch(e){};document.cookie="xmas_code="+norm(decodeURIComponent(h[1]))+";path=/;max-age=31536000";history.replaceState(null,"",location.pathname)}
const NAV=`<style>#xnav{position:fixed;left:0;right:0;bottom:0;top:auto;height:auto;margin:0;z-index:99999;display:flex;background:rgba(255,255,255,.97);border-top:1px solid #ddd;padding-bottom:env(safe-area-inset-bottom);font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;backdrop-filter:blur(8px)}#xnav a{flex:1;text-align:center;padding:7px 0 6px;color:#777;text-decoration:none;font-size:11px;line-height:1.3}#xnav a b{display:block;font-size:21px;font-weight:400}#xnav a.on{color:#c0612b;font-weight:700}body{padding-bottom:calc(64px + env(safe-area-inset-bottom))!important}</style>
<nav id="xnav"><a href="${ROOT}itin.html" class="${PAGE=="itin"?"on":""}"><b>🗓️</b>일정</a><a href="${ROOT}weather.html" class="${PAGE=="weather"?"on":""}"><b>⛅</b>날씨</a><a href="${ROOT}budget.html" class="${PAGE=="budget"?"on":""}"><b>💰</b>지갑</a><a href="${ROOT}check.html" class="${PAGE=="check"?"on":""}"><b>✅</b>준비</a></nav>
<script>document.getElementById("xnav").addEventListener("click",function(e){var a=e.target.closest("a");if(!a||!a.classList.contains("on"))return;e.preventDefault();if(window.xmasRefresh)window.xmasRefresh();else location.reload()});<\/script><script>if("serviceWorker" in navigator)navigator.serviceWorker.register("${ROOT}sw.js",{scope:"${ROOT}"});<\/script>`;
function ask(msg){return new Promise(res=>{document.body.innerHTML=`<div style="font-family:-apple-system,'Apple SD Gothic Neo',sans-serif;max-width:360px;margin:22vh auto 0;padding:24px;text-align:center"><div style="font-size:40px">🔒</div><h2 style="margin:8px 0">유럽 겨울여행</h2><p style="color:#777;font-size:14px">${msg}</p><input id="xc" autocomplete="off" autocapitalize="off" placeholder="접속 코드" style="width:100%;padding:13px;font-size:17px;border:1px solid #ccc;border-radius:10px;text-align:center"><button id="xb" style="width:100%;margin-top:10px;padding:13px;font-size:16px;border:0;border-radius:10px;background:#2f5d8a;color:#fff">열기</button></div>`;
 const go=()=>res(document.getElementById("xc").value);document.getElementById("xb").onclick=go;document.getElementById("xc").onkeydown=e=>{if(e.key==="Enter")go()}})}
function saveC(c){try{localStorage.setItem("xmas_code",c)}catch(e){}document.cookie="xmas_code="+c+";path=/;max-age=31536000;SameSite=Lax"}
function readC(){let c=null;try{c=localStorage.getItem("xmas_code")}catch(e){}if(!c){const m=document.cookie.match(/xmas_code=([^;]+)/);if(m)c=m[1]}return c}
async function code(){let c=readC();if(c&&await ok(c)){saveC(c);return c}let m="처음 한 번만 접속 코드를 넣어 주세요.";
 for(;;){c=await ask(m);if(await ok(c)){saveC(norm(c));return c}m="코드가 달라요. 다시 확인해 주세요."}}
async function main(){const c=await code();
 if(!SRC){document.dispatchEvent(new Event("xmas-unlocked"));return}
 let html;try{const r=await fetch(SRC,{cache:"no-cache"});html=await dec(await keyOf(c),await r.text())}catch(e){document.body.innerHTML='<p style="padding:30px;font-family:sans-serif">이 화면이 아직 폰에 저장되지 않았어요. 인터넷에 연결된 상태에서 한 번 열어 주세요.</p>'+NAV;return}
 const ERR=`<script>window.onerror=function(m,s,l,c){var d=document.createElement("pre");d.style.cssText="position:fixed;top:0;left:0;right:0;z-index:999999;background:#fee;color:#900;font-size:11px;white-space:pre-wrap;padding:6px;margin:0";d.textContent="오류: "+m+" (줄 "+l+":"+c+")";(document.body||document.documentElement).appendChild(d)}<\/script>`;
 html=html.replace(/<head[^>]*>/i,m=>m+ERR).replace(/<\/body>/i,NAV+"</body>");document.open();document.write(html);document.close()}
if(document.body)main();else document.addEventListener("DOMContentLoaded",main);
})();
