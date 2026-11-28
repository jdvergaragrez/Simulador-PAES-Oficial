import { describe, expect, it } from 'vitest';
import { DIAS_RENDICION, FASES } from './infoPaes';
import { generarIcs } from './calendarioIcs';

describe('calendario PAES', () => {
  const eventos = FASES.flatMap((f) => f.eventos);

  it('fechas válidas, ids únicos y cada fase en orden', () => {
    expect(new Set(eventos.map((e) => e.id)).size).toBe(eventos.length);
    for (const e of eventos) {
      expect(e.fechaInicio).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.fechaFin >= e.fechaInicio, e.id).toBe(true);
      expect(e.titulo.length, e.id).toBeLessThanOrEqual(40);
    }
    for (const f of FASES) {
      const ini = f.eventos.map((e) => e.fechaInicio);
      expect(ini, f.id).toEqual([...ini].sort());
    }
  });

  it('fechas clave según el calendario oficial de DEMRE', () => {
    const porId = Object.fromEntries(eventos.map((e) => [e.id, e]));
    expect(porId['resultados-paes']).toMatchObject({ fechaInicio: '2027-01-04', horaInicio: '08:00' });
    expect(porId['postulaciones']).toMatchObject({ fechaInicio: '2027-01-04', fechaFin: '2027-01-07', horaFin: '13:00' });
    expect(porId['resultados-seleccion']).toMatchObject({ fechaInicio: '2027-01-18', horaInicio: '12:00' });
    expect(porId['preseleccion'].fechaInicio).toBe('2027-01-14');
    expect(DIAS_RENDICION.map((d) => d.fecha)).toEqual(['2026-11-30', '2026-12-01', '2026-12-02']);
  });

  it('genera un .ics válido con horas de Chile y eventos de día completo', () => {
    const ics = generarIcs(eventos, new Date('2026-11-28T12:00:00Z'));
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(eventos.length);
    expect(ics).toContain('DTSTART;TZID=America/Santiago:20270104T080000');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270119');
    expect(ics).toContain('DTEND;VALUE=DATE:20270122'); // matrícula 19–21: fin exclusivo
    expect(ics).toContain('TRIGGER:-P1D');
  });
});
