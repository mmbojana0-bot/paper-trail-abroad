/* Paper Trail Abroad: the sample request on records-requests.html. Runs in the reader's browser only.
   The Montenegrin and Italian letters were drafted in December 2026; a native speaker should review them. */
(function(){"use strict";
const $=i=>document.getElementById(i);
const LAW={me:"Zakon o slobodnom pristupu informacijama",it:"accesso civico generalizzato (art. 5, comma 2, d.lgs. 33/2013)",mx:"Ley General de Transparencia",nl:"Wet open overheid (Woo)"};
const LANGS={me:[["en","English"],["me","Montenegrin"]],it:[["en","English"],["it","Italian"]],mx:[["en","English"]],nl:[["en","English"]]};
const T={
en:(v,l)=>`To: ${v.lo}
Subject: Request under ${l}

I am a journalist at ${v.ln}, United States. Under ${l}, I request electronic copies of the following documents: ${v.ld} concerning ${v.lx}, for these years: ${v.ly}.

Please send them by email to ${v.le}. If any part is refused, please release the rest and tell me the legal reason and how to appeal.

Thank you,
${v.lm}
${v.ln}`,
me:v=>`Za: ${v.lo}
Predmet: Zahtjev za slobodan pristup informacijama

Poštovani,

obraćam vam se u ime redakcije ${v.ln} iz Sjedinjenih Američkih Država. Na osnovu Zakona o slobodnom pristupu informacijama tražim elektronske kopije sljedećih dokumenata: ${v.ld}. Dokumenti se odnose na: ${v.lx}. Period: ${v.ly}.

Molim da ih pošaljete na adresu ${v.le}. Ako odbijete dio zahtjeva, molim da dostavite ostatak i navedete pravni razlog i način na koji mogu da se žalim.

S poštovanjem,
${v.lm}
${v.ln}`,
it:v=>`A: ${v.lo}
Oggetto: Richiesta di accesso civico generalizzato (art. 5, comma 2, d.lgs. 33/2013)

Buongiorno,

scrivo per la redazione di ${v.ln}, Stati Uniti. Ai sensi dell'art. 5, comma 2, del d.lgs. 33/2013, chiedo copia in formato elettronico dei seguenti documenti: ${v.ld}. I documenti riguardano: ${v.lx}. Periodo: ${v.ly}.

Vi chiedo di inviarli all'indirizzo ${v.le}. In caso di rifiuto parziale, vi chiedo di trasmettere il resto, indicando il motivo giuridico e le modalità per chiedere il riesame.

Cordiali saluti,
${v.lm}
${v.ln}`};
const F={lo:"[office]",ln:"[newsroom]",ld:"[type of document]",lx:"[company or person]",ly:"[year to year]",le:"[your email]",lm:"[your name]"};
let text="";
function langs(){$("ll").innerHTML=LANGS[$("lc").value].map(x=>`<option value="${x[0]}">${x[1]}</option>`).join("")}
function draw(){const v={};for(const k in F)v[k]=$(k).value.trim()||F[k];const L=$("ll").value;
 text=T[L](v,LAW[$("lc").value]);$("lt").textContent=text;$("lt").lang=L==="me"?"sr-Latn":L;
 $("lh").textContent=L==="en"?"Machine-translate the letter into the local language before you send it. Keep the law's name as it is.":"Write the documents and years in "+(L==="me"?"Montenegrin":"Italian")+" too: machine-translate those few words. A native speaker has not reviewed this letter yet."}
$("lc").addEventListener("change",()=>{langs();draw()});$("ll").addEventListener("change",draw);
$("lf").addEventListener("input",draw);$("lf").addEventListener("submit",e=>e.preventDefault());
$("lcopy").addEventListener("click",()=>PTA_copy(text,$("ls")));
langs();draw();
})();
