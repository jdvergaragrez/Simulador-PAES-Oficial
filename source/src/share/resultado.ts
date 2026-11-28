import { ESTADOS, EstadoCorte } from '../constants';
import { dibujarLogoCanvas, LOGO_AZUL, LOGO_BLANCO } from './logo';

export interface FactorResultado {
  label: string;
  pct: number;
  puntaje: number | null; // null = no simulable (prueba especial)
  color: string;
}

export interface ResultadoData {
  carrera: string;
  universidad: string;
  puntaje: number;
  corte: number | null;
  anioCortes: number;
  estado: EstadoCorte;
  minimo: { label: string; valor: number } | null;
  factores: FactorResultado[];
  codigoDemre?: string;
  vacantes?: number | null;
  avisos: string[];
}

export const fmt = (n: number, dec = 2) =>
  n.toLocaleString('es-CL', { minimumFractionDigits: dec, maximumFractionDigits: dec });

export const deltaTexto = (d: ResultadoData) => {
  if (d.corte === null) return `Sin corte ${d.anioCortes}`;
  const delta = d.puntaje - d.corte;
  return `${delta >= 0 ? '+' : '−'}${fmt(Math.abs(delta))} pts ${delta >= 0 ? 'sobre' : 'bajo'} el corte`;
};

const W = 1080;
const H = 1350;
const FONT = '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const cut = lines.slice(0, maxLines);
    let last = cut[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 1) last = last.slice(0, -1);
    cut[maxLines - 1] = `${last.trimEnd()}…`;
    return cut;
  }
  return lines;
}

