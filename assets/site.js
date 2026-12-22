/* Paper Trail Abroad: shared script for every page. Load in <head>.
   On phones, tables with class "stack" turn into cards; each cell needs its column name
   in data-l. This fills it in, also for rows drawn later by a page's script. */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});

/* Phones: the Menu button opens and closes the site links. Without JavaScript the links just show. */
document.documentElement.classList.add('js');
document.addEventListener('click',e=>{const b=e.target.closest('.menu');if(b)b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'))});

/* Copy text, and say whether it worked in the given element. */
window.PTA_copy=async(text,out)=>{let ok=true;try{await navigator.clipboard.writeText(text)}catch(e){ok=false}
 out.textContent=ok?'Copied.':'Copy did not work. Select the text and copy it by hand.'};

/* Checklists: ticks are kept in this browser only. */
window.PTA_ticks=(box,key)=>{let on=[];const k='pta-ticks-'+key;try{on=JSON.parse(localStorage.getItem(k))||[]}catch(e){}
 const b=[...box.querySelectorAll('input[type=checkbox]')];b.forEach((x,i)=>{x.checked=on.includes(i)});
 box.onchange=()=>{try{localStorage.setItem(k,JSON.stringify(b.flatMap((x,i)=>x.checked?[i]:[])))}catch(e){}}};
addEventListener('DOMContentLoaded',()=>{for(const u of document.querySelectorAll('[data-ticks]'))PTA_ticks(u,u.dataset.ticks)});

/* "Did this page help?" counts a tap in GoatCounter: the page name and yes or no, nothing else. */
document.addEventListener('click',e=>{const b=e.target.closest('[data-help] button');if(!b)return;const box=b.closest('[data-help]'),out=box.querySelector('[role=status]');
 if(!window.goatcounter||!goatcounter.count){out.textContent='Your answer could not be counted. You can write to us from the About page.';return}
 goatcounter.count({path:'helped-'+b.dataset.v+location.pathname.replace(/[^a-z-]+/g,'-'),title:'Did this page help?',event:true});
 for(const x of box.querySelectorAll('button'))x.hidden=true;out.textContent='Thank you.'});

/* Print everything: open the folded parts first, close them again after. */
let opened=[];addEventListener('beforeprint',()=>{opened=[...document.querySelectorAll('details:not([open])')];for(const d of opened)d.open=true});
addEventListener('afterprint',()=>{for(const d of opened)d.open=false});
document.addEventListener('click',e=>{if(e.target.closest('#print'))print()});
