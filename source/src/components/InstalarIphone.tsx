import React, { useEffect, useState } from 'react';
import { Share, SquarePlus, X, Check } from 'lucide-react';

const CLAVE = 'paes_instalar_iphone_cerrado';

// iPhone/iPad (los iPad nuevos se presentan como Mac con pantalla táctil) que aún no tienen la app instalada.
function debeMostrar(): boolean {
  if (typeof window === 'undefined') return false;
  // Solo en desarrollo: ?probar-iphone fuerza el aviso para revisarlo en el computador.
  if (import.meta.env.DEV && location.search.includes('probar-iphone')) return true;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const instalada = (navigator as Navigator & { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches;
  let cerrado = false;
  try { cerrado = localStorage.getItem(CLAVE) === '1'; } catch {}
  return ios && !instalada && !cerrado;
}

const ICONO = '/icons/apple-touch-icon.png';

// Aviso chico para agregar SimulaPAES a la pantalla de inicio del iPhone, con los pasos de Safari.
function InstalarIphone() {
  const [visible, setVisible] = useState(false);
  const [pasos, setPasos] = useState(false);
  const enChrome = typeof navigator !== 'undefined' && /CriOS/.test(navigator.userAgent);

  useEffect(() => {
    if (!debeMostrar()) return;
    const t = setTimeout(() => setVisible(true), 4000);
    return () => clearTimeout(t);
  }, []);

  const cerrar = () => {
    setVisible(false);
    setPasos(false);
    try { localStorage.setItem(CLAVE, '1'); } catch {}
  };

  if (!visible) return null;

  return (
    <>
      {!pasos && (
        <div
          role="dialog"
          aria-label="Agregar SimulaPAES a la pantalla de inicio"
          className="fixed left-3 right-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 lg:hidden entrada-seccion"
        >
          <div className="tarjeta bg-white rounded-2xl p-3 flex items-center gap-3">
            <img src={ICONO} alt="" width={44} height={44} className="w-11 h-11 rounded-xl shrink-0" />
            <p className="flex-1 text-sm font-medium text-[#0F172A] leading-snug">¿Quieres tener SimulaPAES en tu pantalla de inicio?</p>
            <button onClick={() => setPasos(true)} className="shrink-0 h-11 px-4 rounded-full bg-[#2563EB] text-white text-sm font-semibold cursor-pointer">
              Ver cómo
            </button>
            <button onClick={cerrar} aria-label="Cerrar" className="shrink-0 w-11 h-11 -mr-1 rounded-full flex items-center justify-center text-[#94A3B8] cursor-pointer">
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {pasos && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center" role="dialog" aria-modal="true" aria-label="Cómo agregar SimulaPAES a la pantalla de inicio">
          <button className="absolute inset-0 bg-[#0F172A]/40 cursor-default" aria-label="Cerrar" onClick={() => setPasos(false)} />
          <div className="relative w-full max-w-md bg-white rounded-t-[28px] px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] entrada-seccion">
            <div className="mx-auto w-10 h-1.5 rounded-full bg-[#E8ECF1]" aria-hidden />
            <h2 className="mt-4 text-xl font-semibold text-[#0F172A]">Tenla como app en tu iPhone</h2>
            <p className="text-sm text-[#64748B] mt-1">Son 3 pasos y queda con su ícono, igual que una app.</p>

            <ol className="mt-5 space-y-4">
              <li className="flex gap-3">
                <span className="w-7 h-7 shrink-0 rounded-full bg-[#EAF2FE] text-[#2563EB] text-sm font-semibold flex items-center justify-center">1</span>
                <p className="text-sm text-[#0F172A] pt-1">
                  Toca el botón <strong>Compartir</strong>{' '}
                  <span className="inline-flex items-center justify-center w-7 h-7 align-middle rounded-lg bg-[#F2F4F7] text-[#2563EB]"><Share size={15} aria-label="Compartir" /></span>{' '}
                  {enChrome ? 'arriba a la derecha, en la barra de Chrome.' : 'en la barra de Safari (abajo, al centro).'}
                </p>
              </li>
              <li className="flex gap-3">
                <span className="w-7 h-7 shrink-0 rounded-full bg-[#EAF2FE] text-[#2563EB] text-sm font-semibold flex items-center justify-center">2</span>
                <p className="text-sm text-[#0F172A] pt-1">
                  Baja en el menú y elige <strong>Agregar a inicio</strong>{' '}
                  <span className="inline-flex items-center justify-center w-7 h-7 align-middle rounded-lg bg-[#F2F4F7] text-[#0F172A]"><SquarePlus size={15} aria-hidden /></span>
                </p>
              </li>
              <li className="flex gap-3">
                <span className="w-7 h-7 shrink-0 rounded-full bg-[#EAF2FE] text-[#2563EB] text-sm font-semibold flex items-center justify-center">3</span>
                <div className="pt-1">
                  <p className="text-sm text-[#0F172A]">
                    Espera un momento: aparecen solos el logo y el nombre <strong>SimulaPAES</strong>. Toca <strong>Agregar</strong>, arriba a la derecha.
                  </p>
                  <div className="mt-3 inline-flex flex-col items-center gap-1.5 rounded-2xl bg-[#F2F4F7] px-5 py-3">
                    <img src={ICONO} alt="Ícono de SimulaPAES" width={56} height={56} className="w-14 h-14 rounded-[14px]" />
                    <span className="text-xs font-medium text-[#0F172A]">SimulaPAES</span>
                  </div>
                </div>
              </li>
            </ol>

            <p className="mt-5 text-xs text-[#64748B]">Después ábrela desde tu pantalla de inicio: se ve a pantalla completa y funciona aunque tengas mala señal.</p>
            <button onClick={cerrar} className="mt-4 w-full h-12 rounded-full bg-[#2563EB] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
              <Check size={16} aria-hidden /> Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default React.memo(InstalarIphone);
