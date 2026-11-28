// Calendario y guía del Proceso de Admisión 2027 para la sección "Calendario PAES".
// Base: JSON investigado con fuentes oficiales y contrastado con el calendario de DEMRE
// (demre.cl/calendario, revisado el 2026-11-28). Para actualizarlo, cambia los datos aquí y
// la fecha de `ACTUALIZADO`. Horas en Chile continental; Rapa Nui, una hora menos.

import type { PruebaId } from './constants';

export type TipoEvento = 'hito' | 'plazo' | 'rendicion' | 'publicacion';
export type FaseId = 'inscripcion' | 'rendicion' | 'resultados' | 'postulacion' | 'matricula' | 'beneficios';

export interface EventoPaes {
  id: string;
  titulo: string;
  tipo: TipoEvento;
  fechaInicio: string; // AAAA-MM-DD
  fechaFin: string;
  horaInicio: string | null; // HH:MM
  horaFin: string | null;
  importante: boolean;
  detalle: string;
  accion: string | null;
  linkAccion: string | null;
  porConfirmar?: boolean;
  pruebas?: PruebaId[]; // pruebas que se rinden ese día (para pintarlas con su color)
  fuente: string;
}

export interface FasePaes {
  id: FaseId;
  titulo: string;
  eventos: EventoPaes[];
}

export interface PruebaDia {
  id: PruebaId | null; // null: reconocimiento de salas
  prueba: string;
  horaInicio: string;
  duracionMinutos: number;
  nota: string | null;
}

export interface DiaRendicion {
  fecha: string;
  pruebas: PruebaDia[];
}

export const ACTUALIZADO = '2026-11-28';

const DEMRE = 'https://demre.cl/calendario';
const ACCESO_PAES = 'https://acceso.mineduc.cl/paes/';
const ACCESO_FAQ = 'https://acceso.mineduc.cl/preguntas-frecuentes/admision-universidades/';
const PORTAL_APLICACION = 'https://acceso.mineduc.cl/admision-universidades-2023/portalaplicacion/';
const POSTULACION = 'https://acceso.mineduc.cl/postulacioncentralizada/';
const FUAS = 'https://postulacion.beneficiosestudiantiles.cl/fuas/';
const RESULTADOS_BENEFICIOS = 'https://resultados.beneficiosestudiantiles.cl/';
const FOLLETO = 'https://acceso.mineduc.cl/wp-content/uploads/2026/06/2027-26-06-16-paes-invierno-oficial-competencia-lectora-p2027.pdf';

