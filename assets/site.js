/* Paper Trail Abroad: shared script for every page. Load in <head>.
   On phones, tables with class "stack" turn into cards; each cell needs its column name
   in data-l. This fills it in, also for rows drawn later by a page's script. */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