export async function renderResultadoCanvas(d: ResultadoData): Promise<HTMLCanvasElement> {
  try {
    await Promise.all(['400', '600', '700'].map((w) => document.fonts.load(`${w} 40px Inter`)));
  } catch {
    // sin la fuente web se usa la del sistema
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const meta = ESTADOS[d.estado];
  const ringColor = d.estado === 'sindato' ? '#2563EB' : meta.color;

  // Fondo y franja azul de marca
  ctx.fillStyle = '#F2F4F7';
  ctx.fillRect(0, 0, W, H);
  const HEADER_H = 330;
  const grad = ctx.createLinearGradient(0, 0, W, HEADER_H);
  grad.addColorStop(0, '#2563EB');
  grad.addColorStop(1, '#1D4ED8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, HEADER_H);

  // Logo + nombre + lema
  const lx = 72, ly = 64, ls = 92;
  dibujarLogoCanvas(ctx, lx, ly, ls, LOGO_BLANCO);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 46px ${FONT}`;
  ctx.fillText('SimulaPAES', lx + ls + 24, ly + 50);
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = `500 24px ${FONT}`;
  ctx.fillText('Simulador de puntaje PAES', lx + ls + 24, ly + 84);
  // Etiqueta de año a la derecha
  ctx.font = `700 22px ${FONT}`;
  const tag = 'ADMISIÓN 2027';
  const tagW = ctx.measureText(tag).width + 40;
  rrect(ctx, W - 72 - tagW, ly + 22, tagW, 48, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(tag, W - 72 - tagW / 2, ly + 54);
  ctx.textAlign = 'left';

  // Tarjeta del resultado, montada sobre la franja
  const cx = 48, cy = 222, cw = W - 96, ch = H - cy - 118;
  ctx.save();
  ctx.shadowColor = 'rgba(15,23,42,0.12)';
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 16;
  rrect(ctx, cx, cy, cw, ch, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  const px = cx + 60;
  const innerW = cw - 120;

  // Carrera y universidad
  ctx.fillStyle = '#2563EB';
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('MI SIMULACIÓN', px, cy + 74);
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 52px ${FONT}`;
  const carreraLines = wrap(ctx, d.carrera, innerW, 2);
  let y = cy + 138;
  for (const l of carreraLines) {
    ctx.fillText(l, px, y);
    y += 62;
  }
  ctx.fillStyle = '#64748B';
  ctx.font = `400 30px ${FONT}`;
  const uniLines = wrap(ctx, d.universidad, innerW, 2);
  for (const l of uniLines) {
    ctx.fillText(l, px, y);
    y += 40;
  }

  // Distribución de abajo hacia arriba: nota, leyenda, barra, recuadros y estado tienen alto fijo;
  // el anillo usa el espacio que queda y se achica si la carrera o la sede ocupan dos líneas.
  const notaY = cy + ch - 40;

  const legendItems: { f: FactorResultado; ew: number; line: number; x: number }[] = [];
  {
    let lx2 = px, line = 0;
    for (const f of d.factores) {
      ctx.font = `400 22px ${FONT}`;
      const ew = ctx.measureText(`${f.label} `).width;
      ctx.font = `700 22px ${FONT}`;
      const itemW = 22 + ew + ctx.measureText(`${f.pct}%`).width + 28;
      if (lx2 + itemW > px + innerW && lx2 > px) { lx2 = px; line++; }
      legendItems.push({ f, ew, line, x: lx2 });
      lx2 += itemW;
    }
  }
  const legendLines = (legendItems.at(-1)?.line ?? 0) + 1;
  const legendLastY = notaY - 54;
  const legendFirstY = legendLastY - (legendLines - 1) * 34;
  const barY = legendFirstY - 50;
  const labelY = barY - 18;
  const boxH = 112;
  const boxY = labelY - 50 - boxH;
  const pillY = boxY - 50;

  const ringSpace = pillY - 80 - (y + 30);
  const R = Math.max(120, Math.min(178, Math.floor(ringSpace / 2)));
  const rcx = W / 2;
  const rcy = pillY - 80 - R;
  const k = R / 178;

  // Anillo: pista, progreso y marca del corte
  ctx.lineCap = 'round';
  ctx.lineWidth = 38 * k;
  ctx.strokeStyle = '#EBEEF2';
  ctx.beginPath();
  ctx.arc(rcx, rcy, R, 0, Math.PI * 2);
  ctx.stroke();
  const prog = Math.max(0.001, Math.min(1, d.puntaje / 1000));
  ctx.strokeStyle = ringColor;
  ctx.beginPath();
  ctx.arc(rcx, rcy, R, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
  ctx.stroke();
  if (d.corte !== null) {
    const a = -Math.PI / 2 + (d.corte / 1000) * Math.PI * 2;
    const t = 28 * k;
    ctx.lineWidth = 8 * k;
    ctx.strokeStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(rcx + Math.cos(a) * (R - t), rcy + Math.sin(a) * (R - t));
    ctx.lineTo(rcx + Math.cos(a) * (R + t), rcy + Math.sin(a) * (R + t));
    ctx.stroke();
    // Etiqueta "corte" junto a la marca, por fuera del anillo
    const er = R + t + 30 * k;
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 ${Math.round(20 * Math.max(k, 0.9))}px ${FONT}`;
    ctx.textAlign = Math.cos(a) >= 0 ? 'left' : 'right';
    ctx.fillText('corte', rcx + Math.cos(a) * er, rcy + Math.sin(a) * er + 7);
    ctx.textAlign = 'left';
  }

  const [ent, dec] = fmt(d.puntaje).split(',');
  const big = Math.round(116 * k), small = Math.round(58 * k);
  ctx.font = `700 ${big}px ${FONT}`;
  const entW = ctx.measureText(ent).width;
  ctx.font = `700 ${small}px ${FONT}`;
  const decW = ctx.measureText(`,${dec}`).width;
  const startX = rcx - (entW + decW) / 2;
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 ${big}px ${FONT}`;
  ctx.fillText(ent, startX, rcy + 28 * k);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 ${small}px ${FONT}`;
  ctx.fillText(`,${dec}`, startX + entW, rcy + 28 * k);
  ctx.textAlign = 'center';
  ctx.font = `500 ${Math.round(24 * Math.max(k, 0.85))}px ${FONT}`;
  ctx.fillText('mi ponderado', rcx, rcy + 74 * k);

  // Estado + diferencia con el corte
  ctx.font = `700 32px ${FONT}`;
  const pillText = meta.label;
  const pillW = ctx.measureText(pillText).width + 64;
  const pillH = 60;
  const delta = deltaTexto(d);
  ctx.font = `600 30px ${FONT}`;
  const deltaW = ctx.measureText(delta).width;
  const rowW = pillW + 24 + deltaW;
  const rx = rcx - rowW / 2;
  rrect(ctx, rx, pillY - pillH / 2 - 10, pillW, pillH, pillH / 2);
  ctx.fillStyle = meta.hex.tint;
  ctx.fill();
  ctx.fillStyle = meta.hex.ink;
  ctx.font = `700 32px ${FONT}`;
  ctx.fillText(pillText, rx + pillW / 2, pillY + 2);
  ctx.textAlign = 'left';
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText(delta, rx + pillW + 24, pillY + 1);

  // Corte y mínimo
  const boxW = (innerW - 24) / 2;
  const boxes: [string, string][] = [
    [`Corte ${d.anioCortes} (referencia)`, d.corte !== null ? fmt(d.corte) : 'Sin dato'],
    [d.minimo?.label ?? 'Mínimo para postular', d.minimo ? fmt(d.minimo.valor, 0) : '—'],
  ];
  boxes.forEach(([label, value], i) => {
    const bxx = px + i * (boxW + 24);
    rrect(ctx, bxx, boxY, boxW, boxH, 26);
    ctx.fillStyle = '#F2F4F7';
    ctx.fill();
    ctx.fillStyle = '#64748B';
    ctx.font = `500 23px ${FONT}`;
    ctx.fillText(wrap(ctx, label, boxW - 56, 1)[0], bxx + 28, boxY + 42);
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 38px ${FONT}`;
    ctx.fillText(value, bxx + 28, boxY + 88);
  });

  // Barra de ponderación con leyenda (cada prueba con su color de la app)
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText('CÓMO PONDERA ESTA CARRERA', px, labelY);
  const total = d.factores.reduce((a, f) => a + f.pct, 0) || 100;
  let bx = px;
  const gap = 5;
  d.factores.forEach((f, i) => {
    const w = (f.pct / total) * (innerW - gap * (d.factores.length - 1));
    rrect(ctx, bx, barY, Math.max(w, 6), 18, i === 0 || i === d.factores.length - 1 ? 9 : 3);
    ctx.fillStyle = f.color;
    ctx.fill();
    bx += w + gap;
  });
  for (const it of legendItems) {
    const lyy = legendFirstY + it.line * 34;
    ctx.beginPath();
    ctx.arc(it.x + 8, lyy - 7, 8, 0, Math.PI * 2);
    ctx.fillStyle = it.f.color;
    ctx.fill();
    ctx.fillStyle = '#64748B';
    ctx.font = `400 22px ${FONT}`;
    ctx.fillText(`${it.f.label} `, it.x + 22, lyy);
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 22px ${FONT}`;
    ctx.fillText(`${it.f.pct}%`, it.x + 22 + it.ew, lyy);
  }

  // Nota dentro de la tarjeta
  ctx.fillStyle = '#94A3B8';
  ctx.font = `400 21px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Ponderaciones oficiales DEMRE 2027 · cortes de referencia Admisión ${d.anioCortes}`, W / 2, notaY);

  // Pie: logo chico + dirección
  const pieY = H - 58;
  ctx.font = `600 26px ${FONT}`;
  const url = 'Calcula el tuyo en simuladorpaes.vercel.app';
  const urlW = ctx.measureText(url).width;
  const iconS = 40;
  const pieX = (W - (iconS + 16 + urlW)) / 2;
  dibujarLogoCanvas(ctx, pieX, pieY - 30, iconS, LOGO_AZUL);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.fillText(url, pieX + iconS + 16, pieY);

  return canvas;
}

function descargar(blob: Blob, nombre: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function nombreArchivo(d: ResultadoData, ext: string) {
  const slug = `${d.carrera}-${d.universidad}`
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    .slice(0, 60);
  return `simulapaes-${slug}.${ext}`;
}

// Comparte la imagen con navigator.share (WhatsApp, etc.). Si el navegador no puede compartir
// archivos, la descarga. Devuelve cómo terminó para que la UI muestre el aviso adecuado.
export async function compartirResultado(d: ResultadoData): Promise<'compartido' | 'descargado' | 'cancelado'> {
  const canvas = await renderResultadoCanvas(d);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo generar la imagen'))), 'image/png')
  );
  const nombre = nombreArchivo(d, 'png');
  const file = new File([blob], nombre, { type: 'image/png' });
  const texto = `Mi ponderado para ${d.carrera} en ${d.universidad}: ${fmt(d.puntaje)} (${ESTADOS[d.estado].label}). Simulado en SimulaPAES: simuladorpaes.vercel.app`;

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Mi resultado PAES', text: texto });
      return 'compartido';
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return 'cancelado';
      // otro error al compartir: caemos a la descarga
    }
  }
  descargar(blob, nombre);
  return 'descargado';
}

export { descargar };