export const FASES: FasePaes[] = [
  {
    id: 'inscripcion',
    titulo: 'Inscripción',
    eventos: [
      { id: 'apertura-inscripcion', titulo: 'Apertura inscripción PAES Regular', tipo: 'hito', fechaInicio: '2026-06-01', fechaFin: '2026-06-01', horaInicio: '09:00', horaFin: null, importante: true, detalle: 'Inicio de la inscripción a la PAES Regular 2026 para la Admisión 2027.', accion: null, linkAccion: null, fuente: DEMRE },
      { id: 'cierre-inscripcion', titulo: 'Cierre inscripción PAES Regular', tipo: 'plazo', fechaInicio: '2026-07-27', fechaFin: '2026-07-27', horaInicio: null, horaFin: '13:00', importante: true, detalle: 'Plazo extendido desde el 22 de julio. No hay periodo extraordinario de inscripción.', accion: null, linkAccion: null, fuente: DEMRE },
      { id: 'apelacion-inscripcion', titulo: 'Apelación a la inscripción', tipo: 'plazo', fechaInicio: '2026-07-28', fechaFin: '2026-07-28', horaInicio: '09:00', horaFin: '17:00', importante: false, detalle: 'Único día para apelar si hubo un problema con tu inscripción.', accion: null, linkAccion: null, fuente: DEMRE },
      { id: 'locales-tarjeta', titulo: 'Locales y tarjeta de identificación', tipo: 'publicacion', fechaInicio: '2026-11-27', fechaFin: '2026-11-27', horaInicio: '09:00', horaFin: null, importante: true, detalle: 'Tu local de rendición aparece en la nueva Tarjeta de Identificación del Portal de Inscripción.', accion: 'Descarga e imprime tu tarjeta', linkAccion: PORTAL_APLICACION, fuente: DEMRE },
    ],
  },
  {
    id: 'rendicion',
    titulo: 'Rendición',
    eventos: [
      { id: 'paes-invierno', titulo: 'PAES de Invierno', tipo: 'rendicion', fechaInicio: '2026-06-15', fechaFin: '2026-06-17', horaInicio: null, horaFin: null, importante: false, detalle: 'Aplicación de invierno del mismo Proceso de Admisión 2027.', accion: null, linkAccion: null, fuente: DEMRE },
      { id: 'apelacion-rendicion', titulo: 'Apelación a la rendición', tipo: 'plazo', fechaInicio: '2026-11-27', fechaFin: '2026-12-04', horaInicio: '09:00', horaFin: '13:00', importante: false, detalle: 'Periodo para apelar sobre tu rendición de la PAES Regular 2026. Cierra el 4 de diciembre a las 13:00.', accion: 'Revisa el procedimiento oficial', linkAccion: ACCESO_PAES, fuente: DEMRE },
      { id: 'reconocimiento-salas', titulo: 'Reconocimiento de salas', tipo: 'hito', fechaInicio: '2026-11-30', fechaFin: '2026-11-30', horaInicio: '12:00', horaFin: '13:00', importante: true, detalle: 'Para todas las personas inscritas: ubica tu local y tu sala antes de la primera prueba.', accion: 'Ve a tu local y revisa el recorrido', linkAccion: null, fuente: DEMRE },
      { id: 'dia-1', titulo: 'PAES día 1: Matemática 2', tipo: 'rendicion', fechaInicio: '2026-11-30', fechaFin: '2026-11-30', horaInicio: '15:00', horaFin: null, importante: true, detalle: 'Competencia Matemática 2 (M2).', accion: 'Llega al menos 15 minutos antes', linkAccion: null, pruebas: ['m2'], fuente: DEMRE },
      { id: 'dia-2', titulo: 'PAES día 2: Lectora y Ciencias', tipo: 'rendicion', fechaInicio: '2026-12-01', fechaFin: '2026-12-01', horaInicio: '09:00', horaFin: null, importante: true, detalle: '09:00 Competencia Lectora · 15:00 Ciencias.', accion: 'Llega al menos 15 minutos antes', linkAccion: null, pruebas: ['lectora', 'ciencias'], fuente: DEMRE },
      { id: 'dia-3', titulo: 'PAES día 3: Matemática 1 e Historia', tipo: 'rendicion', fechaInicio: '2026-12-02', fechaFin: '2026-12-02', horaInicio: '09:00', horaFin: null, importante: true, detalle: '09:00 Competencia Matemática 1 (M1) · 15:00 Historia y Ciencias Sociales.', accion: 'Llega al menos 15 minutos antes', linkAccion: null, pruebas: ['m1', 'historia'], fuente: DEMRE },
    ],
  },
  {
    id: 'resultados',
    titulo: 'Resultados',
    eventos: [
      { id: 'resultados-paes', titulo: 'Resultados de la PAES', tipo: 'publicacion', fechaInicio: '2027-01-04', fechaFin: '2027-01-04', horaInicio: '08:00', horaFin: null, importante: true, detalle: 'Publicación de los puntajes de la PAES Regular.', accion: 'Revisa tus puntajes', linkAccion: PORTAL_APLICACION, fuente: DEMRE },
      { id: 'resultados-seleccion', titulo: 'Resultados de selección', tipo: 'publicacion', fechaInicio: '2027-01-18', fechaFin: '2027-01-18', horaInicio: '12:00', horaFin: null, importante: true, detalle: 'Sabrás si quedaste seleccionado o seleccionada, o en lista de espera.', accion: 'Revisa tu resultado', linkAccion: POSTULACION, fuente: DEMRE },
    ],
  },
  {
    id: 'postulacion',
    titulo: 'Postulación',
    eventos: [
      { id: 'cierre-simulador', titulo: 'Cierre simulador de postulaciones', tipo: 'plazo', fechaInicio: '2026-12-15', fechaFin: '2026-12-15', horaInicio: null, horaFin: '12:00', importante: false, detalle: 'El simulador oficial del Mineduc para practicar tu postulación cierra este día.', accion: null, linkAccion: null, fuente: DEMRE },
      { id: 'postulaciones', titulo: 'Postulaciones', tipo: 'plazo', fechaInicio: '2027-01-04', fechaFin: '2027-01-07', horaInicio: '09:00', horaFin: '13:00', importante: true, detalle: 'Del 4 de enero a las 09:00 al 7 de enero a las 13:00. Puedes modificar tus preferencias hasta el cierre.', accion: 'Postula en Acceso Mineduc', linkAccion: POSTULACION, fuente: DEMRE },
      { id: 'instrucciones-matricula', titulo: 'Instrucciones de matrícula', tipo: 'publicacion', fechaInicio: '2027-01-07', fechaFin: '2027-01-07', horaInicio: null, horaFin: null, importante: false, detalle: 'Publicación oficial de las instrucciones para matricularse.', accion: null, linkAccion: null, fuente: DEMRE },
    ],
  },
  {
    id: 'matricula',
    titulo: 'Matrícula',
    eventos: [
      { id: 'matricula-1', titulo: 'Matrícula: primera etapa', tipo: 'plazo', fechaInicio: '2027-01-19', fechaFin: '2027-01-21', horaInicio: null, horaFin: null, importante: true, detalle: 'Matrícula de quienes quedaron seleccionados. Horarios y trámites según cada universidad.', accion: 'Matricúlate dentro del plazo', linkAccion: null, fuente: DEMRE },
      { id: 'matricula-2', titulo: 'Matrícula: segunda etapa', tipo: 'plazo', fechaInicio: '2027-01-22', fechaFin: '2027-01-28', horaInicio: null, horaFin: null, importante: true, detalle: 'Las universidades llaman a sus listas de espera según las vacantes disponibles.', accion: 'Revisa a diario los llamados de tu universidad', linkAccion: null, fuente: DEMRE },
    ],
  },
  {
    id: 'beneficios',
    titulo: 'Becas y gratuidad',
    eventos: [
      { id: 'fuas', titulo: 'Postulación FUAS', tipo: 'plazo', fechaInicio: '2026-10-01', fechaFin: '2026-11-06', horaInicio: null, horaFin: null, importante: true, detalle: 'Formulario para gratuidad, becas y créditos. Cierre extendido desde el 22 de octubre al 6 de noviembre.', accion: null, linkAccion: null, fuente: FUAS },
      { id: 'nivel-socioeconomico', titulo: 'Nivel socioeconómico', tipo: 'publicacion', fechaInicio: '2026-12-17', fechaFin: '2026-12-17', horaInicio: null, horaFin: null, importante: true, detalle: 'Publicación de la información de nivel socioeconómico de quienes postularon al FUAS.', accion: 'Revisa tu información', linkAccion: RESULTADOS_BENEFICIOS, fuente: FUAS },
      { id: 'preseleccion', titulo: 'Preselección de beneficios', tipo: 'publicacion', fechaInicio: '2027-01-14', fechaFin: '2027-01-14', horaInicio: null, horaFin: null, importante: true, detalle: 'Resultados de preselección de gratuidad, becas y renovantes.', accion: 'Revisa tu preselección', linkAccion: RESULTADOS_BENEFICIOS, fuente: FUAS },
    ],
  },
];

