import { describe, expect, it } from 'vitest';
import { calculatePonderado, carreraPorIndice, correctasEquivalentes, decodeState, encodeState, puntajePrueba, resolverCarreraLegacy } from './utils';
import { categoriaGenerica } from './categoriasAlias';
import { formatoTitulo, nemFromGrade, tablasPAES } from './data';
import { TABLAS_NEM } from './tablasNem';
import { AppState, CarreraConDetalle, ElectiveType, Ponderacion } from './types';

function carrera(electivaTipo: ElectiveType, w: Partial<Ponderacion>): CarreraConDetalle {
  return {
    id: 'test',
    nombre: 'Carrera de prueba',
    categoria: 'test',
    categoriaOriginal: 'test',
    universidadNombre: 'Universidad de prueba',
    universidadTipo: 'CRUCH',
    sedeNombre: 'Sede Principal',
    region: null,
    anioAdmision: 2027,
    tier: 'verified',
    electivaTipo,
    vacantes: null,
    puntajeCorte: null,
    ponderacion: {
      carreraId: 'test',
      anioAdmision: 2027,
      nemPct: 10,
      rankingPct: 20,
      lecturaPct: 20,
      m1Pct: 30,
      m2Pct: 0,
      cienciasPct: 20,
      historiaPct: 20,
      ...w,
    },
  };
}

// Correctas usadas en todos los casos: lectora 40, m1 40, m2 20, ciencias 50, historia 30.
const L = tablasPAES.lectora[40]; // 671
const M1 = tablasPAES.m1[40]; // 664
const M2 = tablasPAES.m2[20]; // 512
const CI = tablasPAES.ciencias_biologia[50]; // 638
const HI = tablasPAES.historia[30]; // 555

const pond = (c: CarreraConDetalle, directos = {}) =>
  calculatePonderado(700, 750, 40, 40, 20, 50, 30, 'biologia', c, directos);

const esperado = (parts: [number, number][]) =>
  Math.round(parts.reduce((s, [p, pct]) => s + p * pct, 0)) / 100;

describe('calculatePonderado', () => {
  it('usa ciencias cuando la electiva es ciencias', () => {
    expect(pond(carrera('ciencias', {}))).toBe(
      esperado([[700, 10], [750, 20], [L, 20], [M1, 30], [CI, 20]])
    );
  });

  it('usa historia cuando la electiva es historia', () => {
    expect(pond(carrera('historia', {}))).toBe(
      esperado([[700, 10], [750, 20], [L, 20], [M1, 30], [HI, 20]])
    );
  });

  it('con electiva "mejor" toma la prueba de mayor puntaje', () => {
    const c = carrera('mejor', {});
    expect(pond(c)).toBe(pond(carrera('ciencias', {}))); // ciencias 638 > historia 555
    const conHistoriaAlta = calculatePonderado(700, 750, 40, 40, 20, 0, 60, 'biologia', c);
    expect(conHistoriaAlta).toBe(
      esperado([[700, 10], [750, 20], [L, 20], [M1, 30], [tablasPAES.historia[60], 20]])
    );
  });

  it('suma M2 cuando la carrera la pondera', () => {
    const c = carrera('ciencias', { m1Pct: 20, m2Pct: 10 });
    expect(pond(c)).toBe(esperado([[700, 10], [750, 20], [L, 20], [M1, 20], [M2, 10], [CI, 20]]));
  });

  it('la prueba especial no se simula: su porcentaje no suma puntaje', () => {
    const c = carrera('ciencias', { nemPct: 10, rankingPct: 10, lecturaPct: 10, m1Pct: 10, cienciasPct: 10, pruebaEspecialPct: 50 });
    expect(pond(c)).toBe(esperado([[700, 10], [750, 10], [L, 10], [M1, 10], [CI, 10]]));
  });

  it('respeta los puntajes ingresados directamente', () => {
    const c = carrera('ciencias', {});
    expect(pond(c, { lectora: 900 })).toBe(
      esperado([[700, 10], [750, 20], [900, 20], [M1, 30], [CI, 20]])
    );
  });

  it('devuelve null sin ponderación', () => {
    expect(pond({ ...carrera('ciencias', {}), ponderacion: null })).toBeNull();
  });
});

describe('conversión de correctas a puntaje', () => {
  it('lee la tabla oficial de cada prueba', () => {
    expect(puntajePrueba('lectora', 0, 'fisica')).toBe(100);
    expect(puntajePrueba('lectora', 60, 'fisica')).toBe(1000);
    expect(puntajePrueba('m1', 40, 'fisica')).toBe(664);
    expect(puntajePrueba('m2', 49, 'fisica')).toBe(1000);
  });

  it('ciencias usa la tabla del módulo elegido', () => {
    expect(puntajePrueba('ciencias', 50, 'biologia')).toBe(638);
    expect(puntajePrueba('ciencias', 50, 'fisica')).toBe(636);
    expect(puntajePrueba('ciencias', 50, 'quimica')).toBe(629);
  });

  it('correctasEquivalentes es la inversa aproximada', () => {
    expect(correctasEquivalentes('m1', 664, 'fisica')).toBe(40);
    expect(correctasEquivalentes('m1', 665, 'fisica')).toBe(40);
  });
});

