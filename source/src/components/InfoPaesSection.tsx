import React, { useMemo, useState } from 'react';
import {
  CalendarPlus, CalendarDays, Check, ClipboardList, PencilLine, TrendingUp, Send, GraduationCap, Wallet, ChevronDown, ExternalLink, Backpack, Ban, ScrollText, Lightbulb, CircleHelp, Clock, MapPin,
} from 'lucide-react';
import Card from './Card';
import EncabezadoSeccion, { EncabezadoTarjeta } from './EncabezadoSeccion';
import {
  ACTUALIZADO, DIAS_RENDICION, EventoPaes, FAQ, FaseId, FASES, FUENTE_DIAS, MOMENTOS, MomentoTip, PROHIBIDO, QUE_LLEVAR, REGLAS_SALA, TIPS,
} from '../infoPaes';
import { descargarIcs } from '../calendarioIcs';
import { PRUEBAS, PruebaId } from '../constants';

// Color de cada fase (solo para el punto y la línea de tiempo; se ve bien en claro y oscuro).
const COLOR_FASE: Record<FaseId, string> = {
  inscripcion: '#64748B',
  rendicion: '#2563EB',
  resultados: '#D97706',
  postulacion: '#7C3AED',
  matricula: '#16A34A',
  beneficios: '#DB2777',
};

// Un ícono por fase, solo en su encabezado.
const ICONO_FASE: Record<FaseId, typeof CalendarDays> = {
  inscripcion: ClipboardList,
  rendicion: PencilLine,
  resultados: TrendingUp,
  postulacion: Send,
  matricula: GraduationCap,
  beneficios: Wallet,
};

// Etiqueta de una prueba con el mismo color que tiene en Mi puntaje.
function ChipPrueba({ id }: { id: PruebaId }) {
  const p = PRUEBAS[id];
  return (
    <span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: p.tint, color: p.ink }}>
      {p.short}
    </span>
  );
}

const CLAVE_CHECKLIST = 'paes_checklist_llevar';