export const DIAS_RENDICION: DiaRendicion[] = [
  { fecha: '2026-11-30', pruebas: [
    { id: null, prueba: 'Reconocimiento de salas', horaInicio: '12:00', duracionMinutos: 60, nota: 'Ubica tu sala' },
    { id: 'm2', prueba: 'Matemática 2 (M2)', horaInicio: '15:00', duracionMinutos: 140, nota: null },
  ] },
  { fecha: '2026-12-01', pruebas: [
    { id: 'lectora', prueba: 'Competencia Lectora', horaInicio: '09:00', duracionMinutos: 150, nota: null },
    { id: 'ciencias', prueba: 'Ciencias', horaInicio: '15:00', duracionMinutos: 160, nota: 'Módulo común y electivo' },
  ] },
  { fecha: '2026-12-02', pruebas: [
    { id: 'm1', prueba: 'Matemática 1 (M1)', horaInicio: '09:00', duracionMinutos: 140, nota: null },
    { id: 'historia', prueba: 'Historia y Ciencias Sociales', horaInicio: '15:00', duracionMinutos: 120, nota: null },
  ] },
];
export const FUENTE_DIAS = ACCESO_PAES;

export const QUE_LLEVAR = [
  { item: 'Cédula de identidad o pasaporte', obligatorio: true, detalle: 'Cédula chilena o el pasaporte que informaste al inscribirte.', fuente: ACCESO_FAQ },
  { item: 'Tarjeta de identificación impresa', obligatorio: true, detalle: 'Muestra tus pruebas y tu local. Si la pierdes, puedes volver a imprimirla.', fuente: ACCESO_FAQ },
  { item: 'Lápiz grafito N° 2 o portaminas HB', obligatorio: true, detalle: 'Para marcar la hoja de respuestas.', fuente: ACCESO_FAQ },
  { item: 'Goma de borrar', obligatorio: true, detalle: 'Para corregir marcas sin dañar la hoja.', fuente: ACCESO_FAQ },
];

