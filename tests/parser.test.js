// Tests for the "Paste a record" parser. Run from the repository folder:  node --test
// No install needed (Node 18 or newer). The pasted texts in tests/fixtures are invented.
"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const fs=require("fs"),path=require("path"),vm=require("vm");
const ROOT=path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(ROOT,f),"utf8");

// Load a country page's own data the way the browser does: run parser.js, country.js and the
// page's inline data script, but catch the PTA.country(...) call instead of drawing the page.
function page(name){
 const noop=()=>{};
 const ctx={document:{addEventListener:noop},addEventListener:noop,location:{hash:""}};
 ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
 vm.runInContext(read("assets/parser.js"),ctx);vm.runInContext(read("assets/country.js"),ctx);
 let cfg;ctx.PTA.country=c=>{cfg=c};
 // The sample record and paste data sit on each country's "-read" page.
 const html=read(name+"-read.html");
 const m=html.match(/<script>\{\n([\s\S]*?PTA\.country\([\s\S]*?)\}<\/script>/);
 assert.ok(m,name+": inline data script not found");
 vm.runInContext("{"+m[1]+"}",ctx);
 const P=ctx.PTA.fields(cfg);
 return {cfg,P,run:t=>{const r=ctx.PTA.parseText(t,P,ctx.PTA.layout(cfg));const o={};const say={};for(const x of r.out){o[P[x.i].name]=x.v;say[P[x.i].name]=ctx.PTA.wording(P[x.i].w,x.v)}return {fields:o,say,labels:r.out.map(x=>x.l),count:r.out.length,total:r.total}}};
}
const fx=f=>fs.readFileSync(path.join(__dirname,"fixtures",f),"utf8");

const P=require("../assets/parser.js");
test("norm: Cyrillic, accents, đ and spaces",()=>{
 assert.equal(P.norm("МАТИЧНИ  БРОЈ"),"maticni broj");
 assert.equal(P.norm("Đukić"),"djukic");
 assert.equal(P.norm("  Attività’"),"attivita'");
});
test("empty paste finds nothing",()=>{
 const r=page("montenegro").run("   \n\n");assert.equal(r.total,0);assert.equal(r.count,0);
});

const CASES={
 montenegro:[
  ["SAMPLE",{"Naziv":"ЈАДРАН КОСТ ХОЛДИНГ Д.О.О.","Matični broj":"03000000","Izvršni direktor":"Petar Petrović","Sjedište":"Budva, Mediteranska bb"}],
  ["montenegro-irms-pdf.txt",{"Naziv":"JADRAN KOST HOLDING D.O.O.","Registarski broj":"5-0000000/001","PIB":"03000000","Status":"Aktivan","Osnivač":"Marko Marković (60%); Ana Anić (40%)","Ovlašćeno lice":"Petar Petrović","Sjedište":"Budva, Mediteranska bb","Posljednja promjena":"02.03.2023."}],
  ["montenegro-crps-2023.txt",{"Naziv":'"JADRAN KOST HOLDING" BUDVA',"Registarski broj":"5 - 0000000 / 005","PIB":"03000000","Datum registracije":"14.05.2019.","Posljednja promjena":"02.03.2023.","Sjedište":"MEDITERANSKA BB BUDVA","Porijeklo kapitala":"Mješoviti","Osnivač":"MARKO MARKOVIĆ (CRNA GORA, 60%); JOHN SAMPLE (SAD, 40%)","Lica u društvu":"PETAR PETROVIĆ (CRNA GORA, Izvršni direktor); ANA ANIĆ (CRNA GORA, Ovlašćeni zastupnik)"}],
  ["montenegro-crps-cyrillic.txt",{"Naziv":"ЈАДРАН КОСТ ХОЛДИНГ Д.О.О.","Matični broj":"03000000","Status":"Активан","Izvršni direktor":"Петар Петровић"}]],
 italy:[
  ["SAMPLE",{"Codice fiscale":"00000000000","Numero REA":"MI - 0000000","Amministratore unico":"ROSSI MARIO"}],
  ["italy-visura-pdf.txt",{"Denominazione":"LAGO VERDE AGRICOLA S.R.L.","Codice fiscale":"00000000000","Numero REA":"MI - 0000000","Data atto di costituzione":"12/03/2018","Stato attività":"attiva","Capitale sociale":"10.000,00","Soci":"ROSSI MARIO - quota 50%; FIDUCIARIA NORD S.P.A. - quota 50%","Amministratore unico":"ROSSI MARIO"}],
  ["italy-visura-srl.txt",{"Denominazione":"LAGO VERDE AGRICOLA S.R.L.","Codice fiscale":"00000000000","Data atto di costituzione":"12/03/2018","Data iscrizione":"20/03/2018","Procedure in corso":"liquidazione giudiziale","Stato attività":"attiva","Capitale sociale":"10.000,00","Sede legale":"MILANO (MI) VIA ESEMPIO 1 CAP 20100","Attività":"coltivazione di cereali e commercio all'ingrosso di prodotti agricoli.","Soci":"FIDUCIARIA NORD S.P.A. (5.000,00 Euro, proprieta'); ROSSI MARIO (3.000,00 Euro, usufrutto); BIANCHI ANNA (3.000,00 Euro, nuda proprieta'); CASCINA ESEMPIO DI VERDI LUCA E C. S.A.S. (2.000,00 Euro, proprieta')","Amministratore unico":"ROSSI MARIO (Presidente Consiglio Amministrazione); VERDI LUCA (Consigliere Delegato); BIANCHI ANNA (Consigliera)","Sindaci":"NERI PAOLO","Procuratore":"GALLI SARA"}],
  ["italy-visura-spa.txt",{"Denominazione":"LAGO VERDE ENERGIA S.P.A.","Data iscrizione":"17/06/2003","Soci":"COOPERATIVA AGRICOLA ESEMPIO SOCIETA' COOPERATIVA (21,53 % proprieta'); FIDUCIARIA NORD S.P.A. (6,16 % proprieta'); [name missing] (4,78 % proprieta'); ROSSI MARIO (2,39 % proprieta')","Amministratore unico":"ROSSI MARIO"}],
  ["italy-visura-snc.txt",{"Denominazione":"CASCINA ESEMPIO DI ROSSI MARIO E C. S.N.C.","Data iscrizione":"03/08/2006","Socio amministratore":"BIANCHI ANNA (Socia Amministratrice); ROSSI MARIO (Socio Amministratore)","Amministratore unico":undefined}],
  ["italy-registration-report-english.txt",{"Denominazione":"LAGO VERDE AGRICOLA S.R.L.","Codice fiscale":"00000000000","Data atto di costituzione":"12/03/2018","Data iscrizione":"20/03/2018","Soci":"FIDUCIARIA NORD S.P.A. (6.000,00, Ownership); ROSSI MARIO (4.000,00, Ownership)"}]],
 mexico:[
  ["SAMPLE",{"Folio Mercantil Electrónico":"N-2019012345","RFC":"CBA190515XX0"}],
  ["mexico-siger-boleta.txt",{"Folio Mercantil Electrónico":"N-2019012345","Denominación o razón social":"RECLUTAMIENTO LABORAL DEL NORTE, S. DE R.L. DE C.V.","RFC":"RLN200101XX0","Fecha de constitución":"01/01/2020","Accionistas":"LUIS TREVIÑO GARZA; LONE STAR STAFFING LLC","Administrador único":"LUIS TREVIÑO GARZA"}],
  ["mexico-siger-m4.txt",{"Folio Mercantil Electrónico":"000000","Denominación o razón social":"RECLUTAMIENTO LABORAL DEL NORTE, S. DE R.L. DE C.V.","Fecha de constitución":"27/02/2020","Fecha de inscripción":"02/06/2020 12:00:00","Domicilio":"MONTERREY, NUEVO LEÓN","Modalidad":"SOCIEDAD DE RESPONSABILIDAD LIMITADA","Capital social mínimo fijo":"3,000.00","Accionistas":"LUIS TREVIÑO GARZA (1 2,000.00); LONE STAR STAFFING LLC (1 1,000.00)","Administrador único":"LUIS TREVIÑO GARZA GERENTE","Apoderado":"ANA PRUEBA LÓPEZ"}]],
 netherlands:[
  ["SAMPLE",{"KVK-nummer":"00000000","Enig aandeelhouder":"Tulp Invest B.V.","Bestuurder":"Example Trust Services B.V."}],
  ["netherlands-kvk-ocr.txt",{"KVK-nummer":"00000000","RSIN":"000000000","Naam":"Polder Agri Holding B.V.","Datum oprichting":"09-02-2016","Bestuurder":"Example Trust Services B.V.","Commissaris":"P. Jansen","Gevolmachtigde":"J. de Vries"}],
  ["netherlands-kvk-english.txt",{"KVK-nummer":"00000000","Naam":"Polder Agri Holding B.V.","Datum oprichting":"09-02-2016","Enig aandeelhouder":"Tulp Invest B.V.","Bestuurder":"Example Trust Services B.V.; Sample, Jane"}]]};

for(const [c,cases] of Object.entries(CASES))for(const [file,want] of cases)
 test(`${c}: ${file}`,()=>{const p=page(c);const r=p.run(file==="SAMPLE"?p.cfg.SAMPLE:fx(file));
  for(const [k,v] of Object.entries(want))assert.equal(r.fields[k],v,`${c} ${file}: field ${k}`);
  // page footers ("Strana 1 od 2", "Pagina 2 di 3"...) are never read as a value
  for(const v of Object.values(r.fields))assert.doesNotMatch(v,/^(strana|stranica|page|pagina|blad)\s*\d/i);
  // each field is explained once, however often the extract repeats its label
  assert.equal(new Set(Object.keys(r.fields)).size,r.count)});

test("a paste from another country finds nothing",()=>{
 assert.equal(page("netherlands").run(fx("italy-visura-pdf.txt")).count,0);
 assert.equal(page("italy").run(fx("mexico-siger-boleta.txt")).count,0);
});

// The notes under a pasted record must be true for any company. They once repeated the sample's own
// facts (its owner, its date), so a real record got a false sentence next to it.
for(const c of Object.keys(CASES))test(`${c}: notes for pasted records never repeat the sample's facts`,()=>{
 const {cfg,P:fields}=page(c);
 assert.equal(cfg.PX.length,cfg.D.length,"one PX entry for each sample line");
 const months=/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b|\b(19|20)\d\d\b/;
 const sample=new Set(cfg.D.flatMap(d=>d[1].match(/\p{Lu}[\p{L}]{3,}/gu)||[]));
 for(const known of ["Besloten","Vennootschap","Financiële","Holding","Notario","Público","Mexico","Aktivan","Handelsregister"])sample.delete(known);
 for(const f of fields){const text=f.ex+" "+f.w;
  assert.doesNotMatch(text,months,`${f.name}: a date from the sample`);
  for(const w of sample)assert.ok(!text.includes(w)||(c==="italy"&&w==="Milano"),`${f.name}: "${w}" comes from the sample`);
  assert.doesNotMatch(text,/\bHere (it|the|a)\b|Another company holds|holding 100%|with 100%/,`${f.name}: speaks about one record`)}
});
test("a pasted record gets its own date, and blanks for everything else",()=>{
 const it=page("italy").run("Data atto di costituzione 07/09/2021\nCapitale sociale 50.000,00\nConsiglio di amministrazione\nBIANCHI LUCA\nSoci\nBIANCHI LUCA 60%\nVERDI ANNA 40%");
 assert.equal(it.say["Data atto di costituzione"],"“incorporated in September 2021”");
 assert.match(it.say["Soci"],/\[name\]/);assert.match(it.say["Capitale sociale"],/€\[amount\]/);
 assert.ok(it.labels.includes("Consiglio di amministrazione"),"the label is shown as pasted, not as 'sole director'");
 const me=page("montenegro").run("Osnivač: Petar Petrović, udio 50%\nDatum registracije: 01.02.2020.");
 assert.match(me.say["Osnivač"],/\[name\]/);assert.match(me.say["Datum registracije"],/February 2020/);
 const nl=page("netherlands").run("Rechtsvorm Eenmanszaak\nBestuurder Jansen, Pieter");
 assert.match(nl.say["Rechtsvorm"],/only if/);assert.match(nl.say["Bestuurder"],/its director, \[name\]/);
});
test("wording: dates that are missing, impossible or more than one stay blank",()=>{
 const w="“set up in [month year]”";
 assert.equal(P.wording(w,"09-02-2016"),"“set up in February 2016”");
 for(const v of ["","unknown","31/02/2020","13/13/2020","01/02/2020 - 05/06/2021"])assert.equal(P.wording(w,v),w,v);
});
// The layout of a full KVK extract, with invented names and numbers.
test("netherlands: 'Enig aandeelhouder sedert' is a date, not a second owner",()=>{
 const r=page("netherlands").run(fx("netherlands-kvk-full.txt"));
 assert.equal(r.fields["Enig aandeelhouder"],"Tulp Invest B.V.");
 assert.equal(r.fields["Enig aandeelhouder sedert"],"15-12-2023 (datum registratie: 15-12-2023)");
 assert.match(r.say["Enig aandeelhouder sedert"],/since December 2023/);
 assert.equal(r.fields["Bestuurder"],"Example Trust Services B.V.");
 assert.match(r.say["Statutaire zetel"],/registered seat in \[city\]/);
 const two=page("netherlands").run("Enig aandeelhouder sedert 27-08-2024 (datum registratie: 03-09-2024)");
 assert.match(two.say["Enig aandeelhouder sedert"],/since August 2024/,"the date in brackets is only when it was entered");
});
// Published extracts, December 2026: the first version of this tool read a director's dates as the
// company's ("registered in June 2016") and missed the owners. These tests keep that from coming back.
test("italy: dates, numbers and addresses of directors, auditors and branches are not the company's",()=>{
 const {run}=page("italy");
 const r=run("5 Amministratori\nConsigliere ROSSI MARIO\nCodice fiscale: RSSMRA00A00A000A\nData atto di nomina 07/07/2020\nData iscrizione: 30/06/2016\n9 Sedi secondarie ed unita' locali\nSede\nData iscrizione: 01/01/2011");
 assert.deepEqual(Object.keys(r.fields),["Amministratore unico"]);
 assert.equal(run("Data atto 07/07/2020").count,0,"the date of some act is not the date of incorporation");
});
test("italy: a count is not an owner, and legal text is not a director",()=>{
 const {run}=page("italy");
 assert.equal(run("Soci 34\nAmministratori 11").count,0);
 assert.equal(run("Soci e titolari di diritti su\nazioni e quote\n4").count,0);
 const r=run("2 Informazioni da statuto/atto costitutivo\nPRESIDENTE DEL CONSIGLIO DI AMMINISTRAZIONE\nE AI CONSIGLIERI DELEGATI, SE NOMINATI.\n5 Amministratori\nConsigliere delegato avra' tutti i poteri");
 assert.equal(r.fields["Amministratore unico"]||"","");
});
test("italy: 'attiva' alone never says the company is healthy",()=>{
 const r=page("italy").run("Procedure in corso fallimento\nStato attività attiva");
 assert.equal(r.fields["Procedure in corso"],"fallimento");
 assert.match(r.say["Stato attività"],/only if .*Procedure in corso/);
});
test("personal ID numbers and home addresses are left out of the list of names",()=>{
 const me=page("montenegro").run(fx("montenegro-crps-2023.txt")),it=page("italy").run(fx("italy-visura-srl.txt"));
 for(const v of [me.fields["Osnivač"],me.fields["Lica u društvu"]])assert.doesNotMatch(v,/\d{6}|BR\.|Adresa/);
 for(const v of [it.fields.Soci,it.fields["Amministratore unico"]])assert.doesNotMatch(v,/[A-Z]{6}\d\d|\d{11}|CAP|VIA/);
});
test("under a date, 'Domicilio' starts a new field",()=>{
 const r=page("mexico").run("Fecha de constitución\n03/11/2008\nDomicilio\nMonterrey, Nuevo León");
 assert.equal(r.fields["Fecha de constitución"],"03/11/2008");assert.equal(r.fields["Domicilio"],"Monterrey, Nuevo León");
});

// Browsers may keep old copies of files in assets/. The ?v= in each link is made from the file's
// content, so a changed file gets a new link and nobody sees a new page with an old style.
test("asset links carry the current version",()=>{
 const hash=f=>require("crypto").createHash("sha256").update(fs.readFileSync(path.join(ROOT,"assets",f))).digest("hex").slice(0,8);
 for(const page of fs.readdirSync(ROOT).filter(f=>f.endsWith(".html")))
  for(const m of read(page).matchAll(/"\/?assets\/([\w.]+)(?:\?v=(\w+))?"/g))
   assert.equal(m[2],hash(m[1]),`${page}: link assets/${m[1]} as assets/${m[1]}?v=${hash(m[1])}`);
});
