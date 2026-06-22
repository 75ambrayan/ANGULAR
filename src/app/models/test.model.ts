export interface Pregunta {
  id?: string;
  texto: string;
  opciones: string[];
  respuestaCorrecta: number;
}

export interface Test {
  id?: string;
  titulo: string;
  preguntas: Pregunta[];
  activo: boolean;
  creadoEn: string;
  tiempoLimiteMinutos: number;   // tiempo en minutos definido por el profe
  puntajePorPregunta: number[];  // puntaje individual por cada pregunta (escala 0-20)
}

export interface RespuestaAlumno {
  id?: string;
  nombreAlumno: string;
  testId: string;
  respuestas: number[];
  puntaje: number;       // cantidad de preguntas correctas
  puntajeVigesimal: number; // nota final en escala 0-20
  total: number;
  fecha: string;
  enviadoPorTiempo: boolean; // true si el tiempo se agotó
}