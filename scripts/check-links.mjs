// Opens every outside link on the site and reports the ones that no longer work.
// Run it with: node scripts/check-links.mjs   (add a file name to also save the report there)
// GitHub runs it every Monday: see .github/workflows/link-check.yml
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),"..");

// Official sites that turn away automatic visitors or visitors from some countries.
// A refusal or no answer from them is normal. A "page not found" is still reported as broken.
const KNOWN_TO_REFUSE=[
 "www.italgiure.giustizia.it", // Italy: Supreme Court rulings
 "ekatastar.me", // Montenegro: property
 "sudovi.me", // Montenegro: courts
 "uitspraken.rechtspraak.nl", // The Netherlands: court rulings
 "gijn.org",
 "www.gsxt.gov.cn", // China: companies
 "egrul.nalog.ru", // Russia: companies
 "efiling.drcor.mcit.gov.cy" // Cyprus: companies
];

// Technical addresses in the page code, and our own sites: Cloudflare refuses automatic visitors there.
// Links between our own pages are checked in the files instead: see missingPages.
const SKIP=/^https:\/\/(([\w-]+\.)?bojanamitrovic\.com|fonts\.(googleapis|gstatic)\.com|papertrail-bm\.goatcounter\.com|github\.com\/[^/]+\/[^/]+\/issues\/new)/;

export function linksIn(html){
 const found=html.match(/https?:\/\/[^\s"'<>)\\]+/g)||[];
 return [...new Set(found.map(u=>u.replace(/&amp;/g,"&").replace(/#.*$/,"").replace(/[.,;:”]+$/,"")))].filter(u=>!SKIP.test(u));
}

// Links between our own pages that point to a page or a section that does not exist.
export function missingPages(pages,exists){
 const bad=[];
 for(const [f,html] of Object.entries(pages))
  for(const [,href] of html.matchAll(/href="([^"$]+)"/g)){
   if(/^([a-z]+:|\/\/)/i.test(href))continue;
   const [,file,hash]=/^\/?([^?#]*)(?:\?[^#]*)?#?(.*)$/.exec(href);
   const to=file||(href.startsWith("/")?"index.html":f);
   if(!exists(to))bad.push(`${href} in ${f}`);
   else if(hash&&pages[to]&&!/^(rec|lead)-/.test(hash)&&!pages[to].includes(`id="${hash}"`))bad.push(`${href} in ${f}`);
  }
 return [...new Set(bad)];
}

// ok: it opened. broken: the page or the whole site is gone. unsure: a person has to look.
export function judge({status,code}){
 if(status>=200&&status<400)return "ok";
 if(status===404||status===410)return "broken";
 if(code==="ENOTFOUND")return "broken";
 return "unsure";
}

async function open(url){
 try{
  const r=await fetch(url,{redirect:"follow",signal:AbortSignal.timeout(30000),headers:{
   "user-agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
   "accept":"text/html,*/*;q=0.8","accept-language":"en-US,en;q=0.9"}});
  await r.body?.cancel();
  return {status:r.status};
 }catch(e){return {code:e.cause?.code||e.name,status:0}}
}

async function check(url){
 let r;
 for(let i=0;i<3;i++){
  if(i)await new Promise(ok=>setTimeout(ok,5000*i));
  r=await open(url);
  if(judge(r)==="ok")break;
 }
 return {url,...r,verdict:judge(r)};
}

function report(results,where,missing){
 const line=r=>`- ${r.url}\n  - Answer: ${r.status||r.code}. On: ${where.get(r.url).join(", ")}`;
 const known=r=>KNOWN_TO_REFUSE.includes(new URL(r.url).hostname);
 const broken=results.filter(r=>r.verdict==="broken");
 const look=results.filter(r=>r.verdict==="unsure"&&!known(r));
 const usual=results.filter(r=>r.verdict==="unsure"&&known(r));
 const part=(title,text,list)=>list.length?`\n## ${title} (${list.length})\n${text}\n\n${list.map(line).join("\n")}\n`:"";
 const md=`Checked ${results.length} links on ${new Date().toISOString().slice(0,10)}. ${results.filter(r=>r.verdict==="ok").length} opened.\n`
  +(missing.length?`\n## Broken links between our own pages (${missing.length})\n${missing.map(m=>`- ${m}`).join("\n")}\n`:"")
  +part("Broken","The page or the site is gone. Find the new address on the institution's website and change it.",broken)
  +part("Open these by hand","The site did not let the automatic check in. It may still work in your browser.",look)
  +part("Refused, as usual","These sites always turn away automatic visitors. Check them by hand twice a year.",usual);
 return {md,problems:missing.length+broken.length+look.length};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const where=new Map();
 const pages=Object.fromEntries(fs.readdirSync(ROOT).filter(f=>f.endsWith(".html")).map(f=>[f,fs.readFileSync(path.join(ROOT,f),"utf8")]));
 for(const [f,html] of Object.entries(pages))
  for(const u of linksIn(html))where.set(u,[...(where.get(u)||[]),f]);
 const results=await Promise.all([...where.keys()].map(check));
 const {md,problems}=report(results,where,missingPages(pages,p=>fs.existsSync(path.join(ROOT,p))));
 console.log(md);
 if(process.argv[2])fs.writeFileSync(process.argv[2],md);
 if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,`problems=${problems}\n`);
}
