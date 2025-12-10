// src/types/schedule.ts

export interface IAsignatura {
  nombre: string;
  profesor: string;
  grupo: string;
}

// Un bloque puede tener una asignatura o estar vacío (null)
export type BloqueHorario = IAsignatura | null;

// Matriz: Array de días (filas), donde cada día es un array de bloques (columnas/horas)
export type HorarioAula = BloqueHorario[][];

// Diccionario: Clave = Nombre del Aula, Valor = Su Horario
export type HorariosData = Record<string, HorarioAula>;