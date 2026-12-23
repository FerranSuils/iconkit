// Página de inicio del CDN (dist/index.html): catálogo con buscador + guía de
// import por tecnología. Renderiza los primeros iconos como SVG inline (cero CSS
// bloqueante) y carga el catálogo completo bajo demanda desde catalog.json.
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';
import { ROOT } from '../lib/registry.js';
import { identifiersFor } from './figma.js';

const DIST = path.join(ROOT, 'dist');
const INITIAL_COUNT = 80;

function inlineSvg(outline, cls = 'ik-svg') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${outline}</svg>`;
}

export function genLanding({ icons, ids }) {
  const p = config.prefix;
  const cdn = config.cdnBase;
  const v = config.version;

  // Catálogo compacto para carga bajo demanda (búsqueda / paginación).
  const catalog = ids.map((id) => {
    const kw = [...new Set([...(icons[id].keywords || []), ...(icons[id].aliases || [])])].join(' ');
    return [id, kw, icons[id].outline];
  });
  fs.writeFileSync(path.join(DIST, 'catalog.json'), JSON.stringify(catalog));

  const initialIds = ids.slice(0, INITIAL_COUNT);
  const cards = initialIds.map((id) =>
    `<button type="button" class="c" data-n="${id}" title="${id}">` +
    `${inlineSvg(icons[id].outline)}<span>${id}</span></button>`
  ).join('');

  const ex = identifiersFor('home');
  const techRows = [
    ['HTML / CSS', `&lt;link rel="stylesheet" href="${cdn}/css/${config.brand.toLowerCase()}.css"&gt;\n${ex.css.replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n&lt;i class="${p} ${p}-home-solid"&gt;&lt;/i&gt;`],
    ['Web Component', `&lt;script type="module" src="${cdn}/web-component/${config.brand.toLowerCase()}.js"&gt;&lt;/script&gt;\n${ex.webComponent.replace(/</g, '&lt;').replace(/>/g, '&gt;')}`],
    ['React', `npm install @ferran_suils/iconkit\nimport { Home } from '@ferran_suils/iconkit/react';\n&lt;Home color="#e05b4c" /&gt;`],
    ['Vue 3', `npm install @ferran_suils/iconkit\nimport { Home } from '@ferran_suils/iconkit/vue';\n&lt;Home :size="24" /&gt;`],
    ['Angular', `npm install @ferran_suils/iconkit\n// &lt;${p}-icon name="home" mode="solid"&gt;&lt;/${p}-icon&gt;`],
    ['Svelte', `npm install @ferran_suils/iconkit\nimport Icon from '@ferran_suils/iconkit/svelte';\n&lt;Icon name="home" mode="solid" /&gt;`],
    ['Flutter', `flutter pub add iconkit\nIconKitIcon(IconKit.home, mode: IconKitMode.solid, color: Colors.red)`],
    ['Kotlin / Android', `# copia ${cdn}/kotlin/res/drawable/*.xml\nIcon(painterResource(R.drawable.${p}_home), null)`],
    ['SwiftUI', `# añade ${cdn}/swift/IconKit.xcassets + IconKit.swift\nIconKitIcon(.home).foregroundColor(.red)`],
    ['Python', `pip install iconkit\nimport iconkit\niconkit.svg("home", mode="solid", color="#e05b4c")`],
    ['PHP', `require '${cdn.replace('https://', '')}/php/IconKit.php';\necho IconKit::svg('home', ['mode'=&gt;'solid']);`],
    ['C# / .NET / Blazor', `dotnet add package IconKit\nIconKit.Svg("home", mode:"solid");  // Blazor: &lt;IkIcon Name="home" /&gt;`],
    ['C / C++ / Rust / Go / cualquiera', `// descarga y parsea ${cdn}/manifest.json\n// trae outline/solid (SVG) y paths (datos de path puro) por icono`],
  ].map(([t, code]) => `<div class="tech"><h3>${t}</h3><pre>${code}</pre></div>`).join('');

  // Paquetes publicados: badges compactos (header) + tarjetas con comando de instalación.
  const pkgs = config.packages || [];
  const pkgBadges = pkgs.map((pk) =>
    `<a class="pkg-badge" href="${pk.url}" target="_blank" rel="noopener noreferrer">` +
    `${inlineSvg(icons[pk.icon].outline, 'ik-svg pkg-ico')}${pk.registry}</a>`
  ).join('');
  const pkgCards = pkgs.map((pk) =>
    `<a class="pkg" href="${pk.url}" target="_blank" rel="noopener noreferrer" title="Ver ${pk.id} en ${pk.registry}">` +
    `<div class="pkg-h">${inlineSvg(icons[pk.icon].outline, 'ik-svg pkg-ico')}<span class="pkg-r">${pk.registry}</span><span class="pkg-id">${pk.id}</span></div>` +
    `<code class="pkg-cmd">${pk.install}</code>` +
    `<div class="pkg-t">${pk.techs}</div><span class="pkg-link">Ver en ${pk.registry} →</span></a>`
  ).join('');

  const desc = `${config.brand}: ${ids.length} iconos vectoriales para web, Flutter, Kotlin, Swift, React, Vue, Angular, Python, PHP, .NET y más. currentColor, cualquier tamaño, outline/solid.`;

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${config.brand} — ${ids.length} iconos universales</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#0a1512">
<link rel="canonical" href="${cdn}/">
<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png?c=${v}">
<link rel="icon" type="image/png" sizes="48x48" href="favicon-48.png?c=${v}">
<link rel="apple-touch-icon" href="apple-touch-icon.png?c=${v}">
<meta property="og:type" content="website">
<meta property="og:title" content="${config.brand} — ${ids.length} iconos universales">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${cdn}/iconkit-logo.png?c=${v}">
<meta property="og:url" content="${cdn}/">
<meta name="twitter:card" content="summary_large_image">
<style>
:root{--bg:#0a1512;--sf:#11211b;--cd:#16211d;--jade:#3ee6a0;--gold:#e0a83f;--tx:#e8f0ec;--dim:#9fb8ac}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.5 system-ui,sans-serif}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ik-svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:inline-block;flex-shrink:0}
header{padding:40px 24px 20px;text-align:center;background:radial-gradient(circle at top,#11211b,#0a1512)}
h1{margin:0;font-size:34px;color:var(--jade);display:inline-flex;align-items:center;gap:12px}
h1 picture{display:inline-flex}
h1 img.logo{display:block;width:48px;height:48px;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,.35)}
.sub{color:var(--dim);margin:8px 0 0}.links{margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.links a{color:#0a1512;background:var(--gold);padding:8px 16px;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px}
.links a.ghost{background:transparent;color:var(--jade);border:1px solid var(--jade)}
main{max-width:1080px;margin:0 auto;padding:20px}
.search{width:100%;padding:14px 16px;font-size:16px;background:var(--cd);border:1px solid #2a3a33;border-radius:12px;color:var(--tx);margin:10px 0 6px}
.search::placeholder{color:var(--dim)}
.count{color:var(--dim);font-size:13px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
.c{background:var(--cd);border:1px solid transparent;border-radius:12px;padding:14px 6px;color:var(--tx);cursor:pointer;text-align:center;transition:.12s;content-visibility:auto;contain-intrinsic-size:92px 78px}
.c:hover,.c:focus-visible{border-color:var(--jade);background:#1b2c25;outline:none}
.c .ik-svg{width:26px;height:26px;display:block;margin:0 auto}
.c span{display:block;font-size:10px;color:var(--dim);margin-top:8px;word-break:break-word}
.more-wrap{text-align:center;margin:18px 0 6px}
.more{background:var(--sf);color:var(--jade);border:1px solid var(--jade);padding:10px 20px;border-radius:10px;font:700 14px/1 system-ui,sans-serif;cursor:pointer;transition:.12s}
.more:hover,.more:focus-visible{background:#1b2c25;outline:none}
h2{color:var(--gold);margin:36px 0 6px;border-bottom:1px solid #2a3a33;padding-bottom:6px}
.fair{color:var(--dim);font-size:13px}
.tech{background:var(--cd);border-radius:12px;padding:14px 16px;margin:10px 0}
.tech h3{margin:0 0 8px;color:var(--jade);font-size:1em}pre{margin:0;white-space:pre-wrap;word-break:break-word;font:12px/1.5 ui-monospace,monospace;color:#cfe}
.pkgbar{margin-top:12px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.pkg-badge{display:inline-flex;align-items:center;gap:6px;background:var(--sf);border:1px solid #2a3a33;color:var(--tx);padding:6px 12px;border-radius:999px;text-decoration:none;font-size:13px;font-weight:600;transition:.12s}
.pkg-badge:hover{border-color:var(--jade);color:var(--jade)}
.pkg-badge .pkg-ico{width:16px;height:16px;color:var(--jade)}
.pkgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin-top:8px}
.pkg{display:flex;flex-direction:column;background:var(--cd);border:1px solid #2a3a33;border-radius:12px;padding:16px;text-decoration:none;color:var(--tx);transition:.12s}
.pkg:hover{border-color:var(--jade);background:#1b2c25;transform:translateY(-2px)}
.pkg-h{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.pkg-h .pkg-ico{width:22px;height:22px;color:var(--jade)}.pkg-r{font-weight:700;color:var(--jade);font-size:15px}
.pkg-id{color:var(--dim);font-size:11px;margin-left:auto;word-break:break-all;text-align:right}
.pkg-cmd{display:block;background:var(--bg);border:1px solid #223029;border-radius:8px;padding:8px 10px;font:12px/1.4 ui-monospace,monospace;color:#cfe;word-break:break-all}
.pkg-t{color:var(--dim);font-size:11px;margin:8px 0 8px}.pkg-link{color:var(--gold);font-size:12px;font-weight:600;margin-top:auto}
.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--jade);color:#0a1512;padding:10px 18px;border-radius:10px;font-weight:700;opacity:0;transition:.2s;pointer-events:none}
.toast.show{opacity:1}
footer{text-align:center;color:var(--dim);padding:30px;font-size:13px}
</style></head><body>
<header>
  <h1><picture><source type="image/webp" srcset="iconkit-logo-48.webp?c=${v} 1x, iconkit-logo-96.webp?c=${v} 2x"><img class="logo" src="iconkit-logo-96.png?c=${v}" alt="Logo de ${config.brand}" width="48" height="48" decoding="async" fetchpriority="high"></picture> ${config.brand}</h1>
  <p class="sub">${ids.length} iconos universales · <b>currentColor</b> · cualquier tamaño · <b>outline</b> + <b>solid</b> · una fuente, todas las tecnologías</p>
  <div class="links">
    <a href="${config.figmaUrl}" target="_blank" rel="noopener noreferrer">Ver en Figma</a>
    <a class="ghost" href="manifest.json">manifest.json</a>
    <a class="ghost" href="css/demo.html">demo CSS</a>
    <a class="ghost" href="README.md">guía completa</a>
  </div>
  <div class="pkgbar">${pkgBadges}</div>
</header>
<main>
  <label class="sr-only" for="q">Buscar icono por nombre o palabra clave</label>
  <input type="search" class="search" id="q" placeholder="Buscar icono (nombre o palabra clave)…" autocomplete="off">
  <div class="count" id="count" aria-live="polite">Mostrando ${initialIds.length} de ${ids.length} iconos</div>
  <div class="grid" id="grid">${cards}</div>
  <div class="more-wrap" id="more-wrap"><button type="button" class="more" id="more">Mostrar más iconos (${initialIds.length} / ${ids.length})</button></div>

  <h2>Instálalo desde tu gestor de paquetes</h2>
  <p class="fair">Publicado en los registros oficiales de cada ecosistema. Haz clic en una tarjeta para abrir el paquete.</p>
  <div class="pkgs">${pkgCards}</div>

  <h2>Cómo importarlo en tu proyecto</h2>
  <p class="fair">Base del CDN: <code>${cdn}</code> · haz clic en cualquier icono para copiar su nombre.</p>
  ${techRows}
</main>
<footer>${config.brand} v${config.version} · ${ids.length} iconos · MIT-friendly · alojado en ${cdn}</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>
(()=>{const TOTAL=${ids.length},INIT=${initialIds.length},PAGE=160,CAT_URL='catalog.json?c=${v}';
const grid=document.getElementById('grid'),q=document.getElementById('q'),count=document.getElementById('count'),toast=document.getElementById('toast'),moreBtn=document.getElementById('more'),moreWrap=document.getElementById('more-wrap');
let catalog=null,catPromise=null,filtered=null,shown=INIT,toastTimer=null;
function loadCatalog(){
  if(catalog)return Promise.resolve(catalog);
  if(!catPromise)catPromise=fetch(CAT_URL).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(d=>{catalog=d;return d;});
  return catPromise;
}
function makeCard(item){
  const b=document.createElement('button');b.type='button';b.className='c';b.dataset.n=item[0];b.title=item[0];
  b.innerHTML='<svg class="ik-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+item[2]+'</svg><span>'+item[0]+'</span>';
  return b;
}
function updateStatus(totalMatches,isSearch){
  count.textContent=isSearch
    ?(totalMatches+' / '+TOTAL+' iconos'+(shown<totalMatches?' (mostrando '+shown+')':''))
    :(shown<TOTAL?'Mostrando '+shown+' de '+TOTAL+' iconos':TOTAL+' / '+TOTAL+' iconos');
  if(shown<totalMatches){moreWrap.hidden=false;moreBtn.textContent='Mostrar más iconos ('+shown+' / '+totalMatches+')';}
  else{moreWrap.hidden=true;}
}
function appendBatch(list,isSearch){
  const end=Math.min(shown+PAGE,list.length),frag=document.createDocumentFragment();
  for(let i=shown;i<end;i++)frag.appendChild(makeCard(list[i]));
  grid.appendChild(frag);shown=end;updateStatus(list.length,isSearch);
}
async function applySearch(){
  const t=q.value.trim().toLowerCase();
  try{
    const list=await loadCatalog();
    filtered=t?list.filter(it=>it[0].includes(t)||it[1].includes(t)):list;
    grid.textContent='';shown=0;appendBatch(filtered,!!t);
  }catch{count.textContent='No se pudo cargar el catálogo completo.';}
}
q.addEventListener('pointerdown',()=>{loadCatalog().catch(()=>{});},{once:true});
q.addEventListener('input',applySearch);
moreBtn.addEventListener('click',async()=>{
  try{
    const list=filtered||await loadCatalog();
    appendBatch(list,!!q.value.trim());
  }catch{count.textContent='No se pudo cargar el catálogo completo.';}
});
grid.addEventListener('click',e=>{
  const b=e.target.closest('.c');if(!b)return;
  if(navigator.clipboard)navigator.clipboard.writeText(b.dataset.n).catch(()=>{});
  toast.textContent='Copiado: '+b.dataset.n;toast.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1200);
});})();
</script>
</body></html>`;
  fs.writeFileSync(path.join(DIST, 'index.html'), html);
  fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\n');

  // Assets de marca (logo + favicons): viven en brand/ (fuente) y se copian a dist/
  // en cada build, ya que dist/ se regenera por completo.
  const BRAND = path.join(ROOT, 'brand');
  for (const f of ['favicon-32.png', 'favicon-48.png', 'apple-touch-icon.png', 'iconkit-logo-48.webp', 'iconkit-logo-96.webp', 'iconkit-logo-96.png', 'iconkit-logo-256.png', 'iconkit-logo.png']) {
    const src = path.join(BRAND, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DIST, f));
    else console.warn(`  ⚠ landing: falta brand/${f} (favicon/logo no copiado)`);
  }
}