const aFecha = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const DIA_MS = 86_400_000;
const diasEntre = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DIA_MS);
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => aFecha(iso).toLocaleDateString('es-CL', o).replace('.', '');
const fechaLarga = (iso: string) => fmt(iso, { weekday: 'short', day: 'numeric', month: 'short' });
const duracion = (min: number) => `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`;
const sumarMin = (hhmm: string, min: number) => {
  const [h, m] = hhmm.split(':').map(Number);
  const t = h * 60 + m + min;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

function horario(e: EventoPaes): string | null {
  if (e.fechaInicio !== e.fechaFin) {
    const ini = `${fechaLarga(e.fechaInicio)}${e.horaInicio ? ` ${e.horaInicio}` : ''}`;
    const fin = `${fechaLarga(e.fechaFin)}${e.horaFin ? ` ${e.horaFin}` : ''}`;
    return `${ini} → ${fin}`;
  }
  if (e.horaInicio && e.horaFin) return `${e.horaInicio} a ${e.horaFin}`;
  if (e.horaInicio) return e.horaInicio;
  if (e.horaFin) return `hasta las ${e.horaFin}`;
  return null;
}

function leerChecklist(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_CHECKLIST) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

const botonIcono =
  'shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F2F4F7] hover:text-[#2563EB] cursor-pointer';

function AgregarCalendario({ e }: { e: EventoPaes }) {
  return (
    <button onClick={() => descargarIcs([e], e.id)} className={botonIcono} aria-label={`Agregar "${e.titulo}" a mi calendario`} title="Agregar a mi calendario">
      <CalendarPlus size={18} />
    </button>
  );
}

function Fuente({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 py-3 -my-3 text-[11px] text-[#94A3B8] hover:text-[#2563EB] underline underline-offset-2">
      Fuente <ExternalLink size={10} aria-hidden />
    </a>
  );
}

function Plegable({ icono: Icono, titulo, children, abierto = false }: { icono: typeof Backpack; titulo: string; children: React.ReactNode; abierto?: boolean }) {
  return (
    <details open={abierto} className="group bg-white rounded-[24px] tarjeta">
      <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-3 min-h-[56px] px-5 cursor-pointer">
        <span className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-[#EAF2FE] text-[#2563EB] flex items-center justify-center" aria-hidden><Icono size={18} /></span>
          <span className="text-base font-semibold text-[#0F172A]">{titulo}</span>
        </span>
        <ChevronDown size={18} className="text-[#64748B] transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

function InfoPaesSection() {
  const hoy = useMemo(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }, []);
  const [marcados, setMarcados] = useState<string[]>(leerChecklist);
  const [verTerminadas, setVerTerminadas] = useState<Set<FaseId>>(new Set());

  const estadoEvento = (e: EventoPaes) => {
    const ini = aFecha(e.fechaInicio), fin = aFecha(e.fechaFin);
    if (fin < hoy) return 'pasado' as const;
    if (ini <= hoy) return 'en_curso' as const;
    return 'futuro' as const;
  };

  // "Lo que viene": el próximo evento importante (o en curso) según la fecha de hoy.
  const proximo = useMemo(() => {
    const todos = FASES.flatMap((f) => f.eventos.map((e) => ({ e, fase: f })))
      .filter(({ e }) => e.importante && aFecha(e.fechaFin) >= hoy)
      .sort((a, b) => aFecha(a.e.fechaInicio).getTime() - aFecha(b.e.fechaInicio).getTime());
    return todos[0] ?? null;
  }, [hoy]);

  const cuando = (e: EventoPaes) => {
    const ini = aFecha(e.fechaInicio);
    if (ini <= hoy) return e.fechaInicio === e.fechaFin ? 'Hoy' : `En curso · hasta el ${fechaLarga(e.fechaFin)}`;
    const n = diasEntre(hoy, ini);
    return n === 1 ? 'Mañana' : `En ${n} días`;
  };

  const ultimaPrueba = DIAS_RENDICION[DIAS_RENDICION.length - 1].fecha;
  const mostrarDias = aFecha(ultimaPrueba) >= hoy;

  const alternarMarcado = (item: string) =>
    setMarcados((prev) => {
      const next = prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item];
      try { localStorage.setItem(CLAVE_CHECKLIST, JSON.stringify(next)); } catch {}
      return next;
    });

  const todosEventos = FASES.flatMap((f) => f.eventos);
  const futuros = todosEventos.filter((e) => aFecha(e.fechaFin) >= hoy);

  return (
    <div className="space-y-6">
      <EncabezadoSeccion titulo="Calendario PAES">
        Fechas oficiales del Proceso de Admisión 2027 y todo lo que necesitas para el día de la prueba.
      </EncabezadoSeccion>

      {/* Lo que viene */}
      {proximo && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide" style={{ color: COLOR_FASE[proximo.fase.id] }}>
              <span className="w-2 h-2 rounded-full" style={{ background: COLOR_FASE[proximo.fase.id] }} aria-hidden />
              Lo que viene · {proximo.fase.titulo}
            </span>
            <AgregarCalendario e={proximo.e} />
          </div>
          <div>
            <div className="text-[28px] md:text-[32px] font-semibold tracking-[-0.02em] leading-tight text-[#0F172A]">{cuando(proximo.e)}</div>
            <div className="mt-1 text-lg font-semibold text-[#0F172A]">{proximo.e.titulo}</div>
            <div className="mt-0.5 text-sm text-[#64748B] first-letter:uppercase">
              {fechaLarga(proximo.e.fechaInicio)}
              {horario(proximo.e) && proximo.e.fechaInicio === proximo.e.fechaFin && <> · {horario(proximo.e)}</>}
              {proximo.e.fechaInicio !== proximo.e.fechaFin && <> → {fechaLarga(proximo.e.fechaFin)}</>}
            </div>
            {proximo.e.pruebas && <div className="flex flex-wrap gap-1.5 mt-2">{proximo.e.pruebas.map((id) => <ChipPrueba key={id} id={id} />)}</div>}
            <p className="mt-2 text-sm text-[#475569]">{proximo.e.detalle}</p>
          </div>
          {proximo.e.accion && (
            proximo.e.linkAccion ? (
              <a href={proximo.e.linkAccion} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#2563EB] text-white text-sm font-semibold">
                {proximo.e.accion} <ExternalLink size={14} aria-hidden />
              </a>
            ) : (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-[#1E40AF] bg-[#EAF2FE] rounded-full px-4 py-2.5">
                <Check size={16} aria-hidden /> {proximo.e.accion}
              </p>
            )
          )}
        </Card>
      )}

      {/* Días de prueba */}
      {mostrarDias && (
        <Card className="space-y-4">
          <EncabezadoTarjeta icono={Clock} titulo="Días de prueba">
            Llega al menos 15 minutos antes de cada prueba. En Rapa Nui, todo es una hora antes.
          </EncabezadoTarjeta>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {DIAS_RENDICION.map((d, i) => {
              const esHoy = diasEntre(hoy, aFecha(d.fecha)) === 0;
              const paso = aFecha(d.fecha) < hoy;
              return (
                <div key={d.fecha} className={`rounded-2xl border p-4 ${esHoy ? 'border-[#2563EB] bg-[#EAF2FE]' : 'border-[#E8ECF1]'} ${paso ? 'opacity-50' : ''}`}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#2563EB]">Día {i + 1}{esHoy && ' · hoy'}</span>
                    <span className="text-sm font-semibold text-[#0F172A] first-letter:uppercase">{fechaLarga(d.fecha)}</span>
                  </div>
                  <ul className="mt-3 space-y-3">
                    {d.pruebas.map((p) => (
                      <li key={p.prueba} className="flex gap-3">
                        <span className="w-12 shrink-0 text-sm font-semibold tabular-nums text-[#0F172A]">{p.horaInicio}</span>
                        <span
                          className="min-w-0 flex-1 border-l-[3px] pl-3"
                          style={{ borderColor: p.id ? PRUEBAS[p.id].color : '#94A3B8' }}
                        >
                          <span className="block text-sm font-semibold leading-snug" style={{ color: p.id ? PRUEBAS[p.id].ink : undefined }}>
                            {!p.id && <MapPin size={13} className="inline -mt-0.5 mr-1 text-[#64748B]" aria-hidden />}
                            {p.prueba}
                          </span>
                          <span className="block text-[11px] text-[#64748B] tabular-nums">
                            {duracion(p.duracionMinutos)} · termina {sumarMin(p.horaInicio, p.duracionMinutos)}{p.nota && ` · ${p.nota}`}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] text-[#94A3B8]">Las pruebas empiezan a contar después de las instrucciones.</p>
            <Fuente href={FUENTE_DIAS} />
          </div>
        </Card>
      )}

      {/* Línea de tiempo por fases */}
      <Card className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <EncabezadoTarjeta icono={CalendarDays} titulo="Todo el proceso">
            Lo que ya pasó aparece atenuado. Toca <CalendarPlus size={12} className="inline -mt-0.5" aria-label="agregar" /> para guardar una fecha con recordatorio.
          </EncabezadoTarjeta>
        </div>
        <button
          onClick={() => descargarIcs(futuros, 'calendario-paes-2027')}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border border-[#BFDBFE] text-[#1E40AF] text-sm font-semibold hover:bg-[#EAF2FE] cursor-pointer"
        >
          <CalendarPlus size={16} aria-hidden /> Agregar las {futuros.length} fechas que vienen a mi calendario
        </button>

        <div className="space-y-4">
          {FASES.map((f) => {
            const estados = f.eventos.map(estadoEvento);
            const terminada = estados.every((s) => s === 'pasado');
            const enCurso = !terminada && estados.some((s) => s !== 'futuro');
            const color = COLOR_FASE[f.id];
            const abierta = !terminada || verTerminadas.has(f.id);
            return (
              <section key={f.id} aria-label={f.titulo}>
                <button
                  onClick={() => terminada && setVerTerminadas((prev) => { const n = new Set(prev); if (n.has(f.id)) n.delete(f.id); else n.add(f.id); return n; })}
                  className={`w-full min-h-[44px] flex items-center justify-between gap-3 text-left ${terminada ? 'cursor-pointer' : 'cursor-default'}`}
                  aria-expanded={abierta}
                  disabled={!terminada}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${color}1F`, color }} aria-hidden>
                      {React.createElement(ICONO_FASE[f.id], { size: 16 })}
                    </span>
                    <span className="text-base font-semibold text-[#0F172A]">{f.titulo}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs font-medium text-[#64748B]">
                    {terminada ? <>Terminada <ChevronDown size={14} className={`transition-transform ${abierta ? 'rotate-180' : ''}`} aria-hidden /></> : enCurso ? <span style={{ color }}>En curso</span> : 'Próxima'}
                  </span>
                </button>

                {abierta && (
                  <ol className="mt-2 ml-[15px] border-l-2 pl-4 space-y-3" style={{ borderColor: `${color}66` }}>
                    {f.eventos.map((e) => {
                      const st = estadoEvento(e);
                      const h = horario(e);
                      return (
                        <li key={e.id} className={`relative ${st === 'pasado' ? 'opacity-55' : ''}`}>
                          <span
                            className="absolute -left-[23px] top-4 w-3 h-3 rounded-full border-2 bg-white"
                            style={{ borderColor: color, background: st === 'futuro' ? undefined : color }}
                            aria-hidden
                          />
                          <div className={`flex gap-3 rounded-2xl p-3 ${st === 'en_curso' ? 'bg-[#EAF2FE]' : ''}`}>
                            <div className="w-12 shrink-0 text-center leading-none pt-0.5" aria-hidden>
                              <div className="text-[10px] font-semibold uppercase text-[#64748B]">{fmt(e.fechaInicio, { weekday: 'short' })}</div>
                              <div className="text-xl font-semibold tabular-nums mt-0.5" style={{ color: st === 'pasado' ? undefined : color }}>{aFecha(e.fechaInicio).getDate()}</div>
                              <div className="text-[10px] font-semibold uppercase text-[#64748B] mt-0.5">{fmt(e.fechaInicio, { month: 'short' })}</div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-sm font-semibold text-[#0F172A] leading-snug">{e.titulo}</span>
                                {st === 'en_curso' && <span className="text-[10px] font-semibold uppercase text-[#1E40AF]">en curso</span>}
                                {st === 'pasado' && <Check size={14} className="text-[#64748B]" aria-label="ya pasó" />}
                                {e.porConfirmar && <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">por confirmar</span>}
                              </div>
                              {h && <div className="text-xs font-medium text-[#475569] tabular-nums mt-0.5 first-letter:uppercase">{h}</div>}
                              {e.pruebas && <div className="flex flex-wrap gap-1.5 mt-1.5">{e.pruebas.map((id) => <ChipPrueba key={id} id={id} />)}</div>}
                              <p className="text-xs text-[#64748B] mt-1">{e.detalle}</p>
                              {st !== 'pasado' && (
                                <div className="flex items-center justify-between gap-2 -mb-2">
                                  {e.accion ? (
                                    e.linkAccion ? (
                                      <a href={e.linkAccion} target="_blank" rel="noopener noreferrer" className="py-3 text-sm font-semibold text-[#2563EB] leading-tight">
                                        {e.accion} <ExternalLink size={12} className="inline -mt-0.5" aria-hidden />
                                      </a>
                                    ) : (
                                      <p className="py-3 text-xs font-medium text-[#1E40AF]">→ {e.accion}</p>
                                    )
                                  ) : <span />}
                                  <AgregarCalendario e={e} />
                                </div>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            );
          })}
        </div>
      </Card>

      {/* Guía para el día de la prueba */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[#0F172A] px-1">Guía para el día de la prueba</h2>

        <Plegable icono={Backpack} titulo="Qué llevar" abierto={mostrarDias}>
          <ul className="space-y-1">
            {QUE_LLEVAR.map((q) => {
              const ok = marcados.includes(q.item);
              return (
                <li key={q.item}>
                  <label className="flex items-start gap-3 min-h-[44px] py-2 cursor-pointer">
                    <input type="checkbox" checked={ok} onChange={() => alternarMarcado(q.item)} className="mt-0.5 w-5 h-5 accent-[#2563EB] cursor-pointer shrink-0" />
                    <span>
                      <span className={`block text-sm font-medium ${ok ? 'text-[#94A3B8] line-through' : 'text-[#0F172A]'}`}>{q.item}</span>
                      <span className="block text-xs text-[#64748B]">{q.detalle}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center justify-between gap-3 mt-2">
            <p className="text-[11px] text-[#94A3B8]">Tus marcas se guardan en este dispositivo.</p>
            <Fuente href={QUE_LLEVAR[0].fuente} />
          </div>
        </Plegable>

        <Plegable icono={Ban} titulo="Qué está prohibido">
          <ul className="space-y-3">
            {PROHIBIDO.map((p) => (
              <li key={p.item} className="flex gap-3">
                <Ban size={16} className="mt-0.5 shrink-0 text-[#DC2626]" aria-hidden />
                <span>
                  <span className="block text-sm font-medium text-[#0F172A]">{p.item}</span>
                  <span className="block text-xs text-[#64748B]">{p.consecuencia}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 text-right"><Fuente href={PROHIBIDO[0].fuente} /></div>
        </Plegable>

        <Plegable icono={ScrollText} titulo="Reglas en la sala">
          <ol className="space-y-2.5 list-decimal pl-5 marker:text-[#94A3B8] marker:text-xs">
            {REGLAS_SALA.map((r) => <li key={r.regla} className="text-sm text-[#0F172A]">{r.regla}</li>)}
          </ol>
          <div className="mt-3 text-right"><Fuente href={REGLAS_SALA[0].fuente} /></div>
        </Plegable>

        <Plegable icono={Lightbulb} titulo="Consejos">
          <div className="space-y-4">
            {(Object.keys(MOMENTOS) as MomentoTip[]).map((m) => (
              <div key={m}>
                <div className="text-xs font-semibold uppercase tracking-wide text-[#2563EB]">{MOMENTOS[m]}</div>
                <ul className="mt-1.5 space-y-1.5">
                  {TIPS.filter((t) => t.momento === m).map((t) => <li key={t.tip} className="text-sm text-[#0F172A]">· {t.tip}</li>)}
                </ul>
              </div>
            ))}
            <p className="text-[11px] text-[#94A3B8]">Son recomendaciones, no reglas oficiales.</p>
          </div>
        </Plegable>

        <Plegable icono={CircleHelp} titulo="Preguntas frecuentes">
          <div className="divide-y divide-[#E8ECF1]">
            {FAQ.map((q) => (
              <details key={q.pregunta} className="group/q">
                <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-3 min-h-[48px] py-2 cursor-pointer text-sm font-medium text-[#0F172A]">
                  {q.pregunta}
                  <ChevronDown size={16} className="shrink-0 text-[#94A3B8] transition-transform group-open/q:rotate-180" aria-hidden />
                </summary>
                <div className="pb-3 space-y-1">
                  <p className="text-sm text-[#475569]">{q.respuesta}</p>
                  <Fuente href={q.fuente} />
                </div>
              </details>
            ))}
          </div>
        </Plegable>
      </div>

      <p className="flex items-start gap-2 text-[11px] text-[#94A3B8] px-1">
        <MapPin size={12} className="mt-0.5 shrink-0" aria-hidden />
        <span>
          Fuentes oficiales: DEMRE (demre.cl/calendario), Acceso Mineduc y Beneficios Estudiantiles. Actualizado el {fechaLarga(ACTUALIZADO)}.
          Las fechas pueden cambiar: revisa siempre <a href="https://demre.cl/calendario" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">demre.cl</a> antes de cada etapa.
        </span>
      </p>
    </div>
  );
}

export default React.memo(InfoPaesSection);
