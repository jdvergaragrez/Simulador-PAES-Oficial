import type { jsPDF as JsPDF } from 'jspdf';
import { ESTADOS } from '../constants';
import { ResultadoData, fmt, nombreArchivo } from './resultado';
import { ColoresLogo, LOGO, LOGO_AZUL, LOGO_BLANCO } from './logo';

// Helvetica estándar de PDF cubre WinAnsi (acentos y ñ) pero no el signo menos Unicode.
const ascii = (s: string) => s.replace(/−/g, '-');

const AZUL = '#2563EB';
const TINTA = '#0F172A';
const GRIS = '#64748B';
const GRIS_CLARO = '#94A3B8';
const FONDO = '#F2F4F7';

function logoPdf(doc: JsPDF, x: number, y: number, size: number, c: ColoresLogo) {
  const k = size / 100;
  doc.setFillColor(c.fondo);
  doc.roundedRect(x, y, size, size, LOGO.radio * k, LOGO.radio * k, 'F');
  LOGO.barras.forEach((b, i) => {
    doc.setFillColor(c.barras[i]);
    doc.roundedRect(x + b.x * k, y + b.y * k, b.w * k, b.h * k, LOGO.radioBarra * k, LOGO.radioBarra * k, 'F');
  });
  const l = LOGO.corte;
  doc.setDrawColor(c.linea);
  doc.setLineWidth(l.grosor * k);
  doc.setLineCap('round');
  doc.setLineDashPattern([l.trazo * k, l.espacio * k], 0);
  doc.line(x + l.x1 * k, y + l.y * k, x + l.x2 * k, y + l.y * k);
  doc.setLineDashPattern([], 0);
  const m = LOGO.muesca;
  doc.setFillColor(c.fondo);
  doc.rect(x + m.x * k, y + m.y * k, m.w * k, m.h * k, 'F');
}

// Arco aproximado con segmentos (jsPDF no dibuja arcos sueltos). Ángulos en radianes, 0 = arriba.
function arco(doc: JsPDF, cx: number, cy: number, r: number, desde: number, hasta: number) {
  const pasos = Math.max(8, Math.ceil(((hasta - desde) / (Math.PI * 2)) * 120));
  let px = cx + Math.sin(desde) * r, py = cy - Math.cos(desde) * r;
  for (let i = 1; i <= pasos; i++) {
    const a = desde + ((hasta - desde) * i) / pasos;
    const nx = cx + Math.sin(a) * r, ny = cy - Math.cos(a) * r;
    doc.line(px, py, nx, ny);
    px = nx; py = ny;
  }
}