describe('enlaces compartidos', () => {
  const base: AppState = {
    grades: { g1: '6,5', g2: '', g3: '', g4: '' },
    manualNem: '', manualRanking: '', grupoEducativo: 'CH_DIURNO', percentilGeneracion: '',
    scores: { lectora: 1, m1: 2, m2: 3, ciencias: 4, historia: 5 },
    cienciasModule: 'fisica', modoPuntaje: [], puntajesDirectos: {},
    targetCareer: 'medicina', targetCarreraId: 'uc-medicina', compareSlots: ['', '', ''], favoritos: [], puntajesOficiales: { nem: '850', m1: '800' },
  };

  it('codifica y decodifica el id fijo de la carrera', () => {
    const d = decodeState(encodeState(base))!;
    expect(d.targetCareer).toBe('medicina');
    expect(d.targetCarreraId).toBe('uc-medicina');
    expect(d.legacyUniIndex).toBeUndefined();
    expect(d.puntajesOficiales).toEqual({ nem: '850', m1: '800' });
  });

  it('traduce el formato antiguo tc + tui', () => {
    const antiguo = btoa(JSON.stringify({ tc: 'medicina', tui: 1 }));
    const d = decodeState(antiguo)!;
    expect(d.targetCarreraId).toBe('');
    expect(d.legacyUniIndex).toBe(1);
    const porCategoria = { medicina: [carrera('ciencias', {}), { ...carrera('ciencias', {}), id: 'uch-medicina' }] };
    expect(resolverCarreraLegacy(porCategoria, d.targetCareer!, d.legacyUniIndex!)).toBe('uch-medicina');
    expect(resolverCarreraLegacy(porCategoria, 'no-existe', 0)).toBe('');
  });
});

describe('categorías agrupadas', () => {
  const c = (id: string, categoria: string, categoriaOriginal: string) => ({ ...carrera('ciencias', {}), id, categoria, categoriaOriginal });
  const porCategoria = {
    'ingenieria-comercial': [c('a', 'ingenieria-comercial', 'ingenieria-comercial'), c('b', 'ingenieria-comercial', 'ingenieria-comercial-con'), c('d', 'ingenieria-comercial', 'ingenieria-comercial-con')],
  };

  it('los índices antiguos de una variante agrupada siguen apuntando a la misma carrera', () => {
    expect(carreraPorIndice(porCategoria, 'ingenieria-comercial', 0)?.id).toBe('a');
    expect(carreraPorIndice(porCategoria, 'ingenieria-comercial-con', 1)?.id).toBe('d');
    expect(resolverCarreraLegacy(porCategoria, 'ingenieria-comercial-con', 0)).toBe('b');
  });

  it('no fusiona civil con ejecución, bachilleratos ni pedagogías distintas', () => {
    expect(categoriaGenerica('ingenieria-civil-en-informatica')).toBe('ingenieria-civil-informatica');
    expect(categoriaGenerica('ingenieria-en-informatica')).toBe('ingenieria-en-informatica');
    expect(categoriaGenerica('bachillerato-de-ingenieria-comercial')).toBe('bachillerato-de-ingenieria-comercial');
    expect(categoriaGenerica('pedagogia-en-educacion-basica-con')).toBe('pedagogia-en-educacion-basica');
    expect(categoriaGenerica('pedagogia-en-educacion-general-basica-con')).toBe('pedagogia-en-educacion-general-basica');
  });
});

describe('nombres de categoría', () => {
  it('pasa los nombres DEMRE a formato título', () => {
    expect(formatoTitulo('INGENIERÍA EN ALIMENTOS')).toBe('Ingeniería en Alimentos');
    expect(formatoTitulo('PEDAGOGÍA EN EDUCACIÓN BÁSICA CON MENCIÓN')).toBe('Pedagogía en Educación Básica con Mención');
    expect(formatoTitulo('DE LA ÑUBLE Y M/LENGUAJE')).toBe('De la Ñuble y M/Lenguaje');
  });
});

describe('NEM oficial DEMRE', () => {
  it('usa la tabla de cada grupo de egreso', () => {
    expect(nemFromGrade(4.0)).toBe(100);
    expect(nemFromGrade(5.0)).toBe(415);
    expect(nemFromGrade(6.0)).toBe(713);
    expect(nemFromGrade(6.5)).toBe(856);
    expect(nemFromGrade(7.0)).toBe(1000);
    expect(nemFromGrade(5.0, 'ADULTOS')).toBe(419);
    expect(nemFromGrade(5.0, 'TECNICO_PROFESIONAL')).toBe(418);
  });

  it('redondea el promedio a la centésima y cubre todo el rango', () => {
    expect(nemFromGrade(6.004)).toBe(713);
    expect(nemFromGrade(6.005)).toBe(716);
    expect(nemFromGrade(3.5)).toBe(100);
    for (const t of Object.values(TABLAS_NEM)) {
      expect(t).toHaveLength(301);
      expect(t.every((v, i) => i === 0 || v >= t[i - 1])).toBe(true);
    }
  });
});
