// The Cloudflare builds publish each site's index.html and nothing else, and answer every unknown address with the front page.
// This serves the files that sit beside each index.html (og.jpg, robots.txt, sitemap.xml, icons, everything in travel/assets), and gives an unknown address a real 404.
// Pages inside a site's folder are listed below: a new one needs a line here and one in sitemap.xml.
// Both sites build from this folder, so the host says which one is being asked for. The front pages pass straight through.
import { onRequest as front } from 'assets:../andreative';
import { onRequest as travel } from 'assets:../travel';
import { onRequest as andrew } from 'assets:../andrewsu';

const PAGES = ['/about/', '/travel/thirteen-hours/'];

export async function onRequest(context) {
  const { request, env, next } = context, url = new URL(request.url), path = url.pathname;
  if (path === '/' || (request.method !== 'GET' && request.method !== 'HEAD')) return next();
  const his = url.hostname.startsWith('andrewsu.') || url.hostname.endsWith('.andrewsu.pages.dev');
  const from = (folder, functionPath, name) => folder({ env, functionPath, request: new Request(new URL(functionPath + name, url), { method: request.method }) });
  const open = p => his ? from(andrew, '', p) : p.startsWith('/travel/') ? from(travel, '/travel', p.slice(7)) : from(front, '', p);
  const inner = !his && PAGES.find(p => path === p || path + '/' === p || path === p + 'index.html');
  if (inner && path !== inner) return Response.redirect(new URL(inner + url.search, url), 301);
  if (inner) try {
    const file = await open(path);
    if (file.ok) return file;
  } catch {}
  // The repo's own copy comes first: Cloudflare can hold on to one from an older deployment for days.
  if (/\.(jpg|png|ico|txt|xml|webp|woff2|css|js)$/.test(path)) try {
    const file = await open(path);
    if (file.ok && !/^text\/html/.test(file.headers.get('content-type') || '')) {
      if (!path.startsWith('/travel/assets/')) return file;
      const kept = new Response(file.body, file); // these are never changed under the same name
      kept.headers.set('cache-control', 'public, max-age=31536000, immutable');
      return kept;
    }
  } catch {}
  const page = await next();
  if (page.status !== 200 || !/^text\/html/.test(page.headers.get('content-type') || '')) return page;
  try {
    // The front page under another address is Cloudflare's stand-in for "not found".
    const home = await env.ASSETS.fetch(new Request(new URL('/', url), { method: 'HEAD' }));
    if (!home.headers.get('etag') || page.headers.get('etag') !== home.headers.get('etag')) return page;
    const lost = await from(his ? andrew : front, '', '/404');
    return new Response(lost.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch { return page }
}
