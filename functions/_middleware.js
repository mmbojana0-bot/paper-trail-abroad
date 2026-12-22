/* The live site is paused: every address shows "Back soon". All pages stay in this repository.
   To bring the site back, delete this file (functions/_middleware.js) and push to main.
   Preview addresses (<branch>.paper-trail-abroad.pages.dev) are not paused.
   Status 503 + Retry-After tells search engines that the pause is temporary. */
const PAUSED = ["papertrail.bojanamitrovic.com", "www.papertrail.bojanamitrovic.com", "paper-trail-abroad.pages.dev"];
const OPEN = ["/robots.txt", "/favicon.svg", "/apple-touch-icon.png"];

const PAGE = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Back soon | Paper Trail Abroad</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#17223b;color:#fff;font:18px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}main{max-width:34rem;padding:2rem}h1{font-size:2.4rem;line-height:1.15;margin:0 0 1rem}p{margin:0 0 1rem;color:#d5dbea}a{color:#ff9c91}</style></head>
<body><main><p>Paper Trail Abroad</p><h1>Back soon</h1>
<p>This free guide to public records abroad is being updated. It will be back in a few days.</p>
<p>Questions? Write to <a href="mailto:kontakt@bojanamitrovic.com">kontakt@bojanamitrovic.com</a>.</p></main></body></html>`;

export function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (!PAUSED.includes(url.hostname) || OPEN.includes(url.pathname)) return next();
  return new Response(request.method === "HEAD" ? null : PAGE, {
    status: 503,
    headers: { "content-type": "text/html; charset=utf-8", "retry-after": "86400", "cache-control": "no-store" }
  });
}
