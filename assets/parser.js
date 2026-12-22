/* Paper Trail Abroad: "Paste a record" parser.
   Shared by every country page. Runs only in the reader's browser: nothing is sent anywhere.
   Also loads in Node for the tests in tests/ (no build step). */
(function (root) {
"use strict";

// Serbian/Montenegrin Cyrillic to Latin, so "НАЗИВ" matches "Naziv".
const CYR={"а":"a","б":"b","в":"v","г":"g","д":"d","ђ":"dj","е":"e","ж":"z","з":"z","и":"i","ј":"j","к":"k","л":"l","љ":"lj","м":"m","н":"n","њ":"nj","о":"o","п":"p","р":"r","с":"s","т":"t","ћ":"c","у":"u","ф":"f","х":"h","ц":"c","ч":"c","џ":"dz","ш":"s"};

// Lower case, Cyrillic to Latin, no accents, one space between words.
const norm=s=>s.toLowerCase().replace(/[\u0400-\u04FF]/g,c=>CYR[c]??c).replace(/đ/g,"dj").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’`]/g,"'").replace(/\s+/g," ").trimStart();

// Page footers such as "Strana 1 od 2", "Pagina 2 di 3", "Blad 1 van 2".
const FOOT=/^(strana|stranica|page|pagina|pag\.|blad)\s*\d/i;

// Labels that appear *under* a section header (e.g. Osnivači -> Ime i prezime, Adresa).
const SUB=["naam","naziv","poslovno ime","denominazione","ragione sociale","company name","adres","bezoekadres","postadres","geboortedatum","geboorteplaats","datum in functie","functie","titel","bevoegdheid","ingeschreven onder kvk-nummer","ingeschreven onder","name","full name","address","residential address","nationality","date of birth","id card","id card number","passport","passport number","date of appointment","appointed on","number of shares","shares","ime i prezime","ime","prezime","adresa","jmbg","datum rodjenja","datum imenovanja","udio","drzavljanstvo","nome","cognome","codice fiscale","nato a","nata a","residenza","domicilio","quota","carica","data nomina","durata in carica"];
// Of those, the ones that hold a person's or company's name.
const PRIM=["naam","name","full name","ime i prezime","ime","nome","denominazione","naziv"];

/* Find the known fields in pasted text.
   t: the pasted text. P: the page's fields, [{k:[labels...], name, ex, w, p}]. p: 1 marks a field that
   lists people or companies (owners, directors), so names and addresses may sit under it.
   opt.sub / opt.prim: extra sub-labels for one country (put before the shared ones).
   Returns {out:[{i: index in P, l: label as pasted, v: value found}], total: number of non-empty lines}. */
function parseText(t,P,opt){
 opt=opt||{};
 const lines=t.split(/\r?\n/).map(x=>x.replace(/\u00a0/g," ").trim()).filter(Boolean);
 const keys=[];P.forEach((p,i)=>p.k.forEach(k=>keys.push({i,k:norm(k)})));keys.sort((a,b)=>b.k.length-a.k.length);
 const sub=(opt.sub||[]).concat(SUB).map(norm).sort((a,b)=>b.length-a.length),prim=(opt.prim||[]).concat(PRIM).map(norm);
 const starts=(n,k)=>n.startsWith(k)&&(n.length===k.length||/^[\s:.\-–—|(\/]/.test(n.slice(k.length)));
 const match=line=>{const n=norm(line);for(const x of keys)if(starts(n,x.k))return x;return null};
 const subOf=line=>{const n=norm(line);for(const k of sub)if(starts(n,k))return k;return null};
 const cut=(line,kl)=>{for(let p=1;p<=line.length;p++)if(norm(line.slice(0,p)).length>=kl)return p;return line.length};
 const lab=(line,kl)=>line.slice(0,cut(line,kl)).trim();
 const val=(line,kl)=>line.slice(cut(line,kl)).replace(/^[\s:.\-–—|\/]+/,"");
 const out=[];
 for(let j=0;j<lines.length;j++){const x=match(lines[j]);if(!x)continue;
  const l=lab(lines[j],x.k.length);let v=val(lines[j],x.k.length);
  if(!v){// a section header: read what sits under it
   const names=[],other=[];
   while(j+1<lines.length&&!FOOT.test(lines[j+1])){const nx=lines[j+1],sk=subOf(nx),mx=match(nx);
    // "Adresa sjedišta" is a field of its own, not the "Adresa" of the people listed above it.
    // Under a date or an amount, "Domicilio" starts a new field; under owners it is their address.
    if(sk&&!(mx&&(mx.k.length>sk.length||!P[x.i].p))){const sv=val(nx,sk.length);if(sv)(prim.includes(sk)?names:other).push(sv);j++;continue}
    if(mx)break;
    if(names.length||other.length)break;
    names.push(nx);j++;if(names.length>=3)break}
   v=(names.length?names:other.slice(0,1)).join("; ")}
  out.push({i:x.i,l,v})}
 const clean=out.filter((o,k)=>o.v||!(out[k+1]&&out[k+1].i===o.i));
 return{out:clean,total:lines.length}}

/* Fill "[month year]" in a wording from the pasted date (day first, as in all four countries).
   Anything else in [brackets] stays a blank for the reporter: we never guess a name or an amount.
   No date, two different dates or an impossible date: the blank stays too. */
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
function wording(w,v){
 const ds=new Set();
 for(const m of String(v||"").matchAll(/(?<!\d)(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{4})(?!\d)/g)){
  const d=+m[1],mo=+m[2],y=+m[3],t=new Date(Date.UTC(y,mo-1,d));
  if(t.getUTCMonth()!==mo-1||t.getUTCDate()!==d)return w;
  ds.add(MONTHS[mo-1]+" "+y)}
 return ds.size===1?w.split("[month year]").join([...ds][0]):w}

const api={CYR,norm,FOOT,SUB,PRIM,parseText,wording};
root.PTA=Object.assign(root.PTA||{},api);
if(typeof module==="object"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
