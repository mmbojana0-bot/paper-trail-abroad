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

/* Turn a page's data into fields for the parser: the label of each sample line (D) plus its other
   spellings (AL), then the extra fields (EXTRA). The texts come from PX, never from the sample's own
   notes (D, W): those describe one invented company and would be false for the reader's record. */
function fields(c){return c.D.map((d,i)=>({k:[d[0],...((c.AL||[])[i]||[])],name:d[0],...c.PX[i]})).concat(c.EXTRA||[])}

/* How the country's extracts are printed (READ in parser.js), plus the page's own extra labels. */
function layout(c){return {...((PTA.READ||{})[c.read]||{}),...(c.sub?{sub:c.sub}:{}),...(c.prim?{prim:c.prim}:{})}}

/* Leave out a part and it is not drawn: the country page has no D (its sample record
   and Paste a record are on the "-read" page, for example italy-read.html).
   c = {R, L, D, W, PX, LANG, G, T, S, AL, EXTRA, SAMPLE, on, read, sub, prim}
   R records, L leads, D sample lines, W accurate wording, PX general notes for pasted records, G glossary, T traps, S worked example,
   on = sample line open at start, read = the country's layout in parser.js (READ),
   sub/prim = extra parser labels for this country. */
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
   route.innerHTML=`<h3>Route: ${l.b.toLowerCase()}</h3><div class="where">${l.go.map((g,i)=>`<a class="chip${i?"":" r"}" href="#rec-${g}">${i?"Then: ":"Start: "}${R[g].t}</a>`).join("")}</div><ol class="ticks">${l.st.map(s=>`<li><label><input type="checkbox"> <span>${s}</span></label></li>`).join("")}</ol><p class="note">Your ticks stay in this browser.</p>`;
   PTA_ticks(route,box.dataset.country+"-"+l.id);
   // A route that closed above must not push the tapped button off the screen.
   scrollBy(0,b.getBoundingClientRect().top-y)});
  // A link such as netherlands.html#lead-pr opens that route.
  const from=()=>{const m=/^#lead-(\w+)$/.exec(location.hash),b=m&&box.querySelector(`[data-id="${m[1]}"]`);if(b&&b.getAttribute("aria-expanded")!=="true"){b.click();b.scrollIntoView()}};
  addEventListener("hashchange",from);from();
  // On paper there is nothing to tap, so all routes are printed.
  box.insertAdjacentHTML("afterend",`<div class="onlyprint">${L.map(l=>`<h3>${l.b}</h3><p>${l.go.map(g=>R[g].t).join(", then ")}</p><ol>${l.st.map(s=>`<li>${s}</li>`).join("")}</ol>`).join("")}</div>`);
 }

 // The records to know. The essentials stay in view; the rest is under More details.
 if(R){
  const box=$("#cards"),page=box.dataset.page;
  const host=u=>u.replace(/^https:\/\/(www\.)?/,"").replace(/\/.*/,"");
  box.innerHTML=Object.entries(R).map(([k,r])=>`<article class="card" id="rec-${k}"><header><h3>${r.t}</h3><small lang="${LANG}">${r.me}</small><p class="tags">${r.tags.map(t=>`<span class="tag t-${t[0]}">${t==="Local ID"?"Local ID needed":t}</span>`).join("")}</p></header><div class="b">
${r.url?`<a class="open" href="${r.url}">Open ${host(r.url)} ↗</a>`:'<p class="nosite">No single website. See “Search by” below.</p>'}
<dl><dt>Tells you</dt><dd>${r.tells}</dd><dt>Search by</dt><dd>${r.search}</dd><dt>Cost</dt><dd>${r.c}</dd></dl>
<div class="warn"><b>What it does NOT prove</b>${r.np}</div>
<div class="watch"><b>Watch out</b>${r.warn}</div>
<div class="say"><b>Accurate wording</b><p>${r.w}</p><button type="button" class="btn sm noprint" data-copy="${k}">Copy</button> <span class="note" role="status"></span></div>
<details class="extra"><summary>More details</summary><dl><dt>Run by</dt><dd>${r.run}</dd><dt>Cost in full</dt><dd>${r.cost}</dd></dl>${r.down?`<div class="down">${r.down}</div>`:""}</details>
<p class="tell noprint"><a href="about.html?page=${encodeURIComponent(page)}&record=${encodeURIComponent(r.t)}#form">Not working? Tell us</a></p></div></article>`).join("");
  // Copy only the sentence in quotes, without our advice around it.
  box.addEventListener("click",e=>{const b=e.target.closest("[data-copy]");if(!b)return;const w=R[b.dataset.copy].w,m=/“([^”]*)”/.exec(w);PTA_copy(m?m[1]:w,b.nextElementSibling)});
 }

 // Read a record, line by line, and Paste a record
 if(D){
 // On phones the note opens under the tapped line; on wide screens all notes sit beside the record.
 let on=c.on||0;
 const note=i=>`<p><b lang="${LANG}">${esc(D[i][0])}</b>: ${esc(D[i][2])}</p><p class="safe"><b>Accurate wording:</b> ${esc(W[i])}</p>`;
 $("#docrows").innerHTML=D.map((d,i)=>`<div class="row" data-i="${i}"><button type="button" class="mk" aria-controls="n${i}" aria-label="Explain line ${i+1}: ${esc(d[0])}">${i+1}</button><span class="k" lang="${LANG}">${esc(d[0])}</span><span class="v" lang="${LANG}">${esc(d[1])}</span></div><div class="inl" id="n${i}">${note(i)}</div>`).join("");
 $("#notes").innerHTML=D.map((d,i)=>`<li><span class="n">${i+1}</span><div>${note(i)}</div></li>`).join("");
 function mark(){document.querySelectorAll("#docrows .row").forEach((r,i)=>{r.classList.toggle("on",i===on);r.firstChild.setAttribute("aria-expanded",String(i===on));r.nextElementSibling.classList.toggle("on",i===on);$("#notes").children[i].classList.toggle("on",i===on)})}
 $("#docrows").addEventListener("click",e=>{const r=e.target.closest(".row");if(!r)return;const i=+r.dataset.i,y=r.getBoundingClientRect().top;on=on===i?-1:i;mark();
  // Closing a note above must not move the tapped line.
  scrollBy(0,r.getBoundingClientRect().top-y)});
 mark();

 // Paste a record
 const P=fields(c),opt=layout(c);
 let last=[];
 function parse(){const r=PTA.parseText($("#pin").value,P,opt);
  $("#pout").innerHTML=r.out.map(o=>{const p=P[o.i];return `<div class="hit"><b lang="${LANG}">${esc(o.l)}</b><div class="src" lang="${LANG}">${esc(o.v||"(no value found)")}</div><p>${esc(p.ex)}</p><p class="safe"><b>Accurate wording:</b> ${esc(PTA.wording(p.w,o.v))}</p></div>`}).join("");
  last=r.out;$("#pcopy").hidden=!r.out.length;
  $("#pstat").textContent=!r.total?"":r.out.length?`Found ${r.out.length} known fields in ${r.total} lines. A field that repeats is shown once. Page headers and lines the tool does not know are left out, so read the full record too. The wording has blanks in [brackets]: fill them in from your record.`:"No known fields found. Paste the text of a company extract from this country. If you copied it from a PDF, paste it into a plain text editor first, then copy it again."}
 $("#pin").addEventListener("input",parse);
 $("#psample").addEventListener("click",()=>{$("#pin").value=c.SAMPLE;parse();$("#pin").focus()});
 $("#pcopy").addEventListener("click",()=>PTA_copy(last.map(o=>{const p=P[o.i];return `${o.l}: ${o.v||"(no value found)"}\n${p.ex}\nAccurate wording: ${PTA.wording(p.w,o.v)}`}).join("\n\n")+"\n\nNotes from Paper Trail Abroad, "+location.origin+location.pathname+"\nPrototype: confirm in the official record before you publish.",$("#pstat")));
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

window.PTA=Object.assign(window.PTA||{},{country,fields,layout,esc});
})();
