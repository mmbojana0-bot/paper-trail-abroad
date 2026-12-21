/* Paper Trail Abroad: shared code for the four country pages.
   Each page keeps only its own data and calls PTA.country({...}) at the end.
   Needs assets/parser.js to load first. */
(function () {
"use strict";

// Open the folded section that holds a #link target, on load and on every in-page link.
function ptaOpen(){const h=location.hash&&document.getElementById(location.hash.slice(1));if(!h)return;const d=h.closest('details')||h.querySelector('details');if(d){d.open=true;h.scrollIntoView()}}
addEventListener('hashchange',ptaOpen);addEventListener('DOMContentLoaded',ptaOpen);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const h=document.getElementById(a.getAttribute('href').slice(1));const d=h&&h.closest('details');if(d)d.open=true});

const $=s=>document.querySelector(s);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* Turn a page's data into fields for the parser: each sample line (D) plus its other
   spellings (AL), then the extra fields (EXTRA). */
function fields(c){return c.D.map((d,i)=>({k:[d[0],...((c.AL||[])[i]||[])],name:d[0],ex:d[2],w:c.W[i]})).concat(c.EXTRA||[])}

/* Leave out a part and it is not drawn: the country page has no D (its sample record
   and Paste a record are on the "-read" page, for example italy-read.html).
   c = {R, L, D, W, LANG, G, T, S, AL, EXTRA, SAMPLE, on, sub, prim}
   R records, L leads, D sample lines, W accurate wording, G glossary, T traps, S worked example,
   on = sample line open at start, sub/prim = extra parser labels for this country. */
function country(c){
 const {R,L,D,W,LANG,G,T,S}=c;

 // What do you have? (lead finder). Nothing is picked at the start; the route opens right
 // under the button on phones and beside the list on wide screens (country.css).
 if(L){
  const box=$("#leads");
  box.innerHTML=L.map(l=>`<button type="button" data-id="${l.id}" aria-expanded="false" aria-controls="route"><b>${l.b}</b><span>${l.s}</span></button>`).join("")+'<div class="route hint" id="route">Your route shows here.</div>';
  const route=$("#route");
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
   const open=b.getAttribute("aria-expanded")!=="true",l=L.find(x=>x.id===b.dataset.id);
   for(const x of box.querySelectorAll("button"))x.setAttribute("aria-expanded",String(x===b&&open));
   route.className=open?"route":"route hint";
   if(!open){route.textContent="Your route shows here.";return}
   const y=b.getBoundingClientRect().top;
   b.after(route);
   route.innerHTML=`<h3>Route: ${l.b.toLowerCase()}</h3><div class="where">${l.go.map((g,i)=>`<a class="chip${i?"":" r"}" href="#rec-${g}">${i?"Then: ":"Start: "}${R[g].t}</a>`).join("")}</div><ol>${l.st.map(s=>`<li>${s}</li>`).join("")}</ol>`;
   // A route that closed above must not push the tapped button off the screen.
   scrollBy(0,b.getBoundingClientRect().top-y)});
 }

 // The records to know
 if(R)$("#cards").innerHTML=Object.entries(R).map(([k,r])=>`<article class="card" id="rec-${k}"><header><h3>${r.t}</h3><small lang="${LANG}">${r.me}</small></header><div class="b"><dl><dt>Run by</dt><dd>${r.run}</dd><dt>Tells you</dt><dd>${r.tells}</dd><dt>Search by</dt><dd>${r.search}</dd><dt>Cost</dt><dd>${r.cost}</dd><dt>Go to</dt><dd>${r.url?`<a href="${r.url}">${r.url.replace(/^https:\/\/(www\.)?/,"").replace(/\/.*/,"")}</a>`:"The body's own website"}</dd></dl><div class="warn">${r.warn}</div>${r.w?`<p class="safe"><b>Accurate wording:</b> ${r.w}</p>`:""}${r.down?`<div class="down">${r.down}</div>`:""}</div></article>`).join("");

 // Read a record, line by line, and Paste a record
 if(D){
 let on=c.on||0;
 function drawDoc(){$("#docrows").innerHTML=D.map((d,i)=>`<div class="row"><button type="button" class="mk" data-i="${i}" aria-pressed="${i===on}" aria-label="Explain line ${i+1}: ${esc(d[0])}">${i+1}</button><span class="k" lang="${LANG}">${esc(d[0])}</span><span class="v" lang="${LANG}">${esc(d[1])}</span></div>`).join("");
  $("#notes").innerHTML=D.map((d,i)=>`<li class="${i===on?"on":""}"${i===on?' aria-current="true"':""}><span class="n">${i+1}</span><div><p><b lang="${LANG}">${esc(d[0])}</b>: ${esc(d[2])}</p><p class="safe"><b>Accurate wording:</b> ${esc(W[i])}</p></div></li>`).join("")}
 $("#docrows").addEventListener("click",e=>{const b=e.target.closest(".mk");if(!b)return;on=+b.dataset.i;drawDoc();const li=$("#notes").children[on];if(li&&matchMedia("(max-width:860px)").matches)li.scrollIntoView({block:"nearest",behavior:"smooth"})});
 drawDoc();

 // Paste a record
 const P=fields(c),opt={sub:c.sub,prim:c.prim};
 function parse(){const r=PTA.parseText($("#pin").value,P,opt);
  $("#pout").innerHTML=r.out.map(o=>{const p=P[o.i];return `<div class="hit"><b lang="${LANG}">${esc(p.name)}</b><div class="src" lang="${LANG}">${esc(o.v||"(no value found)")}</div><p>${esc(p.ex)}</p><p class="safe"><b>Accurate wording:</b> ${esc(p.w)}</p></div>`}).join("");
  $("#pstat").textContent=!r.total?"":r.out.length?`Found ${r.out.length} known fields in ${r.total} lines. Page headers, footers and unknown lines are left out.`:"No known fields found. Paste the text of a company extract from this country. If you copied it from a PDF, paste it into a plain text editor first, then copy it again."}
 $("#pin").addEventListener("input",parse);
 $("#psample").addEventListener("click",()=>{$("#pin").value=c.SAMPLE;parse();$("#pin").focus()});
 const clr=$("#pclear");if(clr)clr.addEventListener("click",()=>{$("#pin").value="";parse();$("#pstat").textContent="Cleared.";$("#pin").focus()});

 }

 // Glossary
 if(G){
 function drawG(){const q=$("#q").value.trim().toLowerCase();const rows=G.filter(g=>!q||g.join(" ").toLowerCase().includes(q));
  $("#gl tbody").innerHTML=rows.map(g=>`<tr><td lang="${LANG}">${esc(g[0])}</td><td>${esc(g[1])}</td><td>${esc(g[2])}</td><td>${esc(g[3])}</td></tr>`).join("");$("#none").hidden=rows.length>0}
 $("#q").addEventListener("input",drawG);drawG();

 }

 // Traps and worked example
 if(T)$("#trapl").innerHTML=T.map(t=>`<div class="trap"><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join("");
 if(S)$("#steps").innerHTML=S.map((s,i)=>`<div class="s"><div class="n">${i+1}</div><div><h3>${s[0]}</h3><p style="margin:4px 0 0">${s[1]}</p></div></div>`).join("");
}

window.PTA=Object.assign(window.PTA||{},{country,fields,esc});
})();
