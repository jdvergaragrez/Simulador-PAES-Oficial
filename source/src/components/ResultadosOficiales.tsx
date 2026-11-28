import React, { useEffect, useRef, useState } from 'react';
import { ClipboardCheck, ChevronDown } from 'lucide-react';
import Card from './Card';
import { EncabezadoTarjeta } from './EncabezadoSeccion';
import { directoValido } from './SlidersSection';
import { PRUEBAS, PRUEBAS_ORDEN, PruebaId } from '../constants';

export type CampoOficial = 'nem' | 'ranking' | PruebaId;

interface Props {
  valores: Partial<Record<CampoOficial, string>>;
  onCambiar: (campo: CampoOficial, valor: string) => void;
  onBorrar: () => void;
  onPostular: () => void;
  onSimular: () => void;
  // Desde el menú "Prueba oficial": abre la tarjeta, la deja a la vista y avisa con onAbierta.
  abrir?: boolean;
  onAbierta?: () => void;
}

type Campo = CampoOficial;
const CAMPOS: { id: Campo; label: string }[] = [
  { id: 'nem', label: 'NEM' },
  { id: 'ranking', label: 'Ranking' },
  ...PRUEBAS_ORDEN.map((p) => ({ id: p as Campo, label: PRUEBAS[p].label })),
];

// Formulario para escribir los puntajes oficiales de DEMRE (100 a 1000). Se guardan aparte de los
// puntajes simulados y Mi postulación los usa primero.
function ResultadosOficiales({ valores, onCambiar, onBorrar, onPostular, onSimular, abrir = false, onAbierta }: Props) {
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
  const invalidos = CAMPOS.filter((c) => (valores[c.id] ?? '') !== '' && directoValido(valores[c.id]) === null);
  const llenos = CAMPOS.filter((c) => directoValido(valores[c.id]) !== null);


  return (
    <div ref={ref} id="prueba-oficial" className="scroll-mt-4">
    <Card className="space-y-4">
      <button
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <EncabezadoTarjeta icono={ClipboardCheck} titulo="¿Ya tienes tus resultados oficiales?">
          Escribe los puntajes tal como te los entrega DEMRE. Mi postulación los usa en vez de los simulados.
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
                    onChange={(e) => onCambiar(c.id, e.target.value.replace(/[^0-9.,]/g, ''))}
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#64748B]" aria-live="polite">
              {llenos.length > 0
                ? 'Guardado. Mi postulación usa estos puntajes; lo que dejes en blanco se toma de Mi puntaje.'
                : 'Se guardan solos. Deja en blanco lo que no rendiste.'}
            </span>
            {llenos.length > 0 && (
              <button onClick={onBorrar} className="min-h-[44px] px-3 text-xs font-medium text-[#64748B] underline underline-offset-2 cursor-pointer">
                Borrar puntajes oficiales
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={onPostular} className="h-11 rounded-full bg-[#2563EB] text-white text-sm font-semibold cursor-pointer">
              Postular
            </button>
            <button onClick={onSimular} className="h-11 rounded-full border border-[#BFDBFE] text-[#1E40AF] text-sm font-semibold hover:bg-[#EAF2FE] cursor-pointer">
              Simular
            </button>
          </div>
        </div>
      )}
    </Card>
    </div>
  );
}

export default React.memo(ResultadosOficiales);
