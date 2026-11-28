// Genera una página HTML estática por carrera (categoría agrupada) para que Google pueda indexar
// búsquedas como "corte medicina uc". Se llama desde vite.config.ts durante el build.
import { build } from 'esbuild';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n) => n.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

async function cargarCatalogo() {
  const { outputFiles } = await build({
    entryPoints: [new URL('../src/data.ts', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')],
    bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'error',
  });
  const mod = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
  return { cat: await mod.loadCatalogo(), titulo: mod.formatoTitulo };
}

const CSS = `*{box-sizing:border-box}body{margin:0;background:#F7F8FA;color:#0F172A;font:16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:860px;margin:0 auto;padding:24px 16px 48px}a{color:#2563EB}
.volver{display:inline-flex;align-items:center;min-height:44px;font-size:14px;font-weight:600;text-decoration:none}
h1{font-size:30px;line-height:1.1;letter-spacing:-.02em;margin:8px 0 8px}.bajada{color:#64748B;font-size:14px;margin:0 0 20px}
.cta{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:999px;background:#2563EB;color:#fff;font-weight:600;font-size:14px;text-decoration:none}
ul{list-style:none;padding:0;margin:20px 0;display:grid;gap:12px}
li{background:#fff;border-radius:20px;padding:16px;box-shadow:0 1px 2px rgba(15,23,42,.04),0 8px 28px rgba(15,23,42,.06)}
.u{font-weight:600}.s{color:#64748B;font-size:13px}.fila{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:13px;color:#475569}
.corte{font-size:15px;color:#0F172A;font-weight:600}.sim{display:inline-flex;align-items:center;min-height:44px;margin-top:6px;font-size:14px;font-weight:600;text-decoration:none}
.nota{color:#64748B;font-size:12px;margin-top:24px}.lista a{display:flex;justify-content:space-between;min-height:44px;align-items:center;padding:0 4px;text-decoration:none;color:#0F172A;border-bottom:1px solid #E8ECF1}
@media (prefers-color-scheme:dark){body{background:#0B1220;color:#E2E8F0}li{background:#1E293B;box-shadow:none;outline:1px solid #243049}
.corte,.lista a{color:#E2E8F0}.s,.bajada,.nota{color:#94A3B8}.fila{color:#A9B6C9}a{color:#60A5FA}.lista a{border-color:#243049}}`;

const pagina = ({ titulo, descripcion, url, cuerpo, siteUrl }) => `<!doctype html>
<html lang="es-CL"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title><meta name="description" content="${esc(descripcion)}">
<link rel="canonical" href="${url}"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${siteUrl}/og.png"><meta name="twitter:card" content="summary_large_image">
<style>${CSS}</style></head><body><main>${cuerpo}</main></body></html>`;

function pesos(p, electiva) {
  if (!p) return 'Sin ponderación publicada';
  const partes = [['NEM', p.nemPct], ['Ranking', p.rankingPct], ['Lectora', p.lecturaPct], ['M1', p.m1Pct], ['M2', p.m2Pct]];
  if (electiva === 'historia') partes.push(['Historia', p.historiaPct]);
  else if (electiva === 'mejor') partes.push(['Ciencias o Historia', Math.max(p.cienciasPct, p.historiaPct)]);
  else partes.push(['Ciencias', p.cienciasPct]);
  if (p.pruebaEspecialPct) partes.push(['Prueba especial', p.pruebaEspecialPct]);
  return partes.filter(([, v]) => v > 0).map(([k, v]) => `${k} ${v}%`).join(' · ');
}

export async function generarPaginasCarrera(siteUrl) {
  const { cat, titulo } = await cargarCatalogo();
  const slugs = Object.keys(cat.porCategoria)
    .filter((k) => cat.porCategoria[k].some((c) => c.ponderacion))
    .sort((a, b) => (cat.categoriaDisplay[a] ?? a).localeCompare(cat.categoriaDisplay[b] ?? b, 'es'));
  const archivos = [];

  for (const slug of slugs) {
    const nombre = cat.categoriaDisplay[slug] ?? slug;
    const lista = cat.porCategoria[slug].filter((c) => c.ponderacion)
      .sort((a, b) => (b.puntajeCorte ?? -1) - (a.puntajeCorte ?? -1));
    const conCorte = lista.filter((c) => c.puntajeCorte !== null);
    const rango = conCorte.length ? ` Cortes ${cat.anioCortes} entre ${fmt(conCorte.at(-1).puntajeCorte)} y ${fmt(conCorte[0].puntajeCorte)} puntos.` : '';
    const url = `${siteUrl}/carrera/${slug}`;
    const items = lista.map((c) => `<li><div class="u">${esc(c.universidadNombre)}</div>
<div class="s">${esc(titulo(c.sedeNombre))}${c.region ? ' · ' + esc(c.region) : ''} · ${esc(c.nombre)}${c.codigoDemre ? ' · código ' + esc(c.codigoDemre) : ''}</div>
<div class="fila"><span class="corte">${c.puntajeCorte !== null ? `Corte ${cat.anioCortes}: ${fmt(c.puntajeCorte)}` : `Sin corte ${cat.anioCortes}`}</span>${c.vacantes ? `<span>${c.vacantes} vacantes</span>` : ''}</div>
<div class="fila">${esc(pesos(c.ponderacion, c.electivaTipo))}</div>
<a class="sim" href="/?c=${encodeURIComponent(c.id)}">Simular mi puntaje en esta carrera →</a></li>`).join('\n');
    const cuerpo = `<a class="volver" href="/carreras">← Todas las carreras</a>
<h1>${esc(nombre)}: puntajes de corte y ponderaciones</h1>
<p class="bajada">${lista.length} ${lista.length === 1 ? 'universidad' : 'universidades'} · Admisión ${cat.anio}.${esc(rango)} Ordenadas de corte más alto a más bajo.</p>
<a class="cta" href="/?c=${encodeURIComponent(lista[0].id)}">Calcula tu ponderado</a>
<ul>${items}</ul>
<p class="nota">Ponderaciones oficiales DEMRE, Admisión ${cat.anio}. Los cortes son los de la Admisión ${cat.anioCortes} y sirven como referencia: el corte ${cat.anio} se conoce al terminar el proceso.</p>`;
    archivos.push({
      fileName: `carrera/${slug}.html`,
      url,
      source: pagina({
        titulo: `${nombre}: puntaje de corte y ponderaciones ${cat.anio} | Simulador PAES`,
        descripcion: `${nombre} en ${lista.length} ${lista.length === 1 ? 'universidad' : 'universidades'}: puntaje de corte ${cat.anioCortes}, ponderaciones ${cat.anio} y vacantes.${rango} Calcula tu ponderado.`,
        url, cuerpo, siteUrl,
      }),
    });
  }

  const indice = `<a class="volver" href="/">← Simulador PAES</a>
<h1>Carreras: puntajes de corte y ponderaciones</h1>
<p class="bajada">${slugs.length} carreras · Admisión ${cat.anio} · cortes ${cat.anioCortes} como referencia.</p>
<div class="lista">${slugs.map((s) => `<a href="/carrera/${s}"><span>${esc(cat.categoriaDisplay[s] ?? s)}</span><span class="s">${cat.porCategoria[s].filter((c) => c.ponderacion).length}</span></a>`).join('')}</div>`;
  archivos.push({
    fileName: 'carreras.html',
    url: `${siteUrl}/carreras`,
    source: pagina({
      titulo: `Puntajes de corte y ponderaciones por carrera ${cat.anio} | Simulador PAES`,
      descripcion: `Todas las carreras de la Admisión ${cat.anio} con sus puntajes de corte ${cat.anioCortes} y ponderaciones por universidad.`,
      url: `${siteUrl}/carreras`, cuerpo: indice, siteUrl,
    }),
  });
  return archivos;
}
