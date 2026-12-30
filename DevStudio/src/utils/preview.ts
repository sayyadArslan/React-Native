// Builds a single self-contained HTML string for the live preview by inlining the
// project's local CSS and JS files (<link rel="stylesheet" href="..."> and <script src="...">).

const dirname = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '');

function resolvePath(base: string, ref: string): string | null {
  if (/^([a-z][a-z0-9+.-]*:)?\/\//i.test(ref) || /^(data|blob|mailto|tel):/i.test(ref) || ref.startsWith('#')) {
    return null; // remote or non-file reference: leave untouched
  }
  let clean = ref.split(/[?#]/)[0];
  try { clean = decodeURIComponent(clean); } catch {}
  const joined = clean.startsWith('/') ? clean.slice(1) : [base, clean].filter(Boolean).join('/');
  const out: string[] = [];
  for (const part of joined.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return out.join('/');
}

const VIEWPORT = '<meta name="viewport" content="width=device-width, initial-scale=1.0">';

export function buildPreviewHtml(entry: string, files: Record<string, string>) {
  const base = dirname(entry);
  let html = files[entry] ?? '';

  html = html.replace(/<link\b[^>]*>/gi, (tag) => {
    if (!/rel\s*=\s*["']?stylesheet/i.test(tag)) return tag;
    const href = tag.match(/href\s*=\s*["']([^"']+)["']/i);
    if (!href) return tag;
    const p = resolvePath(base, href[1]);
    if (p === null || files[p] === undefined) return tag;
    return `<style>\n${files[p].replace(/<\/style/gi, '<\\/style')}\n</style>`;
  });

  html = html.replace(
    /<script\b([^>]*?)\bsrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
    (tag, before: string, src: string, after: string) => {
      const p = resolvePath(base, src);
      if (p === null || files[p] === undefined) return tag;
      const attrs = `${before} ${after}`.trim();
      return `<script${attrs ? ' ' + attrs : ''}>\n${files[p].replace(/<\/script/gi, '<\\/script')}\n</script>`;
    },
  );

  if (!/name\s*=\s*["']viewport["']/i.test(html)) {
    html = /<head[^>]*>/i.test(html)
      ? html.replace(/<head[^>]*>/i, (m) => `${m}${VIEWPORT}`)
      : VIEWPORT + html;
  }
  return html;
}

/** Injected before the page loads: forwards console output and errors to the app. */
export const CONSOLE_BRIDGE = `(function(){
  function send(level,args){
    try{
      var text=args.map(function(a){
        if(typeof a==='string') return a;
        try{ var s=JSON.stringify(a); return s===undefined?String(a):s; }catch(e){ return String(a); }
      }).join(' ');
      window.ReactNativeWebView.postMessage(JSON.stringify({level:level,text:text}));
    }catch(e){}
  }
  ['log','info','warn','error'].forEach(function(l){
    var o=console[l];
    console[l]=function(){ send(l,[].slice.call(arguments)); o.apply(console,arguments); };
  });
  window.addEventListener('error',function(e){ send('error',[e.message+(e.lineno?' (line '+e.lineno+')':'')]); });
  window.addEventListener('unhandledrejection',function(e){ send('error',['Unhandled promise rejection: '+((e.reason&&e.reason.message)||e.reason)]); });
})();
true;`;