export const PROHIBIDO = [
  { item: 'Celular', consecuencia: 'No lo uses ni lo enciendas en la sala: los dispositivos electrónicos están prohibidos.', fuente: ACCESO_FAQ },
  { item: 'Calculadora', consecuencia: 'No se permite su ingreso ni su uso durante la prueba.', fuente: ACCESO_FAQ },
  { item: 'Reloj inteligente', consecuencia: 'Es un dispositivo electrónico prohibido.', fuente: ACCESO_FAQ },
  { item: 'Tablet o cámara', consecuencia: 'No se permite ingresarlas ni usarlas.', fuente: ACCESO_FAQ },
];

export const REGLAS_SALA = [
  { regla: 'Llega al local al menos 15 minutos antes de cada prueba.', fuente: ACCESO_FAQ },
  { regla: 'El tiempo empieza después de leer las instrucciones, resolver dudas y completar tus datos.', fuente: FOLLETO },
  { regla: 'Marca tus respuestas solo en la hoja de respuestas: lo que marques en el folleto no cuenta.', fuente: FOLLETO },
  { regla: 'Ennegrece completamente la celdilla con lápiz grafito N° 2 o portaminas HB.', fuente: FOLLETO },
  { regla: 'Las respuestas incorrectas no descuentan puntaje: conviene responder todas.', fuente: ACCESO_FAQ },
  { regla: 'Antes de salir debes entregar el folleto y la hoja de respuestas.', fuente: FOLLETO },
  { regla: 'Copiar, fotografiar o difundir preguntas puede dejarte fuera del proceso.', fuente: FOLLETO },
  { regla: 'Para salir antes o ir al baño, sigue las indicaciones del personal de la sala.', fuente: ACCESO_FAQ },
];

export type MomentoTip = 'semana_previa' | 'noche_anterior' | 'manana_prueba' | 'durante' | 'despues';
export const MOMENTOS: Record<MomentoTip, string> = {
  semana_previa: 'La semana antes',
  noche_anterior: 'La noche anterior',
  manana_prueba: 'La mañana de la prueba',
  durante: 'Durante la prueba',
  despues: 'Después',
};
export const TIPS: { momento: MomentoTip; tip: string }[] = [
  { momento: 'semana_previa', tip: 'Revisa tu tarjeta, tu local y cómo llegar, con una alternativa de transporte.' },
  { momento: 'semana_previa', tip: 'Mantén horarios de sueño regulares y evita trasnochar.' },
  { momento: 'noche_anterior', tip: 'Deja listos cédula, tarjeta impresa, lápices y goma.' },
  { momento: 'noche_anterior', tip: 'Prepara ropa cómoda y confirma cómo llegarás al local.' },
  { momento: 'manana_prueba', tip: 'Desayuna algo que comas siempre y sal con margen para imprevistos.' },
  { momento: 'manana_prueba', tip: 'Llega al menos 15 minutos antes de cada prueba.' },
  { momento: 'durante', tip: 'Revisa que el folleto y la hoja de respuestas correspondan a tu prueba.' },
  { momento: 'durante', tip: 'Controla el tiempo: salta las difíciles y vuelve a ellas al final.' },
  { momento: 'despues', tip: 'El 4 de enero revisa tus puntajes y calcula tus ponderados aquí mismo.' },
  { momento: 'despues', tip: 'Ordena tus preferencias antes de que abran las postulaciones.' },
];

