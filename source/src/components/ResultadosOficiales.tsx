import React, { useEffect, useRef, useState } from 'react';
import { ClipboardCheck, ChevronDown } from 'lucide-react';
import Card from './Card';
import { EncabezadoTarjeta } from './EncabezadoSeccion';
import { directoValido } from './SlidersSection';
import { PRUEBAS, PRUEBAS_ORDEN, PruebaId } from '../constants';

export interface PuntajesOficiales {
  nem: number | null;
  ranking: number | null;
  pruebas: Partial<Record<PruebaId, number>>;
}

interface Props {
  onAplicar: (p: PuntajesOficiales) => void;
  // Desde el menú "Prueba oficial": abre la tarjeta, la deja a la vista y avisa con onAbierta.
  abrir?: boolean;
  onAbierta?: () => void;
}

type Campo = 'nem' | 'ranking' | PruebaId;
const CAMPOS: { id: Campo; label: string }[] = [
  { id: 'nem', label: 'NEM' },
  { id: 'ranking', label: 'Ranking' },
  ...PRUEBAS_ORDEN.map((p) => ({ id: p as Campo, label: PRUEBAS[p].label })),
];

// Formulario único para escribir los puntajes oficiales de DEMRE (100 a 1000) y aplicarlos de una vez.
function ResultadosOficiales({ onAplicar, abrir = false, onAbierta }: Props) {
  const [abierto, setAbierto] = useState(abrir);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abrir) return;
    setAbierto(true);
    // Espera a que la tarjeta se despliegue antes de moverse hasta ella.
    const t = setTimeout(() => {
      ref.current?.scrollIntoView({ block: 'start' });
      ref.current?.querySelector('input')?.focus({ preventScroll: true });
      onAbierta?.();
    }, 80);
    return () => clearTimeout(t);
  }, [abrir, onAbierta]);
  const [valores, setValores] = useState<Partial<Record<Campo, string>>>({});
  const [listo, setListo] = useState(false);

  const invalidos = CAMPOS.filter((c) => (valores[c.id] ?? '') !== '' && directoValido(valores[c.id]) === null);
  const llenos = CAMPOS.filter((c) => directoValido(valores[c.id]) !== null);

  const aplicar = () => {
    const pruebas: Partial<Record<PruebaId, number>> = {};
    for (const p of PRUEBAS_ORDEN) {
      const v = directoValido(valores[p]);
      if (v !== null) pruebas[p] = v;
    }
    onAplicar({ nem: directoValido(valores.nem), ranking: directoValido(valores.ranking), pruebas });
    setListo(true);
  };

  return (
    <div ref={ref} id="prueba-oficial" className="scroll-mt-4">
    <Card className="space-y-4">
      <button
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <EncabezadoTarjeta icono={ClipboardCheck} titulo="¿Ya tienes tus resultados oficiales?">
          Escribe los puntajes tal como te los entrega DEMRE y los usamos en todo el simulador.
        </EncabezadoTarjeta>
        <ChevronDown size={18} className={`shrink-0 text-[#64748B] transition-transform ${abierto ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      {abierto && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CAMPOS.map((c) => {
              const malo = invalidos.some((x) => x.id === c.id);
              return (
                <label key={c.id} className="block">
                  <span className="text-[11px] font-medium text-[#64748B]">{c.label}</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="100 – 1000"
                    value={valores[c.id] ?? ''}
                    onChange={(e) => { setListo(false); setValores((v) => ({ ...v, [c.id]: e.target.value.replace(/[^0-9.,]/g, '') })); }}
                    aria-label={`Puntaje oficial ${c.label}`}
                    aria-invalid={malo}
                    className={`mt-1 w-full h-11 px-3 bg-[#F2F4F7] rounded-xl text-sm font-semibold tabular-nums text-[#0F172A] outline-none border transition-colors focus:bg-white ${
                      malo ? 'border-[#DC2626]' : 'border-transparent focus:border-[#2563EB]'
                    } placeholder:font-normal placeholder:text-[#94A3B8]`}
                  />
                </label>
              );
            })}
          </div>
          {invalidos.length > 0 && (
            <p className="text-xs text-[#991B1B]">Los puntajes van de 100 a 1000. Revisa: {invalidos.map((c) => c.label).join(', ')}.</p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={aplicar}
              disabled={llenos.length === 0 || invalidos.length > 0}
              className="h-11 px-5 rounded-full bg-[#2563EB] text-white text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Usar estos puntajes
            </button>
            <span className="text-xs text-[#64748B]" aria-live="polite">
              {listo ? 'Listo: tu ponderado ya usa tus puntajes oficiales.' : 'Puedes dejar en blanco las pruebas que no rendiste.'}
            </span>
          </div>
        </div>
      )}
    </Card>
    </div>
  );
}

export default React.memo(ResultadosOficiales);
