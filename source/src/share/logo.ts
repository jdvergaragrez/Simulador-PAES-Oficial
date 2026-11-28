// Geometría del ícono de SimulaPAES (scripts/logo/simulapaes-icon.svg) en una grilla de 100, para
// dibujarlo nítido en canvas y en el PDF. Los colores de las barras ya vienen mezclados con el fondo
// (en vez de usar transparencia), así se ven igual en ambos formatos.

export interface ColoresLogo {
  fondo: string;
  barras: [string, string, string]; // de la más baja a la más alta
  linea: string;
}

// Ícono normal: fondo azul, barras blancas.
export const LOGO_AZUL: ColoresLogo = { fondo: '#2563EB', barras: ['#87A9F4', '#BED0F9', '#FFFFFF'], linea: '#FFFFFF' };
// Ícono invertido: fondo blanco, barras azules (para usar sobre azul).
export const LOGO_BLANCO: ColoresLogo = { fondo: '#FFFFFF', barras: ['#9DB9F6', '#6692F1', '#2563EB'], linea: '#2563EB' };

export const LOGO = {
  radio: 22,
  barras: [
    { x: 22, y: 60, w: 14, h: 20 },
    { x: 43, y: 47, w: 14, h: 33 },
    { x: 64, y: 20, w: 14, h: 60 },
  ],
  radioBarra: 3,
  corte: { y: 38, x1: 14, x2: 86, grosor: 2.5, trazo: 4, espacio: 3 },
  muesca: { x: 63, y: 36.6, w: 16, h: 2.8 },
};

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function dibujarLogoCanvas(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, c: ColoresLogo = LOGO_AZUL) {
  const k = size / 100;
  ctx.save();
  rrect(ctx, x, y, size, size, LOGO.radio * k);
  ctx.fillStyle = c.fondo;
  ctx.fill();
  LOGO.barras.forEach((b, i) => {
    rrect(ctx, x + b.x * k, y + b.y * k, b.w * k, b.h * k, LOGO.radioBarra * k);
    ctx.fillStyle = c.barras[i];
    ctx.fill();
  });
  const l = LOGO.corte;
  ctx.strokeStyle = c.linea;
  ctx.lineWidth = l.grosor * k;
  ctx.lineCap = 'round';
  ctx.setLineDash([l.trazo * k, l.espacio * k]);
  ctx.beginPath();
  ctx.moveTo(x + l.x1 * k, y + l.y * k);
  ctx.lineTo(x + l.x2 * k, y + l.y * k);
  ctx.stroke();
  ctx.setLineDash([]);
  const m = LOGO.muesca;
  ctx.fillStyle = c.fondo;
  ctx.fillRect(x + m.x * k, y + m.y * k, m.w * k, m.h * k);
  ctx.restore();
}