export const FAQ: { pregunta: string; respuesta: string; fuente: string }[] = [
  { pregunta: '¿Qué días se rinde la PAES Regular?', respuesta: 'Lunes 30 de noviembre (M2), martes 1 de diciembre (Lectora y Ciencias) y miércoles 2 de diciembre (M1 e Historia).', fuente: DEMRE },
  { pregunta: '¿Hay reconocimiento de salas?', respuesta: 'Sí: el lunes 30 de noviembre de 12:00 a 13:00, para todas las personas inscritas (en Rapa Nui, de 11:00 a 12:00).', fuente: DEMRE },
  { pregunta: '¿Con cuánta anticipación debo llegar?', respuesta: 'Al menos 15 minutos antes de cada prueba. Sal con margen: el tiempo empieza después de las instrucciones.', fuente: ACCESO_FAQ },
  { pregunta: '¿Qué documentos necesito?', respuesta: 'Tu cédula de identidad chilena (o el pasaporte que informaste) y la Tarjeta de Identificación impresa.', fuente: ACCESO_FAQ },
  { pregunta: '¿Qué hago si perdí mi cédula?', respuesta: 'Avisa al jefe de local. Se registra tu caso con huella y fotografía y puedes rendir de forma condicional mientras verifican tu identidad.', fuente: ACCESO_FAQ },
  { pregunta: '¿Puedo llevar celular o calculadora?', respuesta: 'No. Celulares, calculadoras, tablets, cámaras, relojes inteligentes y otros dispositivos están prohibidos durante la prueba.', fuente: ACCESO_FAQ },
  { pregunta: '¿Descuentan las respuestas incorrectas?', respuesta: 'No. Desde el Proceso de Admisión 2016 no se descuenta puntaje por respuestas erradas: conviene responder todas.', fuente: ACCESO_FAQ },
  { pregunta: '¿Tengo que rendir todas las pruebas?', respuesta: 'Si estás en 4° medio: Lectora, M1 y al menos una electiva (Ciencias o Historia); M2 si la pide tu carrera. Si ya egresaste, eliges según los requisitos de tus carreras.', fuente: ACCESO_FAQ },
  { pregunta: '¿Cuánto duran los puntajes?', respuesta: 'Dos procesos de admisión. Para la Admisión 2027 sirven la PAES de Invierno y Regular de 2025 y de 2026.', fuente: 'https://portaldemre.demre.cl/mesa-de-ayuda/preguntas-frecuentes-paes-invierno' },
  { pregunta: '¿Cuándo salen los puntajes?', respuesta: 'El lunes 4 de enero de 2027 a las 08:00, en el Portal de Aplicación.', fuente: DEMRE },
  { pregunta: '¿Cuándo postulo?', respuesta: 'Del 4 de enero a las 09:00 al 7 de enero a las 13:00. Los resultados de selección salen el 18 de enero a las 12:00.', fuente: DEMRE },
  { pregunta: '¿Cuándo es la matrícula?', respuesta: 'Primera etapa del 19 al 21 de enero y segunda etapa (listas de espera) del 22 al 28 de enero de 2027.', fuente: DEMRE },
  { pregunta: '¿Y la gratuidad y las becas?', respuesta: 'El FUAS cerró el 6 de noviembre. El nivel socioeconómico se publica el 17 de diciembre y la preselección el 14 de enero.', fuente: FUAS },
];
