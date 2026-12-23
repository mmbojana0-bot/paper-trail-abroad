/* Paper Trail Abroad: "Paste a record" parser.
   Shared by every country page. Runs only in the reader's browser: nothing is sent anywhere.
   Also loads in Node for the tests in tests/ (no build step). */
(function (root) {
"use strict";

// Serbian/Montenegrin Cyrillic to Latin, so "НАЗИВ" matches "Naziv".
const CYR={"а":"a","б":"b","в":"v","г":"g","д":"d","ђ":"dj","е":"e","ж":"z","з":"z","и":"i","ј":"j","к":"k","л":"l","љ":"lj","м":"m","н":"n","њ":"nj","о":"o","п":"p","р":"r","с":"s","т":"t","ћ":"c","у":"u","ф":"f","х":"h","ц":"c","ч":"c","џ":"dz","ш":"s"};

// Lower case, Cyrillic to Latin, no accents, one space between words.
const norm=s=>s.toLowerCase().replace(/[\u0400-\u04FF]/g,c=>CYR[c]??c).replace(/đ/g,"dj").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’`]/g,"'").replace(/\s+/g," ").trimStart();

// Page footers such as "Strana 1 od 2", "Pagina 2 di 3", "Blad 1 van 2", "1/2".
const FOOT=/^(?:(strana|stranica|page|pagina|página|pag\.|blad)\s*\d|\d{1,3}\s*\/\s*\d{1,3}$)/i;

// Labels that appear *under* a section header (e.g. Osnivači -> Ime i prezime, Adresa).
const SUB=["naam","naziv","poslovno ime","denominazione","ragione sociale","company name","adres","bezoekadres","postadres","geboortedatum","geboorteplaats","datum in functie","functie","titel","bevoegdheid","ingeschreven onder kvk-nummer","ingeschreven onder","ingeschreven in","name","full name","address","visiting address","registered in the business register under number","registered in","residential address","nationality","date of birth","id card","id card number","passport","passport number","date of appointment","date of entry into office","title","powers","appointed on","number of shares","shares","ime i prezime","ime","prezime","adresa","jmbg","mb/jmbg/br. pasosa","jmbg/br. pasosa","datum rodjenja","datum imenovanja","uloga","udio","ovlascenja u prometu","ovlascen da djeluje","drzavljanstvo","nome","cognome","codice fiscale","nato a","nata a","paese di cittadinanza","residenza","domicilio","quota","carica","data nomina","data atto di nomina","durata in carica"];
// Of those, the ones that hold a person's or company's name.
const PRIM=["naam","name","full name","ime i prezime","ime","nome","denominazione","naziv"];

/* How each country prints its extracts, so that a line about a director is never read as a line about
   the company. Checked in December 2026 on published extracts and on the official forms.
   drop    page headers and footers to cut out; a part in (parentheses) is kept once, at the top
   split   labels that can stand in the middle of a line: each gets its own line
   firm    titles of the parts about the company itself
   people  titles of the parts about owners and directors
   text    titles of long legal text: no owner or director is read there
   other   titles of the parts about branches, licences or past changes: only what cannot be mistaken
           is read there
   num     titles that count only with their section number in front ("1 Sede")
   own     labels that mean the company, but only outside "people" and "other"
   weak    labels used only until a better one gives a value
   exact   short words that count as a label only when alone on the line or before a colon
   skip    lines that look like a known label but say something else
   noName  words that show a line is a sentence, not a name
   cut     what follows a name on the same line
   wrap    true if a long name can run over several lines
   end     the line where a list of owners starts to repeat itself
   row     reads one line of a list of owners: n = a name (or its end), d = a detail about the last
           name, end = that detail closes the entry, q = a detail about the next names,
           x = forget what came before, o = ignore the line */
const IT_CODE="(?:\\d{11}|[A-Z]{6}\\d\\d[A-Z]\\d\\d[A-Z]\\d{3}[A-Z])";
const IT_NAME=new RegExp("^(.*?)\\s*(?:(?:Codice fiscale|Fiscal code)\\s*:?\\s*"+IT_CODE+"?|"+IT_CODE+")$","i");
const READ={
italy:{
 drop:[/^.*•.*\n(?:di \d+\n)?Registro Imprese\nArchivio ufficiale della CCIAA\nDocumento n ?\..*\nestratto dal Registro Imprese.*\n(?:(?!Codice Fiscale).*\n){0,5}(Codice Fiscale .*)$/gim,
  /^Registro Imprese\nArchivio ufficiale della CCIAA\nDocumento n ?\..*\nestratto dal Registro Imprese.*\n(?:(?!Codice Fiscale|.*•).*\n){0,5}(?:(Codice Fiscale .*)\n)?.*•.*(?:\n[\d ]{1,7}$)?/gim],
 firm:["Indice","Dati anagrafici","Attivita'","L'impresa in cifre","Certificazione d'impresa","Documenti consultabili","Sede","Capitale e strumenti finanziari","Informazioni patrimoniali","Scioglimento, procedure concorsuali, cancellazione","Aggiornamento impresa","Short profile","Economic activity","The company in figures","Company identification","Assets and financial information"],
 text:["Informazioni da statuto/atto costitutivo","Informazioni da patti sociali","Informazioni costitutive"],
 people:["Soci e titolari di diritti su azioni e quote","Soci e titolari di cariche o qualifiche","Amministratori","Elenco amministratori","Sindaci, membri organi di controllo","Elenco sindaci, membri degli organi di controllo","Titolari di altre cariche o qualifiche","Titolari di cariche o qualifiche","Shareholders and holders of other forms of rights to shares","Governance structure","Company officials","Organi amministrativi in carica","Forma amministrativa adottata","Organi di controllo"],
 other:["Trasferimenti di quote","Trasferimenti d'azienda, fusioni, scissioni, subentri","Attività, albi ruoli e licenze","Sedi secondarie ed unita' locali","Storia delle modifiche","Allegati","Branches and other offices"],
 num:["Sede"],
 own:["Codice fiscale","C.F.","Data iscrizione","Data di iscrizione","Denominazione","Stato","Sede","Sede legale","Fiscal code","Registration date","Registered address"],
 exact:["Soci","Soci e titolari","Sede","Stato","Capitale","Amministratori","Sindaci","Revisore","Shareholders"],
 weak:["VISURA ORDINARIA SOCIETA' DI CAPITALE","VISURA ORDINARIA SOCIETA' DI PERSONE","VISURA STORICA SOCIETA' DI CAPITALE","VISURA STORICA SOCIETA' DI PERSONE","FASCICOLO SOCIETA' DI CAPITALE","FASCICOLO STORICO SOCIETA' DI CAPITALE","COMPANY REGISTRATION REPORT"],
 skip:["Capitale sociale Capitale sociale dichiarato","Denominazione del soggetto alla data","Consiglio di amministrazione Numero","Consiglio di amministrazione (in carica)","Amministratore unico Numero","Amministratore unico (in carica)"],
 noName:/\b(?:ha|hanno|avra'|avranno|puo'|possono|potra'|potranno|spetta|spettano|viene|sono|della|delle|dell'|dello|degli|alla|allo|nel|nella|con|per|che|signor|signora|poteri|numero)(?:\s|$)|^•/i,
 cut:/\s*(?:Rappresentante dell'?\s*impresa|Nat[oa] a\b|Codice fiscale\b|Fiscal code\b).*$/i,
 wrap:true,end:/^Elenco dei soci/i,
 row(s){let m;
  if(m=/^Rights Holder\s*:?\s*(.*)$/i.exec(s))return m[1]?{n:m[1]}:{x:1};
  if(m=IT_NAME.exec(s))return{n:m[1]};
  if(m=/^(?:Tipo di diritto|Type of rights):\s*(.+)$/i.exec(s))return{d:m[1],end:1};
  if(m=/^[\d.,]+(?: [\d.,]+)?(?: ([\d.,]+ ?%))? (?!Euro)(\p{L}[\p{L}' ]*)$/u.exec(s))return{d:m[1]?m[1]+" "+m[2]:s,end:1};
  if(m=/(?:Quota di nominali|pari a nominali|Nominal shares):\s*(.+)$/i.exec(s))return{q:m[1]};
  if(/^(?:Di cui versati|Domicilio del titolare|comune$|Socio\b.*Tipo diritto|Currency|\(\d\)$)|\bCAP \d{5}/i.test(s))return{x:1}}},
mexico:{
 drop:[/^Registro P[úu]blico de(?:\n| )Comercio\n.*\n.*\((FME: ?[\w-]+)\).*(?:\nN[úu]mero [ÚU]nico de Documento$)?/gim],
 firm:["Antecedentes registrales","Sociedad mercantil","Datos de inscripción","Pago","Sección de archivo"],
 people:["Suscritas como sigue","A cargo de","Se nombró apoderado(s) a","Órgano de vigilancia conformado por","Domicilio de los socios o accionistas"],
 own:["Domicilio","Denominación","Razón social","RFC","Nacionalidad","Duración"],
 exact:["Sociedad","Modalidad","Objeto","Notario público","Fedatario"],
 skip:["Modalidad del capital variable","Domicilio de los socios"],
 sub:["nombre","nombre o razon social","denominacion","domicilio","nacionalidad","rfc","curp","acciones","numero de acciones","fecha de nacimiento","cargo"],
 prim:["nombre","nombre o razon social","denominacion"],
 cut:/\s+(?:PLEITOS|PODER|ACTOS DE|[A-ZÑ&]{3,4}\d{6}\w*)\b.*$/,
 wrap:true,
 row(s){let m;
  if(/[a-zà-ú]/.test(s)&&/^(?:(?:Nombre|Denominaci[oó]n|Social|Raz[oó]n|Primer|Segundo|Apellido|Nacionalidad|CURP|RFC|Fecha|Acciones|Partes|Sociales|Serie|Valor|Total|Domicilio|nacimiento)\b|nac\.|const\.|No\.)/i.test(s)&&!/:/.test(s))return{o:1};
  if(m=/^(.*?)\s*\b(\d[\d,]*(?: \S+){0,2}? \$?[\d,]+\.\d\d)$/.exec(s))return{n:m[1],d:m[2]};
  if(/^(?:PLEITOS|COBRANZAS|PARA ACTOS|ACTOS DE|ADMINISTRACI[OÓ]N|DOMINIO|Y )/.test(s))return{o:1}}},
montenegro:{
 split:/[ \t]+(?=(?:Datum registracije|Datum promjene podataka|Datum promjene Statuta|PIB) ?:)/gi,
 people:["Osnivači","Podaci o osnivačima","Lica u društvu"],
 own:["Adresa","Naziv","PIB","Matični broj","Registarski broj"],
 weak:["Društvo sa ograničenom odgovornošću","Akcionarsko društvo"],
 exact:["Adresa","Kapital","Oblik","Status","Članovi"],
 skip:["Adresa glavnog mjesta poslovanja","Adresa za prijem službene pošte","Adresa za prijem pošte","Datum promjene Statuta","Oblik obavljanja"],
 row(s){let m;
  if(m=/^(?:Uloga|Udio) ?:?\s*(.+?)(?:\s+Adresa ?:.*)?$/i.exec(s))return /^osniva/i.test(norm(m[1]))?{o:1}:{d:m[1]};
  if(m=/^(\p{L}.*?)\s+[A-Z]{0,3}\d{6,}\S*(?:\s+(\p{L}.*))?$/u.exec(s))return{n:m[1],d:m[2]}}},
netherlands:{
 weak:["Datum akte van oprichting","Date of deed of incorporation"],
 drop:[/^Dit uittreksel is gewaarmerkt.*(?:\n.*){0,6}?blijft\.?$/gim,
  /^Uittreksel Handelsregister\nKamer van Koophandel.*\n(KvK-nummer:? ?\d{8})\nPagina \d.*$/gim,
  /^Business Register extract\nNetherlands Chamber of Commerce.*\n(CCI number:? ?\d{8})\nPage \d.*$/gim,
  /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/gm]}};

const LEAD=/^\d{1,2}(?:\.\d{1,2})*\.?\s+(?=\p{L})/u;// the number of a section: "4 Soci e titolari…"
const LABEL=/^[^:]{2,45}:(?:\s|$)/;                  // looks like the label of a field we do not know
const TAIL=/^(?:S\. ?[RPNA]\. ?[LASC]\.|S\.?R\.?L\.?|S\.?P\.?A\.?|(?:S\.A\. |S\. DE R\.L\. )?DE C\.V\.|[BN]\.V\.|IN LIQUIDAZIONE)$/i; // the end of a company name on a line of its own

/* Find the known fields in pasted text.
   t: the pasted text. P: the page's fields, [{k:[labels], name, ex, w, p, ok, lines, more, stop}].
   p: 1 marks a field that lists people or companies (owners, directors), so names and addresses may
   sit under it. ok: what a value must look like. lines: how many lines a value under its label can
   take. more: how many lines a value next to its label can run on. stop: where such a value ends.
   opt: one country from READ, or {}.
   Each field is returned once. For a field about the company, the first value counts. For people, all names are listed.
   Returns {out:[{i: index in P, l: label as pasted, v: value found}], total: number of non-empty lines}. */
function parseText(t,P,opt){
 opt=opt||{};
 const tidy=s=>s.split(/\r?\n/).map(x=>x.replace(/[\u00a0\t]+/g," ").replace(/[\u00ad\ufffe\ufeff\u200b]/g,"").replace(/ {2,}/g," ").trim()).filter(Boolean);
 let text=tidy(t).join("\n");const total=text?text.split("\n").length:0,kept=[];
 for(const r of opt.drop||[])text=text.replace(r,(...a)=>{const k=a[1];if(typeof k==="string"&&!kept.includes(k))kept.push(k);return ""});
 if(opt.split)text=text.replace(opt.split,"\n");
 const lines=tidy(kept.concat(text).join("\n")).filter(x=>!FOOT.test(x));

 const set=a=>new Set((a||[]).map(norm)),exact=set(opt.exact),own=set(opt.own),weak=set(opt.weak),num=set(opt.num);
 const keys=[];P.forEach((p,i)=>p.k.forEach(k=>keys.push({i,k:norm(k)})));(opt.skip||[]).forEach(k=>keys.push({i:-1,k:norm(k)}));
 keys.sort((a,b)=>b.k.length-a.k.length);
 const sub=(opt.sub||[]).concat(SUB).map(norm).sort((a,b)=>b.length-a.length),prim=set((opt.prim||[]).concat(PRIM));
 const titles=new Map();for(const z of ["firm","text","people","other"])for(const h of opt[z]||[])titles.set(norm(h),z);

 const starts=(n,k,alone)=>n.startsWith(k)&&(n.length===k.length||(alone?/^\s*[:–—-]/:/^[\s:.\-–—|(\/]/).test(n.slice(k.length)));
 const match=s=>{const n=norm(s);for(const x of keys)if(starts(n,x.k,exact.has(x.k)))return x;return null};
 const subOf=s=>{const n=norm(s);for(const k of sub)if(starts(n,k))return k;return null};
 const cut=(s,kl)=>{for(let p=1;p<=s.length;p++)if(norm(s.slice(0,p)).length>=kl)return p;return s.length};
 const lab=(s,kl)=>s.slice(0,cut(s,kl)).trim(),val=(s,kl)=>s.slice(cut(s,kl)).replace(/^[\s:.\-–—|\/]+/,"");
 const join=(j,n)=>lines.slice(j,j+n).join(" ").replace(LEAD,"");
 // The known label at line j. In a narrow column a label runs over two or three lines
 // ("Codice fiscale e n.iscr. al" / "Registro Imprese"): n says how many lines it takes.
 const at=j=>{let best=null;
  for(let n=1;n<=3&&j+n<=lines.length;n++){const s=join(j,n),x=match(s);
   if(x&&(n===1||x.k.length>norm(join(j,n-1)).length)&&(!best||x.k.length>best.x.k.length))best={x,n,l:lab(s,x.k.length),v:val(s,x.k.length)}}
  return best};
 const title=j=>{for(let n=3;n;n--){if(j+n>lines.length)continue;
   const s=norm(join(j,n)).replace(/\s*:$/,""),z=titles.get(s);
   if(z&&(LEAD.test(lines[j])||!num.has(s)))return{z,n}}
  return null};

 const got=new Map(),name=s=>opt.cut?s.replace(opt.cut,"").trim():s.trim();
 let zone="firm";

 // The people or companies under a label. first: what stands on the label's own line.
 // list: the label is a section title, so read on until the next title.
 function people(j,first,list){
  const recs=[],row=opt.row||(()=>null);let buf=[],q="";
  const add=(n,...d)=>{n=name(n);if(n)recs.push({n,d:d.filter(Boolean)});buf=[]};
  if(first)add(first);
  for(let raw=j-1;j<lines.length;j++){const s=lines[j];
   if(title(j)||(recs.length&&opt.end&&opt.end.test(s)))break;
   const a=at(j),r=row(s),k=subOf(s);
   if(r){
    if(r.x)buf=[];
    else if(r.q){q=r.q;buf=[]}
    else if("n" in r){if(list)add((opt.wrap?buf:[]).concat(r.n).join(" "),q,r.d);else if(recs.length)break}
    else if(r.d){
     // A detail with no name before it: say so, never give it to the owner above.
     if(r.end&&list&&(!recs.length||recs[recs.length-1].end))recs.push({n:"[name missing]",d:[]});
     const o=recs[recs.length-1];if(o){o.d.push(r.d);o.end=r.end}buf=[]}
    continue}
   // "Adresa sjedišta" is a field of its own, not the "Adresa" of the people listed above it.
   if(k&&!(a&&a.x.k.length>k.length)){const v=val(s,k.length);if(v&&prim.has(k))add(v);continue}
   if(a&&(a.x.i<0||own.has(a.x.k))){j+=a.n-1;buf=[];continue}
   if(a)break;
   if(recs.length&&TAIL.test(s)&&raw===j-1&&!recs[recs.length-1].d.length){recs[recs.length-1].n+=" "+s;raw=j;continue}
   if(LABEL.test(s)){if(!list)break;buf=[];continue}
   if(list){buf.push(s);continue}
   // Without a title we only trust the lines right under the label, three at most.
   if(raw!==j-1||recs.length>2||first)break;
   raw=j;add(s)}
  if(!recs.length)for(const s of buf.slice(0,opt.row?12:3))add(s);
  return{recs,j}}

 for(let j=0;j<lines.length;){
  const h=title(j),a=at(j);
  if(h)zone=h.z;
  const p=a&&P[a.x.i];
  // Nothing known here, or a label that belongs to someone else in this part of the extract.
  // In capitals inside a long text, a role such as "PRESIDENTE DEL CONSIGLIO" is part of a sentence.
  const shout=a&&!a.v&&!h&&zone!=="firm"&&a.l===a.l.toUpperCase();
  if(!p||(p.p&&shout)||((zone==="people"||zone==="other")&&own.has(a.x.k))||((zone==="text"||zone==="other")&&p.p&&!h)||(h&&!p.p)){j+=h?h.n:a&&!p?a.n:1;continue}
  let next=j+a.n;
  if(p.p){
   // "Soci 34" says how many owners there are, not who they are.
   if(/^\d+$/.test(a.v||lines[next]||"")){j=next;continue}
   if(a.v&&opt.noName&&opt.noName.test(a.v)){j=next;continue}
   const r=people(next,a.v,Boolean(h));j=Math.max(next,r.j);
   const o=got.get(a.x.i)||{first:a.l,l:[],n:new Map()};got.set(a.x.i,o);
   for(const x of r.recs){if(opt.noName&&!h&&opt.noName.test(x.n))continue;
    const key=norm([x.n,h?"":a.l,...x.d].join("|"));if(!o.n.has(key))o.n.set(key,{...x,l:h?"":a.l});
    if(!o.l.some(l=>norm(l)===norm(a.l)))o.l.push(a.l)}
   continue}
  const parts=a.v?[a.v]:[],max=a.v?1+(p.more||0):p.lines||1;
  while(parts.length<max&&next<lines.length&&!title(next)&&!at(next)&&!(p.stop&&p.stop.test(lines[next]))&&!LABEL.test(lines[next]))parts.push(lines[next++]);
  const v=parts.join(" ");
  if(v&&p.ok&&!p.ok.test(v)){j+=a.n;continue}
  const o=got.get(a.x.i);
  if(!o||(v&&(!o.v||(o.weak&&!weak.has(a.x.k)))))got.set(a.x.i,{l:a.l,v,weak:weak.has(a.x.k)});
  j=next}

 const show=(o,many)=>[...o.n.values()].map(x=>{const d=many&&x.l?[x.l,...x.d]:x.d;return x.n+(d.length?" ("+d.join(", ")+")":"")}).join("; ");
 return{out:[...got].map(([i,o])=>o.n?{i,l:o.l.join(", ")||o.first,v:show(o,o.l.length>1)}:{i,l:o.l,v:o.v}),total}}

/* Fill "[month year]" in a wording from the pasted date (day first, as in all four countries).
   Anything else in [brackets] stays a blank for the reporter: we never guess a name or an amount.
   A second date in (parentheses), such as the Dutch "datum registratie", does not count.
   No date, two different dates or an impossible date: the blank stays too. */
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
function wording(w,v){
 const ds=new Set();
 for(const m of String(v||"").replace(/\([^)]*\)/g," ").matchAll(/(?<!\d)(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{4})(?!\d)/g)){
  const d=+m[1],mo=+m[2],y=+m[3],t=new Date(Date.UTC(y,mo-1,d));
  if(t.getUTCMonth()!==mo-1||t.getUTCDate()!==d)return w;
  ds.add(MONTHS[mo-1]+" "+y)}
 return ds.size===1?w.split("[month year]").join([...ds][0]):w}

const api={CYR,norm,FOOT,SUB,PRIM,READ,parseText,wording};
root.PTA=Object.assign(root.PTA||{},api);
if(typeof module==="object"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