export async function descargarReportePdf(d: ResultadoData): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, Hp = 297, M = 18;
  const innerW = W - M * 2;
  const meta = ESTADOS[d.estado];
  const colorAnillo = d.estado === 'sindato' ? AZUL : meta.color;
  const text = (s: string, x: number, yy: number, opts?: Parameters<typeof doc.text>[3]) => doc.text(ascii(s), x, yy, opts);
  const fecha = new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });

  // Franja de marca
  const HB = 34;
  doc.setFillColor(AZUL);
  doc.rect(0, 0, W, HB, 'F');
  logoPdf(doc, M, 8.5, 17, LOGO_BLANCO);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor('#FFFFFF');
  text('SimulaPAES', M + 22, 16.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor('#DBE7FF');
  text('Simulador de puntaje PAES', M + 22, 22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor('#FFFFFF');
  text('Reporte de simulación', W - M, 15.5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor('#DBE7FF');
  text(`Admisión 2027 · ${fecha}`, W - M, 21, { align: 'right' });

  // Carrera y universidad
  let y = HB + 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(AZUL);
  text('MI SIMULACIÓN', M, y);
  y += 8;
  doc.setFontSize(20);
  doc.setTextColor(TINTA);
  const carreraLines = doc.splitTextToSize(ascii(d.carrera), innerW) as string[];
  doc.text(carreraLines, M, y);
  y += carreraLines.length * 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(GRIS);
  const uniLines = doc.splitTextToSize(ascii(d.universidad), innerW) as string[];
  doc.text(uniLines, M, y);
  y += uniLines.length * 5 + 7;

  // Bloque de resultado: anillo con el puntaje a la izquierda, estado y cortes a la derecha
  const blockH = 50;
  doc.setFillColor(FONDO);
  doc.roundedRect(M, y, innerW, blockH, 5, 5, 'F');
  const rcx = M + 27, rcy = y + blockH / 2, R = 17;
  doc.setLineCap('round');
  doc.setLineWidth(4.2);
  doc.setDrawColor('#E2E6EC');
  arco(doc, rcx, rcy, R, 0, Math.PI * 2);
  doc.setDrawColor(colorAnillo);
  arco(doc, rcx, rcy, R, 0, Math.PI * 2 * Math.max(0.002, Math.min(1, d.puntaje / 1000)));
  if (d.corte !== null) {
    const a = (d.corte / 1000) * Math.PI * 2;
    doc.setDrawColor(TINTA);
    doc.setLineWidth(1);
    doc.line(rcx + Math.sin(a) * (R - 3.4), rcy - Math.cos(a) * (R - 3.4), rcx + Math.sin(a) * (R + 3.4), rcy - Math.cos(a) * (R + 3.4));
  }
  const [ent, dec] = fmt(d.puntaje).split(',');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  const entW = doc.getTextWidth(ent);
  doc.setFontSize(9);
  const decW = doc.getTextWidth(`,${dec}`);
  const sx = rcx - (entW + decW) / 2;
  doc.setFontSize(17);
  doc.setTextColor(TINTA);
  text(ent, sx, rcy + 2);
  doc.setFontSize(9);
  doc.setTextColor(GRIS_CLARO);
  text(`,${dec}`, sx + entW, rcy + 2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  text('de 1.000', rcx, rcy + 6.5, { align: 'center' });

  const colX = M + 56;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(GRIS_CLARO);
  text('MI PONDERADO', colX, y + 10);
  doc.setFontSize(11);
  const pillW = doc.getTextWidth(meta.label) + 12;
  doc.setFillColor(meta.hex.tint);
  doc.roundedRect(colX, y + 13.5, pillW, 9, 4.5, 4.5, 'F');
  doc.setTextColor(meta.hex.ink);
  text(meta.label, colX + pillW / 2, y + 19.6, { align: 'center' });
  if (d.corte !== null) {
    const delta = d.puntaje - d.corte;
    doc.setFontSize(11);
    text(`${delta >= 0 ? '+' : '-'}${fmt(Math.abs(delta))} pts ${delta >= 0 ? 'sobre' : 'bajo'} el corte`, colX + pillW + 4, y + 19.6);
  }
  // Corte y mínimo en dos columnas
  const datos: [string, string][] = [
    [`Corte ${d.anioCortes} (referencia)`, d.corte !== null ? fmt(d.corte) : 'Sin dato'],
    [d.minimo?.label ?? 'Mínimo para postular', d.minimo ? fmt(d.minimo.valor, 0) : '—'],
  ];
  datos.forEach(([k, v], i) => {
    const x = colX + i * 52;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(GRIS);
    text(k, x, y + 33);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(TINTA);
    text(v, x, y + 40.5);
  });
  y += blockH + 12;

  // Cómo pondera esta carrera
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(TINTA);
  text('Cómo pondera esta carrera', M, y);
  y += 5;
  const total = d.factores.reduce((a, f) => a + f.pct, 0) || 100;
  let bx = M;
  d.factores.forEach((f) => {
    const w = (f.pct / total) * innerW;
    doc.setFillColor(f.color);
    doc.roundedRect(bx, y, Math.max(w - 1, 0.8), 4, 1.2, 1.2, 'F');
    bx += w;
  });
  y += 11;

  const cols = [M + 4, M + 98, M + 128, W - M - 4];
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(GRIS_CLARO);
  text('FACTOR', cols[0], y);
  text('PONDERACIÓN', cols[1] + 18, y, { align: 'right' });
  text('PUNTAJE', cols[2] + 26, y, { align: 'right' });
  text('APORTE', cols[3], y, { align: 'right' });
  y += 3;

  let sumaAporte = 0;
  d.factores.forEach((f, i) => {
    const aporte = f.puntaje !== null ? (f.puntaje * f.pct) / 100 : null;
    if (aporte !== null) sumaAporte += aporte;
    if (i % 2 === 0) {
      doc.setFillColor('#F8FAFC');
      doc.rect(M, y, innerW, 8.5, 'F');
    }
    const ty = y + 5.7;
    doc.setFillColor(f.color);
    doc.circle(cols[0] + 1.6, ty - 1.3, 1.6, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(TINTA);
    text(f.label, cols[0] + 6, ty);
    doc.setTextColor(GRIS);
    text(`${f.pct}%`, cols[1] + 18, ty, { align: 'right' });
    text(f.puntaje !== null ? fmt(f.puntaje, 0) : 'No simulada', cols[2] + 26, ty, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(TINTA);
    text(aporte !== null ? fmt(aporte) : '—', cols[3], ty, { align: 'right' });
    y += 8.5;
  });
  doc.setFillColor('#EAF2FE');
  doc.roundedRect(M, y + 1.5, innerW, 10, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor('#1E40AF');
  text('Mi ponderado', cols[0] + 6, y + 8);
  text(fmt(sumaAporte), cols[3], y + 8, { align: 'right' });
  y += 20;

  // Datos de la carrera
  const extra: [string, string][] = [];
  if (d.codigoDemre) extra.push(['Código DEMRE', d.codigoDemre]);
  if (d.vacantes != null) extra.push(['Vacantes 2027', String(d.vacantes)]);
  if (extra.length) {
    extra.forEach(([k, v], i) => {
      const x = M + i * 50;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(GRIS);
      text(k, x, y);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(TINTA);
      text(v, x, y + 5.5);
    });
    y += 14;
  }

  // Avisos
  if (d.avisos.length) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    for (const aviso of d.avisos) {
      const lines = doc.splitTextToSize(ascii(aviso), innerW - 12) as string[];
      const h = lines.length * 4.4 + 6;
      doc.setFillColor('#FEF3C7');
      doc.roundedRect(M, y, innerW, h, 2.5, 2.5, 'F');
      doc.setTextColor('#92400E');
      doc.text(lines, M + 6, y + 6);
      y += h + 4;
    }
  }

  // Pie: línea, logo chico, dirección y aviso legal
  const pieTop = Hp - 30;
  doc.setDrawColor('#E8ECF1');
  doc.setLineWidth(0.3);
  doc.line(M, pieTop, W - M, pieTop);
  logoPdf(doc, M, pieTop + 4, 7, LOGO_AZUL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(TINTA);
  text('simuladorpaes.vercel.app', M + 9.5, pieTop + 9);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(GRIS_CLARO);
  const pie = doc.splitTextToSize(
    ascii(`Ponderaciones oficiales DEMRE, Admisión 2027. Los puntajes de corte son los de la Admisión ${d.anioCortes}, como referencia. Herramienta orientativa e independiente del DEMRE y de las universidades: verifica siempre en las fuentes oficiales antes de postular.`),
    innerW
  ) as string[];
  doc.text(pie, M, pieTop + 16);

  doc.save(nombreArchivo(d, 'pdf'));
}
