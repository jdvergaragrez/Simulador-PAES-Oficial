import React from 'react';
import type { LucideIcon } from 'lucide-react';

// Título de página de cada sección (mismo estilo que "Mis ensayos" y "Mi postulación").
export default function EncabezadoSeccion({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <div>
      <h1 className="text-[28px] md:text-[34px] font-semibold tracking-[-0.025em] leading-tight text-[#0F172A]">{titulo}</h1>
      {children && <p className="text-sm text-[#64748B] mt-1 max-w-xl">{children}</p>}
    </div>
  );
}

// Encabezado de una tarjeta: ícono en insignia azul (como los pasos de "Mi puntaje"), título y bajada.
export function EncabezadoTarjeta({ icono: Icono, titulo, children }: { icono: LucideIcon; titulo: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 min-w-0">
      <span className="shrink-0 w-9 h-9 rounded-xl bg-[#EAF2FE] text-[#2563EB] flex items-center justify-center" aria-hidden>
        <Icono size={18} />
      </span>
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-[#0F172A] leading-5">{titulo}</h2>
        {children && <p className="text-xs text-[#64748B] mt-1">{children}</p>}
      </div>
    </div>
  );
}
